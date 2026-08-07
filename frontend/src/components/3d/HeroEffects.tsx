import React from 'react';
import { EffectComposer, Bloom, Vignette, ToneMapping } from '@react-three/postprocessing';

export const HeroEffects: React.FC = () => {
  return (
    <EffectComposer>
      <Bloom
        intensity={1.2}
        luminanceThreshold={0.4}
        luminanceSmoothing={0.85}
        mipmapBlur
      />
      <Vignette eskil={false} offset={0.25} darkness={0.7} />
      <ToneMapping />
    </EffectComposer>
  );
};

export default HeroEffects;
