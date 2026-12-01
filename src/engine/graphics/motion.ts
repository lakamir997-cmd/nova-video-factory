export type EntranceKind = "reveal" | "assemble" | "transform" | "follow" | "settle" | "exit";

export interface MotionSample {
  progress: number;
  opacity: number;
  translateX: number;
  translateY: number;
  scale: number;
  rotate: number;
}

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};

/** Deterministic, frame-based entrance motion shared by graphic primitives. */
export function sampleEntrance(
  kind: EntranceKind,
  frame: number,
  fps: number,
  delayFrames = 0,
): MotionSample {
  const safeFps = Math.max(1, fps);
  const t = smooth((frame - delayFrames) / Math.max(1, safeFps * 0.55));
  const hidden = 1 - t;
  const base: MotionSample = {
    progress: t,
    opacity: t,
    translateX: 0,
    translateY: 0,
    scale: 1,
    rotate: 0,
  };

  switch (kind) {
    case "reveal":
      return {...base, translateY: hidden * 24, scale: 0.98 + t * 0.02};
    case "assemble":
      return {...base, translateY: hidden * 54, scale: 0.9 + t * 0.1, rotate: hidden * -4};
    case "transform":
      return {...base, scale: 0.78 + t * 0.22, rotate: hidden * 12};
    case "follow":
      return {...base, translateX: hidden * 44, scale: 0.96 + t * 0.04};
    case "settle":
      return {...base, translateY: hidden * -18, scale: 0.96 + t * 0.04};
    case "exit":
      return {...base, opacity: 1 - t, translateY: -t * 28, scale: 1 - t * 0.04};
    default:
      return base;
  }
}

export function sampleFloat(frame: number, fps: number, phase = 0, amplitude = 12): {x:number;y:number} {
  const safeFps = Math.max(1, fps);
  const time = frame / safeFps;
  return {
    x: Math.sin(time * 1.7 + phase) * amplitude,
    y: Math.cos(time * 1.25 + phase) * amplitude * 0.72,
  };
}

export function sampleProgress(frame: number, durationFrames: number): number {
  return clamp01(frame / Math.max(1, durationFrames - 1));
}

/** Keeps chart bars filled while an exit animation is waiting for its delay. */
export function sampleStackedBarProgress(
  frame: number,
  durationFrames: number,
  delayFrames: number,
  barIndex: number,
  entrance: EntranceKind,
): number {
  const animationDelay = entrance === "exit" ? 0 : delayFrames;
  return sampleProgress(frame - animationDelay - barIndex * 5, durationFrames);
}
