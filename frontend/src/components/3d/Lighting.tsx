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

      {/* Main Directional Studio Key Light with reduced shadow map size for performance */}
      <directionalLight
        position={[6, 8, 5]}
        intensity={1.8}
        color="#ffffff"
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
        shadow-camera-far={18}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-bias={-0.001}
      />

      {/* Soft Bottom Fill Light — no shadow */}
      <directionalLight position={[0, -5, 0]} intensity={0.35} color="#0284c7" />

      {/* Ambient base — reduces need for extra point lights */}
      <ambientLight intensity={0.15} color="#f8fafc" />
    </group>
  );
};

export default Lighting;
