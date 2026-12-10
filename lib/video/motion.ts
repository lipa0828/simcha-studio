import type { VideoStyleId } from "./catalog";

export const VIDEO_W = 1080;
export const VIDEO_H = 1920;
export const VIDEO_FPS = 24;

type Motion = {
  cardStart: number;
  cardDur: number;
  lineStart: number;
  lineGap: number;
  lineFade: number;
  lineRise: number;
  group: number;
  hold: number;
  minDuration: number;
  maxDuration: number;
  zoom: number;
  halo: boolean;
  sparkle: boolean;
};

const MOTION: Record<VideoStyleId, Motion> = {
  reveal: {
    cardStart: 0.35,
    cardDur: 1.05,
    lineStart: 1.85,
    lineGap: 0.82,
    lineFade: 0.5,
    lineRise: 28,
    group: 1,
    hold: 4.2,
    minDuration: 14,
    maxDuration: 18,
    zoom: 0.045,
    halo: false,
    sparkle: false,
  },
  glow: {
    cardStart: 0.4,
    cardDur: 1.45,
    lineStart: 2.15,
    lineGap: 1.2,
    lineFade: 0.85,
    lineRise: 12,
    group: 2,
    hold: 4.4,
    minDuration: 14,
    maxDuration: 18,
    zoom: 0.028,
    halo: true,
    sparkle: false,
  },
  sparkle: {
    cardStart: 0.22,
    cardDur: 0.8,
    lineStart: 1.35,
    lineGap: 0.58,
    lineFade: 0.4,
    lineRise: 20,
    group: 1,
    hold: 3.6,
    minDuration: 13,
    maxDuration: 16,
    zoom: 0.055,
    halo: false,
    sparkle: true,
  },
};

export type Timeline = {
  duration: number;
  cardStart: number;
  cardDur: number;
  lineFade: number;
  lineRise: number;
  starts: number[];
  zoom: number;
  halo: boolean;
  sparkle: boolean;
};

export function planTimeline(style: VideoStyleId, lineCount: number): Timeline {
  const motion = MOTION[style];
  const count = Math.max(0, lineCount);
  const groups = Math.max(1, Math.ceil(Math.max(count, 1) / motion.group));
  let gap = motion.lineGap;
  const tail = motion.lineFade + motion.hold;
  let duration = motion.lineStart + (groups - 1) * gap + tail;
  if (duration > motion.maxDuration) {
    const room = motion.maxDuration - motion.lineStart - tail;
    gap = groups === 1 ? motion.lineGap : Math.max(0.32, room / (groups - 1));
    duration = motion.lineStart + (groups - 1) * gap + tail;
  }
  if (duration < motion.minDuration) duration = motion.minDuration;
  const starts: number[] = [];
  for (let i = 0; i < count; i += 1) {
    starts.push(motion.lineStart + Math.floor(i / motion.group) * gap);
  }
  return {
    duration,
    cardStart: motion.cardStart,
    cardDur: motion.cardDur,
    lineFade: motion.lineFade,
    lineRise: motion.lineRise,
    starts,
    zoom: motion.zoom,
    halo: motion.halo,
    sparkle: motion.sparkle,
  };
}
