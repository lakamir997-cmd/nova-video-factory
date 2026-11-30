import React from "react";
import {AbsoluteFill, Sequence} from "remotion";
import {createVisualDirection} from "../engine/visual-director";
import type {ScenarioDocument} from "../engine/scenario/types";
import {examNightScenario} from "./fixtures/examNightScenario";
import {SemanticActionVisual} from "./SemanticActionVisual";
import type {AlignedWord} from "../engine/narration-sync/timeline";
import {SceneActor} from "./SceneActor";
import {GenericSceneVisual} from "./GenericSceneVisual";
import {deriveSceneComposition} from "../engine/composition/scene-layout";

export type DynamicScenarioProps = {scenario: ScenarioDocument; narrationAlignment?: Record<string, AlignedWord[]>};
export const dynamicScenarioDefaultProps: DynamicScenarioProps = {scenario: examNightScenario};

export const DynamicScenarioEpisode: React.FC<DynamicScenarioProps> = ({scenario, narrationAlignment}) => {
  const direction = createVisualDirection({
    scenario,
    characterId: "nova-main-character",
    environmentId: "scenario-world",
  });
  return (
    <AbsoluteFill style={{background: direction.artDirection.palette.background}}>
      {direction.scenes.map((scene, index) => {
        const composition = deriveSceneComposition(scene);
        return (
        <Sequence
          key={scene.id}
          from={scene.startSecond * direction.fps}
          durationInFrames={scene.durationSeconds * direction.fps}
        >
          <>
            <GenericSceneVisual scene={scene} index={index} artDirection={direction.artDirection} composition={composition}/>
            <SemanticActionVisual scene={scene} alignedWords={narrationAlignment?.[scene.id]} composition={composition}/>
            <SceneActor scene={scene} composition={composition}/>
          </>
        </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
