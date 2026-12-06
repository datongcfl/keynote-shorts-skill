import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  easeProgress,
  enterSpring,
  getCueSyncedItemTiming,
  SPRING_CRISP,
  SPRING_SMOOTH,
} from "../motion";
import {
  FONT_MONO,
  FONT_SANS,
  PAPER_PALETTE,
  RADIUS,
  type AccentTokens,
} from "../theme";
import type { WorkflowSceneData } from "../types";

interface WorkflowSceneProps {
  scene: WorkflowSceneData;
  accent: AccentTokens;
}

export const WorkflowScene: React.FC<WorkflowSceneProps> = ({
  scene,
  accent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headP = enterSpring(frame, fps, 0.04, SPRING_CRISP);
  const spineProgress = easeProgress(frame, fps, 0.25, 1.25);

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
        gap: 26,
        fontFamily: FONT_SANS,
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 10,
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
        {scene.subtitle ? (
          <div
            style={{
              fontSize: 30,
              fontWeight: 500,
              color: PAPER_PALETTE.inkMuted,
            }}
          >
            {scene.subtitle}
          </div>
        ) : null}
      </div>

      {/* Connected Steps Stack */}
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          gap: 22,
          paddingLeft: 18,
        }}
      >
        {/* Vertical SVG Spine Path */}
        <svg
          width="60"
          height="660"
          viewBox="0 0 60 660"
          style={{
            position: "absolute",
            left: 24,
            top: 84,
            height: "calc(100% - 168px)",
            pointerEvents: "none",
            zIndex: 0,
          }}
          preserveAspectRatio="none"
        >
          <line
            x1="30"
            y1="0"
            x2="30"
            y2="660"
            stroke={PAPER_PALETTE.hairlineStrong}
            strokeWidth="3"
            strokeDasharray="8 8"
          />
          <line
            x1="30"
            y1="0"
            x2="30"
            y2="660"
            stroke={accent.primary}
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeDasharray="660"
            strokeDashoffset={interpolate(spineProgress, [0, 1], [660, 0])}
          />
        </svg>

        {scene.steps.map((step, idx) => {
          const { delaySec, activeProgress, focusOpacity } =
            getCueSyncedItemTiming(
              scene.subtitles,
              idx,
              scene.steps.length,
              frame,
              fps,
              scene.durationSec,
            );
          const itemP = enterSpring(frame, fps, delaySec, SPRING_SMOOTH);
          const isLit = itemP > 0.45;
          const isActive = activeProgress > 0.2;

          return (
            <div
              key={idx}
              style={{
                position: "relative",
                zIndex: 2,
                display: "flex",
                alignItems: "center",
                gap: 24,
                opacity: itemP,
                transform: `translateX(${(1 - itemP) * 34}px) scale(${1 + activeProgress * 0.015})`,
              }}
            >
              {/* Step Number Node (opaque + ring so spine never bleeds through) */}
              <div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 999,
                  backgroundColor: isActive
                    ? accent.primary
                    : isLit
                      ? PAPER_PALETTE.surface
                      : PAPER_PALETTE.surfaceMuted,
                  border: `3px solid ${
                    isActive
                      ? accent.primary
                      : isLit
                        ? accent.tintBorder
                        : PAPER_PALETTE.hairlineStrong
                  }`,
                  outline: `6px solid ${PAPER_PALETTE.bg}`,
                  color: isActive
                    ? "#FFFFFF"
                    : isLit
                      ? accent.strong
                      : PAPER_PALETTE.inkMuted,
                  fontFamily: FONT_MONO,
                  fontSize: 28,
                  fontWeight: 800,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  boxShadow: isActive ? `0 12px 28px ${accent.glow}` : "none",
                  zIndex: 2,
                }}
              >
                {step.stepNo}
              </div>

              {/* Step Card */}
              <div
                style={{
                  flex: 1,
                  backgroundColor: PAPER_PALETTE.surface,
                  border: `1.5px solid ${
                    isActive ? accent.primary : PAPER_PALETTE.hairline
                  }`,
                  borderRadius: RADIUS.lg,
                  padding: "22px 28px",
                  boxShadow: isActive
                    ? PAPER_PALETTE.shadowFloat
                    : PAPER_PALETTE.shadowCard,
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                  opacity: focusOpacity,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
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
                    {step.title}
                  </div>
                  {step.badge ? (
                    <span
                      style={{
                        padding: "6px 16px",
                        borderRadius: RADIUS.pill,
                        backgroundColor: accent.soft,
                        color: accent.strong,
                        fontFamily: FONT_MONO,
                        fontSize: 26,
                        fontWeight: 700,
                        flexShrink: 0,
                      }}
                    >
                      {step.badge}
                    </span>
                  ) : null}
                </div>
                <div
                  style={{
                    fontSize: 34,
                    fontWeight: 500,
                    lineHeight: 1.4,
                    color: PAPER_PALETTE.inkSecondary,
                  }}
                >
                  {step.detail}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
