import { getCookie, setCookie } from "@/lib/cookies";

/**
 * `meta_lead_id` is the join key between Meta's native lead form (name + phone,
 * captured there, never stored here — see ADR-016) and this app's exam attempts. Meta
 * carries it on the Instant Form's Thank-You-screen redirect as a `lead_id` query param
 * (via the `{{lead_id}}` macro configured in Ads Manager) — this only exists if that
 * redirect is set up to include it.
 *
 * Captured once on landing and cookied (not just read at click time): a visitor can land
 * on `/`, browse the leaderboard or FAQ, and click "start exam" well after `lead_id` has
 * scrolled out of the address bar's relevance — same reasoning as exam-session.ts's
 * deviceId cookie. 90 days, not the 1-year default: this only needs to survive from ad
 * click to exam completion, not indefinitely.
 */
const META_LEAD_ID_KEY = "uttirno:meta-lead-id";
const META_LEAD_MAX_AGE_SECONDS = 60 * 60 * 24 * 90;

export function captureMetaLeadId(leadId: string | undefined | null): void {
  if (!leadId) return;
  setCookie(META_LEAD_ID_KEY, leadId, META_LEAD_MAX_AGE_SECONDS);
}

export function getMetaLeadId(): string | null {
  return getCookie(META_LEAD_ID_KEY);
}
