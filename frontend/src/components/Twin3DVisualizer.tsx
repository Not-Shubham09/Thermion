import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';
import { CellGeometry, PredictionResponse, VoxelNode } from '../types/telemetry';
import { Eye, RotateCcw, Flame, ShieldAlert, Maximize2 } from 'lucide-react';

interface Twin3DProps {
  geometry: CellGeometry;
  prediction: PredictionResponse | null;
  selectedSlice?: 'ALL' | 'XY' | 'YZ' | 'XZ';
  onSelectSlice?: (slice: 'ALL' | 'XY' | 'YZ' | 'XZ') => void;
}

// Convert temperature °C to color scale (Blue 20°C -> Green 35°C -> Yellow 45°C -> Red 60°C+)
function getThermalColor(temp: number): THREE.Color {
  const minT = 25.0;
  const maxT = 60.0;
  const normalized = Math.max(0, Math.min(1, (temp - minT) / (maxT - minT)));

  // HSL gradient: 0.65 (Blue) -> 0.33 (Green) -> 0.12 (Yellow) -> 0.0 (Red)
  const hue = (1 - normalized) * 0.65;
  return new THREE.Color().setHSL(hue, 0.9, 0.5);
}

// 3D Voxel Node Point Mesh
const VoxelMesh: React.FC<{ node: VoxelNode; geometryType: CellGeometry; slice: string }> = ({
  node,
  geometryType,
  slice
}) => {
  // Filter based on slice plane selection
  if (slice === 'XY' && Math.abs(node.z - 0.5) > 0.3) return null;
  if (slice === 'YZ' && Math.abs(node.x) > 0.2) return null;
  if (slice === 'XZ' && Math.abs(node.y) > 0.2) return null;

  const color = getThermalColor(node.temp);

  // Position scaling based on cell geometry shape
  let scaleX = 1.2;
  let scaleY = 1.2;
  let scaleZ = 2.4;

  if (geometryType === 'prismatic') {
    scaleX = 2.2;
    scaleY = 0.8;
    scaleZ = 2.2;
  } else if (geometryType === 'pouch') {
    scaleX = 2.5;
    scaleY = 0.4;
    scaleZ = 2.5;
  }

  const posX = node.x * scaleX;
  const posY = (node.z - 0.5) * scaleZ;
  const posZ = node.y * scaleY;

  return (
    <group position={[posX, posY, posZ]}>
      <mesh>
        <sphereGeometry args={[node.isHotspot ? 0.14 : 0.08, 16, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={node.isHotspot ? 0.8 : 0.3}
          roughness={0.2}
        />
      </mesh>

      {/* Pulsing Hotspot Marker HTML overlay */}
      {node.isHotspot && (
        <Html distanceFactor={10}>
          <div className="flex items-center space-x-1 bg-red-600/90 text-white font-mono text-[10px] px-1.5 py-0.5 rounded shadow-lg border border-red-400 animate-pulse pointer-events-none whitespace-nowrap">
            <Flame className="w-3 h-3 text-amber-300" />
            <span>{node.temp}°C CORE HOTSPOT</span>
          </div>
        </Html>
      )}
    </group>
  );
};

// Outer Cell Casing Mesh
const BatteryCasing: React.FC<{ geometryType: CellGeometry }> = ({ geometryType }) => {
  const casingRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (casingRef.current) {
      casingRef.current.rotation.y += delta * 0.15;
    }
  });

  return (
    <group ref={casingRef}>
      {geometryType === '18650_cylindrical' && (
        <>
          {/* Cylinder Outer Shell */}
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[1.3, 1.3, 2.6, 32, 1, true]} />
            <meshPhysicalMaterial
              color="#06b6d4"
              transparent
              opacity={0.15}
              roughness={0.1}
              metalness={0.8}
              transmission={0.6}
              thickness={0.5}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Top Positive Terminal Pin */}
          <mesh position={[0, 1.4, 0]}>
            <cylinderGeometry args={[0.4, 0.4, 0.2, 16]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
          </mesh>
        </>
      )}

      {geometryType === 'prismatic' && (
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[2.5, 2.4, 1.0]} />
          <meshPhysicalMaterial
            color="#3b82f6"
            transparent
            opacity={0.15}
            roughness={0.1}
            metalness={0.7}
            transmission={0.5}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {geometryType === 'pouch' && (
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[2.8, 2.6, 0.4]} />
          <meshPhysicalMaterial
            color="#10b981"
            transparent
            opacity={0.15}
            roughness={0.1}
            metalness={0.9}
            transmission={0.5}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
};

export const Twin3DVisualizer: React.FC<Twin3DProps> = ({
  geometry,
  prediction,
  selectedSlice = 'ALL',
  onSelectSlice
}) => {
  const [slicePlane, setSlicePlane] = useState<'ALL' | 'XY' | 'YZ' | 'XZ'>(selectedSlice);

  const handleSliceChange = (slice: 'ALL' | 'XY' | 'YZ' | 'XZ') => {
    setSlicePlane(slice);
    if (onSelectSlice) onSelectSlice(slice);
  };

  const nodes = prediction?.temp_distribution || [];
  const maxTemp = prediction?.max_temp || 25.0;
  const coreTemp = prediction?.core_temp || 25.0;

  return (
    <div className="relative w-full h-[450px] lg:h-[540px] rounded-2xl glass-panel overflow-hidden border border-white/10 flex flex-col">
      
      {/* 3D Scene Controls Overlay Header */}
      <div className="absolute top-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        
        {/* Title & Badge */}
        <div className="flex items-center space-x-2 bg-space-950/80 px-3 py-1.5 rounded-xl border border-white/10 backdrop-blur-md pointer-events-auto">
          <Eye className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-bold text-white uppercase tracking-wider">
            3D PINN Core Thermography
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-semibold">
            {geometry.replace('_', ' ').toUpperCase()}
          </span>
        </div>

        {/* Slice Plane Selectors */}
        <div className="flex items-center space-x-1 bg-space-950/80 p-1 rounded-xl border border-white/10 backdrop-blur-md pointer-events-auto">
          <span className="text-[10px] font-mono text-slate-400 px-2 uppercase">Slice Plane:</span>
          {(['ALL', 'XY', 'YZ', 'XZ'] as const).map((s) => (
            <button
              key={s}
              onClick={() => handleSliceChange(s)}
              className={`px-2 py-1 text-[10px] font-mono font-semibold rounded-lg transition-all ${
                slicePlane === s
                  ? 'bg-cyan-500 text-black shadow'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* R3F Canvas */}
      <div className="w-full h-full">
        <Canvas camera={{ position: [3.5, 2.5, 4.5], fov: 45 }}>
          <ambientLight intensity={0.8} />
          <directionalLight position={[10, 10, 5]} intensity={1.5} />
          <pointLight position={[-10, -10, -10]} intensity={0.5} />

          <group position={[0, 0, 0]}>
            <BatteryCasing geometryType={geometry} />

            {/* Voxel Nodes Grid Rendering */}
            {nodes.map((node, idx) => (
              <VoxelMesh
                key={`voxel_${idx}`}
                node={node}
                geometryType={geometry}
                slice={slicePlane}
              />
            ))}
          </group>

          <OrbitControls
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            autoRotate={false}
            maxPolarAngle={Math.PI / 1.8}
            minDistance={2.5}
            maxDistance={8.0}
          />
        </Canvas>
      </div>

      {/* Temperature Spectrum Gradient Scale Bar Footer */}
      <div className="absolute bottom-4 left-4 right-4 z-10 flex flex-col sm:flex-row items-center justify-between gap-3 bg-space-950/85 px-4 py-2.5 rounded-xl border border-white/10 backdrop-blur-md">
        
        {/* Temperature Stats */}
        <div className="flex items-center space-x-4 text-xs">
          <div>
            <span className="text-slate-400 text-[10px] uppercase block">PINN Peak Core:</span>
            <span className="font-mono font-bold text-amber-400 text-sm">{coreTemp}°C</span>
          </div>
          <div className="h-6 w-px bg-white/10" />
          <div>
            <span className="text-slate-400 text-[10px] uppercase block">Max Voxel:</span>
            <span className="font-mono font-bold text-red-400 text-sm">{maxTemp}°C</span>
          </div>
        </div>

        {/* Gradient Legend */}
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <span className="text-[10px] font-mono text-blue-400">20°C</span>
          <div className="h-3 w-36 sm:w-48 rounded-full thermal-gradient-bg border border-white/20" />
          <span className="text-[10px] font-mono text-red-400">65°C+</span>
        </div>

      </div>

    </div>
  );
};
