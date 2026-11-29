import React from 'react';
import {Composition} from 'remotion';
import {NovaEpisode} from './episode/NovaEpisode';
import {NovaRigTest} from './episode/NovaRigTest';

export const RemotionRoot: React.FC = () => (
  <>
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
