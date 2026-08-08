import React, { useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const MODEL_PATH = '/models/tesla_model3/scene.gltf';
const DRACO_PATH = '/draco/';

interface EVVehicleAssemblyDashboardProps {
  explodedFactor: number;
  wireframe?: boolean;
}

export const EVVehicleAssemblyDashboard: React.FC<EVVehicleAssemblyDashboardProps> = ({
  explodedFactor,
  wireframe = false,
}) => {
  const { scene } = useGLTF(MODEL_PATH, DRACO_PATH);
  const lidRef = useRef<THREE.Group>(null);
  const coolingRef = useRef<THREE.Group>(null);
  const busbarsRef = useRef<THREE.Group>(null);
  const cellsRef = useRef<THREE.Group>(null);

  const parts = useMemo(() => {
    if (!scene) return null;
    const cloned = scene.clone(true);

    cloned.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        const name = (child.name || '').toLowerCase();
        if (mesh.material) {
          const mat = mesh.material as THREE.MeshStandardMaterial;
          mat.wireframe = wireframe;
          if (name.includes('glass')) {
            mat.transparent = true;
            mat.opacity = 0.25;
            mat.color = new THREE.Color('#33d6ff');
          } else {
            mat.transparent = true;
            mat.opacity = 0.45; // X-Ray body effect in dashboard
            mat.metalness = 0.88;
            mat.roughness = 0.15;
            mat.envMapIntensity = 2.2;
          }
        }
      }
    });

    return cloned;
  }, [scene, wireframe]);

  useFrame((_, delta) => {
    const lerpDamp = Math.min(1.0, 4.0 * delta);
    if (lidRef.current) lidRef.current.position.y = THREE.MathUtils.lerp(lidRef.current.position.y, explodedFactor * 1.5 + 0.2, lerpDamp);
    if (coolingRef.current) coolingRef.current.position.y = THREE.MathUtils.lerp(coolingRef.current.position.y, explodedFactor * 0.9 + 0.05, lerpDamp);
    if (busbarsRef.current) busbarsRef.current.position.y = THREE.MathUtils.lerp(busbarsRef.current.position.y, explodedFactor * 0.4, lerpDamp);
    if (cellsRef.current) cellsRef.current.position.y = THREE.MathUtils.lerp(cellsRef.current.position.y, -explodedFactor * 0.2, lerpDamp);
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Headlights Spotlight */}
      <spotLight position={[0, 0.6, 2.2]} target-position={[0, 0.2, 6.0]} angle={0.4} penumbra={0.5} intensity={6} color="#ffffff" />

      {/* Underglow LED */}
      <pointLight position={[0, 0.1, 0]} intensity={3.0} color="#33d6ff" distance={5} />

      {/* EV Sedan Semi-Transparent Shell */}
      {parts && <primitive object={parts} scale={[1.2, 1.2, 1.2]} position={[0, 0.2, 0]} />}

      {/* Battery Pack Assembly inside Floorpan */}
      <group position={[0, -0.4, 0]}>
        {/* Layer 1: Top Cover Lid */}
        <group ref={lidRef}>
          <mesh position={[0, 0.25, 0]}>
            <boxGeometry args={[1.7, 0.04, 3.2]} />
            <meshStandardMaterial color="#33d6ff" transparent opacity={0.5} metalness={0.3} roughness={0.1} wireframe={wireframe} />
          </mesh>
        </group>

        {/* Layer 2: Liquid Cooling Cold Plate */}
        <group ref={coolingRef}>
          <mesh position={[0, 0.12, 0]}>
            <boxGeometry args={[1.6, 0.04, 3.0]} />
            <meshStandardMaterial color="#4d7cfe" metalness={0.85} roughness={0.15} wireframe={wireframe} />
          </mesh>
        </group>

        {/* Layer 3: Copper Busbars */}
        <group ref={busbarsRef}>
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[1.5, 0.03, 2.8]} />
            <meshStandardMaterial color="#ffb547" metalness={0.95} roughness={0.08} emissive="#ffb547" emissiveIntensity={0.4} wireframe={wireframe} />
          </mesh>
        </group>

        {/* Layer 4: Cell Array */}
        <group ref={cellsRef}>
          {Array.from({ length: 5 }).map((_, ix) =>
            Array.from({ length: 5 }).map((_, iz) => (
              <mesh key={`cell-db-${ix}-${iz}`} position={[(ix - 2) * 0.3, 0, (iz - 2) * 0.55]}>
                <cylinderGeometry args={[0.12, 0.12, 0.6, 24]} />
                <meshStandardMaterial color="#00d084" metalness={0.85} roughness={0.15} emissive="#00d084" emissiveIntensity={0.3} wireframe={wireframe} />
              </mesh>
            ))
          )}
        </group>

        {/* Base Armor Plate Tray */}
        <mesh position={[0, -0.4, 0]}>
          <boxGeometry args={[1.8, 0.08, 3.4]} />
          <meshStandardMaterial color="#0a0c10" metalness={0.9} roughness={0.2} wireframe={wireframe} />
        </mesh>
      </group>
    </group>
  );
};

export default EVVehicleAssemblyDashboard;
