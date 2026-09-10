import { getCookie, setCookie } from "@/lib/cookies";

export const EXAM_SESSION_STORAGE_KEY = "uttirno:exam-session-id";
const EXAM_SESSION_PREFIX = "uttirno-";

/**
 * A cookie, not localStorage — this id is sent as the attempt-uniqueness fallback
 * (deviceId), and the whole point of it is that the server can recognize "this browser
 * already has an attempt" when the visitor comes back, however long later. A cookie
 * gets an explicit, long `max-age` (lib/cookies.ts); localStorage has no expiry
 * mechanism of its own and some browsers' storage-eviction policies treat it as more
 * disposable than a deliberately long-lived cookie. (sessionStorage was the original
 * choice here and was the actual bug: it disappears the moment the browser, not just
 * the tab, is closed — a visitor who left and came back later saw a fresh start
 * instead of their existing attempt.)
 */
export function getOrCreateExamSessionId() {
  const existingSessionId = getCookie(EXAM_SESSION_STORAGE_KEY);

  if (existingSessionId?.startsWith(EXAM_SESSION_PREFIX)) {
    return existingSessionId;
  }

  const sessionId = `${EXAM_SESSION_PREFIX}${crypto.randomUUID()}`;
  setCookie(EXAM_SESSION_STORAGE_KEY, sessionId);

  return sessionId;
}
