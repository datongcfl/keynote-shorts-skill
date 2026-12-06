import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { BRAND_CONFIG } from "./brand.config";
import { KaraokeSubtitle } from "./components/KaraokeSubtitle";
import { SafeAreaOverlay } from "./components/SafeAreaOverlay";
import { StageCanvas } from "./components/StageCanvas";
import { useMiSansFonts } from "./fonts";
import { getSceneEnvelope } from "./motion";
import { BigStatScene } from "./scenes/BigStatScene";
import { ChangelogScene } from "./scenes/ChangelogScene";
import { CompareScene } from "./scenes/CompareScene";
import { HookScene } from "./scenes/HookScene";
import { MetricChartScene } from "./scenes/MetricChartScene";
import { QuoteScene } from "./scenes/QuoteScene";
import { ShowcaseScene } from "./scenes/ShowcaseScene";
import { Stage3DScene } from "./scenes/Stage3DScene";
import { SummaryScene } from "./scenes/SummaryScene";
import { WorkflowScene } from "./scenes/WorkflowScene";
import {
  ACCENT_PRESETS,
  SAFE_AREA,
  type AccentTokens,
} from "./theme";
import { buildEpisodeTimeline, type ScheduledScene } from "./timeline";
import type {
  KeynoteSceneData,
  KeynoteShortProps,
  SubtitleStyle,
} from "./types";

const isDarkScene = (scene: KeynoteSceneData): boolean =>
  scene.type === "quote" ||
  ((scene.type === "big-stat" || scene.type === "stage-3d") &&
    Boolean(scene.darkMode));

const renderSceneContent = (
  scene: KeynoteSceneData,
  accent: AccentTokens,
): React.ReactNode => {
  switch (scene.type) {
    case "hook":
      return <HookScene scene={scene} accent={accent} />;
    case "compare":
      return <CompareScene scene={scene} accent={accent} />;
    case "showcase":
      return <ShowcaseScene scene={scene} accent={accent} />;
    case "metric-chart":
      return <MetricChartScene scene={scene} accent={accent} />;
    case "workflow":
      return <WorkflowScene scene={scene} accent={accent} />;
    case "quote":
      return <QuoteScene scene={scene} accent={accent} />;
    case "summary":
      return <SummaryScene scene={scene} accent={accent} />;
    case "big-stat":
      return <BigStatScene scene={scene} accent={accent} />;
    case "changelog":
      return <ChangelogScene scene={scene} accent={accent} />;
    case "stage-3d":
      return <Stage3DScene scene={scene} accent={accent} />;
  }
};

interface SceneLayerProps {
  scheduled: ScheduledScene;
  totalScenes: number;
  transitionFrames: number;
  accent: AccentTokens;
  subtitleStyle: SubtitleStyle;
  voiceLeadInSec: number;
  fps: number;
}

const SceneLayer: React.FC<SceneLayerProps> = ({
  scheduled,
  totalScenes,
  transitionFrames,
  accent,
  subtitleStyle,
  voiceLeadInSec,
  fps,
}) => {
  const localFrame = useCurrentFrame();
  const envelope = getSceneEnvelope(
    localFrame,
    scheduled.durationFrames,
    transitionFrames,
    scheduled.index === 0,
    scheduled.index === totalScenes - 1,
  );

  const stageTop = SAFE_AREA.top + 92;
  const stageBottom =
    SAFE_AREA.subtitleBottomOffset + SAFE_AREA.subtitleBandHeight + 18;
  const voiceStartFrame = Math.max(0, Math.round(voiceLeadInSec * fps));
  const cueAudios = scheduled.scene.subtitles
    .map((entry, idx) =>
      typeof entry !== "string" && entry.audioSrc
        ? {
            id: `${scheduled.scene.id}-cue-${idx}`,
            src: entry.audioSrc,
            from: Math.max(0, Math.round((entry.startSec ?? voiceLeadInSec) * fps)),
          }
        : null,
    )
    .filter((item): item is { id: string; src: string; from: number } => item !== null);
  const voiceSrc = cueAudios.length === 0 ? scheduled.scene.voice?.audioSrc : undefined;

  return (
    <AbsoluteFill>
      {cueAudios.map((cue) => (
        <Sequence key={cue.id} from={cue.from}>
          <Audio src={staticFile(cue.src)} volume={1} />
        </Sequence>
      ))}
      {voiceSrc ? (
        <Sequence from={voiceStartFrame}>
          <Audio src={staticFile(voiceSrc)} volume={1} />
        </Sequence>
      ) : null}

      <div
        style={{
          position: "absolute",
          top: stageTop,
          bottom: stageBottom,
          left: SAFE_AREA.side,
          right: SAFE_AREA.side,
          opacity: envelope.opacity,
          transform: `translateY(${envelope.translateY}px) scale(${envelope.scale})`,
          transformOrigin: "center center",
        }}
      >
        {renderSceneContent(scheduled.scene, accent)}
      </div>

      <KaraokeSubtitle
        subtitles={scheduled.scene.subtitles}
        localFrame={localFrame}
        durationFrames={scheduled.durationFrames}
        accent={accent}
        darkMode={isDarkScene(scheduled.scene)}
        styleVariant={subtitleStyle}
        voiceLeadInSec={voiceLeadInSec}
        voiceDurationSec={scheduled.scene.voice?.audioDurationSec}
      />
    </AbsoluteFill>
  );
};

