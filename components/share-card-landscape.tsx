import QRCode from "react-qr-code";

import { content } from "@/constants/content";
import ThemeLogo from "@/components/theme-logo";

type ShareCardLandscapeProps = {
  candidateNo: string;
  name: string;
  score: number;
  total: number;
  siteUrl: string;
  /** Pre-formatted by lib/rank-message.ts from the server's real SubmitResult — this
      card no longer estimates its own position from a fabricated candidate count. */
  rankMessage: string;
};

const formatNumber = (value: number) => value.toLocaleString("bn-BD");

export default function ShareCardLandscape({ candidateNo, name, score, total, siteUrl, rankMessage }: ShareCardLandscapeProps) {
  const percentage = total ? Math.round((score / total) * 100) : 0;
  const siteLabel = siteUrl.replace(/^https?:\/\//, "");

  return (
    <div className="@container relative w-full max-w-lg overflow-hidden rounded-lg border border-border bg-[color:color-mix(in_oklch,color-mix(in_oklch,var(--card)_85%,var(--secondary)_15%)_72%,transparent)] bg-[image:radial-gradient(circle_at_85%_0%,color-mix(in_oklch,var(--accent)_7%,transparent),transparent_30%),radial-gradient(circle_at_0%_100%,color-mix(in_oklch,var(--primary)_6%,transparent),transparent_34%),linear-gradient(to_right,color-mix(in_oklch,var(--border)_22%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklch,var(--border)_22%,transparent)_1px,transparent_1px)] bg-[size:auto,auto,1.5rem_1.5rem,1.5rem_1.5rem] p-[clamp(1rem,5cqi,1.75rem)] shadow-[0_24px_80px_color-mix(in_oklch,var(--primary)_14%,transparent)] backdrop-blur-md">
      {/* Soft glow behind the content — clipped to the card's rounded corners by the
          parent's overflow-hidden. z-index:auto positioned elements paint ABOVE
          non-positioned in-flow content regardless of DOM order, so the content below
          needs its own `relative z-10` to stay on top of these, not just come after
          them in source. */}
      <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-accent/25 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-12 -left-12 size-44 rounded-full bg-primary/20 blur-3xl" />

      <div className="relative z-10 flex items-center justify-between">
        <ThemeLogo alt={content.app_name} className="h-[clamp(1.25rem,6cqi,1.5rem)]" />
        <span className="inline-flex items-center rounded-full border border-border bg-secondary/60 px-[clamp(0.5rem,2.5cqi,0.75rem)] py-[clamp(0.2rem,1.2cqi,0.35rem)] font-mono text-[clamp(0.6rem,2.6cqi,0.75rem)] font-semibold uppercase tracking-wide text-muted-foreground">
          # {content.share_candidate_no_label} - {candidateNo}
        </span>
      </div>

      <div className="relative z-10 mt-[clamp(1.25rem,6cqi,1.75rem)] grid grid-cols-[1.35fr_auto_1fr] gap-[clamp(0.75rem,4cqi,1.75rem)]">
        <div className="flex flex-col">
          <p className="font-bengali text-[clamp(0.95rem,5cqi,1.125rem)] font-semibold">{name}</p>
          <p className="mt-2 font-bengali text-[clamp(0.75rem,3.5cqi,0.875rem)] font-medium text-primary">{rankMessage}</p>
          <p className="mt-2 font-bengali text-[clamp(0.7rem,3.2cqi,0.875rem)] text-muted-foreground">
            {content.exam_score_label}ঃ{" "}
            <span className="font-mono font-semibold text-foreground">
              {formatNumber(score)} / {formatNumber(total)}
            </span>
          </p>

          <div className="mt-auto pt-[clamp(1rem,5cqi,1.5rem)] w-full flex items-center justify-center">
            <div
              className="flex aspect-square w-[clamp(4rem,20cqi,4rem)] items-center justify-center rounded-full"
              style={{
                backgroundImage: `conic-gradient(from -90deg, var(--primary) 0 ${percentage}%, var(--secondary) ${percentage}% 100%)`,
              }}
            >
              <div className="flex aspect-square w-[83%] items-center justify-center rounded-full bg-card font-mono text-[clamp(0.8rem,4cqi,1.125rem)] font-semibold text-primary">
                {percentage}%
              </div>
            </div>
          </div>
        </div>

        <div className="w-px bg-border" />

        <div className="flex flex-col items-center justify-center gap-[clamp(0.5rem,3cqi,0.75rem)] text-center">
          <div className="w-[clamp(3.5rem,22cqi,6.75rem)] rounded-xl border border-border bg-white p-[clamp(0.35rem,2cqi,0.5rem)]">
            <QRCode value={siteUrl} size={108} style={{ width: "100%", height: "100%" }} />
          </div>
          <span className="font-mono text-[clamp(0.65rem,3cqi,0.875rem)] font-semibold text-primary">{siteLabel}</span>
        </div>
      </div>
    </div>
  );
}
