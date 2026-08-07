import React from 'react';

interface RevealLightingProps {
  spotlightIntensity: number;
}

export const RevealLighting: React.FC<RevealLightingProps> = ({ spotlightIntensity }) => {
  return (
    <group>
      {/* Dynamic Underbody Cyan Spotlight focusing on the Battery Pack */}
      <spotLight
        position={[0, -2.5, 0]}
        target-position={[0, -0.6, 0]}
        intensity={spotlightIntensity}
        color="#06b6d4"
        angle={Math.PI / 3}
        penumbra={0.8}
        distance={10}
      />

      {/* Subtle Battery Edge Rim Light */}
      <pointLight position={[0, -1.0, 1.2]} intensity={spotlightIntensity * 0.4} color="#38bdf8" />
      <pointLight position={[0, -1.0, -1.2]} intensity={spotlightIntensity * 0.4} color="#38bdf8" />
    </group>
  );
};

export default RevealLighting;
