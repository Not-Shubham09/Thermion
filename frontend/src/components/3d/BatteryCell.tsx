import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { CellGeometry } from '../../types/telemetry';
import { Flame } from 'lucide-react';

interface BatteryCellProps {
  position: [number, number, number];
  temperature: number;
  geometryType: CellGeometry;
  isSelected?: boolean;
  onSelectCell?: () => void;
  cellId: string;
}

function getThermalColor(temp: number): THREE.Color {
  const minT = 25.0;
  const maxT = 60.0;
  const normalized = Math.max(0, Math.min(1, (temp - minT) / (maxT - minT)));
  const hue = (1 - normalized) * 0.65; // Blue -> Red
  return new THREE.Color().setHSL(hue, 0.9, 0.5);
}

export const BatteryCell: React.FC<BatteryCellProps> = ({
  position,
  temperature,
  geometryType,
  isSelected = false,
  onSelectCell,
  cellId
}) => {
  const meshRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const color = getThermalColor(temperature);
  const isHotspot = temperature >= 48.0;

  useFrame((state) => {
    if (meshRef.current && isSelected) {
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 4) * 0.05 + 0.1;
    }
  });

  return (
    <group
      ref={meshRef}
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        if (onSelectCell) onSelectCell();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {geometryType === '18650_cylindrical' && (
        <group>
          {/* Outer Anodized Cell Shell */}
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.24, 0.24, 1.2, 24]} />
            <meshStandardMaterial
              color={hovered || isSelected ? '#06b6d4' : '#1e293b'}
              metalness={0.8}
              roughness={0.2}
              emissive={color}
              emissiveIntensity={isHotspot ? 0.6 : 0.15}
            />
          </mesh>

          {/* Top Positive Terminal Cap */}
          <mesh position={[0, 0.64, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 0.08, 16]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.1} />
          </mesh>

          {/* Core Thermal Glow Sphere */}
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 1.0, 16]} />
            <meshBasicMaterial color={color} transparent opacity={0.35} />
          </mesh>
        </group>
      )}

      {geometryType === 'prismatic' && (
        <group>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.45, 1.1, 0.35]} />
            <meshStandardMaterial
              color={hovered || isSelected ? '#38bdf8' : '#0f172a'}
              metalness={0.7}
              roughness={0.3}
              emissive={color}
              emissiveIntensity={isHotspot ? 0.5 : 0.12}
            />
          </mesh>
          <mesh position={[0, 0.58, 0]}>
            <boxGeometry args={[0.3, 0.06, 0.15]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
          </mesh>
        </group>
      )}

      {geometryType === 'pouch' && (
        <group>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.6, 1.2, 0.12]} />
            <meshStandardMaterial
              color={hovered || isSelected ? '#10b981' : '#1e293b'}
              metalness={0.9}
              roughness={0.1}
              emissive={color}
              emissiveIntensity={isHotspot ? 0.5 : 0.15}
            />
          </mesh>
        </group>
      )}

      {/* Hotspot HTML Tag */}
      {isHotspot && (
        <Html distanceFactor={12}>
          <div className="flex items-center space-x-1 bg-red-600/90 text-white font-mono text-[9px] px-1.5 py-0.5 rounded shadow-lg border border-red-400 animate-pulse whitespace-nowrap pointer-events-none">
            <Flame className="w-2.5 h-2.5 text-amber-300" />
            <span>{cellId}: {temperature}°C</span>
          </div>
        </Html>
      )}
    </group>
  );
};

export default BatteryCell;
