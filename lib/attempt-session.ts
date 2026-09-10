import type { AttemptStart, SubmitResult } from "@/lib/api";
import { getCookie, setCookie } from "@/lib/cookies";

/**
 * Persists the real attempt/result across the app's separate page navigations
 * (/exams -> /claim-reward -> /share are real route changes, not steps in one
 * component tree), the same way the questions/draft/result keys in exam-arena.tsx
 * already persist locally-scored state — just now holding the server's real payloads
 * instead of a fabricated candidate number.
 *
 * localStorage, not sessionStorage — a visitor who starts the exam, leaves, and comes
 * back to the same browser later must see their in-progress or finished attempt, not a
 * fresh start (that was a real bug report: sessionStorage disappears the moment the
 * browser, not just the tab, is actually closed). This matches lib/exam-session.ts's
 * deviceId, which needs to survive the same restart for the server's own
 * attempt-uniqueness gate to keep recognizing this browser at all — the client-side
 * cache and the server-side gate need to agree on how long "this browser" lasts, or
 * one of them ends up lying to the visitor.
 *
 * The actual payloads (a full question set, a review array) stay in localStorage —
 * only the id POINTING at them (lastAttemptId, below) is a cookie, same reasoning as
 * exam-session.ts's deviceId: a small, explicitly long-lived identifier, not a data
 * blob a 4KB cookie could ever hold.
 */
const attemptKey = (attemptId: string) => `uttirno:attempt:${attemptId}`;
const resultKey = (attemptId: string) => `uttirno:attempt-result:${attemptId}`;
const LAST_ATTEMPT_ID_KEY = "uttirno:last-attempt-id";

export function saveAttempt(attempt: AttemptStart): void {
  try {
    localStorage.setItem(attemptKey(attempt.attemptId), JSON.stringify(attempt));
  } catch {
    // Private mode, or storage disabled — the exam still works in-memory for this load.
  }
  // A pointer to "the attempt this browser most recently started" — needed by screens
  // with no sessionId in their own URL (the leaderboard's "your rank" bar), distinct
  // from lib/exam-session.ts's id (that one is the pre-attempt local device id sent as
  // the attempt-uniqueness fallback; this is the real server attemptId, which doesn't
  // exist yet at the point the device id is generated).
  setCookie(LAST_ATTEMPT_ID_KEY, attempt.attemptId);
}

export function loadLastAttemptId(): string | null {
  return getCookie(LAST_ATTEMPT_ID_KEY);
}

export function loadAttempt(attemptId: string): AttemptStart | null {
  try {
    const raw = localStorage.getItem(attemptKey(attemptId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AttemptStart;
    return parsed.attemptId === attemptId ? parsed : null;
  } catch {
    return null;
  }
}

export function saveAttemptResult(attemptId: string, result: SubmitResult): void {
  try {
    localStorage.setItem(resultKey(attemptId), JSON.stringify(result));
  } catch {
    // See saveAttempt.
  }
}

export function loadAttemptResult(attemptId: string): SubmitResult | null {
  try {
    const raw = localStorage.getItem(resultKey(attemptId));
    if (!raw) return null;
    return JSON.parse(raw) as SubmitResult;
  } catch {
    return null;
  }
}
