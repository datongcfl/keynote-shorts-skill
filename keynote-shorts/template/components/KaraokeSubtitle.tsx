import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import { SPRING_SNAPPY } from "../motion";
import {
  FONT_SANS,
  PAPER_PALETTE,
  RADIUS,
  SAFE_AREA,
  type AccentTokens,
} from "../theme";
import type { SubtitleInput, SubtitleStyle } from "../types";
import { parseHighlightSegments } from "./HighlightText";

interface KaraokeSubtitleProps {
  subtitles: SubtitleInput[];
  localFrame: number;
  durationFrames: number;
  accent: AccentTokens;
  darkMode?: boolean;
  styleVariant?: SubtitleStyle;
  voiceLeadInSec?: number;
  voiceDurationSec?: number;
}

interface NormalizedCue {
  text: string;
  weight: number;
  startFrame: number;
  endFrame: number;
}

const normalizeCues = (
  subtitles: SubtitleInput[],
  durationFrames: number,
  fps: number,
  voiceLeadInSec?: number,
  voiceDurationSec?: number,
): NormalizedCue[] => {
  if (subtitles.length === 0) return [];

  const hasExactCueTimes = subtitles.every(
    (entry) =>
      typeof entry !== "string" &&
      typeof entry.startSec === "number" &&
      typeof entry.endSec === "number",
  );

  if (hasExactCueTimes) {
    return subtitles.map((entry) => {
      const obj = entry as Exclude<SubtitleInput, string>;
      const startFrame = Math.max(0, Math.round((obj.startSec ?? 0) * fps));
      const endFrame = Math.min(
        durationFrames,
        Math.max(startFrame + 1, Math.round((obj.endSec ?? 0) * fps)),
      );
      const plainLength = obj.text.replace(/\*\*/g, "").trim().length;
      return {
        text: obj.text,
        weight: obj.weight ?? Math.max(4, plainLength),
        startFrame,
        endFrame,
      };
    });
  }

  const hasVoice =
    typeof voiceDurationSec === "number" && voiceDurationSec > 0.2;
  const leadIn = hasVoice
    ? Math.max(0, Math.round((voiceLeadInSec ?? 0.14) * fps))
    : Math.min(Math.round(fps * 0.16), Math.floor(durationFrames * 0.12));
  const leadOut = Math.min(Math.round(fps * 0.14), Math.floor(durationFrames * 0.12));
  const activeSpan = hasVoice
    ? Math.max(
        1,
        Math.min(
          durationFrames - leadIn - 2,
          Math.round(voiceDurationSec * fps),
        ),
      )
    : Math.max(1, durationFrames - leadIn - leadOut);

  const items = subtitles.map((entry) => {
    const text = typeof entry === "string" ? entry : entry.text;
    const plainLength = text.replace(/\*\*/g, "").trim().length;
    const weight =
      typeof entry === "string"
        ? Math.max(4, plainLength)
        : (entry.weight ?? Math.max(4, plainLength));
    return { text, weight };
  });

  const totalWeight = items.reduce((acc, item) => acc + item.weight, 0);
  let cursor = leadIn;

  return items.map((item, index) => {
    const slice =
      index === items.length - 1
        ? leadIn + activeSpan - cursor
        : Math.max(1, Math.round((item.weight / totalWeight) * activeSpan));
    const startFrame = cursor;
    const endFrame = Math.min(durationFrames - 2, cursor + slice);
    cursor = endFrame;
    return {
      text: item.text,
      weight: item.weight,
      startFrame,
      endFrame: Math.max(startFrame + 1, endFrame),
    };
  });
};

