import React from 'react';
import {Composition} from 'remotion';
import {NovaEpisode} from './episode/NovaEpisode';
import {NovaRigTest} from './episode/NovaRigTest';
import {NovaCinematicGate} from './episode/NovaCinematicGate';
import {ExamNightMotion} from './episode/ExamNightMotion';
import {VisualDirectorEpisode, EXAM_NIGHT_DURATION_FRAMES} from './episode/VisualDirectorEpisode';

export const RemotionRoot: React.FC = () => (
  <>
  <Composition
    id="VisualDirectorExamNight"
    component={VisualDirectorEpisode}
    durationInFrames={EXAM_NIGHT_DURATION_FRAMES}
    fps={30}
    width={1080}
    height={1920}
  />
  <Composition
    id="ExamNightMotion"
    component={ExamNightMotion}
    durationInFrames={1350}
    fps={30}
    width={1080}
    height={1920}
  />
  <Composition
    id="NovaCinematicGate"
    component={NovaCinematicGate}
    durationInFrames={270}
    fps={30}
    width={1080}
    height={1920}
  />
  <Composition
    id="NovaRigTest"
    component={NovaRigTest}
    durationInFrames={180}
    fps={30}
    width={1080}
    height={1920}
  />
  <Composition
    id="NovaEpisode"
    component={NovaEpisode}
    durationInFrames={300}
    fps={30}
    width={1080}
    height={1920}
  />
  </>
);
