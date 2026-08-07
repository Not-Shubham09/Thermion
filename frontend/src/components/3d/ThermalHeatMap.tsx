import React from 'react';
import * as THREE from 'three';
import { VoxelNode } from '../../types/telemetry';

interface ThermalHeatMapProps {
  nodes: VoxelNode[];
  visible?: boolean;
}

function getThermalColor(temp: number): THREE.Color {
  const minT = 25.0;
  const maxT = 60.0;
  const normalized = Math.max(0, Math.min(1, (temp - minT) / (maxT - minT)));
  const hue = (1 - normalized) * 0.65;
  return new THREE.Color().setHSL(hue, 0.95, 0.5);
}

export const ThermalHeatMap: React.FC<ThermalHeatMapProps> = ({ nodes, visible = true }) => {
  if (!visible || nodes.length === 0) return null;

  return (
    <group>
      {nodes.map((node, idx) => {
        const color = getThermalColor(node.temp);
        const posX = node.x * 2.2;
        const posY = (node.z - 0.5) * 1.5;
        const posZ = node.y * 2.2;

        return (
          <mesh key={`heatmap_node_${idx}`} position={[posX, posY, posZ]}>
            <sphereGeometry args={[0.09, 12, 12]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={node.isHotspot ? 0.9 : 0.25}
              transparent
              opacity={0.7}
            />
          </mesh>
        );
      })}
    </group>
  );
};

export default ThermalHeatMap;
