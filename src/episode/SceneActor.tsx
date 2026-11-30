import React from "react";
import {interpolate, useCurrentFrame, useVideoConfig} from "remotion";
import type {VisualScene} from "../engine/visual-director/types";
import {deriveSceneActingPlan} from "../engine/acting/scene-director";
import {sampleCharacterRig} from "../engine/character/rig";
import {CharacterRigV2} from "../engine/character/CharacterRigV2";
import type {SceneCompositionPlan} from "../engine/composition/scene-layout";

export const SceneActor: React.FC<{scene: VisualScene; composition: SceneCompositionPlan}> = ({scene, composition}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const plan = deriveSceneActingPlan(scene);
  const durationFrames = Math.max(1, scene.durationSeconds * fps);
  const progress = interpolate(frame, [0, durationFrames - 1], [0, 1], {extrapolateLeft:"clamp", extrapolateRight:"clamp"});
  const entrance = interpolate(frame, [0, 12], [0, 1], {extrapolateLeft:"clamp", extrapolateRight:"clamp"});
  if (!composition.actor) return null;
  const actor = composition.actor;
  const rig = sampleCharacterRig({
    frame, fps, root:{x:250,y:565}, gait:plan.gait, facing:plan.facing,
    expression:plan.expression, action:plan.action, actionProgress:progress,
  });
  const bob = Math.sin(frame / (plan.emphasis === "high" ? 5 : 11)) * (plan.emphasis === "low" ? 1.5 : 3);
  return <div style={{
    position:"absolute",left:`${actor.x * 100}%`,top:`${actor.y * 100}%`,width:`${actor.width * 100}%`,height:`${actor.height * 100}%`,
    opacity:entrance,transform:`translateY(${(1-entrance)*28+bob}px) scale(${0.96+entrance*0.04})`,
    transformOrigin:"bottom center",pointerEvents:"none",filter:"drop-shadow(0 18px 24px #0006)",
  }}>
    <svg viewBox="110 70 280 560" width="100%" height="100%" overflow="visible">
      <CharacterRigV2 frame={rig} time={frame/fps} accent="#65dfc0"/>
    </svg>
  </div>;
};
