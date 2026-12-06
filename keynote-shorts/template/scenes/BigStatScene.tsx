import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { HighlightText } from "../components/HighlightText";
import {
  enterSpring,
  SPRING_CHART,
  SPRING_CRISP,
  SPRING_SMOOTH,
  SPRING_SNAPPY,
} from "../motion";
import {
  FONT_MONO,
  FONT_SANS,
  PAPER_PALETTE,
  RADIUS,
  type AccentTokens,
} from "../theme";
import type { BigStatSceneData } from "../types";

interface BigStatSceneProps {
  scene: BigStatSceneData;
  accent: AccentTokens;
}

export const BigStatScene: React.FC<BigStatSceneProps> = ({ scene, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isDark = Boolean(scene.darkMode);

  const badgeP = enterSpring(frame, fps, 0.04, SPRING_SNAPPY);
  const numP = enterSpring(frame, fps, 0.12, SPRING_CHART);
  const titleP = enterSpring(frame, fps, 0.28, SPRING_CRISP);
  const subP = enterSpring(frame, fps, 0.4, SPRING_SMOOTH);
  const pillP = enterSpring(frame, fps, 0.52, SPRING_SNAPPY);

  const currentValue = scene.value * numP;
  const decimals = scene.decimals ?? (Number.isInteger(scene.value) ? 0 : 1);
  const displayNumber =
    numP > 0.985
      ? scene.value.toFixed(decimals)
      : currentValue.toFixed(decimals);

  // Subtle living breath scale on the hero number after count-up
  const breath = interpolate(
    frame,
    [fps * 0.8, Math.max(fps * 1.2, scene.durationSec * fps)],
    [1, 1.035],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-start",
        alignItems: "flex-start",
        paddingTop: 44,
        gap: 28,
        fontFamily: FONT_SANS,
        paddingRight: 88,
      }}
    >
      {/* Badge */}
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          padding: "10px 22px",
          borderRadius: RADIUS.pill,
          backgroundColor: isDark ? "rgba(255,255,255,0.09)" : accent.soft,
          border: `1.5px solid ${
            isDark ? PAPER_PALETTE.hairlineOnDark : accent.tintBorder
          }`,
          color: isDark ? PAPER_PALETTE.inkOnDark : accent.strong,
          fontFamily: FONT_MONO,
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          opacity: badgeP,
          transform: `translateY(${(1 - badgeP) * 18}px)`,
        }}
      >
        <span
          style={{
            width: 9,
            height: 9,
            borderRadius: 999,
            backgroundColor: accent.primary,
          }}
        />
        <span>{scene.badge}</span>
      </div>

      {/* Hero Kinetic Number */}
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: 12,
          fontFamily: FONT_MONO,
          fontVariantNumeric: "tabular-nums",
          lineHeight: 0.96,
          letterSpacing: "-0.045em",
          opacity: numP,
          transform: `translateY(${(1 - numP) * 44}px) scale(${breath})`,
          transformOrigin: "left center",
        }}
      >
        {scene.prefix ? (
          <span
            style={{
              fontSize: 96,
              fontWeight: 800,
              color: isDark ? "#7CB3FF" : accent.primary,
            }}
          >
            {scene.prefix}
          </span>
        ) : null}
        <span
          style={{
            fontSize: 184,
            fontWeight: 800,
            color: isDark ? "#FFFFFF" : accent.primary,
            textShadow: isDark ? `0 20px 60px ${accent.glow}` : "none",
          }}
        >
          {displayNumber}
        </span>
        <span
          style={{
            fontSize: 72,
            fontWeight: 800,
            color: isDark ? PAPER_PALETTE.inkOnDark : PAPER_PALETTE.ink,
          }}
        >
          {scene.suffix}
        </span>
      </div>

      {/* Headline */}
      <div
        style={{
          fontSize: 58,
          fontWeight: 800,
          lineHeight: 1.18,
          letterSpacing: "-0.03em",
          color: isDark ? PAPER_PALETTE.inkOnDark : PAPER_PALETTE.ink,
          whiteSpace: "pre-line",
          opacity: titleP,
          transform: `translateY(${(1 - titleP) * 28}px)`,
        }}
      >
        <HighlightText
          text={scene.headline}
          accent={accent}
          delaySec={0.36}
          variant={isDark ? "dark" : "marker"}
        />
      </div>

      {/* Subline */}
      <div
        style={{
          fontSize: 34,
          fontWeight: 500,
          lineHeight: 1.46,
          color: isDark
            ? PAPER_PALETTE.inkMutedOnDark
            : PAPER_PALETTE.inkSecondary,
          maxWidth: 820,
          opacity: subP,
          transform: `translateY(${(1 - subP) * 20}px)`,
        }}
      >
        {scene.subline}
      </div>

      {/* Optional Context Pill */}
      {scene.contextPill ? (
        <div
          style={{
            marginTop: 8,
            padding: "14px 24px",
            borderRadius: RADIUS.pill,
            backgroundColor: isDark
              ? PAPER_PALETTE.surfaceDarkElevated
              : PAPER_PALETTE.surface,
            border: `1.5px solid ${
              isDark ? PAPER_PALETTE.hairlineOnDark : PAPER_PALETTE.hairline
            }`,
            boxShadow: isDark ? "none" : PAPER_PALETTE.shadowCard,
            color: isDark
              ? PAPER_PALETTE.inkOnDark
              : PAPER_PALETTE.inkSecondary,
            fontSize: 28,
            fontWeight: 600,
            opacity: pillP,
            transform: `translateY(${(1 - pillP) * 16}px)`,
          }}
        >
          {scene.contextPill}
        </div>
      ) : null}
    </div>
  );
};
