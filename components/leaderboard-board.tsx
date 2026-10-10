"use client";

import { useEffect, useState } from "react";
import { PiCrown, PiSparkle } from "react-icons/pi";

import { content } from "@/constants/content";
import { cn } from "@/lib/utils";
import Navbar from '@/components/landing/navbar'
import LeaderboardRankBar from "@/components/leaderboard-rank-bar";
import { getActiveCampaign, getLeaderboard, leaderboardEntryKey, type LeaderboardEntry } from "@/lib/api";
import { loadLastAttemptId } from "@/lib/attempt-session";

const formatNumber = (value: number) => value.toLocaleString("bn-BD");

/** Real top scorers — see server/src/routes/quiz-funnel.ts's `/leaderboard` route.
    Only attempts that also completed the claim-reward form (so a real name exists)
    are eligible; the homepage's own blurred teaser section (app/page.tsx's
    leaderboard_rows) is a separate, deliberately-illustrative preview and is untouched
    by this. */
export default function LeaderboardBoard() {
  const [entries, setEntries] = useState<LeaderboardEntry[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  // The leaderboard carries a hashed key, not attemptIds; hash our own id to find our row.
  const [myEntryKey, setMyEntryKey] = useState<string | null>(null);

  useEffect(() => {
    const attemptId = loadLastAttemptId();
    if (!attemptId) return;
    let cancelled = false;
    leaderboardEntryKey(attemptId)
      .then((key) => {
        if (!cancelled) setMyEntryKey(key);
      })
      .catch(() => {
        // No Web Crypto (very old browser or insecure origin): the bar just shows
        // the submit-time rank instead of this list's rank.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    getActiveCampaign()
      .then((campaign) => getLeaderboard(campaign.slug))
      .then((rows) => {
        if (!cancelled) setEntries(rows);
      })
      .catch(() => {
        if (!cancelled) setLoadFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const board = (entries ?? []).map((entry) => ({
    rank: entry.rank,
    name: entry.name,
    score: entry.correctCount,
    total: entry.totalCount,
  }));
  const byRank = new Map(board.map((entry) => [entry.rank, entry]));
  // Fixed 3 slots by rank (not by array position) — a real rank-2 tile stays the
  // rank-2 tile even if rank 1 has no claimed lead yet, instead of the whole podium
  // shifting. Visual order (2nd, 1st, 3rd) unchanged from before.
  const podium = [2, 1, 3].map((rank) => ({ rank, entry: byRank.get(rank) ?? null }));
  const rest = board.filter((entry) => entry.rank > 3);

  // If the current visitor's own attempt is one of the rows just fetched, the floating
  // rank bar should show THIS rank (rank within the claimed-lead subset actually
  // visible on this page) rather than their SubmitResult's rank (among all submitted
  // attempts) — see leaderboard-rank-bar.tsx's overrideRank prop.
  const myEntry = myEntryKey ? (entries ?? []).find((entry) => entry.entryKey === myEntryKey) : undefined;

  return (
    <main className="relative min-h-screen bg-background text-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_8%,color-mix(in_oklch,var(--accent)_12%,transparent),transparent_28%),linear-gradient(to_right,color-mix(in_oklch,var(--border)_45%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklch,var(--border)_45%,transparent)_1px,transparent_1px)] bg-size-[auto,4rem_4rem,4rem_4rem] mask-[linear-gradient(to_bottom,black,transparent_80%)]"
      />

      <Navbar />

      <div className="relative z-10 mx-auto w-full max-w-4xl px-6 pb-32 pt-28">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm">
            <PiSparkle aria-hidden="true" className="size-3.5 text-accent" />
            <span className="font-bengali">{content.leaderboard_label}</span>
          </span>
          <h1 className="mt-4 font-bengali text-3xl font-semibold tracking-tight sm:text-5xl">
            {content.leaderboard_title}
          </h1>
          <p className="mx-auto mt-4 max-w-xl font-bengali text-base leading-8 text-muted-foreground">
            {content.leaderboard_description}
          </p>
        </div>

        {loadFailed && (
          <p className="mt-8 text-center font-bengali text-sm text-destructive">
            {content.leaderboard_load_failed}
          </p>
        )}

        {/* Always rendered — three fixed slots by rank, before the list either way.
            A slot with no claimed lead yet (still loading, or genuinely nobody at that
            rank) shows the "not found" placeholder instead of disappearing. */}
        <div className="mt-12 grid grid-cols-3 items-end gap-3 w-full max-w-2xl mx-auto">
          {podium.map(({ rank, entry }) => {
            const isFirst = rank === 1;
            const percentage = entry ? Math.round((entry.score / entry.total) * 100) : null;

            return (
              <div
                key={rank}
                className={cn(
                  "flex flex-col items-center rounded-[1.5rem] border p-4 text-center shadow-sm",
                  isFirst
                    ? "order-2 border-accent/40 bg-accent/10 pb-8 pt-6 sm:pb-10"
                    : rank === 2
                      ? "order-1 border-border bg-card"
                      : "order-3 border-border bg-card",
                )}
              >
                {isFirst && <PiCrown aria-hidden="true" className="size-8 text-accent" />}
                <div
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full border font-mono text-sm font-semibold sm:size-10",
                    isFirst
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-border bg-secondary text-foreground",
                  )}
                >
                  {formatNumber(rank)}
                </div>
                {entry ? (
                  <>
                    <p className="mt-3 font-bengali text-sm font-semibold sm:text-base">{entry.name}</p>
                    <p className="mt-1 font-mono text-lg font-semibold text-primary sm:text-xl">{percentage}%</p>
                    <p className="font-mono text-xs text-muted-foreground">
                      {formatNumber(entry.score)}/{formatNumber(entry.total)}
                    </p>
                  </>
                ) : (
                  <p className="mt-3 font-bengali text-sm text-muted-foreground">{content.leaderboard_rank_not_found}</p>
                )}
              </div>
            );
          })}
        </div>

        {!loadFailed && entries !== null && entries.length === 0 && (
          <p className="mt-8 text-center font-bengali text-sm text-muted-foreground">
            {content.leaderboard_empty}
          </p>
        )}

        {rest.length > 0 && (
        <div className="mt-10 overflow-hidden rounded-[1.5rem] border border-border bg-card shadow-sm">
          <div className="grid grid-cols-[3rem_1fr_5rem] items-center gap-3 border-b border-border px-5 py-3 font-bengali text-xs font-medium uppercase tracking-wide text-muted-foreground sm:grid-cols-[3rem_1fr_6rem_5rem]">
            <span>{content.leaderboard_rank_label}</span>
            <span>{content.leaderboard_name_label}</span>
            <span className="hidden sm:block sm:text-right">{content.leaderboard_score}</span>
            <span className="text-right">{content.exam_percentage_label}</span>
          </div>
          <div className="divide-y divide-border">
            {rest.map((entry) => (
              <div
                key={entry.rank}
                className="grid grid-cols-[3rem_1fr_5rem] items-center gap-3 px-5 py-3 sm:grid-cols-[3rem_1fr_6rem_5rem]"
              >
                <span className="font-mono text-sm text-muted-foreground">{formatNumber(entry.rank)}</span>
                <span className="font-bengali text-sm font-medium">{entry.name}</span>
                <span className="hidden font-mono text-sm text-muted-foreground sm:block sm:text-right">
                  {formatNumber(entry.score)}/{formatNumber(entry.total)}
                </span>
                <span className="text-right font-mono text-sm font-semibold text-primary">
                  {Math.round((entry.score / entry.total) * 100)}%
                </span>
              </div>
            ))}
          </div>
        </div>
        )}

        <p className="mt-8 text-center font-bengali text-xs text-muted-foreground">{content.footer_copyright}</p>
      </div>

      <LeaderboardRankBar overrideRank={myEntry?.rank} />
    </main>
  );
}
