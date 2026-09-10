import Link from "next/link";
import { PiCompass, PiQuestionMark } from "react-icons/pi";

import { content } from "@/constants/content";
import ThemeLogo from "@/components/theme-logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ChevronLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-6 py-8 text-foreground sm:py-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,color-mix(in_oklch,var(--primary)_14%,transparent),transparent_32%),linear-gradient(to_right,color-mix(in_oklch,var(--border)_50%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklch,var(--border)_50%,transparent)_1px,transparent_1px)] bg-[size:auto,4rem_4rem,4rem_4rem] [mask-image:linear-gradient(to_bottom,black,transparent_80%)]"
      />

      <Link
        href="/"
        aria-label={content.app_name}
        className="relative z-10 mb-8 rounded-lg outline-none transition-transform hover:scale-[1.03] focus-visible:ring-3 focus-visible:ring-ring/50 sm:mb-12"
      >
        <ThemeLogo alt={content.app_name} className="h-12 sm:h-14" />
      </Link>

      <div className="relative z-10 grid w-full max-w-5xl items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div className="relative mx-auto flex aspect-square w-full max-w-sm rotate-[-4deg] items-center justify-center rounded-[2rem] border border-border bg-card p-5 shadow-[0_24px_80px_color-mix(in_oklch,var(--primary)_14%,transparent)]">
          <div className="flex size-full flex-col justify-between rounded-[1.25rem] border border-dashed border-primary/35 bg-secondary/50 p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold tracking-[0.25em] text-muted-foreground uppercase">
                Quiz / 404
              </span>
              <PiQuestionMark aria-hidden="true" className="size-7 text-accent" />
            </div>
            <div>
              <p className="font-bengali text-5xl leading-none text-primary my-1">উফ!</p>
              <p className="mt-4 text-7xl font-semibold tracking-[-0.08em] text-foreground sm:text-8xl">
                404
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="size-2 rounded-full bg-accent" />
              <span>পেইজটি পাওয়া যায়নি</span>
            </div>
          </div>
        </div>

        <section className="max-w-xl text-center lg:text-left hidden lg:block">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm">
            <PiCompass aria-hidden="true" className="size-4 text-primary" />
            <span>ভুলে চলে আসছেন নাকি ?</span>
          </div>
          <h1 className="text-4xl font-semibold sm:text-6xl">
            পেইজটি পাওয়া যায়নি
          </h1>
          <p className="mt-6 max-w-lg text-sm leading-7 text-muted-foreground sm:text-lg">
            দুঃখিত, আমরা যে পেইজটি খুঁজছি তা খুঁজে পাওয়া যায়নি। হয়তো এটি মুছে ফেলা হয়েছে, নাম পরিবর্তন করা হয়েছে বা সাময়িকভাবে অপ্রাপ্য।
          </p>
          <Link href="/" className={cn(buttonVariants({ size: "lg" }), "mt-8")}>
            <ChevronLeft aria-hidden="true" />
            হোমে ফিরে যান
          </Link>
        </section>

       <div className="w-full flex items-center justify-center">
          <Link
           href="/"
           className={cn(buttonVariants({ size: "lg" }), "mt-6 w-fit lg:hidden")}
         >
            <ChevronLeft aria-hidden="true" />
            হোমে ফিরে যান
          </Link>
       </div>
      </div>
    </main>
  );
}