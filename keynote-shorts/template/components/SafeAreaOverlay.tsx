import React from "react";
import { AbsoluteFill } from "remotion";
import {
  FONT_MONO,
  FONT_SANS,
  SAFE_AREA,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
} from "../theme";

const ACTION_ITEMS = [
  { label: "186", kind: "heart" as const },
  { label: "52", kind: "comment" as const },
  { label: "209", kind: "star" as const },
  { label: "44", kind: "share" as const },
];

const ActionIcon: React.FC<{ kind: (typeof ACTION_ITEMS)[number]["kind"] }> = ({
  kind,
}) => {
  if (kind === "heart") {
    return (
      <svg width="56" height="56" viewBox="0 0 24 24" fill="rgba(255,255,255,0.92)">
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
      </svg>
    );
  }
  if (kind === "comment") {
    return (
      <svg width="54" height="54" viewBox="0 0 24 24" fill="rgba(255,255,255,0.92)">
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      </svg>
    );
  }
  if (kind === "star") {
    return (
      <svg width="56" height="56" viewBox="0 0 24 24" fill="rgba(255,255,255,0.92)">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
    );
  }
  return (
    <svg width="54" height="54" viewBox="0 0 24 24" fill="rgba(255,255,255,0.92)">
      <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z" />
    </svg>
  );
};

/**
 * 1:1 Douyin recommendation-feed UI simulator + safe-zone guide.
 * Enabled only during Studio preview or `--props='{"showSafeArea":true}'` stills.
 */
export const SafeAreaOverlay: React.FC = () => {
  const safeContentBottom =
    SAFE_AREA.subtitleBottomOffset + SAFE_AREA.subtitleBandHeight;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        zIndex: 99,
        fontFamily: FONT_SANS,
      }}
    >
      {/* Subtle Top Breathing Margin Guide (Douyin top nav sits outside 9:16) */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: SAFE_AREA.top,
          borderBottom: "2px dashed rgba(0, 102, 255, 0.35)",
          backgroundColor: "rgba(0, 102, 255, 0.04)",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          padding: "10px 24px",
          fontFamily: FONT_MONO,
          fontSize: 18,
          fontWeight: 700,
          color: "rgba(0, 78, 204, 0.75)",
        }}
      >
        <span>TOP MARGIN ({SAFE_AREA.top}px · 推荐页顶栏在画外)</span>
        <span>SIMULATOR · AUTO-HIDDEN ON RENDER</span>
      </div>

      {/* Simulated Douyin Bottom Caption + AI Notice Scrim */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: SAFE_AREA.bottom,
          background:
            "linear-gradient(to top, rgba(16, 16, 20, 0.66) 0%, rgba(16, 16, 20, 0.36) 65%, rgba(16, 16, 20, 0) 100%)",
          borderTop: "2px dashed rgba(255, 59, 48, 0.7)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          padding: "0 180px 44px 36px",
          gap: 12,
        }}
      >
        <div
          style={{
            fontSize: 38,
            fontWeight: 700,
            color: "rgba(255, 255, 255, 0.94)",
            textShadow: "0 2px 8px rgba(0,0,0,0.45)",
          }}
        >
          @AI提效实验室
        </div>
        <div
          style={{
            fontSize: 30,
            fontWeight: 500,
            lineHeight: 1.4,
            color: "rgba(255, 255, 255, 0.88)",
            textShadow: "0 2px 8px rgba(0,0,0,0.45)",
          }}
        >
          用 React + Remotion 写代码出片，改一行 JSON 批量生成 60fps 竖屏视频... 展开
        </div>
        <div
          style={{
            fontSize: 24,
            fontWeight: 500,
            color: "rgba(255, 255, 255, 0.72)",
            textShadow: "0 1px 4px rgba(0,0,0,0.4)",
          }}
        >
          作者声明：内容由 AI 生成 &gt;
        </div>
      </div>

      {/* Simulated Douyin Right Interaction Rail */}
      <div
        style={{
          position: "absolute",
          top: SAFE_AREA.rightInteractionTop,
          right: 16,
          width: SAFE_AREA.rightInteractionWidth - 16,
          height:
            SAFE_AREA.rightInteractionBottom - SAFE_AREA.rightInteractionTop,
          borderLeft: "2px dashed rgba(230, 126, 0, 0.65)",
          backgroundColor: "rgba(255, 149, 0, 0.06)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "16px 0 28px",
        }}
      >
        {/* Creator Avatar + Follow Plus */}
        <div style={{ position: "relative", marginBottom: 12 }}>
          <div
            style={{
              width: 92,
              height: 92,
              borderRadius: "50%",
              border: "3px solid #FFFFFF",
              background: "linear-gradient(135deg, #1E293B 0%, #0066FF 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#FFFFFF",
              fontSize: 28,
              fontWeight: 800,
              boxShadow: "0 4px 14px rgba(0,0,0,0.28)",
            }}
          >
            AI
          </div>
          <div
            style={{
              position: "absolute",
              bottom: -10,
              left: "50%",
              transform: "translateX(-50%)",
              width: 34,
              height: 34,
              borderRadius: "50%",
              backgroundColor: "#FE2C55",
              color: "#FFFFFF",
              fontSize: 24,
              fontWeight: 800,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            +
          </div>
        </div>

        {/* Like / Comment / Star / Share */}
        {ACTION_ITEMS.map((item) => (
          <div
            key={item.kind}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 4,
              filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.35))",
            }}
          >
            <ActionIcon kind={item.kind} />
            <span
              style={{
                fontSize: 24,
                fontWeight: 700,
                color: "rgba(255,255,255,0.92)",
              }}
            >
              {item.label}
            </span>
          </div>
        ))}

        {/* Music / Listen Disc */}
        <div
          style={{
            width: 82,
            height: 82,
            borderRadius: "50%",
            backgroundColor: "rgba(20, 20, 24, 0.85)",
            border: "6px solid rgba(60, 60, 68, 0.9)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#FFFFFF",
            fontSize: 18,
            fontWeight: 700,
          }}
        >
          听抖音
        </div>
      </div>

      {/* Subtitle Band Guide */}
      <div
        style={{
          position: "absolute",
          left: SAFE_AREA.rightInteractionWidth,
          right: SAFE_AREA.rightInteractionWidth,
          bottom: SAFE_AREA.subtitleBottomOffset,
          height: SAFE_AREA.subtitleBandHeight,
          border: "2px dashed rgba(0, 102, 255, 0.5)",
        }}
      />

      {/* Core Stage Frame Box */}
      <div
        style={{
          position: "absolute",
          top: SAFE_AREA.top + 92,
          left: SAFE_AREA.side,
          width: VIDEO_WIDTH - SAFE_AREA.side * 2,
          height: VIDEO_HEIGHT - SAFE_AREA.top - 92 - safeContentBottom - 20,
          border: "1.5px solid rgba(15, 138, 95, 0.45)",
        }}
      />
    </AbsoluteFill>
  );
};
