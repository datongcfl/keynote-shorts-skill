import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { HighlightText } from "../components/HighlightText";
import {
  enterSpring,
  getSpecularSweepPercent,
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
import type { HookSceneData } from "../types";

interface HookSceneProps {
  scene: HookSceneData;
  accent: AccentTokens;
}

export const HookScene: React.FC<HookSceneProps> = ({ scene, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const badgeP = enterSpring(frame, fps, 0.04, SPRING_SNAPPY);
  const titleP = enterSpring(frame, fps, 0.12, SPRING_CRISP);
  const lineP = enterSpring(frame, fps, 0.28, SPRING_SMOOTH);
  const subP = enterSpring(frame, fps, 0.34, SPRING_CRISP);
  const statP = enterSpring(frame, fps, 0.46, SPRING_SMOOTH);
  const sweepPct = getSpecularSweepPercent(frame, fps, 0.72, 0.9);

  const ruleDash = interpolate(lineP, [0, 1], [240, 0]);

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
        gap: 32,
        fontFamily: FONT_SANS,
        paddingRight: 88,
      }}
    >
      {/* Top Magazine Badge */}
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 12,
          padding: "12px 26px",
          borderRadius: RADIUS.pill,
          backgroundColor: accent.soft,
          border: `1.5px solid ${accent.tintBorder}`,
          color: accent.strong,
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: "0.03em",
          opacity: badgeP,
          transform: `translateY(${(1 - badgeP) * 20}px) scale(${0.92 + badgeP * 0.08})`,
        }}
      >
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: 999,
            backgroundColor: accent.primary,
          }}
        />
        <span>{scene.badge}</span>
      </div>

      {/* Hero Keynote Headline */}
      <div
        style={{
          fontSize: 92,
          fontWeight: 800,
          lineHeight: 1.14,
          letterSpacing: "-0.035em",
          color: PAPER_PALETTE.ink,
          whiteSpace: "pre-line",
          opacity: titleP,
          transform: `translateY(${(1 - titleP) * 42}px)`,
        }}
      >
        <HighlightText
          text={scene.headline}
          accent={accent}
          delaySec={0.26}
          variant="marker"
        />
      </div>

      {/* Animated Swiss Editorial Accent Rule */}
      <svg width="240" height="8" viewBox="0 0 240 8" fill="none">
        <line
          x1="0"
          y1="4"
          x2="240"
          y2="4"
          stroke={PAPER_PALETTE.hairlineStrong}
          strokeWidth="2"
        />
        <line
          x1="0"
          y1="4"
          x2="112"
          y2="4"
          stroke={accent.primary}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray="240"
          strokeDashoffset={ruleDash}
        />
      </svg>

      {/* Editorial Subline */}
      <div
        style={{
          fontSize: 40,
          fontWeight: 500,
          lineHeight: 1.46,
          color: PAPER_PALETTE.inkSecondary,
          maxWidth: 840,
          opacity: subP,
          transform: `translateY(${(1 - subP) * 24}px)`,
        }}
      >
        {scene.subline}
      </div>

      {/* High-contrast Dark Keynote Stat Pill */}
      {scene.statPill ? (
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            marginTop: 12,
            display: "inline-flex",
            alignItems: "center",
            gap: 24,
            padding: "22px 32px",
            borderRadius: RADIUS.lg,
            backgroundColor: PAPER_PALETTE.surfaceDark,
            boxShadow: PAPER_PALETTE.shadowFloat,
            opacity: statP,
            transform: `translateY(${(1 - statP) * 28}px) scale(${0.95 + statP * 0.05})`,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              background: `linear-gradient(112deg, transparent ${sweepPct - 18}%, rgba(255,255,255,0.16) ${sweepPct}%, transparent ${sweepPct + 18}%)`,
            }}
          />
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 54,
              fontWeight: 800,
              color: "#FFFFFF",
              letterSpacing: "-0.03em",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {scene.statPill.value}
          </div>
          <div
            style={{
              width: 1.5,
              height: 46,
              backgroundColor: "rgba(255,255,255,0.18)",
            }}
          />
          <div
            style={{
              fontSize: 33,
              fontWeight: 600,
              color: PAPER_PALETTE.inkMutedOnDark,
              maxWidth: 450,
              lineHeight: 1.35,
            }}
          >
            {scene.statPill.label}
          </div>
        </div>
      ) : null}
    </div>
  );
};
