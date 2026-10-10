"use client";

import { useSyncExternalStore } from "react";

import ExamArena from "@/components/exam-arena";
import LoadingScreen from "@/components/loading-screen";

/**
 * ExamArena reads the attempt, draft and result from localStorage while rendering. On
 * the server there is no localStorage, so a full page load (a refresh, or opening the
 * link again) rendered "invalid session" and kept it after hydration. This renders the
 * loading screen on the server and the arena only once running in the browser.
 */
const noopSubscribe = () => () => {};

export default function ExamArenaClient({ sessionId }: { sessionId: string }) {
  const inBrowser = useSyncExternalStore(noopSubscribe, () => true, () => false);
  return inBrowser ? <ExamArena sessionId={sessionId} /> : <LoadingScreen />;
}
