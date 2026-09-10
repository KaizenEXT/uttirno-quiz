import type { Metadata } from "next";

import ExamArena from "@/components/exam-arena";
import { content } from "@/constants/content";

export const metadata: Metadata = {
  title: content.exam_title,
  alternates: { canonical: "/exams" },
  robots: { index: false, follow: false },
};

type ExamsPageProps = {
  searchParams: Promise<{ sessionId?: string | string[] }>;
};

export default async function ExamsPage({ searchParams }: ExamsPageProps) {
  const params = await searchParams;
  const sessionId = Array.isArray(params.sessionId)
    ? params.sessionId[0]
    : params.sessionId;

  return <ExamArena sessionId={sessionId ?? ""} />;
}