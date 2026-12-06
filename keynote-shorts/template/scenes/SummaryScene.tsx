import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND_CONFIG } from "../brand.config";
import {
  enterSpring,
  getCueSyncedItemTiming,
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
import type { SummarySceneData } from "../types";

interface SummarySceneProps {
  scene: SummarySceneData;
  accent: AccentTokens;
}

export const SummaryScene: React.FC<SummarySceneProps> = ({
  scene,
  accent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headP = enterSpring(frame, fps, 0.04, SPRING_CRISP);
  const lastPointDelay = getCueSyncedItemTiming(
    scene.subtitles,
    Math.max(0, scene.points.length - 1),
    Math.max(1, scene.points.length),
    frame,
    fps,
    scene.durationSec,
  ).delaySec;
  const ctaP = enterSpring(frame, fps, lastPointDelay + 0.45, SPRING_SNAPPY);
  const ctaSweepPct = getSpecularSweepPercent(
    frame,
    fps,
    lastPointDelay + 0.75,
    0.9,
  );

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-start",
        paddingTop: 44,
        paddingRight: 88,
        gap: 20,
        fontFamily: FONT_SANS,
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 8,
          opacity: headP,
          transform: `translateY(${(1 - headP) * 22}px)`,
        }}
      >
        {scene.kicker ? (
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 28,
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: accent.primary,
              textTransform: "uppercase",
            }}
          >
            {scene.kicker}
          </div>
        ) : null}
        <div
          style={{
            fontSize: 56,
            fontWeight: 800,
            lineHeight: 1.15,
            letterSpacing: "-0.03em",
            color: PAPER_PALETTE.ink,
          }}
        >
          {scene.title}
        </div>
      </div>

      {/* 3 Takeaway Cards */}
      <div style={{ display: "flex", flexDirection: "column", gap: 15 }}>
        {scene.points.map((pt, idx) => {
          const { delaySec, activeProgress, focusOpacity } =
            getCueSyncedItemTiming(
              scene.subtitles,
              idx,
              scene.points.length,
              frame,
              fps,
              scene.durationSec,
            );
          const cardP = enterSpring(frame, fps, delaySec, SPRING_SMOOTH);
          const indexText = String(idx + 1).padStart(2, "0");

          return (
            <div
              key={idx}
              style={{
                backgroundColor: PAPER_PALETTE.surface,
                border: `1.5px solid ${
                  activeProgress > 0.2 ? accent.primary : PAPER_PALETTE.hairline
                }`,
                borderRadius: RADIUS.lg,
                padding: "22px 28px",
                boxShadow:
                  activeProgress > 0.2
                    ? PAPER_PALETTE.shadowFloat
                    : PAPER_PALETTE.shadowCard,
                display: "flex",
                alignItems: "flex-start",
                gap: 22,
                opacity: cardP * focusOpacity,
                transform: `translateY(${(1 - cardP) * 28}px) scale(${0.97 + cardP * 0.03 + activeProgress * 0.014})`,
              }}
            >
              <div
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: 18,
                  backgroundColor: accent.soft,
                  border: `1.5px solid ${accent.tintBorder}`,
                  color: accent.strong,
                  fontFamily: FONT_MONO,
                  fontSize: 28,
                  fontWeight: 800,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  marginTop: 2,
                }}
              >
                {indexText}
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                }}
              >
                <div
                  style={{
                    fontSize: 37,
                    fontWeight: 800,
                    color: PAPER_PALETTE.ink,
                    letterSpacing: "-0.02em",
                  }}
                >
                  {pt.title}
                </div>
                <div
                  style={{
                    fontSize: 34,
                    fontWeight: 500,
                    lineHeight: 1.38,
                    color: PAPER_PALETTE.inkSecondary,
                  }}
                >
                  {pt.detail}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* High-contrast Editorial CTA Banner */}
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          marginTop: 6,
          backgroundColor: PAPER_PALETTE.surfaceDark,
          borderRadius: RADIUS.lg,
          padding: "26px 34px",
          boxShadow: PAPER_PALETTE.shadowFloat,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 20,
          opacity: ctaP,
          transform: `translateY(${(1 - ctaP) * 24}px) scale(${0.95 + ctaP * 0.05})`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background: `linear-gradient(112deg, transparent ${ctaSweepPct - 18}%, rgba(255,255,255,0.16) ${ctaSweepPct}%, transparent ${ctaSweepPct + 18}%)`,
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div
            style={{
              fontSize: 33,
              fontWeight: 800,
              color: "#FFFFFF",
              letterSpacing: "-0.015em",
            }}
          >
            {scene.ctaTitle}
          </div>
          {scene.ctaSubtitle || BRAND_CONFIG.defaultCtaSubtitle ? (
            <div
              style={{
                fontSize: 31,
                fontWeight: 500,
                color: PAPER_PALETTE.inkMutedOnDark,
              }}
            >
              {scene.ctaSubtitle ?? BRAND_CONFIG.defaultCtaSubtitle}
            </div>
          ) : null}
        </div>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 999,
            backgroundColor: accent.primary,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <path
              d="M5 12H19M19 12L13 6M19 12L13 18"
              stroke="#FFFFFF"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </div>
  );
};
