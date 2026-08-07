import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BatteryCellState } from '../../../types/Cell';
import { SelectionRing } from './SelectionRing';

interface BatteryCellProps {
  cell: BatteryCellState;
  position: [number, number, number];
  isSelected?: boolean;
  onSelect?: (cell: BatteryCellState) => void;
  wireframe?: boolean;
}

export const BatteryCell: React.FC<BatteryCellProps> = ({
  cell,
  position,
  isSelected = false,
  onSelect,
  wireframe = false
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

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
          color={hovered || isSelected ? '#06b6d4' : '#1e293b'}
          metalness={0.85}
          roughness={0.2}
          wireframe={wireframe}
          emissive={isSelected ? '#06b6d4' : '#000000'}
          emissiveIntensity={isSelected ? 0.4 : 0.0}
        />
      </mesh>

      {/* Top Positive Terminal Cap (Copper/Nickel) */}
      <mesh position={[0, 0.58, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.07, 16]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Cyber Cyan Selection Ring */}
      {isSelected && <SelectionRing />}
    </group>
  );
};

export default BatteryCell;
