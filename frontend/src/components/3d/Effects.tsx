import React from 'react';
import { EffectComposer, Vignette, Bloom } from '@react-three/postprocessing';

export const Effects: React.FC = () => {
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom intensity={0.5} luminanceThreshold={0.85} luminanceSmoothing={0.3} />
      <Vignette eskil={false} offset={0.35} darkness={0.6} />
    </EffectComposer>
  );
};

export default Effects;
