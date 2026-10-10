"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { PiLightbulb } from "react-icons/pi";

import { content } from "@/constants/content";
import { cn } from "@/lib/utils";
import { getAnalysis, type SubjectStat, type SubjectVerdict, type UnoAnalysis } from "@/lib/api";
import type { UnoMood } from "@/components/uno-mascot";

// Rive only runs in the browser, and only this screen needs it — keep it out of the
// exam page's first load.
const UnoMascot = dynamic(() => import("@/components/uno-mascot"), { ssr: false });

/** How long UNO "talks" once its advice appears. */
const TALK_MS = 3500;
/** Score at or above which UNO opens with a "correct" cheer instead of a wave. */
const CHEER_SCORE = 60;

const VERDICT_STYLE: Record<SubjectVerdict, { bar: string; chip: string }> = {
  strong: { bar: "bg-emerald-500", chip: "bg-emerald-500/15 text-emerald-400" },
  weak: { bar: "bg-destructive", chip: "bg-destructive/15 text-destructive" },
  ok: { bar: "bg-primary", chip: "bg-primary/15 text-primary" },
};

const formatNumber = (value: number) => value.toLocaleString("bn-BD");

type Status = "loading" | "ready" | "failed";

interface UnoAnalysisProps {
  attemptId: string;
  claimToken: string | undefined;
  score: number;
  /** From the submit result — shown at once, before the advice arrives. */
  subjects: SubjectStat[];
  /** Outer styling — the caller decides whether this sits in a card or a column. */
  className?: string;
}

/**
 * UNO's take on a submitted attempt: the mascot reacts to the score, the per-subject
 * result shows strong and weak areas, and the advice (AI-written or template, decided
 * server-side) appears in UNO's speech bubble.
 */
export default function UnoAnalysisPanel({ attemptId, claimToken, score, subjects, className }: UnoAnalysisProps) {
  const [analysis, setAnalysis] = useState<UnoAnalysis | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [talking, setTalking] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getAnalysis(attemptId, claimToken)
      .then((result) => {
        if (cancelled) return;
        setAnalysis(result);
        setStatus("ready");
        setTalking(true);
      })
      .catch(() => {
        if (!cancelled) setStatus("failed");
      });
    return () => {
      cancelled = true;
    };
  }, [attemptId, claimToken]);

  useEffect(() => {
    if (!talking) return;
    const timer = window.setTimeout(() => setTalking(false), TALK_MS);
    return () => window.clearTimeout(timer);
  }, [talking]);

  const mood: UnoMood = analysis?.mood ?? "thinking";
  const shownSubjects = analysis?.subjects ?? subjects;
  const bubble = status === "ready" && analysis ? analysis.headlineBn : status === "failed" ? content.uno_failed : content.uno_thinking;

  return (
    <section className={cn("text-left", className)}>
      <div className="flex items-end gap-4">
        <UnoMascot
          mood={mood}
          talking={talking}
          reaction={score >= CHEER_SCORE ? "correct" : "wave"}
          label={content.uno_alt}
          className="h-28 w-[88px] shrink-0"
        />
        <p
          aria-live="polite"
          className={cn(
            "relative mb-4 flex-1 rounded-2xl rounded-bl-sm border border-border bg-card px-4 py-3 font-bengali text-sm leading-6",
            status === "loading" && "animate-pulse text-muted-foreground",
          )}
        >
          {bubble}
        </p>
      </div>

      {/* Stacked on phones; subjects and advice side by side on large screens so the
          whole result fits one screen. */}
      <div className="mt-6 grid gap-6 xl:grid-cols-2 xl:gap-8">
        {shownSubjects.length > 0 && <SubjectBars subjects={shownSubjects} />}

        {status === "ready" && analysis && (
          <div>
            <h3 className="font-bengali text-sm font-semibold text-foreground">{content.uno_tips_title}</h3>
            <ul className="mt-3 space-y-2.5">
              {analysis.tipsBn.map((tip) => (
                <li key={tip} className="flex gap-2.5 font-bengali text-sm leading-6 text-muted-foreground">
                  <PiLightbulb aria-hidden="true" className="mt-1 size-4 shrink-0 text-primary" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

function SubjectBars({ subjects }: { subjects: SubjectStat[] }) {
  return (
    <div>
      <h3 className="font-bengali text-sm font-semibold text-foreground">{content.uno_subjects_title}</h3>
      <ul className="mt-3 space-y-3">
        {subjects.map((s) => {
          const style = VERDICT_STYLE[s.verdict];
          const percent = s.total === 0 ? 0 : Math.round((s.correct / s.total) * 100);
          return (
            <li key={s.subjectId}>
              <div className="flex items-center justify-between gap-3 font-bengali text-sm">
                <span className="min-w-0 text-foreground">{s.nameBn}</span>
                <span className="flex shrink-0 items-center gap-2">
                  <span className="font-mono text-xs text-muted-foreground">
                    {formatNumber(s.correct)}/{formatNumber(s.total)}
                  </span>
                  <span className={cn("whitespace-nowrap rounded-full px-2 py-0.5 text-xs", style.chip)}>
                    {content.uno_verdict[s.verdict]}
                  </span>
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-border" aria-hidden="true">
                <div className={cn("h-full rounded-full", style.bar)} style={{ width: `${percent}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
