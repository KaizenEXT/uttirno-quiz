import type { AttemptStart, SubmitResult } from "@/lib/api";

/**
 * Persists the real attempt/result across the app's separate page navigations
 * (/exams -> /claim-reward -> /share are real route changes, not steps in one
 * component tree), the same way the questions/draft/result keys in exam-arena.tsx
 * already persist locally-scored state — just now holding the server's real payloads
 * instead of a fabricated candidate number. sessionStorage, not localStorage: an old
 * attempt from a previous visit resuming into a closed campaign is worse than losing it
 * on tab close.
 */
const attemptKey = (attemptId: string) => `uttirno:attempt:${attemptId}`;
const resultKey = (attemptId: string) => `uttirno:attempt-result:${attemptId}`;
const LAST_ATTEMPT_ID_KEY = "uttirno:last-attempt-id";

export function saveAttempt(attempt: AttemptStart): void {
  try {
    sessionStorage.setItem(attemptKey(attempt.attemptId), JSON.stringify(attempt));
    // A pointer to "the attempt this browser most recently started" — needed by
    // screens with no sessionId in their own URL (the leaderboard's "your rank" bar),
    // distinct from lib/exam-session.ts's id (that one is the pre-attempt local device
    // id sent as the attempt-uniqueness fallback; this is the real server attemptId,
    // which doesn't exist yet at the point the device id is generated).
    sessionStorage.setItem(LAST_ATTEMPT_ID_KEY, attempt.attemptId);
  } catch {
    // Private mode, or storage disabled — the exam still works in-memory for this load.
  }
}

export function loadLastAttemptId(): string | null {
  try {
    return sessionStorage.getItem(LAST_ATTEMPT_ID_KEY);
  } catch {
    return null;
  }
}

export function loadAttempt(attemptId: string): AttemptStart | null {
  try {
    const raw = sessionStorage.getItem(attemptKey(attemptId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AttemptStart;
    return parsed.attemptId === attemptId ? parsed : null;
  } catch {
    return null;
  }
}

export function saveAttemptResult(attemptId: string, result: SubmitResult): void {
  try {
    sessionStorage.setItem(resultKey(attemptId), JSON.stringify(result));
  } catch {
    // See saveAttempt.
  }
}

export function loadAttemptResult(attemptId: string): SubmitResult | null {
  try {
    const raw = sessionStorage.getItem(resultKey(attemptId));
    if (!raw) return null;
    return JSON.parse(raw) as SubmitResult;
  } catch {
    return null;
  }
}
