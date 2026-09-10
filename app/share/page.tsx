import type { Metadata } from "next";

import ShareResultCard from "@/components/share-result-card";
import { content } from "@/constants/content";

export const metadata: Metadata = {
  title: content.claim_share_title,
  alternates: { canonical: "/share" },
  robots: { index: false, follow: false },
};

type SharePageProps = {
  searchParams: Promise<{ sessionId?: string | string[] }>;
};

export default async function SharePage({ searchParams }: SharePageProps) {
  const params = await searchParams;
  const sessionId = Array.isArray(params.sessionId) ? params.sessionId[0] : params.sessionId;

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-6 py-12 text-foreground">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_25%,color-mix(in_oklch,var(--accent)_14%,transparent),transparent_30%),linear-gradient(to_right,color-mix(in_oklch,var(--border)_45%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklch,var(--border)_45%,transparent)_1px,transparent_1px)] bg-size-[auto,4rem_4rem,4rem_4rem] mask-[linear-gradient(to_bottom,black,transparent_82%)]" />
      <div className="relative z-10 w-full max-w-lg"><ShareResultCard sessionId={sessionId} /></div>
    </main>
  );
}
