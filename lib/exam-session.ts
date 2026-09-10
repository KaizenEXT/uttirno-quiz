export const EXAM_SESSION_STORAGE_KEY = "uttirno:exam-session-id";
const EXAM_SESSION_PREFIX = "uttirno-";

export function getOrCreateExamSessionId() {
  const existingSessionId = sessionStorage.getItem(EXAM_SESSION_STORAGE_KEY);

  if (existingSessionId?.startsWith(EXAM_SESSION_PREFIX)) {
    return existingSessionId;
  }

  const sessionId = `${EXAM_SESSION_PREFIX}${crypto.randomUUID()}`;
  sessionStorage.setItem(EXAM_SESSION_STORAGE_KEY, sessionId);

  return sessionId;
}
