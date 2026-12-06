import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { enterSpring, SPRING_CRISP } from "../motion";
import type { AccentTokens } from "../theme";

interface Segment {
  text: string;
  highlighted: boolean;
}

export const parseHighlightSegments = (input: string): Segment[] => {
  const regex = /\*\*(.+?)\*\*/g;
  const segments: Segment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null = regex.exec(input);

  while (match !== null) {
    if (match.index > lastIndex) {
      segments.push({
        text: input.slice(lastIndex, match.index),
        highlighted: false,
      });
    }
    segments.push({
      text: match[1],
      highlighted: true,
    });
    lastIndex = match.index + match[0].length;
    match = regex.exec(input);
  }

  if (lastIndex < input.length) {
    segments.push({
      text: input.slice(lastIndex),
      highlighted: false,
    });
  }

  return segments;
};

interface HighlightTextProps {
  text: string;
  accent: AccentTokens;
  delaySec?: number;
  variant?: "marker" | "pill" | "dark";
}

export const HighlightText: React.FC<HighlightTextProps> = ({
  text,
  accent,
  delaySec = 0.22,
  variant = "marker",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const segments = parseHighlightSegments(text);
  let highlightIndex = 0;

  return (
    <>
      {segments.map((seg, idx) => {
        if (!seg.highlighted) {
          return <React.Fragment key={idx}>{seg.text}</React.Fragment>;
        }

        const currentHighlightIdx = highlightIndex++;
        const progress = enterSpring(
          frame,
          fps,
          delaySec + currentHighlightIdx * 0.14,
          SPRING_CRISP,
        );

        if (variant === "dark") {
          return (
            <span
              key={idx}
              style={{
                position: "relative",
                display: "inline-block",
                padding: "0 12px",
                margin: "0 2px",
                borderRadius: 14,
                color: "#FFFFFF",
              }}
            >
              <span
                style={{
                  position: "absolute",
                  inset: "4px 0",
                  borderRadius: 14,
                  backgroundColor: accent.primary,
                  transformOrigin: "left center",
                  transform: `scaleX(${progress})`,
                  zIndex: 0,
                }}
              />
              <span style={{ position: "relative", zIndex: 1 }}>{seg.text}</span>
            </span>
          );
        }

        if (variant === "pill") {
          return (
            <span
              key={idx}
              style={{
                position: "relative",
                display: "inline-block",
                padding: "2px 14px",
                margin: "0 3px",
                color: accent.strong,
              }}
            >
              <span
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: 14,
                  backgroundColor: accent.soft,
                  border: `1.5px solid ${accent.tintBorder}`,
                  transformOrigin: "left center",
                  transform: `scaleX(${progress})`,
                  zIndex: 0,
                }}
              />
              <span style={{ position: "relative", zIndex: 1 }}>{seg.text}</span>
            </span>
          );
        }

        return (
          <span
            key={idx}
            style={{
              position: "relative",
              display: "inline-block",
              padding: "0 6px",
              color: accent.strong,
            }}
          >
            <span
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 4,
                height: "36%",
                borderRadius: 8,
                backgroundColor: accent.highlightMark,
                transformOrigin: "left center",
                transform: `scaleX(${progress})`,
                zIndex: 0,
              }}
            />
            <span style={{ position: "relative", zIndex: 1 }}>{seg.text}</span>
          </span>
        );
      })}
    </>
  );
};
