import { useState } from 'react';

export function useExplodedView() {
  const [explodedFactor, setExplodedFactor] = useState<number>(0.2);
  const [hideCase, setHideCase] = useState<boolean>(false);
  const [showCooling, setShowCooling] = useState<boolean>(true);
  const [showBusbars, setShowBusbars] = useState<boolean>(true);
  const [wireframeMode, setWireframeMode] = useState<boolean>(false);

  return {
    explodedFactor,
    setExplodedFactor,
    hideCase,
    setHideCase,
    showCooling,
    setShowCooling,
    showBusbars,
    setShowBusbars,
    wireframeMode,
    setWireframeMode
  };
}
