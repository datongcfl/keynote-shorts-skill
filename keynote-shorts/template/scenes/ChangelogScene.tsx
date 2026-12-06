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
import type { ChangelogSceneData, ChangelogTag } from "../types";

interface ChangelogSceneProps {
  scene: ChangelogSceneData;
  accent: AccentTokens;
}

const getTagStyle = (
  tag: ChangelogTag,
  accent: AccentTokens,
): { bg: string; color: string } => {
  switch (tag) {
    case "NEW":
      return { bg: accent.primary, color: "#FFFFFF" };
    case "FREE":
    case "FAST":
      return { bg: accent.soft, color: accent.strong };
    case "PRO":
      return { bg: PAPER_PALETTE.surfaceDark, color: "#FFFFFF" };
    case "FIX":
      return { bg: PAPER_PALETTE.surfaceMuted, color: PAPER_PALETTE.inkSecondary };
  }
};

export const ChangelogScene: React.FC<ChangelogSceneProps> = ({
  scene,
  accent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headP = enterSpring(frame, fps, 0.04, SPRING_CRISP);
  const badgeP = enterSpring(frame, fps, 0.1, SPRING_SNAPPY);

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
          gap: 10,
          opacity: headP,
          transform: `translateY(${(1 - headP) * 22}px)`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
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
          ) : (
            <div />
          )}
          <div
            style={{
              padding: "8px 20px",
              borderRadius: RADIUS.pill,
              backgroundColor: PAPER_PALETTE.surfaceDark,
              color: "#FFFFFF",
              fontFamily: FONT_MONO,
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: "0.04em",
              opacity: badgeP,
              transform: `scale(${0.86 + badgeP * 0.14})`,
            }}
          >
            {scene.versionBadge}
          </div>
        </div>

        <div
          style={{
            fontSize: 54,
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
              fontSize: 34,
              fontWeight: 500,
              color: PAPER_PALETTE.inkMuted,
            }}
          >
            {scene.subtitle}
          </div>
        ) : null}
      </div>

      {/* Changelog / Feature Matrix */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        {scene.items.map((item, idx) => {
          const { delaySec, activeProgress, focusOpacity } =
            getCueSyncedItemTiming(
              scene.subtitles,
              idx,
              scene.items.length,
              frame,
              fps,
              scene.durationSec,
            );
          const rowP = enterSpring(frame, fps, delaySec, SPRING_SMOOTH);
          const tagStyle = getTagStyle(item.tag, accent);

          return (
            <div
              key={idx}
              style={{
                backgroundColor: PAPER_PALETTE.surface,
                border: `1.5px solid ${
                  activeProgress > 0.2 ? accent.primary : PAPER_PALETTE.hairline
                }`,
                borderRadius: RADIUS.md,
                padding: "20px 28px",
                boxShadow:
                  activeProgress > 0.2
                    ? PAPER_PALETTE.shadowFloat
                    : PAPER_PALETTE.shadowCard,
                display: "flex",
                alignItems: "flex-start",
                gap: 20,
                opacity: rowP * focusOpacity,
                transform: `translateY(${(1 - rowP) * 26}px) scale(${0.97 + rowP * 0.03 + activeProgress * 0.014})`,
              }}
            >
              <div
                style={{
                  minWidth: 92,
                  height: 42,
                  borderRadius: RADIUS.pill,
                  backgroundColor: tagStyle.bg,
                  color: tagStyle.color,
                  fontFamily: FONT_MONO,
                  fontSize: 25,
                  fontWeight: 800,
                  letterSpacing: "0.05em",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  marginTop: 2,
                }}
              >
                {item.tag}
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 5,
                }}
              >
                <div
                  style={{
                    fontSize: 36,
                    fontWeight: 800,
                    color: PAPER_PALETTE.ink,
                    letterSpacing: "-0.02em",
                  }}
                >
                  {item.title}
                </div>
                <div
                  style={{
                    fontSize: 33,
                    fontWeight: 500,
                    lineHeight: 1.38,
                    color: PAPER_PALETTE.inkSecondary,
                  }}
                >
                  {item.detail}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
