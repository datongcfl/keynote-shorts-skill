import type { AccentPreset } from "./types";

export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;
export const DEFAULT_FPS = 60;
export const DEFAULT_TRANSITION_SEC = 0.28;

/**
 * Safe-area geometry for 9:16 Chinese & global short-video platforms
 * (Douyin, Xiaohongshu, WeChat Channels, YouTube Shorts).
 */
export const SAFE_AREA = {
  /**
   * Calibrated from real Douyin recommendation-feed captures:
   * Douyin's top nav & bottom tab bar sit OUTSIDE the 9:16 frame;
   * 136px gives clean top breathing room (also clears profile back icon).
   */
  top: 136,
  /** Bottom ~18.8% overlaid by @author, 2-line caption & AI-generated notice */
  bottom: 360,
  /** Outer horizontal padding for cards */
  side: 64,
  /** Right-hand interaction column (avatar + like/comment/bookmark/share/disc) */
  rightInteractionWidth: 152,
  rightInteractionTop: 740,
  rightInteractionBottom: 1840,
  /** Dedicated subtitle band sitting cleanly above the bottom overlay zone */
  subtitleBottomOffset: 384,
  subtitleBandHeight: 152,
} as const;

export const PAPER_PALETTE = {
  bg: "#F6F5F0",
  bgWarm: "#EFECE4",
  surface: "#FFFFFF",
  surfaceMuted: "#F2F1EC",
  surfaceDark: "#141416",
  surfaceDarkElevated: "#1E1E22",
  ink: "#111113",
  inkSecondary: "#48484D",
  inkMuted: "#76767D",
  inkOnDark: "#F7F7F9",
  inkMutedOnDark: "#A1A1AA",
  hairline: "rgba(17, 17, 19, 0.09)",
  hairlineStrong: "rgba(17, 17, 19, 0.16)",
  hairlineOnDark: "rgba(255, 255, 255, 0.12)",
  danger: "#D9383A",
  dangerSoft: "#FDECEC",
  success: "#0F8A5F",
  successSoft: "#E7F7F0",
  shadowCard:
    "0 24px 64px rgba(17, 17, 19, 0.065), 0 4px 14px rgba(17, 17, 19, 0.035)",
  shadowFloat:
    "0 30px 80px rgba(17, 17, 19, 0.12), 0 8px 20px rgba(17, 17, 19, 0.06)",
} as const;

export interface AccentTokens {
  primary: string;
  strong: string;
  soft: string;
  tintBorder: string;
  highlightMark: string;
  glow: string;
}

export const ACCENT_PRESETS: Record<AccentPreset, AccentTokens> = {
  cobalt: {
    primary: "#0066FF",
    strong: "#004ECC",
    soft: "#E9F2FF",
    tintBorder: "rgba(0, 102, 255, 0.22)",
    highlightMark: "rgba(0, 102, 255, 0.15)",
    glow: "rgba(0, 102, 255, 0.14)",
  },
  vermilion: {
    primary: "#FF4D1C",
    strong: "#D9380E",
    soft: "#FFF0EB",
    tintBorder: "rgba(255, 77, 28, 0.24)",
    highlightMark: "rgba(255, 77, 28, 0.15)",
    glow: "rgba(255, 77, 28, 0.14)",
  },
  emerald: {
    primary: "#009966",
    strong: "#007A52",
    soft: "#E7F8F1",
    tintBorder: "rgba(0, 153, 102, 0.24)",
    highlightMark: "rgba(0, 153, 102, 0.16)",
    glow: "rgba(0, 153, 102, 0.14)",
  },
  indigo: {
    primary: "#5856D6",
    strong: "#4240B5",
    soft: "#F0EFFF",
    tintBorder: "rgba(88, 86, 214, 0.24)",
    highlightMark: "rgba(88, 86, 214, 0.16)",
    glow: "rgba(88, 86, 214, 0.14)",
  },
};

export const FONT_SANS =
  '"MiSans", "SF Pro Display", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", "Segoe UI", system-ui, -apple-system, sans-serif';

export const FONT_MONO =
  '"Cascadia Mono", "SF Mono", "JetBrains Mono", "MiSans", "Consolas", ui-monospace, monospace';

export const RADIUS = {
  pill: 999,
  sm: 14,
  md: 22,
  lg: 32,
  xl: 40,
} as const;
