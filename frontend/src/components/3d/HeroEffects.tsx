import React from 'react';
import { EffectComposer, Vignette, Bloom, Noise } from '@react-three/postprocessing';

export const HeroEffects: React.FC = () => {
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom intensity={0.65} luminanceThreshold={0.82} luminanceSmoothing={0.3} />
      <Vignette eskil={false} offset={0.35} darkness={0.65} />
      <Noise opacity={0.025} />
    </EffectComposer>
  );
};

export default HeroEffects;
