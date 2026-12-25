import { ApiWakeError, fetchWithRetry, formatApiError, formatUserFacingError } from "./apiTransport";

export { ApiWakeError, fetchWithRetry, formatUserFacingError };

export const API_BASE = import.meta.env.VITE_API_BASE ?? "";

export async function request<T>(
  path: string,
  init?: RequestInit,
  transportOpts?: { timeoutMs?: number; maxAttempts?: number; wakeMessage?: string },
): Promise<T> {
  const headers = new Headers(init?.headers);
  if (!headers.has("Content-Type") && init?.body) {
    headers.set("Content-Type", "application/json");
  }
  const token = localStorage.getItem("access_token");
  // AUTH_ENABLED=false skips per-user JWT verification, but every /api/v1
  // route still sits behind the site-wide login gate (see /auth/login) —
  // this same header carries that gate's token too.
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  const res = await fetchWithRetry(`${API_BASE}${path}`, { ...init, headers }, transportOpts);
  // A 401 from the login call itself just means "wrong password" — let it fall
  // through to the normal error path below instead of bouncing back to /login.
  if (res.status === 401 && path !== "/api/v1/auth/login") {
    localStorage.removeItem("access_token");
    if (!window.location.pathname.startsWith("/login")) {
      window.location.href = "/login";
    }
    throw new Error("請重新登入");
  }
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(formatApiError(detail, res.statusText));
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}
