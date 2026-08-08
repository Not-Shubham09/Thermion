import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Sparkles, OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom, ToneMapping, ChromaticAberration } from '@react-three/postprocessing';
import * as THREE from 'three';

interface ReferenceHeroCanvasProps {
  viewMode: 'OVERVIEW' | 'EXPLODED VIEW' | 'CELL VIEW' | 'THERMAL VIEW' | 'COOLING SYSTEM' | 'AI ANALYSIS';
  predictedTemp?: number;
}

const ReferenceCarAndPack: React.FC<{ viewMode: string; predictedTemp: number }> = ({ viewMode, predictedTemp }) => {
  const groupRef = useRef<THREE.Group>(null);
  const lidRef = useRef<THREE.Group>(null);
  const busbarRef = useRef<THREE.Group>(null);
  const cellsRef = useRef<THREE.Group>(null);
  const coolingRef = useRef<THREE.Group>(null);
  const doorsRef = useRef<THREE.Group>(null);

  // Dynamic Thermal Color Calculation
  const normTemp = Math.min(1.0, Math.max(0.0, (predictedTemp - 25.0) / 35.0));
  const hue = (1.0 - normTemp) * 0.5; // Cyan (0.5) -> Red (0.0)
  const cellColor = new THREE.Color().setHSL(hue, 0.95, 0.52);

  useFrame((_, delta) => {
    const lerpDamp = Math.min(1.0, 4.0 * delta);

    // Exploded Factors based on Mode
    let explodeFactor = 0.35;
    let doorOpenFactor = 0.8;

    if (viewMode === 'OVERVIEW') {
      explodeFactor = 0.2;
      doorOpenFactor = 0.5;
    } else if (viewMode === 'EXPLODED VIEW') {
      explodeFactor = 0.8;
      doorOpenFactor = 1.0;
    } else if (viewMode === 'CELL VIEW' || viewMode === 'THERMAL VIEW') {
      explodeFactor = 0.5;
      doorOpenFactor = 0.8;
    } else if (viewMode === 'COOLING SYSTEM') {
      explodeFactor = 0.9;
      doorOpenFactor = 1.0;
    }

    if (lidRef.current) lidRef.current.position.y = THREE.MathUtils.lerp(lidRef.current.position.y, explodeFactor * 2.2 + 0.5, lerpDamp);
    if (busbarRef.current) busbarRef.current.position.y = THREE.MathUtils.lerp(busbarRef.current.position.y, explodeFactor * 1.4 + 0.3, lerpDamp);
    if (cellsRef.current) cellsRef.current.position.y = THREE.MathUtils.lerp(cellsRef.current.position.y, explodeFactor * 0.6, lerpDamp);
    if (coolingRef.current) coolingRef.current.position.y = THREE.MathUtils.lerp(coolingRef.current.position.y, -explodeFactor * 0.5 - 0.2, lerpDamp);
    if (doorsRef.current) {
      doorsRef.current.position.x = THREE.MathUtils.lerp(doorsRef.current.position.x, doorOpenFactor * 0.8, lerpDamp);
      doorsRef.current.rotation.z = THREE.MathUtils.lerp(doorsRef.current.rotation.z, doorOpenFactor * 0.3, lerpDamp);
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.2, 0]}>
      
      {/* 1. Glossy Black Modern EV Sedan Body Shell */}
      <group position={[0, 1.4, 0]}>
        {/* Main Body */}
        <mesh castShadow receiveShadow position={[0, 0.3, 0]}>
          <boxGeometry args={[2.3, 0.55, 4.5]} />
          <meshStandardMaterial color="#05070b" metalness={0.92} roughness={0.12} envMapIntensity={2.8} />
        </mesh>

        {/* Articulated Side Doors */}
        <group ref={doorsRef}>
          <mesh position={[-1.2, 0.3, 0]}>
            <boxGeometry args={[0.08, 0.5, 2.3]} />
            <meshStandardMaterial color="#0b1118" metalness={0.9} roughness={0.15} />
          </mesh>
          <mesh position={[1.2, 0.3, 0]}>
            <boxGeometry args={[0.08, 0.5, 2.3]} />
            <meshStandardMaterial color="#0b1118" metalness={0.9} roughness={0.15} />
          </mesh>
        </group>

        {/* Panoramic Glass Roof */}
        <mesh position={[0, 0.7, 0.2]}>
          <boxGeometry args={[1.9, 0.3, 2.4]} />
          <meshStandardMaterial color="#2fd6ff" transparent opacity={0.35} metalness={0.1} roughness={0.05} />
        </mesh>
      </group>

      {/* 2. Multi-Layer Exploding Battery Pack (Matching Reference Image) */}
      <group position={[0, -0.2, 0]}>
        
        {/* Layer A: Translucent Top Lid */}
        <group ref={lidRef}>
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[1.8, 0.05, 3.4]} />
            <meshStandardMaterial color="#2fd6ff" transparent opacity={0.35} metalness={0.2} roughness={0.1} />
          </mesh>
        </group>

        {/* Layer B: Polished Copper Busbar Circuits */}
        <group ref={busbarRef}>
          <mesh position={[0, 0.2, 0]}>
            <boxGeometry args={[1.6, 0.04, 3.0]} />
            <meshStandardMaterial color="#f6b64b" metalness={0.95} roughness={0.08} emissive="#f6b64b" emissiveIntensity={0.25} />
          </mesh>
        </group>

        {/* Layer C: 25 Instanced Battery Cell Module Grid (5x5) */}
        <group ref={cellsRef}>
          {Array.from({ length: 5 }).map((_, ix) =>
            Array.from({ length: 5 }).map((_, iz) => {
              const distFromCenter = Math.sqrt((ix - 2) ** 2 + (iz - 2) ** 2);
              const nodeTemp = predictedTemp + (2.0 - distFromCenter) * 3.5;
              const nTemp = Math.min(1.0, Math.max(0.0, (nodeTemp - 25.0) / 35.0));
              const h = (1.0 - nTemp) * 0.5;
              const col = new THREE.Color().setHSL(h, 0.95, 0.52);

              return (
                <mesh key={`cell-${ix}-${iz}`} position={[(ix - 2) * 0.32, 0, (iz - 2) * 0.6]}>
                  <cylinderGeometry args={[0.13, 0.13, 0.65, 24]} />
                  <meshStandardMaterial
                    color={col}
                    metalness={0.8}
                    roughness={0.18}
                    emissive={col}
                    emissiveIntensity={nTemp > 0.5 ? 0.8 : 0.2}
                  />
                </mesh>
              );
            })
          )}
        </group>

        {/* Layer D: Micro-Channel Aluminum Cooling Cold Plate */}
        <group ref={coolingRef}>
          <mesh position={[0, -0.25, 0]}>
            <boxGeometry args={[1.7, 0.06, 3.2]} />
            <meshStandardMaterial color="#4e8dff" metalness={0.85} roughness={0.18} />
          </mesh>
        </group>

        {/* Layer E: Bottom Enclosure Tray */}
        <mesh position={[0, -0.6, 0]}>
          <boxGeometry args={[1.9, 0.12, 3.6]} />
          <meshStandardMaterial color="#0b1118" metalness={0.9} roughness={0.2} />
        </mesh>

      </group>

      {/* 3. Glowing Cyan/Blue Floor Pedestal Rings (Matching Reference Image) */}
      <group position={[0, -0.9, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        {/* Inner Cyan Glow Ring */}
        <mesh position={[0, 0, 0.01]}>
          <ringGeometry args={[2.2, 2.25, 64]} />
          <meshBasicMaterial color="#2fd6ff" side={THREE.DoubleSide} transparent opacity={0.8} />
        </mesh>
        {/* Outer Deep Blue Glow Ring */}
        <mesh position={[0, 0, 0.005]}>
          <ringGeometry args={[3.0, 3.08, 64]} />
          <meshBasicMaterial color="#4e8dff" side={THREE.DoubleSide} transparent opacity={0.6} />
        </mesh>
      </group>

      {/* Dark Glossy Studio Floor Plane */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.92, 0]}>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color="#05070b" metalness={0.9} roughness={0.1} envMapIntensity={2.5} />
      </mesh>

    </group>
  );
};

