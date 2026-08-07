import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls as DreiOrbitControls } from '@react-three/drei';
import { Scene } from './Scene';
import { CanvasLoader } from './CanvasLoader';

interface HeroCanvasProps {
  scrollProgress?: number;
  fixedPosition?: boolean;
}

export const HeroCanvas: React.FC<HeroCanvasProps> = ({ scrollProgress = 0, fixedPosition = false }) => {
  return (
    <div
      className={`${
        fixedPosition
          ? 'fixed inset-0 z-0 pointer-events-auto'
          : 'w-full h-full min-h-[400px] sm:min-h-[500px] lg:min-h-[600px] rounded-3xl overflow-hidden relative shadow-2xl shadow-cyan-500/10 border border-white/10'
      } bg-[#040507]`}
    >
      <Canvas
        shadows
        dpr={[1, 1.5]}
        performance={{ min: 0.5 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          alpha: false,
        }}
        camera={{ fov: 45, near: 0.1, far: 100, position: [5, 2, 5] }}
      >
        <color attach="background" args={['#040507']} />

        <Suspense fallback={<CanvasLoader />}>
          <Scene scrollProgress={scrollProgress} />

          <DreiOrbitControls
            makeDefault
            enableDamping
            dampingFactor={0.05}
            enableZoom={true}
            enablePan={false}
            minDistance={3}
            maxDistance={20}
            target={[0, 0.5, 0]}
            maxPolarAngle={Math.PI / 2.02}
            minPolarAngle={Math.PI / 6}
          />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default HeroCanvas;
