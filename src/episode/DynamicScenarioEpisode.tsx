import React from "react";
import {AbsoluteFill, Sequence} from "remotion";
import {createVisualDirection} from "../engine/visual-director";
import type {ScenarioDocument} from "../engine/scenario/types";
import {SceneVisual} from "./VisualDirectorEpisode";
import {examNightScenario} from "./fixtures/examNightScenario";
import {SemanticActionVisual} from "./SemanticActionVisual";

export type DynamicScenarioProps = {scenario: ScenarioDocument};
export const dynamicScenarioDefaultProps: DynamicScenarioProps = {scenario: examNightScenario};

export const DynamicScenarioEpisode: React.FC<DynamicScenarioProps> = ({scenario}) => {
  const direction = createVisualDirection({
    scenario,
    characterId: "nova-main-character",
    environmentId: "scenario-world",
  });
  return (
    <AbsoluteFill style={{background: direction.artDirection.palette.background}}>
      {direction.scenes.map((scene, index) => (
        <Sequence
          key={scene.id}
          from={scene.startSecond * direction.fps}
          durationInFrames={scene.durationSeconds * direction.fps}
        >
          <>
            <SceneVisual scene={scene} index={index}/>
            <SemanticActionVisual scene={scene}/>
          </>
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
