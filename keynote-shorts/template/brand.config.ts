import type { AccentPreset, SubtitleStyle } from "./types";

/**
 * Global brand configuration for Keynote Shorts.
 * Edit this single file when rebranding, switching channel identity,
 * or spinning up a new matrix account.
 */
export const BRAND_CONFIG = {
  /** Default masthead label when an episode omits seriesLabel */
  defaultSeriesLabel: "AI BRIEF · 效率实测",
  /** Optional compact brand watermark shown beside issueNo (leave empty to hide) */
  brandHandle: "",
  /** Default accent preset across episodes */
  defaultAccent: "cobalt" as AccentPreset,
  /** Default Chinese subtitle animation style */
  defaultSubtitleStyle: "karaoke" as SubtitleStyle,
  /** Default subtle Keynote-style SFX settings */
  sfx: {
    enabled: true,
    masterVolume: 0.36,
  },
  /** Default Doubao TTS 2.0 voiceover settings */
  voice: {
    speaker: "zh_male_liufei_uranus_bigtts",
    speechRate: 5,
    leadInSec: 0.14,
    tailPadSec: 0.38,
  },
  /** Fallback CTA copy when a summary scene omits ctaSubtitle */
  defaultCtaSubtitle: "点赞收藏，下期继续拆解高效率工具",
} as const;
