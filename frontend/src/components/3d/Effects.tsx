import React from 'react';
import { EffectComposer, Vignette } from '@react-three/postprocessing';

// Removed Bloom — on a bright white scene bloom is visually negligible but
// costs a full additional render pass. Keeping only a very subtle Vignette
// which is essentially free (single pass, no texture sampling).
export const Effects: React.FC = () => {
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Vignette eskil={false} offset={0.3} darkness={0.25} />
    </EffectComposer>
  );
};

export default Effects;
