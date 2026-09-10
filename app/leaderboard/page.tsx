import type { Metadata } from "next";

import LeaderboardBoard from "@/components/leaderboard-board";
import { content } from "@/constants/content";

export const metadata: Metadata = {
  title: content.leaderboard_title,
  alternates: { canonical: "/leaderboard" },
};

export default function LeaderboardPage() {
  return <LeaderboardBoard />;
}
