import { DEFAULT_FPS, DEFAULT_TRANSITION_SEC } from "./theme";
import { secToFrames } from "./motion";
import type { KeynoteSceneData, KeynoteShortEpisode } from "./types";

export interface ScheduledScene {
  scene: KeynoteSceneData;
  index: number;
  startFrame: number;
  durationFrames: number;
  endFrame: number;
}

export interface EpisodeTimeline {
  fps: number;
  transitionFrames: number;
  totalFrames: number;
  scenes: ScheduledScene[];
}

export const buildEpisodeTimeline = (
  episode: KeynoteShortEpisode,
): EpisodeTimeline => {
  const fps = episode.fps ?? DEFAULT_FPS;
  const transitionFrames = Math.round(
    (episode.transitionSec ?? DEFAULT_TRANSITION_SEC) * fps,
  );

  const scheduled: ScheduledScene[] = [];
  let cursor = 0;

  episode.scenes.forEach((scene, index) => {
    const durationFrames = secToFrames(scene.durationSec, fps);
    const startFrame = index === 0 ? 0 : Math.max(0, cursor - transitionFrames);
    const endFrame = startFrame + durationFrames;

    scheduled.push({
      scene,
      index,
      startFrame,
      durationFrames,
      endFrame,
    });

    cursor = endFrame;
  });

  return {
    fps,
    transitionFrames,
    totalFrames: Math.max(fps, cursor),
    scenes: scheduled,
  };
};

export const getTotalDurationInFrames = (
  episode: KeynoteShortEpisode,
): number => buildEpisodeTimeline(episode).totalFrames;
