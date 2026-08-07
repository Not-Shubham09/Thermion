import React from 'react';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';

export const HeroEffects: React.FC = () => {
  return (
    <EffectComposer multisampling={0}>
      <Bloom
        intensity={0.8}
        luminanceThreshold={0.55}
        luminanceSmoothing={0.8}
        mipmapBlur
      />
      <Vignette eskil={false} offset={0.3} darkness={0.65} />
    </EffectComposer>
  );
};

export default HeroEffects;
