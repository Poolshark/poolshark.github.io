import type { Session } from "../src/drift-away/types";

interface Env {
  ASSETS: Fetcher;
  LOGIN_LIMIT: RateLimit;
  SITE_ORIGIN: string;
  LOCAL_DEMO?: string;
  PAGE_PASSWORD: string;
  SESSION_SECRET: string;
  RESEND_API_KEY: string;
  NOTIFICATION_FROM: string;
  NOTIFICATION_TO: string;
}

const audioFile = "/track.mp3";
const testFile = "/placeholder.wav";
const introductionFile = "/introduction.txt";
const sessionDuration = 4 * 60 * 60 * 1000;
const encoder = new TextEncoder();

const notifications = {
  login: ["Anmeldung", "Das Passwort für Drift Away wurde erfolgreich eingegeben."],
  playback: ["Wiedergabe gestartet", "Die Wiedergabe von Drift Away wurde gestartet."],
  download: ["Download aufgerufen", "Drift Away wurde als Audiodatei zum Download angefordert."],
};

type EventKind = keyof typeof notifications;
type TokenScope = "session" | "media";

function encodeSignature(bytes: ArrayBuffer) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function signingKey(secret: string) {
  return crypto.subtle.importKey(
    "raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"],
  );
}

async function issueToken(key: CryptoKey, id: string, expiresAt: number, scope: TokenScope) {
  const payload = `${id}.${expiresAt}.${scope}`;
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return `${payload}.${encodeSignature(signature)}`;
}

async function authenticate(secret: string, token: string, scope: TokenScope) {
  if (!secret || token.length > 120) return null;

  const [id, expiry, tokenScope, encoded, extra] = token.split(".");
  if (extra !== undefined || tokenScope !== scope ||
      !/^[\da-f-]{36}$/.test(id) || !/^\d{13}$/.test(expiry) ||
      Number(expiry) <= Date.now() || !/^[\w-]{43}$/.test(encoded ?? "")) {
    return null;
  }

  const signature = Uint8Array.from(
    atob(encoded.replace(/-/g, "+").replace(/_/g, "/")),
    (character) => character.charCodeAt(0),
  );
  const valid = await crypto.subtle.verify(
    "HMAC", await signingKey(secret), signature, encoder.encode(`${id}.${expiry}.${scope}`),
  );
  return valid ? id : null;
}

function isLocalDemo(env: Env) {
  return env.LOCAL_DEMO === "true" && env.SITE_ORIGIN === "http://localhost:8080";
}

async function notify(env: Env, id: string, kind: EventKind) {
  if (isLocalDemo(env)) {
    console.log("Drift Away demo event", kind);
    return;
  }

  const [subject, message] = notifications[kind];
  const body = JSON.stringify({
    from: env.NOTIFICATION_FROM,
    to: [env.NOTIFICATION_TO],
    subject: `Drift Away · ${subject}`,
    text: message,
  });

  let status: number | undefined;
  for (const delay of [0, 1000, 3000]) {
    if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
          "Idempotency-Key": `drift-away/${id}/${kind}`,
        },
        body,
        signal: AbortSignal.timeout(5000),
      });
      status = response.status;
      await response.body?.cancel();
      if (response.ok) return;
      if (status < 500 && status !== 409 && status !== 429) break;
    } catch {
      status = undefined;
    }
  }
  console.error("Drift Away notification failed", kind, status ?? "network error");
}

function asset(env: Env, path: string, method: string) {
  return env.ASSETS.fetch(new Request(`https://assets.local${path}`, { method }));
}

async function readLyrics(env: Env) {
  for (const path of ["/lyrics.lrc", "/lyrics.txt"]) {
    const response = await asset(env, path, "GET");
    if (response.ok) {
      const lyrics = (await response.text()).trim();
      if (lyrics) return lyrics;
    } else {
      await response.body?.cancel();
    }
  }
}

