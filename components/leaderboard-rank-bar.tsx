"use client";

import { useEffect, useState } from "react";
import { LockKeyhole, Trophy } from "lucide-react";
import { PiArrowUpRight } from "react-icons/pi";

import { content } from "@/constants/content";
import { loadAttemptResult, loadLastAttemptId } from "@/lib/attempt-session";
import { formatRankMessage } from "@/lib/rank-message";
import { Button } from "@/components/ui/button";
import ExamRulesDialog from "@/components/exam-rules-dialog";

const formatNumber = (value: number) => value.toLocaleString("bn-BD");

type LeaderboardRankBarProps = {
  /** The visitor's rank IN the fetched leaderboard list (only the claimed-lead
      subset), when their own attemptId matches one of its rows — see
      leaderboard-board.tsx. Ranking among that smaller pool can differ from the
      SubmitResult's own rank (computed once at submit time among ALL submitted
      attempts), so when both exist this one wins: it's what the visitor can actually
      see on the page right now, and showing a different number here than the podium
      shows for the same row would just look broken. */
  overrideRank?: number;
};

export default function LeaderboardRankBar({ overrideRank }: LeaderboardRankBarProps) {
  const [isReady, setIsReady] = useState(false);
  const [hasResult, setHasResult] = useState(false);
  const [percentage, setPercentage] = useState(0);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);
  const [rankMessage, setRankMessage] = useState("");

  useEffect(() => {
    const attemptId = loadLastAttemptId();
    const result = attemptId ? loadAttemptResult(attemptId) : null;

    if (result) {
      setHasResult(true);
      setScore(result.correctCount);
      setTotal(result.totalCount);
      setPercentage(result.score);
      setRankMessage(formatRankMessage(result));
    }

    setIsReady(true);
  }, []);

  // overrideRank only ever arrives already tied to a matching local attemptId (see
  // leaderboard-board.tsx), so it implies a real result exists even on the rare chance
  // the cached SubmitResult itself wasn't found locally.
  const displayHasResult = hasResult || overrideRank !== undefined;
  const displayRankMessage =
    overrideRank !== undefined
      ? content.exam_position_label.replace("{position}", formatNumber(overrideRank))
      : rankMessage;

  if (!isReady) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-4">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card/95 shadow-[0_16px_50px_oklch(0_0_0/18%)] backdrop-blur">
        {displayHasResult ? (
          <div className="flex items-center gap-4 px-5 py-4">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Trophy aria-hidden="true" className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-bengali text-xs text-muted-foreground">{content.leaderboard_your_rank_label}</p>
              <p className="mt-0.5 truncate font-bengali text-sm font-semibold text-primary">{displayRankMessage}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className="font-mono text-lg font-semibold text-foreground">{percentage}%</p>
              <p className="font-mono text-xs text-muted-foreground">
                {formatNumber(score)}/{formatNumber(total)}
              </p>
            </div>
          </div>
        ) : (
          <div className="relative">
            <div
              aria-hidden="true"
              className="flex select-none items-center gap-4 px-5 py-4 opacity-60 blur-[3px]"
            >
              <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Trophy aria-hidden="true" className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bengali text-xs text-muted-foreground">{content.leaderboard_your_rank_label}</p>
                <p className="mt-0.5 font-bengali text-sm font-semibold text-primary">
                  {content.exam_position_label.replace("{position}", "৫৪০")}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-mono text-lg font-semibold text-foreground">--%</p>
              </div>
            </div>

            <div className="absolute inset-0 flex items-center justify-between gap-3 bg-card/70 px-5">
              <div className="flex items-center gap-2 text-foreground">
                <LockKeyhole aria-hidden="true" className="size-4 text-primary" />
                <p className="font-bengali text-xs font-medium sm:text-sm">{content.leaderboard_rank_locked_title}</p>
              </div>
              <ExamRulesDialog>
                <Button size="sm" className="shrink-0 rounded-full font-bengali">
                  {content.hero_cta}
                  <PiArrowUpRight aria-hidden="true" />
                </Button>
              </ExamRulesDialog>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
