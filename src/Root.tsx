import React from 'react';
import {Composition} from 'remotion';
import {NovaEpisode} from './episode/NovaEpisode';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="NovaEpisode"
    component={NovaEpisode}
    durationInFrames={300}
    fps={30}
    width={1080}
    height={1920}
  />
);
