import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { ArrowRight, Eye, EyeOff, LogOut } from "lucide-react";
import { apiOrigin, ApiError, signIn } from "./api";
import { Player } from "./Player";
import type { Session } from "./types";

const storageKey = "drift-away.session";

function readSession(): Session | null {
  try {
    const raw = sessionStorage.getItem(storageKey);
    if (!raw) return null;
    const saved: Session = JSON.parse(raw);
    if (saved.expiresAt > Date.now()) return saved;
    sessionStorage.removeItem(storageKey);
  } catch {
    // The page can still hold a session in memory when storage is unavailable.
  }
  return null;
}

function Login({
  onSubmit,
  busy,
  error,
}: {
  onSubmit: (password: string) => void;
  busy: boolean;
  error: string;
}) {
  const [showPassword, setShowPassword] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!apiOrigin || busy) return;
    onSubmit(String(new FormData(event.currentTarget).get("password") ?? ""));
  }

  return (
    <>
      <h2>Privater Zugang</h2>
      <form className="login-form" onSubmit={submit}>
        <label htmlFor="password">Passwort</label>
        <div className="password-field">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            autoCapitalize="none"
            spellCheck={false}
            required
            maxLength={256}
            disabled={!apiOrigin || busy}
          />
          <button
            className="icon-button password-toggle"
            type="button"
            aria-label={showPassword ? "Passwort ausblenden" : "Passwort anzeigen"}
            disabled={!apiOrigin}
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff aria-hidden="true" size={19} /> : <Eye aria-hidden="true" size={19} />}
          </button>
        </div>
        <button className="open-button" type="submit" disabled={!apiOrigin || busy}>
          {busy ? "Wird geöffnet …" : "Öffnen"}
          <ArrowRight aria-hidden="true" size={18} />
        </button>
        {error && <p className="form-error" role="alert">{error}</p>}
        {!apiOrigin && <p className="muted-note">Der Zugang ist noch nicht eingerichtet.</p>}
      </form>
      <p className="privacy-note">Anmeldung, Wiedergabestart und Download-Aufruf lösen je eine E-Mail an Flo aus.</p>
    </>
  );
}

export function DriftAway() {
  const [session, setSession] = useState(readSession);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const signingIn = useRef(false);
  const greeting = useRef<HTMLHeadingElement>(null);

  const updateSession = useCallback((value: Session | null) => {
    setSession(value);
    try {
      if (value) sessionStorage.setItem(storageKey, JSON.stringify(value));
      else sessionStorage.removeItem(storageKey);
    } catch {
      // Updating the in-memory session is enough to keep the page usable.
    }
  }, []);

  const attemptSignIn = useCallback(async (password: string) => {
    if (signingIn.current) return;
    signingIn.current = true;
    setBusy(true);
    setError("");

    try {
      const value = await signIn(password);
      setNotice("");
      updateSession(value);
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) {
        setError("Das Passwort stimmt nicht.");
      } else if (cause instanceof ApiError && cause.status === 429) {
        setError("Zu viele Versuche. Warte bitte einen Moment.");
      } else {
        setError("Die Anmeldung ist gerade nicht möglich. Versuch es bitte später.");
      }
    } finally {
      signingIn.current = false;
      setBusy(false);
    }
  }, [updateSession]);

  useEffect(() => {
    function signInFromLink() {
      const url = new URL(window.location.href);
      const password = new URLSearchParams(url.hash.slice(1)).get("password");
      if (password === null) return;

      // The fragment stays in the browser. Remove it before attempting sign-in.
      url.hash = "";
      window.history.replaceState(window.history.state, "", url);
      if (password && apiOrigin && !session) void attemptSignIn(password);
    }

    signInFromLink();
    window.addEventListener("hashchange", signInFromLink);
    return () => window.removeEventListener("hashchange", signInFromLink);
  }, [attemptSignIn, session]);

  const expire = useCallback(() => {
    updateSession(null);
    setNotice("Deine Sitzung ist abgelaufen. Melde dich bitte erneut an.");
  }, [updateSession]);

  useEffect(() => {
    if (!session) return;
    const timeout = window.setTimeout(expire, Math.max(0, session.expiresAt - Date.now()));
    return () => window.clearTimeout(timeout);
  }, [session, expire]);

  useEffect(() => {
    if (session) greeting.current?.focus({ preventScroll: true });
  }, [session]);

  // Sessions created before a photo was uploaded may only have the signed audio URL.
  const backgroundPath = session?.background ?? session?.audio.replace("/media/audio?", "/media/background?");

  return (
    <main className={session ? "scene scene-listening" : "scene"}>
      {backgroundPath && (
        <div
          className="sunset-photo"
          style={{
            "--sunset-desktop": `url("${apiOrigin}${backgroundPath}")`,
            "--sunset-mobile": `url("${apiOrigin}${backgroundPath}&size=mobile")`,
          } as CSSProperties}
          aria-hidden="true"
        />
      )}
      <div className="scene-content">
        <p className="location"><span className="location-dot" aria-hidden="true" /> La Pared · Fuerteventura</p>
        <div className="scene-grid">
          <h1 className="song-title">drift <em>away</em></h1>
          <section className="panel" aria-label={session ? "Wiedergabe, Songtext und Download" : "Anmeldung"}>
            {!session && <Login onSubmit={attemptSignIn} busy={busy} error={error} />}
            {session && (
              <>
                <Player session={session} greeting={greeting} />
                <button
                  type="button"
                  className="text-button sign-out"
                  onClick={() => {
                    setNotice("");
                    updateSession(null);
                  }}
                >
                  <LogOut size={15} aria-hidden="true" />
                  Abmelden
                </button>
              </>
            )}
            {notice && <p className="form-error" role="alert">{notice}</p>}
          </section>
        </div>
      </div>
    </main>
  );
}
