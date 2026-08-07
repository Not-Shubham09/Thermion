import React from 'react';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';

export const Effects: React.FC = () => {
  return (
    <EffectComposer multisampling={0}>
      <Bloom intensity={0.6} luminanceThreshold={0.55} luminanceSmoothing={0.8} mipmapBlur />
      <Vignette eskil={false} offset={0.35} darkness={0.3} />
    </EffectComposer>
  );
};

export default Effects;