interface SfxCue {
  id: string;
  file: string;
  from: number;
  volume: number;
}

const buildSfxCues = (
  scenes: ScheduledScene[],
  fps: number,
  masterVolume: number,
): SfxCue[] => {
  const cues: SfxCue[] = [];

  scenes.forEach((item) => {
    const { scene, startFrame, index } = item;

    // Gentle airy transition whoosh on scene changes
    if (index > 0) {
      cues.push({
        id: `whoosh-${scene.id}`,
        file: "keynote-shorts/sfx/whoosh.wav",
        from: Math.max(0, startFrame - Math.round(fps * 0.04)),
        volume: 0.55 * masterVolume,
      });
    }

    // Scene-specific semantic cues
    if (scene.type === "hook") {
      cues.push({
        id: `pop-${scene.id}`,
        file: "keynote-shorts/sfx/pop.wav",
        from: startFrame + Math.round(fps * 0.12),
        volume: 0.72 * masterVolume,
      });
    } else if (scene.type === "quote" || scene.type === "big-stat") {
      cues.push({
        id: `hit-${scene.id}`,
        file: "keynote-shorts/sfx/hit.wav",
        from: startFrame + Math.round(fps * 0.12),
        volume: 0.78 * masterVolume,
      });
    } else if (scene.type === "showcase" && scene.callout) {
      const appearSec =
        scene.callout.appearSec ?? (scene.zoom?.startSec ?? 1.1) + 0.35;
      cues.push({
        id: `focus-${scene.id}`,
        file: "keynote-shorts/sfx/focus.wav",
        from: startFrame + Math.round(appearSec * fps),
        volume: 0.72 * masterVolume,
      });
    } else if (scene.type === "compare") {
      cues.push({
        id: `pop-${scene.id}-after`,
        file: "keynote-shorts/sfx/pop.wav",
        from: startFrame + Math.round(fps * 0.44),
        volume: 0.65 * masterVolume,
      });
    } else if (
      scene.type === "metric-chart" ||
      scene.type === "workflow" ||
      scene.type === "changelog" ||
      scene.type === "summary"
    ) {
      cues.push({
        id: `pop-${scene.id}`,
        file: "keynote-shorts/sfx/pop.wav",
        from: startFrame + Math.round(fps * 0.18),
        volume: 0.58 * masterVolume,
      });
    }
  });

  return cues;
};

interface StageCanvasLayerProps {
  seriesLabel: string;
  issueNo: string;
  accent: AccentTokens;
  scenes: ScheduledScene[];
  totalFrames: number;
  transitionFrames: number;
}

/**
 * Isolates root-level useCurrentFrame() subscription for darkMix so the parent
 * KeynoteShortVideo composition does not re-render unrelated trees every frame.
 */
