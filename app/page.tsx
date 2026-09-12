import Link from "next/link";
import { PiArrowUpRight, PiCheckCircle, PiCrown } from "react-icons/pi";
import { MdExplore } from "react-icons/md";
import { LockKeyhole } from "lucide-react";

import { content } from "@/constants/content";
import { buttonVariants } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import { SITE_NAME, SITE_URL } from "@/lib/site-config";
import { getActiveCampaign } from "@/lib/api";
import Navbar from "@/components/landing/navbar";
import ScrollToTop from "@/components/landing/scroll-to-top";
import ThemeLogo from "@/components/theme-logo";
import ExamRulesDialog from "@/components/exam-rules-dialog";
import MetaLeadCapture from "@/components/meta-lead-capture";

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
  },
  {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: SITE_NAME,
    url: SITE_URL,
    description: content.hero_description,
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: content.faq_items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  },
];

type HomePageProps = {
  searchParams: Promise<{ lead_id?: string | string[] }>;
};

export default async function HomePage({ searchParams }: HomePageProps) {
  // Meta's Instant Form Thank-You-screen redirect carries the lead id here as
  // ?lead_id={{lead_id}} — see lib/meta-lead.ts for why it's cookied rather than just
  // read at click time.
  const params = await searchParams;
  const leadId = Array.isArray(params.lead_id) ? params.lead_id[0] : params.lead_id;

  // Real question count/duration from the active campaign, server-fetched (no client
  // loading flash) — content.ts's hero_card_question_count/hero_card_duration stay as
  // the fallback only if the API is unreachable, so the marketing page never hard-fails
  // on a backend hiccup.
  const campaign = await getActiveCampaign().catch(() => null);
  const questionCountDisplay = campaign
    ? campaign.questionCount.toLocaleString("bn-BD")
    : content.hero_card_question_count;
  const durationMinutesDisplay = campaign
    ? Math.round(campaign.totalSeconds / 60).toLocaleString("bn-BD")
    : content.hero_card_duration;

  return (
    <main id="top" className="relative overflow-hidden bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <Navbar />
      <ScrollToTop />
      <MetaLeadCapture leadId={leadId} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_8%,color-mix(in_oklch,var(--accent)_12%,transparent),transparent_24%),radial-gradient(circle_at_18%_28%,color-mix(in_oklch,var(--primary)_12%,transparent),transparent_30%),linear-gradient(to_right,color-mix(in_oklch,var(--border)_45%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklch,var(--border)_45%,transparent)_1px,transparent_1px)] bg-[size:auto,auto,4rem_4rem,4rem_4rem] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />

      <section className="relative z-10 mx-auto grid min-h-[min(820px,100vh)] w-full max-w-7xl items-center gap-14 px-6 pb-20 pt-32 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20 lg:px-10">
        <div className="max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm">
            <MdExplore aria-hidden="true" className="size-4 text-accent" />
            <span className="font-bengali">{content.hero_badge}</span>
          </div>
          <h1 className="font-bengali text-5xl font-semibold leading-[1.18] tracking-tight sm:text-7xl">
            {content.hero_tagline}
          </h1>
          <p className="mt-6 max-w-xl font-bengali text-base leading-8 text-muted-foreground sm:text-lg">
            {content.hero_description}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ExamRulesDialog nativeButton={false}>
              <Link href="#start" className={cn(buttonVariants({ size: "lg" }), "font-bengali rounded-full px-5")}>
                {content.hero_cta}
                <PiArrowUpRight aria-hidden="true" />
              </Link>
            </ExamRulesDialog>
            <Link href="#how-it-works" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "font-bengali rounded-full px-5")}>
              {content.hero_cta2}
            </Link>
          </div>
        </div>

        <div id="start" className="relative mx-auto w-full max-w-md scroll-mt-28">
          <div className="absolute -right-4 -top-5 size-20 rounded-full border border-accent/35 bg-accent/10 blur-[1px]" />
          <div className="relative rotate-[3deg] rounded-[2rem] border border-border bg-card p-5 shadow-[0_24px_80px_color-mix(in_oklch,var(--primary)_14%,transparent)]">
            <div className="rounded-[1.25rem] border border-dashed border-primary/35 bg-secondary/50 p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold tracking-[0.25em] text-muted-foreground uppercase">Mock Test / 01</span>
                <PiCrown aria-hidden="true" className="size-7 text-accent" />
              </div>
              <div className="mt-16">
                <p className="font-bengali text-sm text-primary">{content.hero_card_label}</p>
                <h2 className="mt-3 font-bengali text-3xl font-semibold leading-tight sm:text-4xl">{content.hero_card_title}</h2>
                <p className="mt-4 font-bengali text-sm leading-7 text-muted-foreground">{content.hero_card_description}</p>
              </div>
              <div className="mt-10 flex items-end justify-between border-t border-border pt-5">
                <div>
                  <p className="font-mono text-3xl font-semibold text-foreground">{questionCountDisplay}</p>
                  <p className="font-bengali text-xs text-muted-foreground">{content.hero_card_questions}</p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-3xl font-semibold text-foreground">{durationMinutesDisplay}</p>
                  <p className="font-bengali text-xs text-muted-foreground">{content.hero_card_minutes}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="relative z-10 mx-auto w-full max-w-7xl scroll-mt-20 px-6 py-20 lg:px-10">
        <div className="max-w-2xl">
          <p className="font-bengali text-sm font-medium text-primary">{content.rules_label}</p>
          <h2 className="mt-3 font-bengali text-3xl font-semibold tracking-tight sm:text-5xl">{content.rules_title}</h2>
          <p className="mt-4 max-w-xl font-bengali text-base leading-8 text-muted-foreground">{content.rules_description}</p>
        </div>
        <div className="relative mt-12 grid gap-5 md:grid-cols-3 md:gap-0">
          <div aria-hidden="true" className="absolute left-6 top-6 bottom-6 w-px bg-border md:left-1/6 md:right-1/6 md:top-6 md:bottom-auto md:h-px md:w-auto" />
          {content.rules_items.map((item, index) => (
            <article key={item.number} className="relative flex gap-5 md:block md:px-3">
              <div className="relative z-10 flex size-12 shrink-0 items-center justify-center rounded-full border-4 border-background bg-primary font-mono text-sm font-semibold text-primary-foreground shadow-[0_0_0_1px_var(--border)] md:mx-auto">
                {item.number}
              </div>
              <div className={cn("mt-0 flex-1 rounded-[1.5rem] border border-border bg-card p-6 shadow-sm transition-transform hover:-translate-y-1 md:mt-6", index % 2 === 1 && "md:translate-y-5 md:hover:translate-y-4")}>
                <div className="mb-5 h-1 w-12 rounded-full bg-accent" />
                <h3 className="font-bengali text-xl font-semibold">{item.title}</h3>
                <p className="mt-3 font-bengali text-sm leading-7 text-muted-foreground">{item.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="leaderboard" className="relative z-10 mx-auto w-full max-w-7xl scroll-mt-20 px-6 pb-24 lg:px-8">
        <div className="grid gap-10 rounded-[2rem] border border-border bg-card p-4 shadow-sm  lg:grid-cols-[0.8fr_1.2fr] lg:p-8">
          <div>
            <div className="flex size-12 items-center justify-center rounded-xl bg-accent/15 text-accent"><PiCrown aria-hidden="true" className="size-6" /></div>
            <h2 className="mt-6 font-bengali text-3xl font-semibold tracking-tight">{content.leaderboard_title}</h2>
            <p className="mt-4 font-bengali text-base leading-7 text-muted-foreground">{content.leaderboard_description}</p>
          </div>
          <div className="relative overflow-hidden rounded-xl border border-border bg-secondary/30">
            <div className="divide-y divide-border blur-md opacity-40 select-none" aria-hidden="true">
              {content.leaderboard_rows.map((row) => (
                <div key={row.rank} className="flex items-center gap-4 px-4 py-4 sm:px-5">
                  <span className="font-mono text-sm text-muted-foreground">{row.rank}</span>
                  <PiCheckCircle aria-hidden="true" className="size-5 text-primary" />
                  <span className="font-bengali flex-1 text-sm font-medium">{row.name}</span>
                  <span className="font-bengali text-sm text-muted-foreground">{content.leaderboard_score} {row.score}</span>
                </div>
              ))}
            </div>
            <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center backdrop-blur-xs">
              <div className="flex size-11 items-center justify-center rounded-full border border-border bg-card text-primary shadow-sm">
                <LockKeyhole aria-hidden="true" className="size-5" />
              </div>
              <p className="mt-3 font-bengali text-sm font-semibold text-foreground">{content.leaderboard_locked_title}</p>
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className="relative z-10 mx-auto w-full max-w-4xl scroll-mt-20 px-6 pb-28 lg:px-10">
        <div className="mb-10 text-center">
          <p className="font-bengali text-sm font-medium text-primary">{content.faq_label}</p>
          <h2 className="mt-3 font-bengali text-3xl font-semibold tracking-tight sm:text-5xl">{content.faq_title}</h2>
          <p className="mx-auto mt-4 max-w-2xl font-bengali text-base leading-8 text-muted-foreground">{content.faq_description}</p>
        </div>
        <div className="rounded-[1.5rem] border border-border bg-card p-4 shadow-sm sm:p-6">
          <Accordion className="divide-y divide-border">
            {content.faq_items.map((item, index) => (
              <AccordionItem key={item.question} value={`faq-${index}`} className="border-0">
                <AccordionTrigger className="px-3 py-5 font-bengali text-base hover:no-underline sm:px-4 sm:text-lg">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="px-3 sm:px-4">
                  <p className="font-bengali text-sm leading-7 text-muted-foreground">{item.answer}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <section className="relative z-10 mx-auto w-full max-w-7xl px-6 pb-24 lg:px-10">
        {/* Navy on purpose, not --primary (gold) — the final push before the exam needs
            to read as the brand's serious/official navy, with the button as the one gold
            accent inside it, not a wall of gold. --brand-navy exists specifically for
            this (see globals.css) since --primary stopped meaning navy. */}
        <div className="relative overflow-hidden rounded-[2rem] border border-brand-navy/20 bg-[radial-gradient(circle_at_18%_0%,color-mix(in_oklch,var(--accent)_45%,transparent),transparent_32%),radial-gradient(circle_at_100%_100%,color-mix(in_oklch,var(--brand-navy)_70%,transparent),transparent_42%),repeating-linear-gradient(135deg,color-mix(in_oklch,var(--brand-navy)_28%,transparent)_0,color-mix(in_oklch,var(--brand-navy)_28%,transparent)_1px,transparent_1px,transparent_14px),linear-gradient(135deg,color-mix(in_oklch,var(--brand-navy)_90%,var(--background)),color-mix(in_oklch,var(--brand-navy)_58%,var(--background)))] px-6 py-12 text-center text-brand-navy-foreground shadow-[0_24px_80px_color-mix(in_oklch,var(--brand-navy)_20%,transparent)] sm:px-12 sm:py-16">
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full border border-brand-navy-foreground/20" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -left-12 size-64 rounded-full border border-brand-navy-foreground/10" />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="font-bengali text-3xl font-semibold tracking-tight sm:text-5xl">{content.cta_title}</h2>
            <p className="mx-auto mt-4 max-w-xl font-bengali text-base leading-8 text-brand-navy-foreground/75 sm:text-lg">{content.cta_description}</p>
            {/* variant="default" = --primary = gold (see globals.css) — the one gold
                accent against this section's navy. */}
            <Link href="#start" className={cn(buttonVariants({ variant: "default", size: "lg" }), "mt-8 rounded-full px-6 font-bengali")}>
              {content.cta_action}
              <PiArrowUpRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="relative z-10 border-t border-border bg-card/60">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-6 py-8 lg:px-10">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
            <div className="max-w-xl">
              <Link href="#top" aria-label={content.app_name} className="inline-flex rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                <ThemeLogo alt={content.app_name} className="h-9" />
              </Link>
              <p className="mt-2 font-bengali text-sm leading-7 text-muted-foreground">{content.footer_description}</p>
            </div>
            <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-3 font-bengali text-sm text-muted-foreground">
              <Link href="#top" className="transition-colors hover:text-foreground">{content.footer_home}</Link>
              <Link href="#how-it-works" className="transition-colors hover:text-foreground">{content.footer_rules}</Link>
              <Link href="/leaderboard" className="transition-colors hover:text-foreground">{content.footer_leaderboard}</Link>
              <Link href="#faq" className="transition-colors hover:text-foreground">{content.footer_faq}</Link>
            </nav>
          </div>
          <div className="border-t border-border pt-5 font-bengali text-xs text-muted-foreground">{content.footer_copyright}</div>
        </div>
      </footer>
    </main>
  );
}
