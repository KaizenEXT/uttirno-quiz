"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Gift, Send } from "lucide-react";

import { content } from "@/constants/content";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ApiError, captureLead } from "@/lib/api";
import { loadAttempt } from "@/lib/attempt-session";

type ClaimRewardFormProps = {
  sessionId?: string;
};

const rewardClaimKey = (sessionId: string) => `uttirno:reward-claim:${sessionId}`;
const REDIRECT_DELAY_MS = 1400;

export default function ClaimRewardForm({ sessionId }: ClaimRewardFormProps) {
  const router = useRouter();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [ageRange, setAgeRange] = useState("");
  const [isCheckingExistingClaim, setIsCheckingExistingClaim] = useState(true);

  // sessionId is the real attemptId the server issued (see exam-rules-dialog.tsx) — a
  // nanoid, not the old locally-generated "uttirno-<uuid>" string, so the only thing
  // checkable client-side is that one was actually passed in the URL. Whether it's a
  // real, still-open attempt is validated by the captureLead call itself.
  const hasValidSession = Boolean(sessionId);

  useEffect(() => {
    if (!hasValidSession || !sessionId) {
      setIsCheckingExistingClaim(false);
      return;
    }

    const alreadyClaimed = sessionStorage.getItem(rewardClaimKey(sessionId)) !== null;
    if (alreadyClaimed) {
      router.replace(`/share?sessionId=${encodeURIComponent(sessionId)}`);
      return;
    }

    setIsCheckingExistingClaim(false);
  }, [hasValidSession, sessionId, router]);

  useEffect(() => {
    if (!isSubmitted || !sessionId) {
      return;
    }

    const redirectTimer = window.setTimeout(() => {
      router.push(`/share?sessionId=${encodeURIComponent(sessionId)}`);
    }, REDIRECT_DELAY_MS);

    return () => window.clearTimeout(redirectTimer);
  }, [isSubmitted, router, sessionId]);

  const submitClaim = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!hasValidSession || !sessionId || isSubmitting) {
      setHasError(true);
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "");
    const phone = String(formData.get("phone") ?? "");
    const email = String(formData.get("email") ?? "");
    const age = String(formData.get("age") ?? "");

    try {
      // The token saved when this browser started the attempt — without it the server
      // refuses the claim, so a leaked attemptId can't be claimed by someone else.
      await captureLead(sessionId, { name, phone, email, ageRange: age }, loadAttempt(sessionId)?.claimToken);
      sessionStorage.setItem(
        rewardClaimKey(sessionId),
        JSON.stringify({ name, phone, email, age, submittedAt: Date.now() }),
      );
      setIsSubmitted(true);
    } catch (caught) {
      setHasError(true);
      setErrorMessage(
        caught instanceof ApiError && caught.message ? caught.message : content.claim_reward_failed,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isCheckingExistingClaim) {
    return null;
  }

  if (!hasValidSession) {
    return (
      <div className="w-full max-w-lg rounded-[2rem] border border-border bg-card p-8 text-center shadow-xl sm:p-12">
        <Gift className="mx-auto size-14 text-accent" />
        <p className="mt-6 font-bengali text-base leading-7 text-muted-foreground">
          {content.claim_reward_invalid_session}
        </p>
        <Link
          href="/"
          className={cn(
            buttonVariants({ size: "lg" }),
            "mt-8 w-full rounded-full font-bengali",
          )}
        >
          {content.claim_reward_back_home}
        </Link>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="w-full max-w-lg rounded-[2rem] border border-border bg-card p-8 text-center shadow-xl sm:p-12">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary">
          <CheckCircle2 className="size-9" />
        </div>
        <h1 className="mt-6 font-bengali text-2xl font-semibold sm:text-3xl">
          {content.claim_reward_success_title}
        </h1>
        <p className="mt-3 font-bengali text-sm leading-7 text-muted-foreground">
          {content.claim_reward_success_description}
        </p>
        <div className="mt-8 flex items-center justify-center gap-2 font-bengali text-xs text-muted-foreground">
          <span className="size-1.5 animate-ping rounded-full bg-primary" />
          {content.claim_reward_redirecting}
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={submitClaim}
      className="w-full max-w-xl rounded-[2rem] border border-border bg-card p-6 shadow-xl sm:p-10"
    >
      <div className="flex w-full flex-col items-center justify-center text-center">
         <div className="flex size-12 items-center justify-center rounded-xl bg-accent/15 text-accent animate-pulse">
        <Gift aria-hidden="true" className="size-6" />
      </div>
      <h1 className="mt-4 font-bengali text-xl font-semibold sm:text-2xl">
        {content.claim_reward_title}
      </h1>
      <p className="mt-2 font-bengali text-sm leading-5 text-muted-foreground">
        {content.claim_reward_description}
      </p>
     </div>

      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <label className="relative block">
          <input
            name="name"
            type="text"
            required
            autoComplete="name"
            placeholder=" "
            className="peer h-12 w-full rounded-lg border border-input bg-background px-3 pt-3 font-bengali text-sm outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/20"
          />
          <span className="pointer-events-none absolute left-3 top-0 bg-background px-1 font-bengali text-xs text-muted-foreground transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-sm peer-focus:top-0 peer-focus:translate-y-0 peer-focus:text-xs peer-focus:text-primary">
            {content.claim_reward_name}
          </span>
        </label>

        <label className="relative block">
          <input
            name="phone"
            type="tel"
            required
            inputMode="tel"
            autoComplete="tel"
            placeholder=" "
            className="peer h-12 w-full rounded-lg border border-input bg-background px-3 pt-3 font-mono text-sm outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/20"
          />
          <span className="pointer-events-none absolute left-3 top-0 bg-background px-1 font-bengali text-xs text-muted-foreground transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-sm peer-focus:top-0 peer-focus:translate-y-0 peer-focus:text-xs peer-focus:text-primary">
            {content.claim_reward_phone}
          </span>
        </label>

        <label className="relative block">
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder=" "
            className="peer h-12 w-full rounded-lg border border-input bg-background px-3 pt-3 font-mono text-sm outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/20"
          />
          <span className="pointer-events-none absolute left-3 top-0 bg-background px-1 font-bengali text-xs text-muted-foreground transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-sm peer-focus:top-0 peer-focus:translate-y-0 peer-focus:text-xs peer-focus:text-primary">
            {content.claim_reward_email}
          </span>
        </label>

        <label className="relative block">
          <select
            name="age"
            required
            value={ageRange}
            onChange={(event) => setAgeRange(event.target.value)}
            className="h-12 w-full rounded-lg border border-input bg-background px-3 pt-3 font-bengali text-sm outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/20"
          >
            <option value="" disabled />
            {content.claim_reward_age_options.map((range) => (
              <option key={range.value} value={range.value}>{range.labelBn}</option>
            ))}
          </select>
          <span className={cn(
            "pointer-events-none absolute left-3 bg-background px-1 font-bengali text-muted-foreground transition-all",
            ageRange ? "top-0 text-xs text-primary" : "top-1/2 -translate-y-1/2 text-sm",
          )}>
            {content.claim_reward_age}
          </span>
        </label>
      </div>

      {hasError && (
        <p role="alert" className="mt-5 font-bengali text-sm text-destructive">
          {errorMessage ?? content.claim_reward_invalid_session}
        </p>
      )}

      <Button type="submit" size="lg" disabled={isSubmitting} className="mt-8 w-full rounded-full font-bengali">
        <Send aria-hidden="true" />
        {content.claim_reward_submit}
      </Button>
    </form>
  );
}
