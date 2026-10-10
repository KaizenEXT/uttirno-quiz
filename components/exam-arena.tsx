"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Gift,
  SkipForward,
} from "lucide-react";

import { content } from "@/constants/content";
import { Button, buttonVariants } from "@/components/ui/button";
import ThemeLogo from "@/components/theme-logo";
import { cn } from "@/lib/utils";
import { ApiError, submitAttempt, submitAttemptBeacon, type Question } from "@/lib/api";
import { loadAttempt, loadAttemptResult, saveAttemptResult } from "@/lib/attempt-session";
import { formatRankMessage } from "@/lib/rank-message";
import UnoAnalysisPanel from "@/components/uno-analysis";

const draftKey = (attemptId: string) => `uttirno:exam-draft:${attemptId}`;
const rewardClaimKey = (attemptId: string) => `uttirno:reward-claim:${attemptId}`;
const OPTION_KEYS = ["A", "B", "C", "D"] as const;
type OptionKey = (typeof OPTION_KEYS)[number];

function optionText(question: Question, key: OptionKey): string {
  return { A: question.optionA, B: question.optionB, C: question.optionC, D: question.optionD }[key];
}

function optionImage(question: Question, key: OptionKey): string | null {
  return {
    A: question.optionAImageUrl, B: question.optionBImageUrl,
    C: question.optionCImageUrl, D: question.optionDImageUrl,
  }[key];
}

function hasClaimedReward(attemptId: string): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(rewardClaimKey(attemptId)) !== null;
}

type ExamArenaProps = {
  sessionId: string;
};

type AutoSubmitReason = "timeout" | "tab" | null;

type ExamDraft = {
  currentIndex: number;
  answers: Record<string, OptionKey>;
  skippedIds?: string[];
};

function getSavedDraft(attemptId: string, questionCount: number): ExamDraft | null {
  if (typeof window === "undefined") return null;
  const saved = localStorage.getItem(draftKey(attemptId));
  if (!saved) return null;
  try {
    const parsed = JSON.parse(saved) as ExamDraft;
    if (typeof parsed.currentIndex !== "number" || typeof parsed.answers !== "object" || parsed.answers === null) {
      return null;
    }
    return {
      currentIndex: Math.min(Math.max(parsed.currentIndex, 0), questionCount - 1),
      answers: parsed.answers,
      skippedIds: Array.isArray(parsed.skippedIds) ? parsed.skippedIds : [],
    };
  } catch {
    localStorage.removeItem(draftKey(attemptId));
    return null;
  }
}

/** Seconds left, derived from the wall clock against the server's `startedAt` rather
    than a decrementing local counter — a phone that sleeps mid-exam stops firing
    timers, so a plain countdown would resume where it paused and hand the visitor free
    minutes the server (the actual authority on elapsed time at submit) will not honour. */
function useServerCountdown(startedAt: string, totalSeconds: number, isSubmitted: boolean): number {
  const compute = useCallback(
    () => Math.max(0, totalSeconds - Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000)),
    [startedAt, totalSeconds],
  );
  const [remaining, setRemaining] = useState(compute);

  useEffect(() => {
    if (isSubmitted) return;
    const id = window.setInterval(() => setRemaining(compute()), 500);
    return () => window.clearInterval(id);
  }, [compute, isSubmitted]);

  return remaining;
}

