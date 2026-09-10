"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Download, Share2 } from "lucide-react";
import { toBlob } from "html-to-image";

import { content } from "@/constants/content";
import { Button } from "@/components/ui/button";
import ShareCardLandscape from "@/components/share-card-landscape";
import { loadAttemptResult } from "@/lib/attempt-session";
import { formatRankMessage } from "@/lib/rank-message";

type ShareResultCardProps = { sessionId?: string };

const claimKey = (sessionId: string) => `uttirno:reward-claim:${sessionId}`;
const DEFAULT_SITE_URL = "https://quiz.uttirno.com";

type StoredClaim = { name?: string };

function deriveCandidateNo(sessionId: string) {
  let hash = 0;
  for (let index = 0; index < sessionId.length; index += 1) {
    hash = (hash * 31 + sessionId.charCodeAt(index)) >>> 0;
  }
  return String(100000 + (hash % 900000));
}

export default function ShareResultCard({ sessionId }: ShareResultCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isReady, setIsReady] = useState(false);
  const [claimantName, setClaimantName] = useState("");
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);
  const [rankMessage, setRankMessage] = useState("");
  const [candidateNo, setCandidateNo] = useState("");
  const [siteUrl, setSiteUrl] = useState(DEFAULT_SITE_URL);

  useEffect(() => {
    if (!sessionId) return;

    // Real server result (rank/percentile/correctCount), persisted by exam-arena.tsx's
    // finishExam — not the fabricated candidate-count estimate this card used to derive
    // on its own.
    const result = loadAttemptResult(sessionId);
    try {
      const claim = JSON.parse(sessionStorage.getItem(claimKey(sessionId)) ?? "null") as StoredClaim | null;
      setClaimantName(claim?.name ?? "");
    } catch {
      setClaimantName("");
    }
    setScore(result?.correctCount ?? 0);
    setTotal(result?.totalCount ?? 0);
    setRankMessage(result ? formatRankMessage(result) : "");
    setCandidateNo(deriveCandidateNo(sessionId));
    setSiteUrl(window.location.origin || DEFAULT_SITE_URL);
    setIsReady(true);
  }, [sessionId]);

  const createImage = () => (cardRef.current ? toBlob(cardRef.current, { pixelRatio: 2, cacheBust: true }) : Promise.resolve(null));

  const downloadCard = async () => {
    const blob = await createImage();
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "uttirno-result-card.png";
    link.click();
    URL.revokeObjectURL(url);
  };

  const shareCard = async () => {
    const blob = await createImage();
    if (!blob) return;
    const file = new File([blob], "uttirno-result-card.png", { type: "image/png" });
    if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
      await navigator.share({ files: [file], title: content.claim_share_title });
      return;
    }
    await downloadCard();
  };

  if (!isReady) return null;

  return (
    <div className="w-full max-w-lg">
      <div ref={cardRef}>
        <ShareCardLandscape
          candidateNo={candidateNo}
          name={claimantName}
          score={score}
          total={total}
          rankMessage={rankMessage}
          siteUrl={siteUrl}
        />
      </div>

      <div className="mt-5 rounded-2xl border border-border bg-card p-4 shadow-sm flex flex-col items-start xl:flex-row xl:items-center gap-2">
        <Button type="button" onClick={shareCard} className="w-full h-10 xl:flex-1 rounded-full font-bengali">
          <Share2 aria-hidden="true" />
          {content.claim_share_story}
        </Button>
        <Button type="button" variant="outline" onClick={downloadCard} className="w-full h-10  xl:flex-1 rounded-full font-bengali">
          <Download aria-hidden="true" />
          {content.claim_share_download}
        </Button>
      </div>

      <Link
        href="/"
        className="mt-5 block text-center font-bengali text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        {content.exam_return_home}
      </Link>
    </div>
  );
}
