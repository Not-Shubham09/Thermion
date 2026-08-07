import React from 'react';
import { BatteryPack } from './BatteryPack';

interface BatteryRevealProps {
  batterySlideY: number;
}

export const BatteryReveal: React.FC<BatteryRevealProps> = ({ batterySlideY }) => {
  return (
    <group position={[0, 0.1 + batterySlideY, 0]}>
      <BatteryPack />
    </group>
  );
};

export default BatteryReveal;