export const KaraokeSubtitle: React.FC<KaraokeSubtitleProps> = ({
  subtitles,
  localFrame,
  durationFrames,
  accent,
  darkMode = false,
  styleVariant = "karaoke",
  voiceLeadInSec,
  voiceDurationSec,
}) => {
  const { fps } = useVideoConfig();
  const cues = normalizeCues(
    subtitles,
    durationFrames,
    fps,
    voiceLeadInSec,
    voiceDurationSec,
  );
  const activeCue = cues.find(
    (cue) => localFrame >= cue.startFrame && localFrame < cue.endFrame,
  );

  if (!activeCue) {
    return null;
  }

  const cueLocalFrame = localFrame - activeCue.startFrame;
  const cueDuration = Math.max(1, activeCue.endFrame - activeCue.startFrame);
  const enter = spring({
    frame: cueLocalFrame,
    fps,
    config: SPRING_SNAPPY,
  });
  const fadeOut = interpolate(
    cueLocalFrame,
    [Math.max(0, cueDuration - Math.round(fps * 0.12)), cueDuration],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const segments = parseHighlightSegments(activeCue.text);
  const chars: { char: string; highlighted: boolean }[] = [];
  const NO_LINE_START_PUNCT = /^[，。！？、；：》）】”’.,!?;:)]$/;
  const ASCII_TOKEN_RE = /[A-Za-z0-9._-]+|[\s\S]/g;
  segments.forEach((seg) => {
    const tokens = seg.text.match(ASCII_TOKEN_RE) ?? [];
    tokens.forEach((token) => {
      if (NO_LINE_START_PUNCT.test(token) && chars.length > 0) {
        chars[chars.length - 1].char += token;
      } else {
        chars.push({ char: token, highlighted: seg.highlighted });
      }
    });
  });

  const totalChars = Math.max(1, chars.length);
  const readProgress = interpolate(
    cueLocalFrame,
    [0, Math.max(1, cueDuration * 0.86)],
    [0, totalChars],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const inactiveColor = darkMode
    ? "rgba(247, 247, 249, 0.36)"
    : "rgba(17, 17, 19, 0.30)";
  const activeNormalColor = darkMode
    ? PAPER_PALETTE.inkOnDark
    : PAPER_PALETTE.ink;
  const activeAccentColor = darkMode ? "#7CB3FF" : accent.primary;

  // Container visual styles for the 3 native Chinese subtitle themes
  const containerStyle: React.CSSProperties =
    styleVariant === "glass"
      ? {
          backgroundColor: darkMode
            ? "rgba(255, 255, 255, 0.10)"
            : "rgba(255, 255, 255, 0.72)",
          backdropFilter: "blur(18px)",
          WebkitBackdropFilter: "blur(18px)",
          border: `1.5px solid ${
            darkMode ? "rgba(255, 255, 255, 0.22)" : "rgba(255, 255, 255, 0.9)"
          }`,
          boxShadow: darkMode
            ? "0 20px 50px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255,255,255,0.18)"
            : "0 20px 50px rgba(17, 17, 19, 0.08), inset 0 1px 0 rgba(255,255,255,0.95)",
        }
      : styleVariant === "pop"
        ? {
            backgroundColor: darkMode
              ? "rgba(20, 20, 22, 0.82)"
              : "rgba(246, 245, 240, 0.92)",
            border: `2px solid ${
              darkMode ? accent.primary : PAPER_PALETTE.hairlineStrong
            }`,
            boxShadow: darkMode
              ? `0 16px 40px rgba(0, 0, 0, 0.5), 0 0 0 4px ${accent.glow}`
              : "0 16px 36px rgba(17, 17, 19, 0.09)",
          }
        : {
            backgroundColor: darkMode
              ? "rgba(30, 30, 34, 0.90)"
              : "rgba(255, 255, 255, 0.92)",
            border: `1.5px solid ${
              darkMode ? PAPER_PALETTE.hairlineOnDark : PAPER_PALETTE.hairline
            }`,
            boxShadow: darkMode
              ? "0 20px 44px rgba(0, 0, 0, 0.45)"
              : "0 18px 44px rgba(17, 17, 19, 0.08)",
          };

  return (
    <div
      style={{
        position: "absolute",
        left: SAFE_AREA.side,
        right: SAFE_AREA.side,
        bottom: SAFE_AREA.subtitleBottomOffset,
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-end",
        zIndex: 40,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "inline-flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          maxWidth: 744,
          rowGap: 4,
          padding: styleVariant === "pop" ? "14px 26px" : "16px 28px",
          borderRadius: RADIUS.md,
          ...containerStyle,
          opacity: Math.min(1, enter) * fadeOut,
          transform: `translateY(${(1 - enter) * 16}px) scale(${0.96 + enter * 0.04})`,
          fontFamily: FONT_SANS,
          fontSize: 42,
          fontWeight: styleVariant === "pop" ? 800 : 700,
          lineHeight: 1.32,
          letterSpacing: "-0.01em",
        }}
      >
        {chars.map((item, idx) => {
          const isRead = idx <= readProgress;
          const distFromHead = Math.abs(idx - readProgress);
          const isHead = distFromHead < 1.25;

          const popScale =
            styleVariant === "pop" && isHead
              ? 1.12
              : styleVariant === "pop" && isRead && item.highlighted
                ? 1.05
                : 1;

          const highlightBg =
            isRead && item.highlighted
              ? styleVariant === "glass"
                ? accent.primary
                : darkMode
                  ? "rgba(0, 102, 255, 0.24)"
                  : accent.soft
              : "transparent";

          const color = !isRead
            ? inactiveColor
            : item.highlighted
              ? styleVariant === "glass"
                ? "#FFFFFF"
                : activeAccentColor
              : activeNormalColor;

          return (
            <span
              key={idx}
              style={{
                display: "inline-block",
                whiteSpace: "pre",
                color,
                transform: `translateY(${isHead ? -3 : 0}px) scale(${popScale})`,
                backgroundColor: highlightBg,
                borderRadius: styleVariant === "glass" ? 8 : 6,
                padding: item.highlighted
                  ? styleVariant === "glass"
                    ? "1px 5px"
                    : "0 2px"
                  : 0,
              }}
            >
              {item.char}
            </span>
          );
        })}
      </div>
    </div>
  );
};