export const ReferenceHeroCanvas: React.FC<ReferenceHeroCanvasProps> = ({
  viewMode,
  predictedTemp = 32.4,
}) => {
  return (
    <div className="relative w-full h-full bg-[#05070B] overflow-hidden">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        performance={{ min: 0.5 }}
        gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
        camera={{ fov: 45, near: 0.1, far: 100, position: [5.2, 2.8, 5.8] }}
      >
        <color attach="background" args={['#05070B']} />

        <Suspense fallback={null}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[8, 14, 6]} intensity={2.2} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
          <directionalLight position={[-6, 8, -6]} intensity={1.5} color="#2fd6ff" />
          <pointLight position={[0, -0.5, 0]} intensity={1.2} color="#4e8dff" />

          {/* City Environment Reflections */}
          <Environment preset="city" environmentIntensity={0.8} />

          {/* Car & Exploded Battery Pack Assembly */}
          <ReferenceCarAndPack viewMode={viewMode} predictedTemp={predictedTemp} />

          {/* Ambient Particles */}
          <Sparkles count={50} scale={10} size={2.5} speed={0.3} color="#2fd6ff" />

          {/* Smooth Orbit Controls */}
          <OrbitControls
            makeDefault
            enableDamping
            dampingFactor={0.06}
            minDistance={3.0}
            maxDistance={15.0}
            maxPolarAngle={Math.PI / 2.02}
          />

          {/* Post-Processing Stack */}
          <EffectComposer multisampling={4}>
            <Bloom luminanceThreshold={0.55} luminanceSmoothing={0.8} intensity={1.5} mipmapBlur />
            <ToneMapping />
            <ChromaticAberration offset={new THREE.Vector2(0.0008, 0.0008)} radialModulation={true} modulationOffset={0.5} />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  );
};

export default ReferenceHeroCanvas;
