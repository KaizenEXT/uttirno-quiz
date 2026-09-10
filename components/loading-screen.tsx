import Link from "next/link";

import { content } from "@/constants/content";
import ThemeLogo from "@/components/theme-logo";

export default function LoadingScreen() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-6 text-foreground"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,color-mix(in_oklch,var(--primary)_12%,transparent),transparent_30%),linear-gradient(to_right,color-mix(in_oklch,var(--border)_45%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklch,var(--border)_45%,transparent)_1px,transparent_1px)] bg-[size:auto,4rem_4rem,4rem_4rem] [mask-image:linear-gradient(to_bottom,black,transparent_82%)]"
      />

      <div className="relative z-10 flex flex-col items-center">
        <Link
          href="/"
          aria-label={content.app_name}
          className="rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ThemeLogo alt={content.app_name} className="h-12" />
        </Link>
        <div className="mt-10 flex items-center gap-3" role="status" aria-label="Loading">
          <span className="size-2 animate-pulse rounded-full bg-accent" />
          <span className="size-2 animate-pulse rounded-full bg-primary [animation-delay:150ms]" />
          <span className="size-2 animate-pulse rounded-full bg-accent [animation-delay:300ms]" />
        </div>
      </div>
    </main>
  );
}
