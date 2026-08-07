import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';

// Thin glowing energy flow paths through the battery system.
// Uses Drei <Line> which wraps THREE.Line with proper R3F types.
// Each path pulses independently for an organic engineering feel.

const FLOW_COLOR = '#06b6d4';
const GLOW_COLOR = '#38bdf8';

interface FlowPath {
  points: [number, number, number][];
  speed: number;
  offset: number;
}

interface FlowLineProps {
  path: FlowPath;
  opacity: number;
}

const FlowLine: React.FC<FlowLineProps> = ({ path, opacity }) => {
  const lineRef = useRef<any>(null);

  useFrame((state) => {
    if (!lineRef.current?.material) return;
    const pulse = 0.5 + Math.sin((state.clock.elapsedTime + path.offset) * path.speed) * 0.45;
    lineRef.current.material.opacity = opacity * pulse;
  });

  return (
    <Line
      ref={lineRef}
      points={path.points}
      color={FLOW_COLOR}
      lineWidth={1.5}
      transparent
      opacity={opacity}
    />
  );
};

interface EnergyFlowProps {
  scrollProgress: number;
}

// Flow paths: 5 simple polylines connecting module junction points
const FLOW_PATHS: FlowPath[] = [
  // Main longitudinal flow (left → right)
  { points: [[-2.0,-0.6,0],[-1.0,-0.6,0],[0,-0.6,0],[1.0,-0.6,0],[2.0,-0.6,0]], speed: 2.2, offset: 0.0 },
  // Front row lateral
  { points: [[-2.0,-0.6,-0.7],[-1.0,-0.6,-0.7],[0,-0.6,-0.7],[1.0,-0.6,-0.7],[2.0,-0.6,-0.7]], speed: 2.5, offset: 0.7 },
  // Rear row lateral
  { points: [[-2.0,-0.6,0.7],[-1.0,-0.6,0.7],[0,-0.6,0.7],[1.0,-0.6,0.7],[2.0,-0.6,0.7]], speed: 1.8, offset: 1.4 },
  // Left vertical link
  { points: [[-1.3,-0.6,-0.7],[-1.3,-0.6,0],[-1.3,-0.6,0.7]], speed: 3.0, offset: 0.3 },
  // Right vertical link
  { points: [[1.3,-0.6,-0.7],[1.3,-0.6,0],[1.3,-0.6,0.7]], speed: 2.8, offset: 1.1 },
];

const NODE_POSITIONS: [number,number,number][] = [
  [-1.3,-0.6,-0.7], [0,-0.6,-0.7], [1.3,-0.6,-0.7],
  [-1.3,-0.6,0.7],  [0,-0.6,0.7],  [1.3,-0.6,0.7],
];

export const EnergyFlow: React.FC<EnergyFlowProps> = ({ scrollProgress }) => {
  // Smoothly appears from 55% scroll onward
  const flowOpacity = Math.max(0, Math.min(1, (scrollProgress - 0.55) / 0.15));

  if (flowOpacity <= 0.01) return null;

  return (
    <group>
      {FLOW_PATHS.map((path, i) => (
        <FlowLine key={i} path={path} opacity={flowOpacity * 0.85} />
      ))}

      {/* Node glow dots at module junctions */}
      {NODE_POSITIONS.map(([x, y, z], i) => (
        <mesh key={`node-${i}`} position={[x, y, z]}>
          <sphereGeometry args={[0.055, 6, 6]} />
          <meshBasicMaterial color={GLOW_COLOR} transparent opacity={flowOpacity * 0.7} />
        </mesh>
      ))}
    </group>
  );
};

export default EnergyFlow;
