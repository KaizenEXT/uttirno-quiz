"use client";

import { Dialog } from "@base-ui/react/dialog";
import { ArrowRight } from "lucide-react";
import { PiWarningCircle } from "react-icons/pi";
import { useRouter } from "next/navigation";
import { cloneElement, useEffect, useState } from "react";

import { content } from "@/constants/content";
import { buttonVariants } from "@/components/ui/button";
import { getOrCreateExamSessionId } from "@/lib/exam-session";
import { getMetaLeadId } from "@/lib/meta-lead";
import { loadAttempt, loadAttemptResult, loadLastAttemptId, saveAttempt } from "@/lib/attempt-session";
import { ApiError, getActiveCampaign, startAttempt } from "@/lib/api";
import { cn } from "@/lib/utils";

type ExamRulesDialogProps = {
  children: React.ReactElement;
  /** Base UI's Dialog.Trigger assumes its `render` target is a real `<button>` by
      default (for the keyboard/type=button semantics that come free on one). Most
      callers here pass the shared `<Button>` component, which is one — but
      app/page.tsx's hero CTA passes a styled `<Link>` (an `<a>`), so that one caller
      needs to opt out explicitly rather than the warning being suppressed for
      everyone. */
  nativeButton?: boolean;
};

export default function ExamRulesDialog({ children, nativeButton = true }: ExamRulesDialogProps) {
  const router = useRouter();
  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Real question count/duration for the stat grid below — content.ts's
  // hero_card_question_count/hero_card_duration are shown only until this resolves (or
  // if the fetch fails), same fallback approach as app/page.tsx's own hero card. This
  // dialog is opened from three different places (navbar, hero, the leaderboard's rank
  // bar), so it fetches its own copy rather than relying on one parent to pass it down.
  const [campaignStats, setCampaignStats] = useState<{ questionCount: number; durationMinutes: number } | null>(null);
  // Set only when this browser already has a SUBMITTED result cached locally (not just
  // a started-but-abandoned attempt) — see lib/attempt-session.ts. When set, this
  // button skips the whole "start exam" flow entirely (no point re-opening the rules
  // dialog for an exam already finished) and goes straight to the result screen
  // (/exams shows the saved result with UNO's analysis) instead.
  const [completedAttemptId, setCompletedAttemptId] = useState<string | null>(null);
  // Set when this browser has an attempt that was started but never submitted — the
  // actual bug this pair of states was added for: a visitor who left mid-exam and came
  // back was seeing a brand new attempt instead of resuming this one. Checked
  // separately from completedAttemptId (mutually exclusive — an attempt is either
  // submitted or it isn't) so the button can send them to the right place: /exams to
  // keep answering, not /share to see a result that doesn't exist yet.
  const [resumeAttemptId, setResumeAttemptId] = useState<string | null>(null);

  useEffect(() => {
    const id = loadLastAttemptId();
    if (!id) return;
    if (loadAttemptResult(id)) {
      setCompletedAttemptId(id);
    } else if (loadAttempt(id)) {
      setResumeAttemptId(id);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    getActiveCampaign()
      .then((campaign) => {
        if (!cancelled) {
          setCampaignStats({
            questionCount: campaign.questionCount,
            durationMinutes: Math.round(campaign.totalSeconds / 60),
          });
        }
      })
      .catch(() => {
        // Fallback to content.ts's static values stays in place — see render below.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // The attemptId the server hands back on a successful start becomes the sessionId
  // every other screen (exams/claim-reward/share) reads from the URL — one real id
  // instead of a locally-generated uuid that the server never knew about. The
  // sessionStorage device id (getOrCreateExamSessionId) still exists as the
  // attempt-uniqueness fallback the server's gate expects (see AttemptContext).
  const startExam = async () => {
    if (isStarting) {
      return;
    }

    setIsStarting(true);
    setError(null);
    try {
      const deviceId = getOrCreateExamSessionId();
      const metaLeadId = getMetaLeadId();
      const campaign = await getActiveCampaign();
      const attempt = await startAttempt(campaign.slug, { deviceId, metaLeadId: metaLeadId ?? undefined });
      saveAttempt(attempt);
      router.push(`/exams?sessionId=${encodeURIComponent(attempt.attemptId)}`);
    } catch (caught) {
      // A 409 with an attemptId means this visitor already has one for this campaign
      // (the three-tier uniqueness gate — see server/src/routes/quiz-funnel.ts). The
      // useEffect above already handles this for a browser with a local cache — this
      // branch is the fallback for when it doesn't (cache cleared but the cookie
      // deviceId/ipHash still matched server-side). Best effort without a "fetch
      // attempt by id" endpoint: send them to /exams, which resumes if a local draft
      // exists, or shows a plain "start over" message if not — either way, not the
      // dead-end error this used to be.
      if (caught instanceof ApiError && caught.status === 409 && caught.attemptId) {
        router.push(`/exams?sessionId=${encodeURIComponent(caught.attemptId)}`);
        return;
      }
      setError(
        caught instanceof ApiError && caught.message
          ? caught.message
          : content.exam_start_failed,
      );
      setIsStarting(false);
    }
  };

  if (completedAttemptId) {
    // Re-uses whichever element the caller passed in (a styled <Link> on the hero, a
    // <Button> in the navbar) so it keeps that exact look — only the click behavior and
    // label change, via cloneElement, instead of every caller needing its own
    // already-done variant.
    return cloneElement(
      children,
      {
        onClick: (event: React.MouseEvent) => {
          event.preventDefault();
          // The result screen (score, UNO's analysis, then claim/share), not /share.
          router.push(`/exams?sessionId=${encodeURIComponent(completedAttemptId)}`);
        },
      } as React.HTMLAttributes<HTMLElement>,
      <>
        {content.hero_cta_completed}
        <ArrowRight aria-hidden="true" className="size-4" />
      </>,
    );
  }

  if (resumeAttemptId) {
    return cloneElement(
      children,
      {
        onClick: (event: React.MouseEvent) => {
          event.preventDefault();
          router.push(`/exams?sessionId=${encodeURIComponent(resumeAttemptId)}`);
        },
      } as React.HTMLAttributes<HTMLElement>,
      <>
        {content.hero_cta_resume}
        <ArrowRight aria-hidden="true" className="size-4" />
      </>,
    );
  }

  return (
    <Dialog.Root>
      <Dialog.Trigger render={children} nativeButton={nativeButton} />
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50  backdrop-blur-md transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <Dialog.Popup className="max-h-[min(760px,calc(100vh-2rem))] w-full max-w-lg overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-[1.5rem] border border-border bg-card p-6 text-card-foreground shadow-2xl outline-none sm:p-8">
            <div className="flex items-start justify-between gap-5">
              <div>
                <Dialog.Title className="font-bengali text-xl font-semibold tracking-tight sm:text-2xl">
                  {content.exam_rules_title}
                </Dialog.Title>
                <Dialog.Description className="mt-2 font-bengali text-sm leading-7 text-muted-foreground">
                  {content.exam_rules_description}
                </Dialog.Description>
              </div>
              <Dialog.Close
                aria-label="Close exam rules"
                className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition hover:bg-secondary hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span aria-hidden="true" className="text-xl leading-none">×</span>
              </Dialog.Close>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-border bg-secondary/50 p-4">
                <p className="font-mono text-2xl font-semibold text-foreground">
                  {campaignStats ? campaignStats.questionCount.toLocaleString("bn-BD") : content.hero_card_question_count}
                </p>
                <p className="font-bengali text-xs text-muted-foreground">{content.hero_card_questions}</p>
              </div>
              <div className="rounded-xl border border-border bg-secondary/50 p-4">
                <p className="font-mono text-2xl font-semibold text-foreground">
                  {campaignStats ? campaignStats.durationMinutes.toLocaleString("bn-BD") : content.hero_card_duration}
                </p>
                <p className="font-bengali text-xs text-muted-foreground">{content.hero_card_minutes}</p>
              </div>
            </div>

            <div className="relative mt-5 space-y-5 pl-1">
              <div aria-hidden="true" className="absolute bottom-5 left-[1.15rem] top-5 w-px bg-border" />
              {content.exam_rules.map((rule, index) => (
                <div key={rule} className="relative flex gap-4">
                  <div className="relative z-10 flex size-9 shrink-0 items-center justify-center rounded-full border-4 border-card bg-primary font-mono text-xs font-semibold text-primary-foreground shadow-[0_0_0_1px_var(--border)]">
                    {String(index + 1).padStart(2, "0")}
                  </div>
                  <div className="flex-1 pr-2">
                    <p className="font-bengali text-sm leading-5 text-muted-foreground">{rule}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex gap-3 rounded-xl border border-accent/30 bg-accent/10 p-4">
              <PiWarningCircle aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent" />
              <p className="font-bengali text-sm leading-7 text-foreground">{content.exam_rules_warning}</p>
            </div>

            {error && (
              <p role="alert" className="mt-4 font-bengali text-sm text-destructive">
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={startExam}
              disabled={isStarting}
              className={cn(buttonVariants({ size: "lg" }), "mt-6 w-full rounded-full font-bengali")}
            >
              {isStarting ? content.exam_starting : content.exam_rules_continue}
              <ArrowRight aria-hidden="true" />
            </button>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