async function signIn(request: Request, env: Env, ctx: ExecutionContext, headers: Headers) {
  const { success } = await env.LOGIN_LIMIT.limit({
    key: request.headers.get("CF-Connecting-IP") ?? "local",
  });
  if (!success) return new Response(null, { status: 429, headers });

  const hasEmailSettings = env.RESEND_API_KEY && env.NOTIFICATION_FROM && env.NOTIFICATION_TO;
  if (!env.PAGE_PASSWORD || !env.SESSION_SECRET || env.SESSION_SECRET.length < 32 ||
      (!isLocalDemo(env) && !hasEmailSettings)) {
    return new Response(null, { status: 503, headers });
  }
  if (!request.headers.get("Content-Type")?.startsWith("application/json") ||
      Number(request.headers.get("Content-Length")) > 2048) {
    return new Response(null, { status: 400, headers });
  }

  const input = await request.json<{ password?: unknown }>().catch(() => null);
  if (typeof input?.password !== "string" || input.password.length > 256) {
    return new Response(null, { status: 400, headers });
  }
  const [provided, expected] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(input.password)),
    crypto.subtle.digest("SHA-256", encoder.encode(env.PAGE_PASSWORD)),
  ]);
  if (!crypto.subtle.timingSafeEqual(provided, expected)) {
    return new Response(null, { status: 401, headers });
  }

  const id = crypto.randomUUID();
  const expiresAt = Date.now() + sessionDuration;
  const key = await signingKey(env.SESSION_SECRET);
  const [token, media, track, note, lyrics] = await Promise.all([
    issueToken(key, id, expiresAt, "session"),
    issueToken(key, id, expiresAt, "media"),
    asset(env, audioFile, "HEAD"),
    asset(env, introductionFile, "GET"),
    readLyrics(env),
  ]);
  const [greeting, ...paragraph] = note.ok ? (await note.text()).trim().split(/\r?\n/) : [];
  const session: Session = {
    token,
    expiresAt,
    greeting: greeting || "Hallo.",
    introduction: paragraph.join("\n").trim() || "Ich wollte dir dieses Lied mitgeben. Hör es dir an, wenn du magst.",
    lyrics,
    audio: `/media/audio?access=${media}`,
    download: `/media/download?access=${media}`,
    background: `/media/background?access=${media}`,
    isPlaceholder: !track.ok,
  };

  ctx.waitUntil(notify(env, id, "login"));
  return Response.json(session, { headers });
}

async function rangedAudio(assetResponse: Response, range: string, headers: Headers) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(range);
  if (!match || (!match[1] && !match[2])) {
    return new Response(assetResponse.body, { headers });
  }

  // Workers Static Assets returns the entire file even when the client asks for a range.
  const bytes = await assetResponse.arrayBuffer();
  const size = bytes.byteLength;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;

  if (start >= size || end < start) {
    headers.set("Content-Range", `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }

  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  return new Response(new Uint8Array(bytes, start, end - start + 1), { status: 206, headers });
}

async function serveMedia(request: Request, url: URL, env: Env, ctx: ExecutionContext, headers: Headers) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(null, { status: 405, headers });
  }
  const id = await authenticate(env.SESSION_SECRET, url.searchParams.get("access") ?? "", "media");
  if (!id) return new Response(null, { status: 401, headers });

  if (url.pathname === "/media/background") {
    const file = url.searchParams.get("size") === "mobile" ? "/sunset-mobile.jpg" : "/sunset-desktop.jpg";
    const response = await asset(env, file, request.method);
    if (!response.ok) return new Response(null, { status: 404, headers });
    headers.set("Content-Type", "image/jpeg");
    return new Response(response.body, { headers });
  }

  let response = await asset(env, audioFile, request.method);
  const isPlaceholder = response.status === 404;
  if (isPlaceholder) {
    await response.body?.cancel();
    response = await asset(env, testFile, request.method);
  }
  if (!response.ok) return new Response(null, { status: 404, headers });

  const isDownload = url.pathname === "/media/download";
  headers.set("Content-Type", isPlaceholder ? "audio/wav" : "audio/mpeg");
  headers.set("Accept-Ranges", "bytes");
  if (isDownload) {
    const filename = isPlaceholder ? "drift-away-test.wav" : "drift-away.mp3";
    headers.set("Content-Disposition", `attachment; filename="${filename}"`);
  }
  const range = request.method === "GET" && request.headers.get("Range");
  const mediaResponse = range
    ? await rangedAudio(response, range, headers)
    : new Response(response.body, { headers });

  if (isDownload && request.method === "GET" && mediaResponse.ok) {
    ctx.waitUntil(notify(env, id, "download"));
  }
  return mediaResponse;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const { pathname } = url;
    const headers = new Headers({
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex, nofollow",
    });

    try {
      if (pathname === "/media/audio" || pathname === "/media/download" || pathname === "/media/background") {
        return await serveMedia(request, url, env, ctx, headers);
      }
      if (pathname !== "/session" && pathname !== "/playback") {
        return new Response(null, { status: 404, headers });
      }
      if (request.headers.get("Origin") !== env.SITE_ORIGIN) {
        return new Response(null, { status: 403, headers });
      }
      headers.set("Access-Control-Allow-Origin", env.SITE_ORIGIN);
      headers.set("Vary", "Origin");
      if (request.method === "OPTIONS") {
        headers.set("Access-Control-Allow-Methods", "POST");
        headers.set("Access-Control-Allow-Headers", "Authorization, Content-Type");
        headers.set("Access-Control-Max-Age", "600");
        return new Response(null, { status: 204, headers });
      }
      if (request.method !== "POST") return new Response(null, { status: 405, headers });
      if (pathname === "/session") return await signIn(request, env, ctx, headers);

      const token = request.headers.get("Authorization")?.match(/^Bearer (\S+)$/i)?.[1] ?? "";
      const id = await authenticate(env.SESSION_SECRET, token, "session");
      if (!id) return new Response(null, { status: 401, headers });
      ctx.waitUntil(notify(env, id, "playback"));
      return new Response(null, { status: 204, headers });
    } catch {
      console.error("Drift Away request failed");
      return new Response(null, { status: 500, headers });
    }
  },
} satisfies ExportedHandler<Env>;
