import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls as DreiOrbitControls } from '@react-three/drei';
import { Scene } from './Scene';

interface HeroCanvasProps {
  scrollProgress?: number;
  fixedPosition?: boolean;
}

export const HeroCanvas: React.FC<HeroCanvasProps> = ({ scrollProgress = 0, fixedPosition = false }) => {
  return (
    <div
      className={`${
        fixedPosition
          ? 'fixed inset-0 z-0 pointer-events-none'
          : 'w-full h-full min-h-[350px] sm:min-h-[450px] rounded-3xl overflow-hidden relative shadow-2xl shadow-cyan-500/10 border border-slate-200/80'
      } bg-[#f8fafc]`}
    >
      <Canvas
        shadows
        dpr={[1, 1.5]}
        performance={{ min: 0.5 }}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#f8fafc']} />

        <Suspense fallback={null}>
          <Scene scrollProgress={scrollProgress} />

          <DreiOrbitControls
            makeDefault
            enableDamping
            dampingFactor={0.08}
            enableZoom={false}
            maxPolarAngle={Math.PI / 2.05}
            minPolarAngle={Math.PI / 6}
          />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default HeroCanvas;
