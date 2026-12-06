import React from "react";
import {
  Img,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  easeProgress,
  enterSpring,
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
import type { ShowcaseSceneData } from "../types";

interface ShowcaseSceneProps {
  scene: ShowcaseSceneData;
  accent: AccentTokens;
}

const FRAME_W = 952;
const FRAME_H = 650;

export const ShowcaseScene: React.FC<ShowcaseSceneProps> = ({
  scene,
  accent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headP = enterSpring(frame, fps, 0.04, SPRING_CRISP);
  const frameP = enterSpring(frame, fps, 0.14, SPRING_SMOOTH);

  const zoomStart = scene.zoom?.startSec ?? 1.1;
  const zoomP = scene.zoom ? easeProgress(frame, fps, zoomStart, 0.9) : 0;

  // Subtle continuous Ken Burns micro-push after initial zoom settles
  const breathScale = interpolate(
    frame,
    [zoomStart * fps, Math.max((zoomStart + 0.5) * fps, scene.durationSec * fps)],
    [0, 0.035],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Mockup cards already fit 952px cleanly; avoid zooming past 1.03x so inner columns never clip
  const isMockup = scene.media.kind === "mockup";
  const maxZoom = isMockup ? Math.min(scene.zoom?.scale ?? 1, 1.03) : (scene.zoom?.scale ?? 1);
  const targetScale = scene.zoom
    ? 1 + (maxZoom - 1) * zoomP + (isMockup ? 0 : breathScale)
    : 1 + (isMockup ? 0 : breathScale * 0.6);
  const focalX = scene.zoom ? scene.zoom.x : 0.5;
  const focalY = scene.zoom ? scene.zoom.y : 0.5;
  const panX = isMockup ? 0 : (0.5 - focalX) * FRAME_W * (targetScale - 1) * 0.72;
  const panY = isMockup ? 0 : (0.5 - focalY) * FRAME_H * (targetScale - 1) * 0.72;

  const calloutStart = scene.callout?.appearSec ?? zoomStart + 0.35;
  const calloutP = scene.callout
    ? enterSpring(frame, fps, calloutStart, SPRING_SNAPPY)
    : 0;
  const arrowDraw = scene.callout
    ? easeProgress(frame, fps, calloutStart + 0.05, 0.48)
    : 0;
  const reticlePulse =
    1 + Math.sin(Math.max(0, frame - calloutStart * fps) / 14) * 0.008;
  const spotlightMaskId = `spotlight-mask-${scene.id}`;

  // Map normalized target point into transformed stage coordinates
  const rawTx = (scene.callout?.targetX ?? 0.5) * FRAME_W;
  const rawTy = (scene.callout?.targetY ?? 0.5) * FRAME_H;
  const tx = FRAME_W / 2 + (rawTx - FRAME_W / 2) * targetScale + panX;
  const ty = FRAME_H / 2 + (rawTy - FRAME_H / 2) * targetScale + panY;

  const rawBoxW = (scene.callout?.boxWidth ?? 0.34) * FRAME_W * targetScale;
  const rawBoxH = (scene.callout?.boxHeight ?? 0.17) * FRAME_H * targetScale;
  const boxW = Math.min(FRAME_W - 56, rawBoxW);
  const boxH = Math.min(FRAME_H - 56, rawBoxH);
  const boxX = Math.max(28, Math.min(FRAME_W - 28 - boxW, tx - boxW / 2));
  const boxY = Math.max(28, Math.min(FRAME_H - 28 - boxH, ty - boxH / 2));
  const boxCenterX = boxX + boxW / 2;

  // Place callout pill cleanly on left-upper or left-lower side to avoid right platform icons
  const pillOnTop = boxY + boxH / 2 > FRAME_H * 0.48;
  const pillX = 36;
  const pillY = pillOnTop ? 36 : FRAME_H - 134;
  const arrowStartX = pillX + 260;
  const arrowStartY = pillOnTop ? pillY + 96 : pillY + 6;
  const arrowEndX = Math.max(48, Math.min(FRAME_W - 48, boxCenterX));
  const arrowEndY = pillOnTop
    ? Math.max(48, boxY - 8)
    : Math.min(FRAME_H - 48, boxY + boxH + 8);
  const ctrlX = (arrowStartX + arrowEndX) / 2 - 28;
  const ctrlY = (arrowStartY + arrowEndY) / 2 + (pillOnTop ? 24 : -24);
  const arrowPath = `M ${arrowStartX} ${arrowStartY} Q ${ctrlX} ${ctrlY} ${arrowEndX} ${arrowEndY}`;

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
        gap: 24,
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
            fontSize: 55,
            fontWeight: 800,
            lineHeight: 1.15,
            letterSpacing: "-0.03em",
            color: PAPER_PALETTE.ink,
          }}
        >
          {scene.title}
        </div>
      </div>

      {/* Screen Recording / Product UI Frame */}
      <div
        style={{
          position: "relative",
          width: FRAME_W,
          height: FRAME_H,
          borderRadius: RADIUS.lg,
          backgroundColor: PAPER_PALETTE.surface,
          border: `1.5px solid ${PAPER_PALETTE.hairlineStrong}`,
          boxShadow: PAPER_PALETTE.shadowFloat,
          overflow: "hidden",
          opacity: frameP,
          transform: `translateY(${(1 - frameP) * 36}px) scale(${0.96 + frameP * 0.04})`,
        }}
      >
        {/* Zoomable Media Viewport */}
        <div
          style={{
            width: "100%",
            height: "100%",
            transformOrigin: "center center",
            transform: `translate(${panX}px, ${panY}px) scale(${targetScale})`,
          }}
        >
          {scene.media.kind === "image" ? (
            <div
              style={{
                width: "100%",
                height: "100%",
                backgroundColor: scene.media.backgroundColor ?? "#FFFFFF",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {scene.media.windowTitle ? (
                <div
                  style={{
                    height: 54,
                    padding: "0 24px",
                    borderBottom: `1px solid ${PAPER_PALETTE.hairline}`,
                    backgroundColor: "#FAF9F6",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexShrink: 0,
                  }}
                >
                  <div style={{ display: "flex", gap: 9 }}>
                    <span
                      style={{
                        width: 13,
                        height: 13,
                        borderRadius: 999,
                        backgroundColor: "#FF5F56",
                      }}
                    />
                    <span
                      style={{
                        width: 13,
                        height: 13,
                        borderRadius: 999,
                        backgroundColor: "#FFBD2E",
                      }}
                    />
                    <span
                      style={{
                        width: 13,
                        height: 13,
                        borderRadius: 999,
                        backgroundColor: "#27C93F",
                      }}
                    />
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 18,
                      fontWeight: 600,
                      color: PAPER_PALETTE.inkSecondary,
                    }}
                  >
                    {scene.media.windowTitle}
                  </div>
                  <div
                    style={{
                      padding: "4px 12px",
                      borderRadius: RADIUS.pill,
                      backgroundColor: accent.soft,
                      color: accent.strong,
                      fontSize: 15,
                      fontWeight: 700,
                    }}
                  >
                    {scene.media.badge ?? "UI"}
                  </div>
                </div>
              ) : null}
              <div
                style={{
                  flex: 1,
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: scene.media.fit === "contain" ? 28 : 0,
                  overflow: "hidden",
                }}
              >
                <Img
                  src={staticFile(scene.media.src)}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: scene.media.fit ?? "cover",
                    borderRadius: scene.media.fit === "contain" ? 14 : 0,
                  }}
                />
              </div>
            </div>
          ) : null}

          {scene.media.kind === "video" ? (
            <OffthreadVideo
              src={staticFile(scene.media.src)}
              startFrom={Math.round((scene.media.startFromSec ?? 0) * fps)}
              muted
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          ) : null}

          {scene.media.kind === "mockup" ? (
            <div
              style={{
                width: "100%",
                height: "100%",
                backgroundColor: "#FAF9F6",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* macOS Window Chrome */}
              <div
                style={{
                  height: 58,
                  padding: "0 24px",
                  borderBottom: `1px solid ${PAPER_PALETTE.hairline}`,
                  backgroundColor: "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div style={{ display: "flex", gap: 10 }}>
                  <span
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 999,
                      backgroundColor: "#FF5F56",
                    }}
                  />
                  <span
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 999,
                      backgroundColor: "#FFBD2E",
                    }}
                  />
                  <span
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 999,
                      backgroundColor: "#27C93F",
                    }}
                  />
                </div>
                <div
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 19,
                    fontWeight: 600,
                    color: PAPER_PALETTE.inkSecondary,
                  }}
                >
                  {scene.media.windowTitle}
                </div>
                <div
                  style={{
                    padding: "4px 12px",
                    borderRadius: RADIUS.pill,
                    backgroundColor: accent.soft,
                    color: accent.strong,
                    fontSize: 16,
                    fontWeight: 700,
                  }}
                >
                  {scene.media.badge ?? "LIVE"}
                </div>
              </div>

              {/* Workspace Body */}
              <div
                style={{
                  flex: 1,
                  padding: 28,
                  display: "flex",
                  flexDirection: "column",
                  gap: 20,
                }}
              >
                {/* Prompt bar */}
                <div
                  style={{
                    backgroundColor: "#FFFFFF",
                    border: `1.5px solid ${PAPER_PALETTE.hairline}`,
                    borderRadius: 18,
                    padding: "18px 22px",
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                  }}
                >
                  <span
                    style={{
                      padding: "6px 12px",
                      borderRadius: 10,
                      backgroundColor: PAPER_PALETTE.surfaceDark,
                      color: "#FFFFFF",
                      fontFamily: FONT_MONO,
                      fontSize: 16,
                      fontWeight: 700,
                    }}
                  >
                    CMD
                  </span>
                  <span
                    style={{
                      fontSize: 22,
                      fontWeight: 600,
                      color: PAPER_PALETTE.ink,
                    }}
                  >
                    {scene.media.prompt}
                  </span>
                </div>

                {/* Pipeline Steps */}
                <div style={{ display: "flex", gap: 14 }}>
                  {scene.media.steps.map((step, idx) => (
                    <div
                      key={idx}
                      style={{
                        flex: 1,
                        backgroundColor:
                          step.status === "active" ? accent.soft : "#FFFFFF",
                        border: `1.5px solid ${
                          step.status === "active"
                            ? accent.tintBorder
                            : PAPER_PALETTE.hairline
                        }`,
                        borderRadius: 18,
                        padding: "16px 18px",
                        display: "flex",
                        flexDirection: "column",
                        gap: 6,
                      }}
                    >
                      <div
                        style={{
                          fontFamily: FONT_MONO,
                          fontSize: 15,
                          fontWeight: 700,
                          color:
                            step.status === "active"
                              ? accent.primary
                              : PAPER_PALETTE.success,
                        }}
                      >
                        {step.status === "active" ? "● RUNNING" : "✓ DONE"}
                      </div>
                      <div
                        style={{
                          fontSize: 21,
                          fontWeight: 700,
                          color: PAPER_PALETTE.ink,
                        }}
                      >
                        {step.label}
                      </div>
                      <div
                        style={{
                          fontSize: 17,
                          color: PAPER_PALETTE.inkMuted,
                        }}
                      >
                        {step.detail}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Output Card */}
                <div
                  style={{
                    flex: 1,
                    backgroundColor: "#FFFFFF",
                    border: `1.5px solid ${PAPER_PALETTE.hairline}`,
                    borderRadius: 20,
                    padding: "22px 24px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <span
                      style={{
                        fontSize: 22,
                        fontWeight: 800,
                        color: PAPER_PALETTE.ink,
                      }}
                    >
                      {scene.media.outputTitle}
                    </span>
                    <span
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 16,
                        fontWeight: 700,
                        color: PAPER_PALETTE.success,
                      }}
                    >
                      READY IN 8.4s
                    </span>
                  </div>
                  {scene.media.outputLines.map((line, idx) => (
                    <div
                      key={idx}
                      style={{
                        fontSize: 20,
                        fontWeight: 500,
                        color: PAPER_PALETTE.inkSecondary,
                        padding: "10px 14px",
                        borderRadius: 12,
                        backgroundColor: idx === 0 ? accent.soft : "#F6F5F0",
                        borderLeft:
                          idx === 0 ? `4px solid ${accent.primary}` : "none",
                      }}
                    >
                      {line}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Dynamic SVG Spotlight Dimming Mask, Highlight Focus Box & Curved Arrow */}
        {scene.callout ? (
          <svg
            width={FRAME_W}
            height={FRAME_H}
            viewBox={`0 0 ${FRAME_W} ${FRAME_H}`}
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
            }}
          >
            <defs>
              <mask id={spotlightMaskId}>
                <rect x="0" y="0" width={FRAME_W} height={FRAME_H} fill="white" />
                <rect
                  x={boxX}
                  y={boxY}
                  width={boxW}
                  height={boxH}
                  rx={18}
                  fill="black"
                />
              </mask>
            </defs>

            {/* Spotlight dim overlay outside the highlight reticle */}
            <rect
              x="0"
              y="0"
              width={FRAME_W}
              height={FRAME_H}
              fill={`rgba(17, 17, 19, ${0.3 * calloutP})`}
              mask={`url(#${spotlightMaskId})`}
            />

            {/* Crisp glowing border around the illuminated focus area */}
            <rect
              x={boxX}
              y={boxY}
              width={boxW}
              height={boxH}
              rx={18}
              fill="rgba(255, 255, 255, 0.03)"
              stroke={accent.primary}
              strokeWidth={4}
              opacity={calloutP}
              style={{
                transformOrigin: `${boxCenterX}px ${boxY + boxH / 2}px`,
                transform: `scale(${reticlePulse})`,
              }}
            />
            {/* Soft white halo behind pointer path for legibility */}
            <path
              d={arrowPath}
              fill="none"
              stroke="rgba(255, 255, 255, 0.85)"
              strokeWidth={9}
              strokeLinecap="round"
              strokeDasharray="600"
              strokeDashoffset={interpolate(arrowDraw, [0, 1], [600, 0])}
            />
            {/* Animated curved pointer path */}
            <path
              d={arrowPath}
              fill="none"
              stroke={accent.primary}
              strokeWidth={4.5}
              strokeLinecap="round"
              strokeDasharray="600"
              strokeDashoffset={interpolate(arrowDraw, [0, 1], [600, 0])}
            />
            {/* Target dot with white ring */}
            <circle
              cx={arrowEndX}
              cy={arrowEndY}
              r={10 * calloutP}
              fill={accent.primary}
              stroke="#FFFFFF"
              strokeWidth={3}
            />
          </svg>
        ) : null}

        {/* Floating Callout Pill */}
        {scene.callout ? (
          <div
            style={{
              position: "absolute",
              left: pillX,
              top: pillY,
              padding: "16px 24px",
              borderRadius: RADIUS.md,
              backgroundColor: PAPER_PALETTE.surfaceDark,
              color: "#FFFFFF",
              boxShadow: PAPER_PALETTE.shadowFloat,
              display: "flex",
              flexDirection: "column",
              gap: 4,
              maxWidth: 560,
              opacity: calloutP,
              transform: `translateY(${(1 - calloutP) * 14}px) scale(${0.92 + calloutP * 0.08})`,
            }}
          >
            <div style={{ fontSize: 28, fontWeight: 700 }}>
              {scene.callout.label}
            </div>
            {scene.callout.sublabel ? (
              <div
                style={{
                  fontSize: 23,
                  fontWeight: 500,
                  color: PAPER_PALETTE.inkMutedOnDark,
                }}
              >
                {scene.callout.sublabel}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Optional Footer Caption */}
      {scene.caption ? (
        <div
          style={{
            fontSize: 27,
            fontWeight: 600,
            color: PAPER_PALETTE.inkMuted,
            opacity: frameP,
          }}
        >
          {scene.caption}
        </div>
      ) : null}
    </div>
  );
};
