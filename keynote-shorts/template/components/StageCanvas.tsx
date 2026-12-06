import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BRAND_CONFIG } from "../brand.config";
import {
  FONT_MONO,
  FONT_SANS,
  PAPER_PALETTE,
  SAFE_AREA,
  type AccentTokens,
} from "../theme";
import type { ScheduledScene } from "../timeline";

interface StageCanvasProps {
  seriesLabel: string;
  issueNo: string;
  accent: AccentTokens;
  scenes: ScheduledScene[];
  totalFrames: number;
  darkMix: number;
}

export const StageCanvas: React.FC<StageCanvasProps> = ({
  seriesLabel,
  issueNo,
  accent,
  scenes,
  totalFrames,
  darkMix,
}) => {
  const frame = useCurrentFrame();
  const driftX = interpolate(frame, [0, totalFrames], [-40, 50], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const driftY = interpolate(frame, [0, totalFrames], [0, 80], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const isDarkDominant = darkMix > 0.5;
  const headerInk = isDarkDominant ? PAPER_PALETTE.inkOnDark : PAPER_PALETTE.ink;
  const headerMuted = isDarkDominant
    ? PAPER_PALETTE.inkMutedOnDark
    : PAPER_PALETTE.inkMuted;
  const trackBg = isDarkDominant
    ? "rgba(255, 255, 255, 0.16)"
    : "rgba(17, 17, 19, 0.10)";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PAPER_PALETTE.bg,
        overflow: "hidden",
      }}
    >
      {/* Subtle architectural paper grid */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(to right, rgba(17, 17, 19, 0.035) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(17, 17, 19, 0.035) 1px, transparent 1px)`,
          backgroundSize: "54px 54px",
          opacity: 1 - darkMix * 0.75,
        }}
      />

      {/* Soft editorial light wash */}
      <div
        style={{
          position: "absolute",
          top: -180 + driftY,
          right: -120 + driftX,
          width: 820,
          height: 820,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${accent.glow} 0%, rgba(255,255,255,0) 68%)`,
          opacity: 0.9 - darkMix * 0.3,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 120 - driftY * 0.5,
          left: -240 - driftX * 0.5,
          width: 760,
          height: 760,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(239, 232, 218, 0.85) 0%, rgba(246,245,240,0) 70%)",
          opacity: 1 - darkMix,
        }}
      />

      {/* Smooth dark graphite inversion layer for Quote / Spotlight scenes */}
      <AbsoluteFill
        style={{
          backgroundColor: PAPER_PALETTE.surfaceDark,
          opacity: darkMix,
        }}
      >
        <AbsoluteFill
          style={{
            backgroundImage: `linear-gradient(to right, rgba(255, 255, 255, 0.04) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(255, 255, 255, 0.04) 1px, transparent 1px)`,
            backgroundSize: "54px 54px",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 260,
            left: 140,
            width: 800,
            height: 800,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${accent.glow} 0%, rgba(20,20,22,0) 65%)`,
            opacity: 0.75,
          }}
        />
      </AbsoluteFill>

      {/* Editorial Top Header + Segmented Story Progress Bar (inside top safe boundary) */}
      <div
        style={{
          position: "absolute",
          top: SAFE_AREA.top,
          left: SAFE_AREA.side,
          right: SAFE_AREA.side,
          display: "flex",
          flexDirection: "column",
          gap: 18,
          zIndex: 20,
        }}
      >
        {/* Segmented scene progress track */}
        <div
          style={{
            display: "flex",
            gap: 8,
            width: "100%",
          }}
        >
          {scenes.map((item) => {
            const segProgress = interpolate(
              frame,
              [item.startFrame, item.endFrame],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            );

            return (
              <div
                key={item.scene.id}
                style={{
                  flex: item.durationFrames,
                  height: 7,
                  borderRadius: 999,
                  backgroundColor: trackBg,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${segProgress * 100}%`,
                    height: "100%",
                    borderRadius: 999,
                    backgroundColor: isDarkDominant ? "#FFFFFF" : accent.primary,
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Minimal magazine masthead row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              fontFamily: FONT_SANS,
              fontSize: 30,
              fontWeight: 700,
              letterSpacing: "0.04em",
              color: headerInk,
              textTransform: "uppercase",
            }}
          >
            <span
              style={{
                width: 12,
                height: 12,
                borderRadius: 999,
                backgroundColor: accent.primary,
                display: "inline-block",
              }}
            />
            <span>{seriesLabel}</span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              fontFamily: FONT_MONO,
              fontSize: 28,
              fontWeight: 600,
              letterSpacing: "0.05em",
              color: headerMuted,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {BRAND_CONFIG.brandHandle ? (
              <span>{BRAND_CONFIG.brandHandle}</span>
            ) : null}
            <span>{issueNo}</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
