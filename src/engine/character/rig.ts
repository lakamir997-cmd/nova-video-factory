/**
 * NOVA's deterministic articulated character rig.
 * Coordinates are local stage pixels; angles are degrees from vertical-down.
 * This module is renderer-independent and safe to sample at any video frame.
 */
import { GaitKind, GaitSample, Vec2, clamp, lerp, sampleGait, solveTwoBoneIK } from "../motion";
import { ActionKind, sampleActingOffsets } from "../acting/action-clips";

export type FaceExpression = "neutral" | "happy" | "sad" | "angry" | "surprised" | "worried";
export type CharacterRigStyle = "nova-toon";

export type RigDimensions = {
  headRadius: number;
  torsoLength: number;
  shoulderWidth: number;
  hipWidth: number;
  upperArm: number;
  lowerArm: number;
  upperLeg: number;
  lowerLeg: number;
};

export const DEFAULT_RIG_DIMENSIONS: RigDimensions = {
  headRadius: 42,
  torsoLength: 112,
  shoulderWidth: 58,
  hipWidth: 42,
  upperArm: 54,
  lowerArm: 48,
  upperLeg: 68,
  lowerLeg: 66,
};

export type RigJoints = {
  root: Vec2;
  neck: Vec2;
  head: Vec2;
  shoulderL: Vec2;
  elbowL: Vec2;
  handL: Vec2;
  shoulderR: Vec2;
  elbowR: Vec2;
  handR: Vec2;
  hipL: Vec2;
  kneeL: Vec2;
  footL: Vec2;
  hipR: Vec2;
  kneeR: Vec2;
  footR: Vec2;
};

export type RigFrame = {
  joints: RigJoints;
  bodyBob: number;
  gait: GaitSample;
  expression: FaceExpression;
  facing: "left" | "right";
};

const pointFrom = (origin: Vec2, length: number, angleDegrees: number): Vec2 => {
  const radians = (angleDegrees * Math.PI) / 180;
  return {
    x: origin.x + Math.sin(radians) * length,
    y: origin.y + Math.cos(radians) * length,
  };
};

const midpoint = (a: Vec2, b: Vec2): Vec2 => ({
  x: (a.x + b.x) / 2,
  y: (a.y + b.y) / 2,
});

export type RigSampleOptions = {
  frame: number;
  fps: number;
  root: Vec2;
  gait?: GaitKind;
  gaitFade?: number;
  phaseOffset?: number;
  facing?: "left" | "right";
  expression?: FaceExpression;
  reachTarget?: Vec2;
  reachAmount?: number;
  action?: ActionKind;
  actionProgress?: number;
};

/**
 * Samples a complete two-arm/two-leg skeleton.
 * Passing reachTarget blends the near hand toward that world-local target.
 */