const StageCanvasLayer: React.FC<StageCanvasLayerProps> = ({
  seriesLabel,
  issueNo,
  accent,
  scenes,
  totalFrames,
  transitionFrames,
}) => {
  const frame = useCurrentFrame();
  let darkMix = 0;
  for (const item of scenes) {
    if (!isDarkScene(item.scene)) continue;
    const enter = interpolate(
      frame,
      [item.startFrame, item.startFrame + transitionFrames],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
    const exit = interpolate(
      frame,
      [item.endFrame - transitionFrames, item.endFrame],
      [1, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
    darkMix = Math.max(darkMix, Math.min(enter, exit));
  }

  return (
    <StageCanvas
      seriesLabel={seriesLabel}
      issueNo={issueNo}
      accent={accent}
      scenes={scenes}
      totalFrames={totalFrames}
      darkMix={darkMix}
    />
  );
};

export const KeynoteShortVideo: React.FC<KeynoteShortProps> = ({
  episode,
  showSafeArea = false,
  subtitleStyle,
  sfxEnabled,
}) => {
  useMiSansFonts();
  const timeline = useMemo(() => buildEpisodeTimeline(episode), [episode]);

  const resolvedAccentKey = episode.accent ?? BRAND_CONFIG.defaultAccent;
  const accent = ACCENT_PRESETS[resolvedAccentKey] ?? ACCENT_PRESETS.cobalt;
  const resolvedSeriesLabel =
    episode.seriesLabel ?? BRAND_CONFIG.defaultSeriesLabel;
  const resolvedSubtitleStyle =
    subtitleStyle ?? episode.subtitleStyle ?? BRAND_CONFIG.defaultSubtitleStyle;

  const isSfxOn =
    sfxEnabled ?? episode.sfx?.enabled ?? BRAND_CONFIG.sfx.enabled;
  const sfxMasterVolume =
    episode.sfx?.volume ?? BRAND_CONFIG.sfx.masterVolume;
  const voiceLeadInSec =
    episode.voice?.leadInSec ?? BRAND_CONFIG.voice.leadInSec;
  const hasAnyVoice = timeline.scenes.some(
    (s) =>
      Boolean(s.scene.voice?.audioSrc) ||
      s.scene.subtitles.some(
        (sub) => typeof sub !== "string" && Boolean(sub.audioSrc),
      ),
  );
  const bgmBaseVolume = episode.bgm
    ? hasAnyVoice
      ? (episode.bgm.duckVolume ?? 0.12)
      : (episode.bgm.volume ?? 0.28)
    : 0;

  const sfxCues = useMemo(
    () =>
      isSfxOn
        ? buildSfxCues(timeline.scenes, timeline.fps, sfxMasterVolume)
        : [],
    [isSfxOn, timeline.scenes, timeline.fps, sfxMasterVolume],
  );

  return (
    <AbsoluteFill>
      <StageCanvasLayer
        seriesLabel={resolvedSeriesLabel}
        issueNo={episode.issueNo}
        accent={accent}
        scenes={timeline.scenes}
        totalFrames={timeline.totalFrames}
        transitionFrames={timeline.transitionFrames}
      />

      {episode.bgm ? (
        <Audio
          src={staticFile(episode.bgm.src)}
          loop
          volume={(f) => {
            const fadeIn = interpolate(f, [0, timeline.fps * 0.6], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const fadeOut = interpolate(
              f,
              [Math.max(0, timeline.totalFrames - timeline.fps * 0.9), timeline.totalFrames],
              [1, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            );
            return bgmBaseVolume * fadeIn * fadeOut;
          }}
        />
      ) : null}

      {sfxCues.map((cue) => (
        <Sequence key={cue.id} from={cue.from} durationInFrames={timeline.fps}>
          <Audio src={staticFile(cue.file)} volume={cue.volume} />
        </Sequence>
      ))}

      {timeline.scenes.map((scheduled) => (
        <Sequence
          key={scheduled.scene.id}
          from={scheduled.startFrame}
          durationInFrames={scheduled.durationFrames}
          name={`${scheduled.index + 1}-${scheduled.scene.type}`}
        >
          <SceneLayer
            scheduled={scheduled}
            totalScenes={timeline.scenes.length}
            transitionFrames={timeline.transitionFrames}
            accent={accent}
            subtitleStyle={resolvedSubtitleStyle}
            voiceLeadInSec={voiceLeadInSec}
            fps={timeline.fps}
          />
        </Sequence>
      ))}

      {/* Shown in Studio or when explicitly enabled via props (--props '{"showSafeArea":true}') */}
      {showSafeArea ? <SafeAreaOverlay /> : null}
    </AbsoluteFill>
  );
};
