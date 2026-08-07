import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { BatteryCellData, SystemViewMode } from '../../types/twin';
import { Flame } from 'lucide-react';

interface BatteryCell3DProps {
  cell: BatteryCellData;
  position: [number, number, number];
  isSelected?: boolean;
  onSelect?: (cell: BatteryCellData) => void;
  viewMode?: SystemViewMode;
}

function getThermalColor(temp: number): THREE.Color {
  const minT = 25.0;
  const maxT = 60.0;
  const normalized = Math.max(0, Math.min(1, (temp - minT) / (maxT - minT)));
  const hue = (1 - normalized) * 0.65;
  return new THREE.Color().setHSL(hue, 0.95, 0.5);
}

export const BatteryCell3D: React.FC<BatteryCell3DProps> = ({
  cell,
  position,
  isSelected = false,
  onSelect,
  viewMode = 'THERMAL'
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const thermalColor = getThermalColor(cell.pinnCoreTemp || cell.temperature);
  const isHotspot = cell.pinnCoreTemp >= 46.0 || cell.status !== 'SAFE';

  useFrame((state) => {
    if (groupRef.current && isSelected) {
      groupRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 4) * 0.05 + 0.1;
    } else if (groupRef.current && hovered) {
      groupRef.current.position.y = position[1] + 0.05;
    } else if (groupRef.current) {
      groupRef.current.position.y = position[1];
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        if (onSelect) onSelect(cell);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Cylindrical Cell Body Shell */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.22, 1.1, 24]} />
        <meshStandardMaterial
          color={
            viewMode === 'WIREFRAME'
              ? '#06b6d4'
              : hovered || isSelected
              ? '#06b6d4'
              : '#1e293b'
          }
          metalness={0.85}
          roughness={0.2}
          wireframe={viewMode === 'WIREFRAME'}
          emissive={thermalColor}
          emissiveIntensity={isHotspot ? 0.65 : 0.15}
        />
      </mesh>

      {/* Top Positive Terminal Cap (Copper/Nickel) */}
      <mesh position={[0, 0.58, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.07, 16]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Internal Core Thermal Emission Volume */}
      {viewMode === 'THERMAL' && (
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.9, 16]} />
          <meshBasicMaterial color={thermalColor} transparent opacity={0.4} />
        </mesh>
      )}

      {/* Hotspot HTML Tag */}
      {isHotspot && (
        <Html distanceFactor={10}>
          <div className="flex items-center space-x-1 bg-red-600/90 text-white font-mono text-[9px] px-1.5 py-0.5 rounded shadow-lg border border-red-400 animate-pulse pointer-events-none whitespace-nowrap">
            <Flame className="w-2.5 h-2.5 text-amber-300" />
            <span>{cell.id}: {cell.pinnCoreTemp}°C</span>
          </div>
        </Html>
      )}
    </group>
  );
};

export default BatteryCell3D;
