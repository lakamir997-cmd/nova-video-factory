import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CharacterRig } from "../engine/character/CharacterRig";
import { sampleCharacterRig } from "../engine/character/rig";

const clampRange = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

export const NovaRigTest: React.FC = () => {
  const frame = useCurrentFrame();
  const reach = interpolate(frame, [45, 105, 130], [0, 1, 1], clampRange);
  const pulse = 1 + Math.sin(frame / 7) * 0.08;
  const actorA = sampleCharacterRig({
    frame,
    fps: 30,
    root: { x: 300 + interpolate(frame, [0, 45], [0, 65], clampRange), y: 1450 },
    gait: frame < 45 ? "walk" : undefined,
    gaitFade: frame < 45 ? 1 : 0,
    action: frame < 45 ? "walk" : "reach",
    actionProgress: interpolate(frame, [45, 105], [0, 1], clampRange),
    facing: "right",
    expression: frame < 70 ? "worried" : "surprised",
    reachTarget: { x: 470, y: 1300 },
    reachAmount: reach,
  });
  const actorB = sampleCharacterRig({
    frame,
    fps: 30,
    root: { x: 790, y: 1450 },
    facing: "left",
    action: "react",
    actionProgress: interpolate(frame, [55, 100], [0, 1], clampRange),
    expression: frame < 80 ? "neutral" : "surprised",
    phaseOffset: 0.5,
  });

  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#101e35 0%,#294a57 65%,#172a31 100%)", overflow: "hidden" }}>
      <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%" }}>
        <defs>
          <radialGradient id="testOrb">
            <stop offset="0" stopColor="#fff9d8" />
            <stop offset="0.35" stopColor="#ffc66f" />
            <stop offset="1" stopColor="#ffad4d" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="470" cy="1300" r={145 * pulse} fill="url(#testOrb)" opacity="0.8" />
        <circle cx="540" cy="1220" r="27" fill="#fff0bc" />
        <path d="M0 1510 Q270 1430 540 1510 Q810 1590 1080 1480 L1080 1920 L0 1920Z" fill="#172b32" />
        <path d="M0 1660 Q540 1570 1080 1650" stroke="#78918a" strokeWidth="8" opacity="0.25" fill="none" />
        <CharacterRig frame={actorA} accent="#e3a15f" />
        <CharacterRig frame={actorB} accent="#77b7c8" />
      </svg>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center,transparent 45%,rgba(2,8,16,.4) 100%)", pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
