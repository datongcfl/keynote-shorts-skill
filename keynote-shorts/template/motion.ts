import { Easing, interpolate, spring, type SpringConfig } from "remotion";
import type { SubtitleInput } from "./types";

/** Crisp Apple-like spring tuned for 60fps card & typography entrances */
export const SPRING_CRISP: Partial<SpringConfig> = {
  damping: 26,
  stiffness: 250,
  mass: 0.85,
};

/** Smooth physical settle for large surfaces & camera zoom */
export const SPRING_SMOOTH: Partial<SpringConfig> = {
  damping: 32,
  stiffness: 160,
  mass: 1.0,
};

/** Snappy micro-interaction for pills, badges, and karaoke words */
export const SPRING_SNAPPY: Partial<SpringConfig> = {
  damping: 20,
  stiffness: 340,
  mass: 0.65,
};

/** Controlled growth for data bars and progress tracks */
export const SPRING_CHART: Partial<SpringConfig> = {
  damping: 28,
  stiffness: 145,
  mass: 1.05,
};

export const clamp01 = (value: number): number =>
  Math.max(0, Math.min(1, value));

export const secToFrames = (sec: number, fps: number): number =>
  Math.max(1, Math.round(sec * fps));

export const enterSpring = (
  frame: number,
  fps: number,
  delaySec = 0,
  config: Partial<SpringConfig> = SPRING_CRISP,
): number => {
  const delayFrames = Math.round(delaySec * fps);
  return spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config,
  });
};

export const easeProgress = (
  frame: number,
  fps: number,
  startSec: number,
  durationSec: number,
): number => {
  const start = startSec * fps;
  const end = (startSec + Math.max(0.01, durationSec)) * fps;
  return interpolate(frame, [start, end], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
};

/**
 * Smooth entrance + exit wrapper transform for scene transitions.
 */
export const getSceneEnvelope = (
  localFrame: number,
  durationFrames: number,
  transitionFrames: number,
  isFirst: boolean,
  isLast: boolean,
): { opacity: number; translateY: number; scale: number } => {
  const enterStart = isFirst ? 0 : Math.round(transitionFrames * 0.52);
  const enterEnd = isFirst
    ? Math.max(1, Math.round(transitionFrames * 0.6))
    : Math.max(enterStart + 1, transitionFrames);

  const enter = interpolate(localFrame, [enterStart, enterEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: isFirst ? Easing.out(Easing.cubic) : Easing.bezier(0.22, 1, 0.36, 1),
  });

  const exitStart = Math.max(0, durationFrames - transitionFrames);
  const exitEnd = Math.max(
    exitStart + 1,
    durationFrames - Math.round(transitionFrames * 0.58),
  );

  const exit = isLast
    ? 1
    : interpolate(localFrame, [exitStart, exitEnd], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.in(Easing.cubic),
      });

  const cameraDrift = interpolate(
    localFrame,
    [0, Math.max(1, durationFrames)],
    [1, 1.022],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const opacity = clamp01(Math.min(enter, exit));
  const translateY = (1 - enter) * 24 - (1 - exit) * 18;
  const scale = (0.988 + enter * 0.012 - (1 - exit) * 0.008) * cameraDrift;

  return { opacity, translateY, scale };
};

/**
 * Progress-driven diagonal specular light sweep (-35% .. 135%) inspired by
 * Remotion-Effects-Library, used on dark hero pills and CTA banners.
 */
export const getSpecularSweepPercent = (
  frame: number,
  fps: number,
  startSec: number,
  durationSec = 0.85,
): number => {
  const start = startSec * fps;
  const end = (startSec + durationSec) * fps;
  return interpolate(frame, [start, end], [-40, 140], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
};

/**
 * Computes voiceover-synced entrance delay (seconds) and active focus weight (0..1)
 * for list items from scene.subtitles (`startSec`/`endSec` or proportional fallback).
 */
export const getCueSyncedItemTiming = (
  subtitles: readonly SubtitleInput[] | undefined,
  itemIndex: number,
  totalItems: number,
  frame: number,
  fps: number,
  sceneDurationSec = 6,
): { delaySec: number; activeProgress: number; focusOpacity: number } => {
  const safeSubs = subtitles ?? [];
  const cueWindows = safeSubs.map((sub, idx) => {
    if (typeof sub !== "string" && typeof sub.startSec === "number") {
      return {
        start: sub.startSec,
        end:
          typeof sub.endSec === "number"
            ? sub.endSec
            : sub.startSec + Math.max(1.2, (sceneDurationSec - 0.5) / Math.max(1, safeSubs.length)),
      };
    }
    const usable = Math.max(1.8, sceneDurationSec - 0.6);
    const step = usable / Math.max(1, safeSubs.length);
    return {
      start: 0.25 + idx * step,
      end: 0.25 + (idx + 1) * step,
    };
  });

  const lastEnd =
    cueWindows.length > 0
      ? cueWindows[cueWindows.length - 1].end
      : Math.max(2.4, sceneDurationSec - 0.5);
  const firstStart = cueWindows.length > 0 ? cueWindows[0].start : 0.25;

  let delaySec: number;
  let nextSec: number;

  if (cueWindows.length >= totalItems && totalItems > 0) {
    const introOffset = cueWindows.length > totalItems ? 1 : 0;
    const cueIdx = Math.min(cueWindows.length - 1, introOffset + itemIndex);
    delaySec = cueWindows[cueIdx]?.start ?? firstStart;
    nextSec =
      cueIdx + 1 < cueWindows.length
        ? cueWindows[cueIdx + 1].start
        : lastEnd;
  } else {
    const startWindow = firstStart + 0.1;
    const endWindow = Math.max(startWindow + 0.8, lastEnd * 0.78);
    const step = totalItems > 1 ? (endWindow - startWindow) / totalItems : 0;
    delaySec = startWindow + itemIndex * step;
    nextSec =
      itemIndex + 1 < totalItems
        ? startWindow + (itemIndex + 1) * step
        : lastEnd;
  }

  const currentSec = frame / Math.max(1, fps);
  const fadeIn = interpolate(
    currentSec,
    [delaySec, delaySec + 0.18],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const fadeOut = interpolate(
    currentSec,
    [Math.max(delaySec + 0.2, nextSec - 0.15), nextSec + 0.12],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const dimAfter =
    itemIndex < totalItems - 1
      ? interpolate(
          currentSec,
          [Math.max(delaySec + 0.25, nextSec - 0.1), nextSec + 0.16],
          [1, 0.72],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        )
      : 1;

  return {
    delaySec,
    activeProgress: Math.min(fadeIn, fadeOut),
    focusOpacity: dimAfter,
  };
};
