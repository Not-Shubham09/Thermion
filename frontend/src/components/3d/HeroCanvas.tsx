import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls as DreiOrbitControls } from '@react-three/drei';
import { Scene } from './Scene';
import { CanvasLoader } from './CanvasLoader';
import { useMobilePerformance } from '../../hooks/useMobilePerformance';

interface HeroCanvasProps {
  scrollProgress?: number;
  fixedPosition?: boolean;
}

export const HeroCanvas: React.FC<HeroCanvasProps> = ({ scrollProgress = 0, fixedPosition = false }) => {
  const { isMobile, dpr } = useMobilePerformance();

  return (
    <div
      className={`${
        fixedPosition
          ? 'fixed inset-0 z-0 pointer-events-auto'
          : 'w-full h-full min-h-[350px] sm:min-h-[450px] rounded-3xl overflow-hidden relative shadow-2xl shadow-cyan-500/10 border border-slate-200/80'
      } bg-[#f8fafc]`}
    >
      <Canvas
        shadows={!isMobile}           // Disable real-time shadows on mobile
        dpr={dpr}                     // Adaptive: [1,1.25] mobile / [1,1.5] desktop
        performance={{ min: 0.5 }}   // Allow R3F to drop DPR when FPS falls
        gl={{
          antialias: false,           // MSAA is expensive; skip it (scene is clean)
          powerPreference: 'high-performance',
          stencil: false,             // No stencil buffer needed
          depth: true,
          alpha: false,               // Opaque canvas = faster compositing
        }}
        camera={{ fov: 50, near: 0.1, far: 60 }}
      >
        <color attach="background" args={['#f8fafc']} />

        <Suspense fallback={<CanvasLoader />}>
          <Scene scrollProgress={scrollProgress} />

          <DreiOrbitControls
            makeDefault
            enableDamping
            dampingFactor={0.08}
            enableZoom={false}
            enablePan={false}
            maxPolarAngle={Math.PI / 2.05}
            minPolarAngle={Math.PI / 6}
          />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default HeroCanvas;
