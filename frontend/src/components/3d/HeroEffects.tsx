import React from 'react';
import { EffectComposer, Vignette } from '@react-three/postprocessing';

// Removed Bloom — costs a full render pass with minimal visual gain on a bright scene.
// Kept Vignette only: it runs as a single fullscreen shader with no extra FBO.
export const HeroEffects: React.FC = () => {
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Vignette eskil={false} offset={0.3} darkness={0.5} />
    </EffectComposer>
  );
};

export default HeroEffects;
