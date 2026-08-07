import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { Flame } from 'lucide-react';

export interface ModularCellProps {
  id: string;
  position: [number, number, number];
  temperature?: number; // °C
  voltage?: number;     // V
  current?: number;     // A
  health?: number;      // SOH %
  status?: 'SAFE' | 'WARNING' | 'CRITICAL';
  isSelected?: boolean;
  onSelect?: (id: string) => void;
}

function getThermalColor(temp: number): THREE.Color {
  const minT = 25.0;
  const maxT = 60.0;
  const normalized = Math.max(0, Math.min(1, (temp - minT) / (maxT - minT)));
  const hue = (1 - normalized) * 0.65;
  return new THREE.Color().setHSL(hue, 0.95, 0.5);
}

export const ModularCell: React.FC<ModularCellProps> = ({
  id,
  position,
  temperature = 32.5,
  voltage = 3.82,
  current = 3.5,
  health = 98.5,
  status = 'SAFE',
  isSelected = false,
  onSelect
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const color = getThermalColor(temperature);
  const isHotspot = temperature >= 46.0 || status !== 'SAFE';

  useFrame((state) => {
    if (groupRef.current && isSelected) {
      groupRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 4) * 0.04 + 0.08;
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        if (onSelect) onSelect(id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Cylindrical Cell Outer Anodized Wrap */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.22, 1.1, 24]} />
        <meshStandardMaterial
          color={hovered || isSelected ? '#06b6d4' : '#1e293b'}
          metalness={0.85}
          roughness={0.2}
          emissive={color}
          emissiveIntensity={isHotspot ? 0.6 : 0.15}
        />
      </mesh>

      {/* Top Positive Terminal Pin (Copper/Nickel) */}
      <mesh position={[0, 0.58, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.07, 16]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Internal Core Heat Emissive Cylinder */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.9, 16]} />
        <meshBasicMaterial color={color} transparent opacity={0.35} />
      </mesh>

      {/* Hotspot Alert Tag */}
      {isHotspot && (
        <Html distanceFactor={10}>
          <div className="flex items-center space-x-1 bg-red-600/90 text-white font-mono text-[9px] px-1.5 py-0.5 rounded shadow-lg border border-red-400 animate-pulse pointer-events-none whitespace-nowrap">
            <Flame className="w-2.5 h-2.5 text-amber-300" />
            <span>{id}: {temperature}°C</span>
          </div>
        </Html>
      )}
    </group>
  );
};

export default ModularCell;
