import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { enterSpring, SPRING_CHART, SPRING_CRISP, SPRING_SNAPPY } from "../motion";
import {
  FONT_MONO,
  FONT_SANS,
  PAPER_PALETTE,
  RADIUS,
  type AccentTokens,
} from "../theme";
import type { MetricChartSceneData } from "../types";

interface MetricChartSceneProps {
  scene: MetricChartSceneData;
  accent: AccentTokens;
}

export const MetricChartScene: React.FC<MetricChartSceneProps> = ({
  scene,
  accent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headP = enterSpring(frame, fps, 0.04, SPRING_CRISP);
  const badgeP = enterSpring(frame, fps, 0.16, SPRING_SNAPPY);
  const cardP = enterSpring(frame, fps, 0.12, SPRING_CRISP);

  const maxVal = Math.max(1, ...scene.bars.map((b) => b.value));
  const chartMaxHeight = 340;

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
      {/* Header Row */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 12,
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
              padding: "10px 24px",
              borderRadius: RADIUS.pill,
              backgroundColor: accent.primary,
              color: "#FFFFFF",
              fontSize: 28,
              fontWeight: 800,
              boxShadow: `0 10px 24px ${accent.glow}`,
              opacity: badgeP,
              transform: `scale(${0.82 + badgeP * 0.18})`,
            }}
          >
            {scene.deltaBadge}
          </div>
        </div>

        <div
          style={{
            fontSize: 55,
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

      {/* Main Keynote Chart Card */}
      <div
        style={{
          backgroundColor: PAPER_PALETTE.surface,
          border: `1.5px solid ${PAPER_PALETTE.hairline}`,
          borderRadius: RADIUS.lg,
          padding: "36px 38px 34px",
          boxShadow: PAPER_PALETTE.shadowCard,
          display: "flex",
          flexDirection: "column",
          gap: 22,
          opacity: cardP,
          transform: `translateY(${(1 - cardP) * 30}px)`,
        }}
      >
        {/* Top Axis Legend */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: `1px solid ${PAPER_PALETTE.hairline}`,
            paddingBottom: 16,
          }}
        >
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 25,
              fontWeight: 700,
              color: PAPER_PALETTE.inkMuted,
            }}
          >
            UNIT · {scene.unit}
          </span>
          {scene.baselineLabel ? (
            <span
              style={{
                fontSize: 25,
                fontWeight: 600,
                color: PAPER_PALETTE.inkMuted,
              }}
            >
              {scene.baselineLabel}
            </span>
          ) : null}
        </div>

        {/* Bar Plot Area */}
        <div
          style={{
            position: "relative",
            height: chartMaxHeight + 130,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-around",
            gap: 28,
            paddingTop: 48,
          }}
        >
          {/* Horizontal faint grid lines */}
          {[0.25, 0.5, 0.75, 1].map((ratio) => (
            <div
              key={ratio}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 72 + chartMaxHeight * ratio,
                borderTop: `1px dashed ${PAPER_PALETTE.hairline}`,
                pointerEvents: "none",
              }}
            />
          ))}

          {scene.bars.map((bar, idx) => {
            const grow = enterSpring(
              frame,
              fps,
              0.26 + idx * 0.14,
              SPRING_CHART,
            );
            const targetHeight = Math.max(
              38,
              Math.round((bar.value / maxVal) * chartMaxHeight),
            );
            const animatedHeight = Math.max(8, targetHeight * grow);
            const currentVal = bar.value * grow;
            const formattedNumber = Number.isInteger(bar.value)
              ? Math.round(currentVal).toString()
              : currentVal.toFixed(1);

            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  height: "100%",
                  zIndex: 1,
                }}
              >
                {/* Animated Numeric Readout */}
                <div
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: bar.highlight ? 44 : 36,
                    fontWeight: 800,
                    color: bar.highlight
                      ? accent.primary
                      : PAPER_PALETTE.inkSecondary,
                    marginBottom: 12,
                    fontVariantNumeric: "tabular-nums",
                    opacity: grow,
                  }}
                >
                  {grow > 0.96 && bar.displayValue
                    ? bar.displayValue
                    : `${formattedNumber}${scene.unit}`}
                </div>

                {/* Bar Column */}
                <div
                  style={{
                    width: "76%",
                    maxWidth: 168,
                    height: animatedHeight,
                    borderRadius: "20px 20px 8px 8px",
                    background: bar.highlight
                      ? `linear-gradient(180deg, ${accent.primary} 0%, ${accent.strong} 100%)`
                      : "#E5E3DC",
                    boxShadow: bar.highlight
                      ? `0 18px 36px ${accent.glow}`
                      : "none",
                    position: "relative",
                  }}
                >
                  {bar.highlight ? (
                    <div
                      style={{
                        position: "absolute",
                        top: 12,
                        left: "50%",
                        transform: "translateX(-50%)",
                        width: 42,
                        height: 6,
                        borderRadius: 999,
                        backgroundColor: "rgba(255,255,255,0.45)",
                      }}
                    />
                  ) : null}
                </div>

                {/* Label */}
                <div
                  style={{
                    marginTop: 18,
                    height: 54,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 4,
                    textAlign: "center",
                  }}
                >
                    <div
                      style={{
                        fontSize: 29,
                        fontWeight: bar.highlight ? 800 : 600,
                        color: bar.highlight
                          ? PAPER_PALETTE.ink
                          : PAPER_PALETTE.inkSecondary,
                      }}
                    >
                      {bar.label}
                    </div>
                    {bar.note ? (
                      <div
                        style={{
                          fontSize: 23,
                          fontWeight: 500,
                          color: PAPER_PALETTE.inkMuted,
                        }}
                      >
                        {bar.note}
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>

          {scene.footnote ? (
            <div
              style={{
                paddingTop: 14,
                borderTop: `1px solid ${PAPER_PALETTE.hairline}`,
                fontSize: 24,
                fontWeight: 500,
                color: PAPER_PALETTE.inkMuted,
              }}
            >
            {scene.footnote}
          </div>
        ) : null}
      </div>
    </div>
  );
};
