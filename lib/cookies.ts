/**
 * Minimal cookie helpers for small, long-lived identifiers (deviceId, the last attempt
 * id) — not for actual data payloads, which stay in localStorage (see
 * lib/attempt-session.ts): cookies cap out around 4KB each, nowhere near enough for a
 * full question set or a review array.
 *
 * `SameSite=Lax` (not Strict) so the id still reads back after a visitor follows a
 * Meta/share link into the site — a top-level GET navigation from an external site still
 * carries Lax cookies. `max-age` in seconds gives these an explicit, long expiry, which
 * a bare localStorage entry doesn't have — the actual reason cookies were chosen over
 * localStorage here.
 */
const DEFAULT_MAX_AGE_SECONDS = 60 * 60 * 24 * 365; // 1 year

export function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));
  if (!match) return null;
  return decodeURIComponent(match.slice(name.length + 1));
}

export function setCookie(name: string, value: string, maxAgeSeconds: number = DEFAULT_MAX_AGE_SECONDS): void {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax`;
}
