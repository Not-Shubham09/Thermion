import React from 'react';

interface SceneTimelineProps {
  scrollProgress: number;
}

export const SceneTimeline: React.FC<SceneTimelineProps> = ({ scrollProgress }) => {
  // Ambient light intensity adjusts dynamically based on camera height & angle
  const ambientIntensity = 0.9 + Math.sin(scrollProgress * Math.PI) * 0.4;
  const cyanIntensity = 1.2 + Math.cos(scrollProgress * Math.PI) * 0.6;

  return (
    <group>
      <ambientLight intensity={ambientIntensity} color="#ffffff" />
      <pointLight position={[-6, 4, -4]} intensity={cyanIntensity} color="#06b6d4" distance={15} />
    </group>
  );
};

export default SceneTimeline;
