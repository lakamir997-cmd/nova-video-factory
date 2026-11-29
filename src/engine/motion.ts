/**
 * NOVA deterministic 2D character-motion primitives.
 *
 * Inspired by the public StickStage architecture, independently implemented
 * for NOVA. Pure functions only: a frame always produces the same result.
 * Angles are in degrees; positions and lengths are in stage pixels.
 */

export type Vec2 = { x: number; y: number };
export type JointPose = {
  root: Vec2;
  torso: number;
  head: number;
  shoulderL: number;
  elbowL: number;
  shoulderR: number;
  elbowR: number;
  hipL: number;
  kneeL: number;
  hipR: number;
  kneeR: number;
};
export type GaitKind = "walk" | "run";

export const clamp = (value: number, min = 0, max = 1): number =>
  Math.max(min, Math.min(max, value));

export const lerp = (from: number, to: number, t: number): number =>
  from + (to - from) * t;

export const smoothstep = (t: number): number => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};

/** Shortest signed angular distance, in degrees. */
export const angleDelta = (from: number, to: number): number =>
  ((to - from + 540) % 360) - 180;

export const lerpAngle = (from: number, to: number, t: number): number =>
  from + angleDelta(from, to) * t;

export const blendPose = (a: JointPose, b: JointPose, progress: number): JointPose => {
  const t = smoothstep(progress);
  return {
    root: { x: lerp(a.root.x, b.root.x, t), y: lerp(a.root.y, b.root.y, t) },
    torso: lerpAngle(a.torso, b.torso, t),
    head: lerpAngle(a.head, b.head, t),
    shoulderL: lerpAngle(a.shoulderL, b.shoulderL, t),
    elbowL: lerpAngle(a.elbowL, b.elbowL, t),
    shoulderR: lerpAngle(a.shoulderR, b.shoulderR, t),
    elbowR: lerpAngle(a.elbowR, b.elbowR, t),
    hipL: lerpAngle(a.hipL, b.hipL, t),
    kneeL: lerpAngle(a.kneeL, b.kneeL, t),
    hipR: lerpAngle(a.hipR, b.hipR, t),
    kneeR: lerpAngle(a.kneeR, b.kneeR, t),
  };
};

export type GaitConfig = {
  cycleFrames: number;
  hipSwing: number;
  kneeLift: number;
  armSwing: number;
  bodyBob: number;
  strideSpeed: number;
};

export const GAIT_CONFIG: Record<GaitKind, GaitConfig> = {
  walk: { cycleFrames: 30, hipSwing: 24, kneeLift: 28, armSwing: 20, bodyBob: 5, strideSpeed: 0.9 },
  run: { cycleFrames: 18, hipSwing: 40, kneeLift: 62, armSwing: 42, bodyBob: 10, strideSpeed: 2.1 },
};

export type GaitSample = {
  hipL: number;
  hipR: number;
  kneeL: number;
  kneeR: number;
  shoulderL: number;
  shoulderR: number;
  bob: number;
  phase: number;
};

/** Deterministic gait sample. fade is 0..1 for smooth gait entry/exit. */
export const sampleGait = (
  kind: GaitKind,
  frame: number,
  fps: number,
  fade = 1,
  phaseOffset = 0,
): GaitSample => {
  const config = GAIT_CONFIG[kind];
  const timeScaledFrame = frame * (fps > 0 ? 30 / fps : 1);
  const phase = ((timeScaledFrame / config.cycleFrames + phaseOffset) % 1) * Math.PI * 2;
  const amount = clamp(fade);
  const swing = Math.sin(phase) * amount;
  const liftL = Math.max(0, Math.sin(phase + Math.PI / 2)) * amount;
  const liftR = Math.max(0, Math.sin(phase - Math.PI / 2)) * amount;
  // fps is accepted explicitly so callers cannot accidentally mix time bases.
  const fpsScale = fps > 0 ? 30 / fps : 1;
  return {
    hipL: swing * config.hipSwing,
    hipR: -swing * config.hipSwing,
    kneeL: liftL * config.kneeLift,
    kneeR: liftR * config.kneeLift,
    shoulderL: -swing * config.armSwing,
    shoulderR: swing * config.armSwing,
    bob: Math.abs(Math.cos(phase * 2)) * config.bodyBob * amount,
    phase,
  };
};

export type IKResult = { joint: Vec2; reachable: boolean };

/**
 * Analytic two-bone IK in 2D. Returns the elbow/knee joint for a root and target.
 * bendDirection must be 1 or -1 and selects which side of the root-target line
 * the joint occupies. Target is clamped to the reachable annulus.
 */
export const solveTwoBoneIK = (
  root: Vec2,
  target: Vec2,
  upperLength: number,
  lowerLength: number,
  bendDirection: 1 | -1 = 1,
): IKResult => {
  const dx = target.x - root.x;
  const dy = target.y - root.y;
  const rawDistance = Math.hypot(dx, dy);
  const minDistance = Math.abs(upperLength - lowerLength) + 0.001;
  const maxDistance = Math.max(minDistance, upperLength + lowerLength - 0.001);
  const distance = clamp(rawDistance, minDistance, maxDistance);
  const safeDistance = Math.max(distance, 0.001);
  const along = (upperLength * upperLength - lowerLength * lowerLength + safeDistance * safeDistance) / (2 * safeDistance);
  const height = Math.sqrt(Math.max(0, upperLength * upperLength - along * along));
  const ux = rawDistance > 0.001 ? dx / rawDistance : 1;
  const uy = rawDistance > 0.001 ? dy / rawDistance : 0;
  const sign = bendDirection;
  return {
    joint: {
      x: root.x + ux * along - sign * uy * height,
      y: root.y + uy * along + sign * ux * height,
    },
    reachable: rawDistance >= minDistance && rawDistance <= maxDistance,
  };
};

export type MotionKey<T> = { frame: number; durationFrames: number; value: T };

/** Progress for a keyed action with a short anticipation and smooth settle. */
export const actionProgress = (
  frame: number,
  key: Pick<MotionKey<unknown>, "frame" | "durationFrames">,
  anticipationFrames = 2,
): number => {
  // Begin the blend a few frames before the authored anchor, then finish on its duration.
  const elapsed = frame - key.frame + Math.max(0, anticipationFrames);
  if (elapsed <= 0) return 0;
  return smoothstep(elapsed / Math.max(1, key.durationFrames + Math.max(0, anticipationFrames)));
};
