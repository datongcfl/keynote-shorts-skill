import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  enterSpring,
  getCueSyncedItemTiming,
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
import type { CompareSceneData } from "../types";

interface CompareSceneProps {
  scene: CompareSceneData;
  accent: AccentTokens;
}

export const CompareScene: React.FC<CompareSceneProps> = ({ scene, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const beforeCount = scene.before.items.length;
  const totalCompareItems = Math.max(1, beforeCount + scene.after.items.length);
  const afterStartDelay = getCueSyncedItemTiming(
    scene.subtitles,
    beforeCount,
    totalCompareItems,
    frame,
    fps,
    scene.durationSec,
  ).delaySec;
  const lastAfterDelay = getCueSyncedItemTiming(
    scene.subtitles,
    Math.max(0, totalCompareItems - 1),
    totalCompareItems,
    frame,
    fps,
    scene.durationSec,
  ).delaySec;

  const headP = enterSpring(frame, fps, 0.04, SPRING_CRISP);
  const beforeP = enterSpring(frame, fps, 0.16, SPRING_SMOOTH);
  const arrowP = enterSpring(frame, fps, Math.max(0.32, afterStartDelay - 0.18), SPRING_SNAPPY);
  const afterP = enterSpring(frame, fps, Math.max(0.4, afterStartDelay - 0.1), SPRING_SMOOTH);
  const verdictP = enterSpring(frame, fps, lastAfterDelay + 0.35, SPRING_CRISP);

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
        gap: 18,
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
          transform: `translateY(${(1 - headP) * 24}px)`,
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
            lineHeight: 1.14,
            letterSpacing: "-0.03em",
            color: PAPER_PALETTE.ink,
          }}
        >
          {scene.title}
        </div>
      </div>

      {/* BEFORE Card (Muted, Friction) */}
      <div
        style={{
          backgroundColor: PAPER_PALETTE.surfaceMuted,
          border: `1.5px solid ${PAPER_PALETTE.hairline}`,
          borderRadius: RADIUS.lg,
          padding: "22px 30px",
          display: "flex",
          flexDirection: "column",
          gap: 14,
          opacity: beforeP,
          transform: `translateY(${(1 - beforeP) * 30}px)`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span
              style={{
                padding: "6px 16px",
                borderRadius: RADIUS.pill,
                backgroundColor: PAPER_PALETTE.dangerSoft,
                color: PAPER_PALETTE.danger,
                fontSize: 25,
                fontWeight: 700,
              }}
            >
              {scene.before.tag}
            </span>
            <span
              style={{
                fontSize: 34,
                fontWeight: 700,
                color: PAPER_PALETTE.inkSecondary,
              }}
            >
              {scene.before.label}
            </span>
          </div>
          {scene.before.metric ? (
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 28,
                fontWeight: 700,
                color: PAPER_PALETTE.danger,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {scene.before.metric}
            </div>
          ) : null}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {scene.before.items.map((item, idx) => (
            <div
              key={idx}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                fontSize: 33,
                fontWeight: 500,
                color: PAPER_PALETTE.inkMuted,
                lineHeight: 1.32,
              }}
            >
              <span
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 999,
                  backgroundColor: "rgba(217, 56, 58, 0.12)",
                  color: PAPER_PALETTE.danger,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 18,
                  fontWeight: 800,
                  flexShrink: 0,
                }}
              >
                ×
              </span>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Transition Bridge Pill */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          margin: "-10px 0",
          zIndex: 2,
          opacity: arrowP,
          transform: `scale(${0.7 + arrowP * 0.3})`,
        }}
      >
        <div
          style={{
            width: 58,
            height: 58,
            borderRadius: 999,
            backgroundColor: PAPER_PALETTE.surfaceDark,
            color: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: PAPER_PALETTE.shadowFloat,
          }}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 5V19M12 19L6 13M12 19L18 13"
              stroke="#FFFFFF"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {/* AFTER Card (Crisp White Spotlight) */}
      <div
        style={{
          backgroundColor: PAPER_PALETTE.surface,
          border: `2px solid ${accent.tintBorder}`,
          borderRadius: RADIUS.lg,
          padding: "24px 30px",
          boxShadow: PAPER_PALETTE.shadowCard,
          display: "flex",
          flexDirection: "column",
          gap: 14,
          opacity: afterP,
          transform: `translateY(${(1 - afterP) * 34}px) scale(${0.97 + afterP * 0.03})`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span
              style={{
                padding: "6px 16px",
                borderRadius: RADIUS.pill,
                backgroundColor: accent.primary,
                color: "#FFFFFF",
                fontSize: 25,
                fontWeight: 700,
              }}
            >
              {scene.after.tag}
            </span>
            <span
              style={{
                fontSize: 35,
                fontWeight: 800,
                color: PAPER_PALETTE.ink,
              }}
            >
              {scene.after.label}
            </span>
          </div>
          {scene.after.metric ? (
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 30,
                fontWeight: 800,
                color: accent.primary,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {scene.after.metric}
            </div>
          ) : null}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
          {scene.after.items.map((item, idx) => {
            const { delaySec } = getCueSyncedItemTiming(
              scene.subtitles,
              beforeCount + idx,
              totalCompareItems,
              frame,
              fps,
              scene.durationSec,
            );
            const rowP = enterSpring(frame, fps, delaySec, SPRING_CRISP);
            return (
              <div
                key={idx}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  fontSize: 34,
                  fontWeight: 600,
                  color: PAPER_PALETTE.ink,
                  lineHeight: 1.32,
                  opacity: rowP,
                  transform: `translateX(${(1 - rowP) * 18}px)`,
                }}
              >
                <span
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 999,
                    backgroundColor: accent.soft,
                    color: accent.primary,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M3.2 8.4L6.5 11.6L12.8 4.6"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span>{item}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Verdict Note */}
      {scene.verdict ? (
        <div
          style={{
            alignSelf: "flex-start",
            padding: "11px 22px",
            borderRadius: RADIUS.pill,
            backgroundColor: accent.soft,
            color: accent.strong,
            fontSize: 31,
            fontWeight: 700,
            opacity: verdictP,
            transform: `translateY(${(1 - verdictP) * 14}px)`,
          }}
        >
          {scene.verdict}
        </div>
      ) : null}
    </div>
  );
};
