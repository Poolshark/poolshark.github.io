import type { Session } from "./types";

export const apiOrigin = import.meta.env.VITE_DRIFT_AWAY_API_URL?.replace(/\/+$/, "") ||
  (import.meta.env.DEV ? "http://localhost:8787" : "");

export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`Request failed (${status})`);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiOrigin}${path}`, init);
  if (!response.ok) throw new ApiError(response.status);
  if (response.status === 204) return undefined as T;
  return response.json();
}

export function signIn(password: string) {
  return request<Session>("/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
}

export function recordPlayback(token: string) {
  return request<void>("/playback", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    keepalive: true,
  });
}
