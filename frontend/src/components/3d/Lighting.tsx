import React from 'react';
import { SceneTimeline } from '../ScrollStory/SceneTimeline';
import { RevealLighting } from './Lighting/RevealLighting';
import { getRevealState } from './Animation/ScrollTimeline';

interface LightingProps {
  scrollProgress?: number;
}

export const Lighting: React.FC<LightingProps> = ({ scrollProgress = 0 }) => {
  const revealState = getRevealState(scrollProgress);

  return (
    <group>
      <SceneTimeline scrollProgress={scrollProgress} />
      <RevealLighting spotlightIntensity={revealState.spotlightIntensity} />

      {/* Main Directional Studio Key Light with Shadow Map */}
      <directionalLight
        position={[6, 8, 5]}
        intensity={1.8}
        color="#ffffff"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={20}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
      />

      {/* Soft Bottom Fill Light */}
      <directionalLight position={[0, -5, 0]} intensity={0.4} color="#0284c7" />
    </group>
  );
};

export default Lighting;
