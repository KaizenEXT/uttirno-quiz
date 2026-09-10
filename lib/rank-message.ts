import { content } from "@/constants/content";
import type { SubmitResult } from "@/lib/api";

const formatNumber = (value: number) => value.toLocaleString("bn-BD");

/**
 * The one rank/percentile message, shared by exam-arena's submitted screen, the share
 * card, and the leaderboard's "your rank" bar — all three used to independently
 * estimate this from a fabricated exam_candidate_count formula; now they all read the
 * same real numbers off one SubmitResult, through one shared formatter, so a wording
 * change never has to be made in three places again.
 */
export function formatRankMessage(result: Pick<SubmitResult, "rank" | "percentile">): string {
  return result.rank <= 1000
    ? content.exam_position_label.replace("{position}", formatNumber(result.rank))
    : content.exam_surpassed_label.replace("{percentage}", formatNumber(Math.round(result.percentile)));
}