export const sampleCharacterRig = (
  options: RigSampleOptions,
  dimensions: RigDimensions = DEFAULT_RIG_DIMENSIONS,
): RigFrame => {
  const {
    frame, fps, root, gait, gaitFade = 1, phaseOffset = 0,
    facing = "right", expression = "neutral", reachTarget, reachAmount = 0,
    action = gait === "run" ? "run" : gait === "walk" ? "walk" : "idle", actionProgress = 0,
  } = options;
  const acting = sampleActingOffsets(action, actionProgress, frame);
  const finalExpression = acting.expression ?? expression;
  const gaitSample = gait
    ? sampleGait(gait, frame, fps, gaitFade, phaseOffset)
    : sampleGait("walk", frame, fps, 0, phaseOffset);

  const bodyBob = gaitSample.bob;
  const lean = Math.sin((acting.torso * Math.PI) / 180);
  const hipCenter = { x: root.x, y: root.y - bodyBob + acting.rootY };
  const neck = { x: hipCenter.x + lean * dimensions.torsoLength * 0.55, y: hipCenter.y - dimensions.torsoLength };
  const head = { x: neck.x + Math.sin((acting.head * Math.PI) / 180) * dimensions.headRadius, y: neck.y - dimensions.headRadius * 1.15 };
  const shoulderL = { x: neck.x - dimensions.shoulderWidth / 2, y: neck.y + 12 };
  const shoulderR = { x: neck.x + dimensions.shoulderWidth / 2, y: neck.y + 12 };
  const hipL = { x: hipCenter.x - dimensions.hipWidth / 2, y: hipCenter.y };
  const hipR = { x: hipCenter.x + dimensions.hipWidth / 2, y: hipCenter.y };

  const elbowL = pointFrom(shoulderL, dimensions.upperArm, -22 + gaitSample.shoulderL * 0.45 + acting.shoulderL);
  const handL = pointFrom(elbowL, dimensions.lowerArm, -8 + gaitSample.shoulderL * 0.3 + acting.elbowL);
  const elbowR = pointFrom(shoulderR, dimensions.upperArm, 22 + gaitSample.shoulderR * 0.45 + acting.shoulderR);
  let handR = pointFrom(elbowR, dimensions.lowerArm, 8 + gaitSample.shoulderR * 0.3 + acting.elbowR);

  const kneeL = pointFrom(hipL, dimensions.upperLeg, gaitSample.hipL + acting.hipL);
  const footL = pointFrom(kneeL, dimensions.lowerLeg, -gaitSample.kneeL + acting.kneeL);
  const kneeR = pointFrom(hipR, dimensions.upperLeg, gaitSample.hipR + acting.hipR);
  const footR = pointFrom(kneeR, dimensions.lowerLeg, gaitSample.kneeR + acting.kneeR);

  if (reachTarget && reachAmount > 0) {
    const amount = clamp(reachAmount);
    const ik = solveTwoBoneIK(shoulderR, reachTarget, dimensions.upperArm, dimensions.lowerArm, 1);
    const desiredElbow = ik.joint;
    const dx = reachTarget.x - shoulderR.x;
    const dy = reachTarget.y - shoulderR.y;
    const rawDistance = Math.hypot(dx, dy);
    const minReach = Math.abs(dimensions.upperArm - dimensions.lowerArm) + 0.001;
    const maxReach = dimensions.upperArm + dimensions.lowerArm - 0.001;
    const clampedReach = Math.max(minReach, Math.min(maxReach, rawDistance));
    const direction = rawDistance > 0.001 ? { x: dx / rawDistance, y: dy / rawDistance } : { x: 1, y: 0 };
    const desiredHand = {
      x: shoulderR.x + direction.x * clampedReach,
      y: shoulderR.y + direction.y * clampedReach,
    };
    const blendedElbow = { x: lerp(elbowR.x, desiredElbow.x, amount), y: lerp(elbowR.y, desiredElbow.y, amount) };
    handR = { x: lerp(handR.x, desiredHand.x, amount), y: lerp(handR.y, desiredHand.y, amount) };
    return {
      joints: {
        root, neck, head, shoulderL, elbowL, handL, shoulderR,
        elbowR: blendedElbow, handR, hipL, kneeL, footL, hipR, kneeR, footR,
      },
      bodyBob, gait: gaitSample, expression: finalExpression, facing,
    };
  }

  return {
    joints: {
      root, neck, head, shoulderL, elbowL, handL, shoulderR, elbowR, handR,
      hipL, kneeL, footL, hipR, kneeR, footR,
    },
    bodyBob, gait: gaitSample, expression: finalExpression, facing,
  };
};

/** Stable facial parameters for the renderer; no text or speech bubbles are generated. */
export const EXPRESSION_SHAPES: Record<FaceExpression, {
  eyeScaleY: number;
  browTilt: number;
  mouthCurve: number;
  mouthOpen: number;
}> = {
  neutral: { eyeScaleY: 1, browTilt: 0, mouthCurve: 0, mouthOpen: 0 },
  happy: { eyeScaleY: 0.92, browTilt: 4, mouthCurve: 1, mouthOpen: 0.12 },
  sad: { eyeScaleY: 0.9, browTilt: -12, mouthCurve: -1, mouthOpen: 0 },
  angry: { eyeScaleY: 0.78, browTilt: -18, mouthCurve: -0.5, mouthOpen: 0.04 },
  surprised: { eyeScaleY: 1.35, browTilt: 12, mouthCurve: 0, mouthOpen: 0.7 },
  worried: { eyeScaleY: 1.12, browTilt: -8, mouthCurve: -0.7, mouthOpen: 0.08 },
};

// Kept as a named helper for future hand/prop contact and rig debugging.
export const handCenter = (frame: RigFrame): Vec2 =>
  midpoint(frame.joints.handL, frame.joints.handR);