export default function ExamArena({ sessionId: attemptId }: ExamArenaProps) {
  const attempt = loadAttempt(attemptId);
  const savedResult = attempt ? loadAttemptResult(attemptId) : null;
  const savedDraft = attempt ? getSavedDraft(attemptId, attempt.questions.length) : null;

  const [currentIndex, setCurrentIndex] = useState(savedDraft?.currentIndex ?? 0);
  const [answers, setAnswers] = useState<Record<string, OptionKey>>(savedDraft?.answers ?? {});
  const [isSubmitted, setIsSubmitted] = useState(savedResult !== null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(savedResult);
  const [autoSubmitReason, setAutoSubmitReason] = useState<AutoSubmitReason>(null);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [skippedIds, setSkippedIds] = useState<string[]>(savedDraft?.skippedIds ?? []);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const answersRef = useRef(answers);
  const submittingRef = useRef(false);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  const questions = attempt?.questions ?? [];
  // Proof this browser started the attempt; the server refuses a submit without it.
  const claimToken = attempt?.claimToken;
  const totalQuestions = questions.length;
  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const visitedCount = new Set([...skippedIds, ...Object.keys(answers)]).size;
  const hasSelectedAnswer = currentQuestion ? answers[currentQuestion.id] !== undefined : false;
  const allQuestionsAnswered = answeredCount === totalQuestions;
  const timeLeft = useServerCountdown(attempt?.startedAt ?? new Date().toISOString(), attempt?.totalSeconds ?? 0, isSubmitted);
  const formattedTime = `${String(Math.floor(timeLeft / 60)).padStart(2, "0")}:${String(timeLeft % 60).padStart(2, "0")}`;
  const formatNumber = (value: number) => value.toLocaleString("bn-BD");

  const selectAnswer = (key: OptionKey) => {
    if (!currentQuestion) return;
    const nextAnswers = { ...answers, [currentQuestion.id]: key };
    setAnswers(nextAnswers);
    localStorage.setItem(draftKey(attemptId), JSON.stringify({ currentIndex, answers: nextAnswers, skippedIds }));
  };

  const finishExam = useCallback(async (reason: AutoSubmitReason = null) => {
    if (submittingRef.current || isSubmitted) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);

    const payload = questions.map((q) => ({ questionId: q.id, selected: answersRef.current[q.id] ?? null }));
    try {
      const outcome = await submitAttempt(attemptId, payload, claimToken);
      saveAttemptResult(attemptId, outcome);
      setResult(outcome);
      setAutoSubmitReason(reason);
      setIsSubmitted(true);
      localStorage.removeItem(draftKey(attemptId));
    } catch (caught) {
      submittingRef.current = false;
      setSubmitError(
        caught instanceof ApiError && caught.message ? caught.message : content.exam_submit_failed,
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [attemptId, claimToken, isSubmitted, questions]);

  useEffect(() => {
    if (!isSubmitted && attempt) {
      localStorage.setItem(draftKey(attemptId), JSON.stringify({ currentIndex, answers, skippedIds }));
    }
  }, [answers, attempt, attemptId, currentIndex, isSubmitted, skippedIds]);

  useEffect(() => {
    if (isSubmitted || !attempt) return;
    if (timeLeft <= 0) {
      void finishExam("timeout");
    }
  }, [attempt, finishExam, isSubmitted, timeLeft]);

  useEffect(() => {
    if (isSubmitted || !attempt) return;

    const preventRestrictedAction = (event: Event) => event.preventDefault();
    const preventRestrictedShortcut = (event: KeyboardEvent) => {
      if (
        event.key === "PrintScreen" ||
        ((event.ctrlKey || event.metaKey) && ["c", "v", "x", "s", "p"].includes(event.key.toLowerCase()))
      ) {
        event.preventDefault();
      }
    };
    const handleVisibilityChange = () => {
      if (document.hidden) void finishExam("tab");
    };
    const handleWindowBlur = () => void finishExam("tab");
    const handlePageHide = () => {
      // Best-effort: a normal fetch (finishExam's submitAttempt) can be silently
      // cancelled mid-flight once real unload starts — sendBeacon survives it.
      const payload = questions.map((q) => ({ questionId: q.id, selected: answersRef.current[q.id] ?? null }));
      submitAttemptBeacon(attemptId, payload, claimToken);
    };

    document.addEventListener("contextmenu", preventRestrictedAction);
    document.addEventListener("copy", preventRestrictedAction);
    document.addEventListener("cut", preventRestrictedAction);
    document.addEventListener("paste", preventRestrictedAction);
    document.addEventListener("dragstart", preventRestrictedAction);
    document.addEventListener("selectstart", preventRestrictedAction);
    document.addEventListener("keydown", preventRestrictedShortcut);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);
    window.addEventListener("pagehide", handlePageHide);

    return () => {
      document.removeEventListener("contextmenu", preventRestrictedAction);
      document.removeEventListener("copy", preventRestrictedAction);
      document.removeEventListener("cut", preventRestrictedAction);
      document.removeEventListener("paste", preventRestrictedAction);
      document.removeEventListener("dragstart", preventRestrictedAction);
      document.removeEventListener("selectstart", preventRestrictedAction);
      document.removeEventListener("keydown", preventRestrictedShortcut);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
      window.removeEventListener("pagehide", handlePageHide);
    };
  }, [attempt, attemptId, claimToken, finishExam, isSubmitted, questions]);

  if (!attempt) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center text-foreground">
        <p className="font-bengali text-muted-foreground">{content.exam_session_invalid}</p>
        <Link href="/" className="font-bengali text-sm text-primary underline-offset-4 hover:underline">
          {content.exam_return_home}
        </Link>
      </main>
    );
  }

  if (isSubmitted && result) {
    const scorePercentage = result.score;
    const resultRankMessage = formatRankMessage(result);
    const claimHref = `${hasClaimedReward(attemptId) ? "/share" : "/claim-reward"}?sessionId=${encodeURIComponent(attemptId)}`;

    return (
      // Phones: one stacked card. Large screens: one screen, two columns — the score and
      // the claim button on the left, UNO's analysis on the right.
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-8 text-foreground sm:px-6 lg:py-6">
        <div className="grid w-full max-w-lg overflow-hidden rounded-[2rem] border border-border bg-card shadow-xl lg:max-w-6xl lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="flex flex-col justify-center p-8 text-center sm:p-10 lg:p-12">
          <CheckCircle2 className="mx-auto size-14 text-primary" />
          <h1 className="mt-6 font-bengali text-3xl font-semibold sm:text-4xl">
            {content.exam_submitted_title}
          </h1>
          <p className="mt-3 font-bengali text-sm leading-7 text-muted-foreground">
            {autoSubmitReason === "tab" ? content.exam_tab_violation : content.exam_submitted_description}
          </p>
          <div className="mt-8 grid gap-6 rounded-2xl border border-border bg-secondary/50 p-6 sm:grid-cols-[auto_1fr] sm:items-center sm:text-left lg:grid-cols-1 lg:text-center xl:grid-cols-[auto_1fr] xl:text-left">
            <div
              aria-label={`${scorePercentage}% ${content.exam_percentage_label}`}
              className="relative mx-auto flex size-32 shrink-0 items-center justify-center rounded-full sm:mx-0 lg:mx-auto xl:mx-0"
              style={{
                backgroundImage: `conic-gradient(from -90deg, var(--primary) 0 ${scorePercentage}%, var(--secondary) ${scorePercentage}% 100%)`,
              }}
            >
              <div className="flex size-24 flex-col items-center justify-center rounded-full bg-card">
                <p className="font-mono text-3xl font-semibold text-primary">{scorePercentage}%</p>
                <p className="font-bengali text-xs text-muted-foreground">{content.exam_percentage_label}</p>
              </div>
            </div>
            <div>
              <p className="font-bengali text-sm text-muted-foreground">{content.exam_score_label}</p>
              <p className="mt-2 font-mono text-2xl font-semibold text-foreground">
                {formatNumber(result.correctCount)} / {formatNumber(result.totalCount)}
              </p>
              <p className="mt-3 font-bengali text-sm font-medium text-primary">{resultRankMessage}</p>
            </div>
          </div>
          <ClaimPrizeLink href={claimHref} className="mt-8 hidden lg:inline-flex" />
        </div>
        <UnoAnalysisPanel
          attemptId={attemptId}
          claimToken={claimToken}
          score={result.score}
          subjects={result.subjects ?? []}
          className="border-t border-border bg-secondary/40 p-6 sm:p-8 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto lg:border-l lg:border-t-0 lg:p-10"
        />
        {/* Phones: the button comes after UNO's analysis, at the end of the card. */}
        <div className="bg-secondary/40 px-6 pb-8 sm:px-8 lg:hidden">
          <ClaimPrizeLink href={claimHref} />
        </div>
        </div>
      </main>
    );
  }

  if (!currentQuestion) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center text-foreground">
        <p className="font-bengali text-muted-foreground">{content.exam_session_invalid}</p>
        <Link href="/" className="font-bengali text-sm text-primary underline-offset-4 hover:underline">
          {content.exam_return_home}
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-4 px-6 py-4">
          <ThemeLogo alt={content.app_name} className="h-8" />
          <div className="flex items-center gap-3 rounded-full border border-accent/30 bg-accent/10 px-4 py-2 font-mono text-xs font-semibold text-accent">
            <Clock3 aria-hidden="true" className="size-3.5" />
            {formattedTime}
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-4xl px-6 py-4">
        <div className="w-full flex flex-col gap-1">
          <div className="w-full flex items-center justify-between">
            <p className="font-mono text-xl font-semibold">{formatNumber(visitedCount)}</p>
            <p className="font-mono text-xl font-semibold"> {formatNumber(totalQuestions)}</p>
          </div>
          <div
            className="h-1.5 overflow-hidden rounded-full bg-secondary"
            aria-label={`${visitedCount} of ${totalQuestions} questions progressed`}
          >
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${(visitedCount / totalQuestions) * 100}%` }}
            />
          </div>
        </div>

        <section className="mt-6">
          <div className="rounded-[2rem] border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase bg-primary/10 px-2 py-0.5 rounded-full">
                প্রশ্ন {currentIndex + 1}
              </span>
            </div>
            <h2 className="mt-3 font-bengali text-lg lg:text-xl font-semibold leading-relaxed">
              {currentQuestion.questionBn}
            </h2>
            {currentQuestion.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element -- static export, no optimizer
              <img src={currentQuestion.imageUrl} alt="" className="mt-4 w-full rounded-xl border border-border" />
            )}

            <div className="mt-4 grid gap-3">
              {OPTION_KEYS.map((key) => {
                const isSelected = answers[currentQuestion.id] === key;
                const text = optionText(currentQuestion, key);
                const image = optionImage(currentQuestion, key);
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={hasSelectedAnswer}
                    aria-pressed={isSelected}
                    data-selected={isSelected}
                    onClick={() => selectAnswer(key)}
                    className={cn(
                      "flex items-start gap-4 rounded-xl border p-2 text-left transition focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-100",
                      isSelected
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-background hover:bg-secondary",
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border font-mono text-sm",
                        isSelected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border text-muted-foreground",
                      )}
                    >
                      {content.exam_option_labels[OPTION_KEYS.indexOf(key)]}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="font-bengali text-base">{text}</span>
                      {image && (
                        // eslint-disable-next-line @next/next/no-img-element -- static export, no optimizer
                        <img src={image} alt="" className="mt-2 w-full rounded-lg" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {submitError && (
              <p role="alert" className="mt-4 font-bengali text-sm text-destructive">
                {submitError}
              </p>
            )}

            <div className="mt-10 grid grid-cols-[20%_20%_50%] items-center justify-between gap-2 border-t border-border pt-6">
              <Button
                type="button"
                variant="outline"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((index) => index - 1)}
                className="w-full px-2 font-bengali"
              >
                <ChevronLeft aria-hidden="true" />
                {content.exam_previous}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={currentIndex === totalQuestions - 1}
                onClick={() => {
                  if (!hasSelectedAnswer) {
                    setSkippedIds((previous) =>
                      previous.includes(currentQuestion.id) ? previous : [...previous, currentQuestion.id],
                    );
                  }
                  setCurrentIndex((index) => index + 1);
                }}
                className="w-full px-2 font-bengali"
              >
                <SkipForward aria-hidden="true" />
                {content.exam_skip}
              </Button>
              {currentIndex < totalQuestions - 1 ? (
                <Button
                  type="button"
                  disabled={!hasSelectedAnswer}
                  onClick={() => setCurrentIndex((index) => index + 1)}
                  className="w-full px-2 font-bengali"
                >
                  {content.exam_next}
                  <ChevronRight aria-hidden="true" />
                </Button>
              ) : (
                <Button
                  type="button"
                  disabled={!allQuestionsAnswered || isSubmitting}
                  onClick={() => setShowSubmitConfirm(true)}
                  className="w-full px-2 font-bengali"
                >
                  {content.exam_submit}
                  <ChevronRight aria-hidden="true" />
                </Button>
              )}
            </div>
          </div>
        </section>

        {showSubmitConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/75 px-6 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl">
              <h2 className="font-bengali text-xl font-semibold">{content.exam_submit_confirm_title}</h2>
              <p className="mt-2 font-bengali text-sm leading-7 text-muted-foreground">
                {content.exam_submit_confirm_description}
              </p>
              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowSubmitConfirm(false)}
                  disabled={isSubmitting}
                  className="font-bengali"
                >
                  {content.exam_submit_cancel}
                </Button>
                <Button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    setShowSubmitConfirm(false);
                    void finishExam();
                  }}
                  className="font-bengali"
                >
                  {isSubmitting ? content.exam_submitting : content.exam_submit_confirm_action}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

function ClaimPrizeLink({ href, className }: { href: string; className?: string }) {
  return (
    <Link href={href} className={cn(buttonVariants({ size: "lg" }), "w-full rounded-full font-bengali", className)}>
      <Gift aria-hidden="true" />
      {content.exam_claim_prize}
    </Link>
  );
}
