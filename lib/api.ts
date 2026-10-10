/**
 * Typed client for the public /quiz API — ported from web-quiz-old/lib/api.ts (same
 * proven backend contract, verified against server/src/routes/quiz-funnel.ts). Thin on
 * purpose: no cache, no retry loop. A failure surfaces to the visitor rather than being
 * swallowed silently.
 */

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:4650").replace(/\/$/, "");

export interface Campaign {
  slug: string;
  titleBn: string;
  subtitleBn: string | null;
  questionCount: number;
  totalSeconds: number;
  /** Null = no per-question limit; only the exam-wide totalSeconds clock applies. */
  secondsPerQuestion: number | null;
  foundingCap: number;
  foundingRemaining: number;
  foundingScoreThreshold: number;
  totalTakers: number;
  inProgressCount: number;
  foundingBenefitBn: string | null;
  ctaUrl: string | null;
  ctaLabelBn: string | null;
  rulesBn: string | null;
  stripBn: string | null;
  faqs: { q: string; a: string }[];
}

export interface Question {
  id: string;
  questionBn: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  imageUrl: string | null;
  optionAImageUrl: string | null;
  optionBImageUrl: string | null;
  optionCImageUrl: string | null;
  optionDImageUrl: string | null;
}

export interface AttemptStart {
  attemptId: string;
  /** Proof this browser started the attempt. The server requires it on submit and on
      the claim-reward form; it's saved with the attempt in localStorage
      (lib/attempt-session.ts) and never shown anywhere. */
  claimToken: string;
  questions: Question[];
  totalSeconds: number;
  secondsPerQuestion: number | null;
  startedAt: string;
}

export interface ReviewItem {
  questionId: string;
  questionBn: string;
  correctOption: string;
  selected: string | null;
  isCorrect: boolean;
  explanationBn: string | null;
}

export interface SubmitResult {
  score: number;
  correctCount: number;
  totalCount: number;
  timeTakenSeconds: number;
  rank: number;
  totalTakers: number;
  percentile: number;
  qualified: boolean;
  foundingNumber: number | null;
  foundingRemaining: number;
  alreadySubmitted: boolean;
  review: ReviewItem[];
  /** Missing on results saved by older builds — treat as empty. */
  subjects?: SubjectStat[];
}

export type SubjectVerdict = "strong" | "weak" | "ok";

export interface SubjectStat {
  subjectId: string;
  nameBn: string;
  correct: number;
  total: number;
  verdict: SubjectVerdict;
}

/** The Rive mascot's moods the analysis uses (server/src/services/quiz-analysis.ts). */
export type AnalysisMood = "excited" | "happy" | "thinking" | "sad";

export interface UnoAnalysis {
  headlineBn: string;
  tipsBn: string[];
  mood: AnalysisMood;
  source: "ai" | "template";
  subjects: SubjectStat[];
}

export interface EmailResult {
  leadId: string;
  alreadyCaptured: boolean;
  foundingNumber: number | null;
  ctaUrl: string | null;
  ctaLabelBn: string | null;
}

/** metaLeadId for ad traffic, deviceId (this app's sessionStorage session id) as the
    fallback for organic traffic — see server/src/routes/quiz-funnel.ts's three-tier
    attempt-uniqueness gate. */
export interface AttemptContext {
  metaLeadId?: string;
  deviceId?: string;
}

/** The server's error bodies are already Bengali (`{ error }`), surfaced verbatim.
    `attemptId` is only ever set on startAttempt's 409 (the visitor already has an
    attempt for this campaign) — see exam-rules-dialog.tsx, which uses it to redirect
    straight to /share instead of showing this as a dead-end error. */
export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly attemptId?: string) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { "content-type": "application/json", ...(init?.headers ?? {}) },
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string; attemptId?: string } | null;
    throw new ApiError(body?.error ?? "", response.status, body?.attemptId);
  }
  return response.json() as Promise<T>;
}

export function getCampaign(slug: string): Promise<Campaign> {
  return request<Campaign>(`/quiz/campaigns/${encodeURIComponent(slug)}`);
}

/** Whichever campaign is active right now. */
export function getActiveCampaign(): Promise<Campaign> {
  return request<Campaign>("/quiz/campaigns/active");
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  score: number;
  correctCount: number;
  totalCount: number;
  /** A one-way key, not the attemptId (an attemptId used to be enough to claim someone
      else's score). Compare with leaderboardEntryKey(yourAttemptId). */
  entryKey: string;
}

/** Real top scorers — only people who also completed the claim-reward form (a name
    exists), so this never lists someone who merely finished the exam. */
export function getLeaderboard(slug: string): Promise<LeaderboardEntry[]> {
  return request<LeaderboardEntry[]>(`/quiz/campaigns/${encodeURIComponent(slug)}/leaderboard`);
}

/** Length of the hex key the server derives (server/src/services/quiz-claim.ts). */
const ENTRY_KEY_LENGTH = 32;

/** The same key the server puts on a leaderboard row: first 32 hex chars of sha256(attemptId). */
export async function leaderboardEntryKey(attemptId: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(attemptId));
  const hex = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  return hex.slice(0, ENTRY_KEY_LENGTH);
}

export function startAttempt(slug: string, context: AttemptContext): Promise<AttemptStart> {
  return request<AttemptStart>(`/quiz/campaigns/${encodeURIComponent(slug)}/attempts`, {
    method: "POST",
    body: JSON.stringify(context),
  });
}

export function submitAttempt(
  attemptId: string,
  answers: { questionId: string; selected: string | null }[],
  claimToken: string | undefined,
): Promise<SubmitResult> {
  return request<SubmitResult>(`/quiz/attempts/${encodeURIComponent(attemptId)}/submit`, {
    method: "POST",
    body: JSON.stringify({ answers, claimToken }),
  });
}

/**
 * Best-effort auto-submit for the moment the tab is actually closing (pagehide) — a
 * normal fetch can be silently cancelled mid-flight once unload starts, sendBeacon is
 * built to survive it. Fire-and-forget.
 */
export function submitAttemptBeacon(
  attemptId: string,
  answers: { questionId: string; selected: string | null }[],
  claimToken: string | undefined,
): boolean {
  if (typeof navigator === "undefined" || !navigator.sendBeacon) return false;
  const blob = new Blob([JSON.stringify({ answers, claimToken })], { type: "application/json" });
  return navigator.sendBeacon(`${API_BASE}/quiz/attempts/${encodeURIComponent(attemptId)}/submit`, blob);
}

/** UNO's advice for a submitted attempt. Generated once server-side (AI, or template
    when the AI is unavailable) and cached, so calling this again is free. */
export function getAnalysis(attemptId: string, claimToken: string | undefined): Promise<UnoAnalysis> {
  return request<UnoAnalysis>(`/quiz/attempts/${encodeURIComponent(attemptId)}/analysis`, {
    method: "POST",
    body: JSON.stringify({ claimToken }),
  });
}

export interface LeadDetails {
  name: string;
  phone: string;
  ageRange: string;
  email: string;
}

export function captureLead(
  attemptId: string,
  details: LeadDetails,
  claimToken: string | undefined,
): Promise<EmailResult> {
  return request<EmailResult>(`/quiz/attempts/${encodeURIComponent(attemptId)}/email`, {
    method: "POST",
    body: JSON.stringify({ ...details, claimToken }),
  });
}
