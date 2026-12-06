import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { HighlightText } from "../components/HighlightText";
import { enterSpring, SPRING_CRISP, SPRING_SMOOTH } from "../motion";
import {
  FONT_MONO,
  FONT_SANS,
  PAPER_PALETTE,
  RADIUS,
  type AccentTokens,
} from "../theme";
import type { QuoteSceneData } from "../types";

interface QuoteSceneProps {
  scene: QuoteSceneData;
  accent: AccentTokens;
}

export const QuoteScene: React.FC<QuoteSceneProps> = ({ scene, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const tagP = enterSpring(frame, fps, 0.06, SPRING_CRISP);
  const quoteP = enterSpring(frame, fps, 0.16, SPRING_SMOOTH);
  const lineP = enterSpring(frame, fps, 0.42, SPRING_SMOOTH);
  const footP = enterSpring(frame, fps, 0.52, SPRING_CRISP);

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
        gap: 34,
        fontFamily: FONT_SANS,
        paddingRight: 88,
      }}
    >
      {/* Top Eyebrow */}
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 14,
          opacity: tagP,
          transform: `translateY(${(1 - tagP) * 18}px)`,
        }}
      >
        <span
          style={{
            padding: "10px 22px",
            borderRadius: RADIUS.pill,
            backgroundColor: "rgba(255, 255, 255, 0.09)",
            border: `1.5px solid ${PAPER_PALETTE.hairlineOnDark}`,
            color: PAPER_PALETTE.inkOnDark,
            fontFamily: FONT_MONO,
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
          }}
        >
          {scene.eyebrow}
        </span>
        {scene.highlightTag ? (
          <span
            style={{
              padding: "10px 22px",
              borderRadius: RADIUS.pill,
              backgroundColor: accent.primary,
              color: "#FFFFFF",
              fontSize: 26,
              fontWeight: 700,
            }}
          >
            {scene.highlightTag}
          </span>
        ) : null}
      </div>

      {/* Editorial Quote Mark */}
      <div
        style={{
          fontFamily: "Georgia, serif",
          fontSize: 132,
          lineHeight: 0.65,
          color: accent.primary,
          opacity: quoteP * 0.9,
          transform: `translateY(${(1 - quoteP) * 16}px)`,
        }}
      >
        “
      </div>

      {/* High-Contrast Keynote Statement */}
      <div
        style={{
          fontSize: 64,
          fontWeight: 800,
          lineHeight: 1.24,
          letterSpacing: "-0.028em",
          color: PAPER_PALETTE.inkOnDark,
          whiteSpace: "pre-line",
          opacity: quoteP,
          transform: `translateY(${(1 - quoteP) * 32}px)`,
        }}
      >
        <HighlightText
          text={scene.quote}
          accent={accent}
          delaySec={0.32}
          variant="dark"
        />
      </div>

      {/* Accent Line */}
      <svg width="220" height="6" viewBox="0 0 220 6">
        <line
          x1="0"
          y1="3"
          x2="220"
          y2="3"
          stroke={accent.primary}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray="220"
          strokeDashoffset={interpolate(lineP, [0, 1], [220, 0])}
        />
      </svg>

      {/* Attribution */}
      {scene.attribution ? (
        <div
          style={{
            fontSize: 32,
            fontWeight: 500,
            color: PAPER_PALETTE.inkMutedOnDark,
            opacity: footP,
            transform: `translateY(${(1 - footP) * 16}px)`,
          }}
        >
          {scene.attribution}
        </div>
      ) : null}
    </div>
  );
};
