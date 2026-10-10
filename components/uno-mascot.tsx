"use client";

import { useEffect, useRef, useState } from "react";
import {
  useRive,
  useViewModel,
  useViewModelInstance,
  useViewModelInstanceBoolean,
  useViewModelInstanceNumber,
  useViewModelInstanceTrigger,
} from "@rive-app/react-canvas";

/**
 * UNO, the same animated mascot as the mobile app (mobile/assets/rive/uttirno_mascot.riv,
 * copied to public/uno/). Driven through the file's `Mascot` view model, like
 * mobile/lib/core/widgets/mascot/uttirno_mascot.dart: `mood` (a number — the index of
 * MascotMood), `isTalking`, and one trigger per reaction. Falls back to a still image if
 * the Rive file or runtime fails to load.
 */

export type UnoMood = "idle" | "happy" | "excited" | "thinking" | "sad" | "surprised" | "sleepy";
export type UnoReaction = "correct" | "wrong" | "levelUp" | "wave";

/** Order of MascotMood in the app — the `mood` number inside the .riv file. */
const MOOD_INDEX: Record<UnoMood, number> = {
  idle: 0, happy: 1, excited: 2, thinking: 3, sad: 4, surprised: 5, sleepy: 6,
};

const RIVE_SRC = "/uno/uttirno_mascot.riv";
const FALLBACK_SRC = "/uno/uno-happy.svg";

interface UnoMascotProps {
  mood: UnoMood;
  talking?: boolean;
  /** Fired once, when the mascot is ready. */
  reaction?: UnoReaction;
  label: string;
  className?: string;
}

export default function UnoMascot({ mood, talking = false, reaction, label, className }: UnoMascotProps) {
  const [failed, setFailed] = useState(false);
  const { rive, RiveComponent } = useRive({
    src: RIVE_SRC,
    stateMachines: "Mascot",
    autoplay: true,
    onLoadError: () => setFailed(true),
  });
  const viewModel = useViewModel(rive, { name: "Mascot" });
  const instance = useViewModelInstance(viewModel, { useDefault: true, rive });
  const { setValue: setMood } = useViewModelInstanceNumber("mood", instance);
  const { setValue: setTalking } = useViewModelInstanceBoolean("isTalking", instance);
  const { trigger } = useViewModelInstanceTrigger(reaction ?? "wave", instance);
  const reacted = useRef(false);

  useEffect(() => {
    if (instance) setMood(MOOD_INDEX[mood]);
  }, [instance, mood, setMood]);

  useEffect(() => {
    if (instance) setTalking(talking);
  }, [instance, talking, setTalking]);

  useEffect(() => {
    if (!instance || !reaction || reacted.current) return;
    reacted.current = true;
    trigger();
  }, [instance, reaction, trigger]);

  if (failed) {
    // eslint-disable-next-line @next/next/no-img-element -- tiny static fallback
    return <img src={FALLBACK_SRC} alt={label} className={className} />;
  }
  return (
    <div role="img" aria-label={label} className={className}>
      <RiveComponent className="size-full" />
    </div>
  );
}
