/**
 * NOVA acting clips: deterministic, reusable performance layers.
 * Each clip returns additive pose offsets; no renderer or Remotion dependency.
 */
import { clamp, smoothstep } from "../motion";

export type ActionKind =
  | "idle" | "walk" | "run" | "turn" | "look" | "reach"
  | "grab" | "hold" | "wave" | "point" | "react" | "stumble"
  | "fall" | "recover" | "sit" | "stand";

export type ActingOffsets = {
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
  rootY: number;
  expression?: "neutral" | "happy" | "sad" | "angry" | "surprised" | "worried";
};

const zero: ActingOffsets = {
  torso: 0, head: 0, shoulderL: 0, elbowL: 0,
  shoulderR: 0, elbowR: 0, hipL: 0, kneeL: 0,
  hipR: 0, kneeR: 0, rootY: 0,
};

const pulse = (p: number, center: number, width: number): number =>
  Math.max(0, 1 - Math.abs(p - center) / width);

/**
 * Samples a single authored action clip. progress is normalized 0..1.
 * The values are intentionally additive so locomotion, acting and IK can layer.
 */
export const sampleActingOffsets = (
  action: ActionKind = "idle",
  progress = 0,
  frame = 0,
): ActingOffsets => {
  const p = clamp(progress);
  const enter = smoothstep(p / 0.18);
  const exit = smoothstep((1 - p) / 0.2);
  const weight = Math.min(enter, exit);
  const breathe = Math.sin(frame / 19) * 1.8;

  switch (action) {
    case "idle":
      return { ...zero, torso: breathe * 0.35, head: Math.sin(frame / 31) * 1.4,
        shoulderL: Math.sin(frame / 23) * 1.8, shoulderR: Math.sin(frame / 23 + 0.7) * 1.8,
        rootY: Math.sin(frame / 19) * 1.5 };
    case "turn":
      return { ...zero, torso: 24 * (1 - p) - 24 * p, head: 18 * (1 - p) - 18 * p,
        shoulderL: -8 * weight, shoulderR: 8 * weight, rootY: -3 * Math.sin(p * Math.PI) };
    case "look":
      return { ...zero, head: -18 * weight, torso: -4 * weight, expression: "worried" };
    case "reach":
      return { ...zero, torso: 9 * weight, head: -9 * weight, shoulderR: -12 * weight,
        elbowR: -18 * weight, expression: "focused" as ActingOffsets["expression"] };
    case "grab":
      return { ...zero, torso: 5 * weight, head: -5 * weight, shoulderR: -20 * weight,
        elbowR: -48 * weight, expression: "surprised" };
    case "hold":
      return { ...zero, torso: -3, shoulderL: -7, shoulderR: -7,
        elbowL: -35, elbowR: -35, rootY: Math.sin(frame / 13) * 1.2 };
    case "wave":
      return { ...zero, shoulderR: -35 - Math.sin(frame / 3) * 24, elbowR: -65,
        head: 5, expression: "happy" };
    case "point":
      return { ...zero, shoulderR: -54 * weight, elbowR: -8 * weight,
        torso: 4 * weight, head: -5 * weight };
    case "react": {
      const hit = pulse(p, 0.22, 0.24);
      return { ...zero, torso: -13 * hit, head: 17 * hit,
        shoulderL: -32 * hit, shoulderR: 32 * hit, elbowL: -35 * hit, elbowR: -35 * hit,
        rootY: -9 * hit, expression: "surprised" };
    }
    case "stumble":
      return { ...zero, torso: 19 * Math.sin(p * Math.PI * 2), head: -12,
        shoulderL: -28, shoulderR: 36, hipL: -20, hipR: 25,
        rootY: -5 * Math.sin(p * Math.PI) };
    case "fall":
      return { ...zero, torso: 72 * p, head: -22 * p,
        shoulderL: -65 * p, shoulderR: 65 * p, hipL: -38 * p, hipR: 38 * p,
        rootY: 80 * p, expression: "worried" };
    case "recover":
      return { ...zero, torso: 72 * (1 - p), head: -22 * (1 - p),
        shoulderL: -65 * (1 - p), shoulderR: 65 * (1 - p),
        rootY: 80 * (1 - p), expression: "relieved" as ActingOffsets["expression"] };
    case "sit":
      return { ...zero, torso: -8 * weight, hipL: -65 * weight, hipR: -65 * weight,
        kneeL: 95 * weight, kneeR: 95 * weight, rootY: 42 * weight };
    case "stand":
      return { ...zero, torso: -8 * (1 - p), hipL: -65 * (1 - p), hipR: -65 * (1 - p),
        kneeL: 95 * (1 - p), kneeR: 95 * (1 - p), rootY: 42 * (1 - p) };
    case "walk":
    case "run":
    case "reach":
    default:
      return zero;
  }
};
