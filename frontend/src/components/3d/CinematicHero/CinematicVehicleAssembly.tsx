import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Instance, Instances } from '@react-three/drei';
import * as THREE from 'three';
import { LiveThermalHeatMaterial } from './LiveThermalHeatShader';

interface CinematicVehicleProps {
  scrollProgress: number;
  predictedCoreTemp?: number;
}

export const CinematicVehicleAssembly: React.FC<CinematicVehicleProps> = ({
  scrollProgress,
  predictedCoreTemp = 38.4,
}) => {
  const vehicleGroupRef = useRef<THREE.Group>(null);
  const doorsRef = useRef<THREE.Group>(null);
  const roofRef = useRef<THREE.Group>(null);
  const packLidRef = useRef<THREE.Group>(null);
  const busbarsRef = useRef<THREE.Group>(null);
  const cellsGroupRef = useRef<THREE.Group>(null);
  const coolingPlateRef = useRef<THREE.Group>(null);

  // Instantiate Dynamic Live Thermal Material
  const thermalMaterial = useMemo(() => new LiveThermalHeatMaterial(predictedCoreTemp), []);

  useFrame((_, delta) => {
    // Update Material Emissive & HSL Colors based on live backend prediction
    thermalMaterial.updateTemperature(predictedCoreTemp);

    const p = Math.min(1.0, Math.max(0.0, scrollProgress));
    const lerpDamp = Math.min(1.0, 4.0 * delta);

    // Slowly rotate vehicle chassis during introduction
    if (vehicleGroupRef.current) {
      if (p < 0.4) {
        vehicleGroupRef.current.rotation.y += delta * 0.15;
      } else {
        vehicleGroupRef.current.rotation.y = THREE.MathUtils.lerp(
          vehicleGroupRef.current.rotation.y,
          0.3,
          lerpDamp
        );
      }
    }

    // Story Beat 3 & 4: Open Vehicle Doors & Glass Roof
    const bodyOpenFactor = p > 0.45 ? Math.min(1.0, (p - 0.45) / 0.15) : 0.0;
    if (doorsRef.current) {
      doorsRef.current.position.x = THREE.MathUtils.lerp(doorsRef.current.position.x, bodyOpenFactor * 0.9, lerpDamp);
      doorsRef.current.rotation.z = THREE.MathUtils.lerp(doorsRef.current.rotation.z, bodyOpenFactor * 0.35, lerpDamp);
    }
    if (roofRef.current) {
      roofRef.current.position.y = THREE.MathUtils.lerp(roofRef.current.position.y, bodyOpenFactor * 1.2, lerpDamp);
      roofRef.current.position.z = THREE.MathUtils.lerp(roofRef.current.position.z, -bodyOpenFactor * 0.5, lerpDamp);
    }

    // Story Beat 5 & 6: Explode Battery Pack Layers
    const explodeFactor = p > 0.60 ? Math.min(1.0, (p - 0.60) / 0.20) : 0.0;
    if (packLidRef.current) {
      packLidRef.current.position.y = THREE.MathUtils.lerp(packLidRef.current.position.y, explodeFactor * 1.8 + 0.4, lerpDamp);
    }
    if (busbarsRef.current) {
      busbarsRef.current.position.y = THREE.MathUtils.lerp(busbarsRef.current.position.y, explodeFactor * 1.1 + 0.2, lerpDamp);
    }
    if (cellsGroupRef.current) {
      cellsGroupRef.current.position.y = THREE.MathUtils.lerp(cellsGroupRef.current.position.y, explodeFactor * 0.5, lerpDamp);
    }
    if (coolingPlateRef.current) {
      coolingPlateRef.current.position.y = THREE.MathUtils.lerp(coolingPlateRef.current.position.y, -explodeFactor * 0.4 - 0.1, lerpDamp);
    }
  });

  return (
    <group ref={vehicleGroupRef} position={[0, 0, 0]}>
      
      {/* EV Vehicle Body Frame */}
      <group position={[0, 0.4, 0]}>
        {/* Main Sleek Metallic Chassis Shell */}
        <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.2, 0.6, 4.4]} />
          <meshStandardMaterial color="#0b0f17" metalness={0.9} roughness={0.12} envMapIntensity={2.5} />
        </mesh>

        {/* Separable Opening Doors Assembly */}
        <group ref={doorsRef}>
          <mesh position={[-1.15, 0.4, 0]} castShadow>
            <boxGeometry args={[0.08, 0.55, 2.2]} />
            <meshStandardMaterial color="#111827" metalness={0.85} roughness={0.15} />
          </mesh>
          <mesh position={[1.15, 0.4, 0]} castShadow>
            <boxGeometry args={[0.08, 0.55, 2.2]} />
            <meshStandardMaterial color="#111827" metalness={0.85} roughness={0.15} />
          </mesh>
        </group>

        {/* Separable Glass Roof Canopy */}
        <group ref={roofRef}>
          <mesh position={[0, 0.8, 0.2]} castShadow>
            <boxGeometry args={[1.8, 0.35, 2.4]} />
            <meshStandardMaterial color="#06b6d4" transparent opacity={0.35} metalness={0.1} roughness={0.05} />
          </mesh>
        </group>
      </group>

      {/* Exploding Integrated Battery Pack Assembly */}
      <group position={[0, 0.1, 0]}>
        
        {/* Layer 1: Translucent Battery Pack Lid */}
        <group ref={packLidRef}>
          <mesh position={[0, 0.3, 0]}>
            <boxGeometry args={[1.6, 0.06, 3.2]} />
            <meshStandardMaterial color="#38bdf8" transparent opacity={0.4} metalness={0.2} roughness={0.1} />
          </mesh>
        </group>

        {/* Layer 2: Copper Busbars Circuit */}
        <group ref={busbarsRef}>
          <mesh position={[0, 0.15, 0]}>
            <boxGeometry args={[1.4, 0.04, 2.8]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.95} roughness={0.1} emissive="#f59e0b" emissiveIntensity={0.2} />
          </mesh>
        </group>

        {/* Layer 3: 25 Instanced Battery Cell Grid (5x5 Module) */}
        <group ref={cellsGroupRef}>
          <Instances range={25} material={thermalMaterial}>
            <cylinderGeometry args={[0.12, 0.12, 0.6, 24]} />
            {Array.from({ length: 5 }).map((_, ix) =>
              Array.from({ length: 5 }).map((_, iz) => (
                <Instance
                  key={`cell-${ix}-${iz}`}
                  position={[(ix - 2) * 0.28, 0, (iz - 2) * 0.55]}
                />
              ))
            )}
          </Instances>
        </group>

        {/* Layer 4: Micro-Channel Liquid Cooling Cold Plate */}
        <group ref={coolingPlateRef}>
          <mesh position={[0, -0.2, 0]}>
            <boxGeometry args={[1.5, 0.05, 3.0]} />
            <meshStandardMaterial color="#0284c7" metalness={0.8} roughness={0.2} />
          </mesh>
        </group>
      </group>

    </group>
  );
};
