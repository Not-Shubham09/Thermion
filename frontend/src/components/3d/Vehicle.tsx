import React, { Suspense, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CarModel } from './CarModel';
import { FallbackCar } from './FallbackCar';
import { ModelErrorBoundary } from './ModelErrorBoundary';
import { DisplayStage } from './DetailedVehicle/DisplayStage';
import { BatteryPack } from './Battery/BatteryPack';
import { EnergyFlow } from './EnergyFlow';
import { getScrollRange } from '../../hooks/useCameraAnimation';

interface VehicleProps {
  scrollProgress?: number;
}

export const Vehicle: React.FC<VehicleProps> = ({ scrollProgress = 0 }) => {
  const p = scrollProgress;

  // ── Architecture reveal: body rises slightly (30%–55%) ──────────────
  const archP = getScrollRange(p, 0.30, 0.55);
  const bodyRiseY = archP * 0.22;

  // ── Battery reveal: appears from below (55%–75%) ─────────────────────
  const battReveal = getScrollRange(p, 0.55, 0.75);
  const battOpacity = battReveal;
  const battSlideY = -0.65 - (1 - battReveal) * 0.4;

  // ── Battery expansion: modules separate (75%–95%) ────────────────────
  const battExpand = getScrollRange(p, 0.75, 0.95);
  const explodedFactor = battExpand * 0.55;

  // ── Battery opacity ref for useFrame ─────────────────
  const battGroupRef = useRef<THREE.Group>(null);
  const prevBattOpacity = useRef(-1);

  useFrame(() => {
    if (!battGroupRef.current) return;
    if (Math.abs(battOpacity - prevBattOpacity.current) < 0.005) return;
    prevBattOpacity.current = battOpacity;
    battGroupRef.current.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (mesh.material) {
          const mat = mesh.material as THREE.Material;
          mat.transparent = true;
          (mat as any).opacity = battOpacity;
        }
      }
    });
  });

  return (
    <group>
      {/* Showroom display platform */}
      <DisplayStage />

      {/* Vehicle — wrapped with ErrorBoundary & Fallback to guarantee 0 crashes */}
      <group position={[0, bodyRiseY, 0]}>
        <ModelErrorBoundary scrollProgress={p} modelPath="/models/tesla_cybertruck_optimized.glb">
          <Suspense fallback={<FallbackCar scrollProgress={p} />}>
            <CarModel scrollProgress={p} />
          </Suspense>
        </ModelErrorBoundary>
      </group>

      {/* Battery Pack — revealed beneath vehicle from 55% scroll */}
      <group ref={battGroupRef} position={[0, battSlideY, 0]}>
        <BatteryPack
          explodedFactor={explodedFactor}
          hideCase={battExpand > 0.3}
          showCooling={battExpand > 0.15}
          showBusbars={true}
        />
      </group>

      {/* Energy flow paths — visible from 55% scroll */}
      <EnergyFlow scrollProgress={p} />
    </group>
  );
};

export default Vehicle;
