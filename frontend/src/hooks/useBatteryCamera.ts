import { useState } from 'react';

export type BatteryPresetView = 'OVERVIEW' | 'PACK' | 'MODULE' | 'CELL' | 'EXPLODED' | 'RESET';

export function useBatteryCamera() {
  const [presetView, setPresetView] = useState<BatteryPresetView>('OVERVIEW');
  const [resetTrigger, setResetTrigger] = useState<number>(0);

  const triggerReset = () => {
    setPresetView('RESET');
    setResetTrigger((prev) => prev + 1);
  };

  return { presetView, setPresetView, resetTrigger, triggerReset };
}
