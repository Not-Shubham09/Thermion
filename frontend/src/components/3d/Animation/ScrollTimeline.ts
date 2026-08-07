export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function getStepProgress(progress: number, start: number, end: number): number {
  if (progress <= start) return 0;
  if (progress >= end) return 1;
  return (progress - start) / (end - start);
}

export interface RevealState {
  stageIndex: number;          // 1 to 7
  doorsAngle: number;          // Section 2: 0 to Math.PI / 4
  hoodAngle: number;           // Section 2: 0 to Math.PI / 6
  trunkAngle: number;          // Section 2: 0 to Math.PI / 5
  mirrorsAngle: number;        // Section 2: 0 to Math.PI / 8
  roofLiftY: number;           // Section 3: 0 to 0.6m
  glassLiftY: number;          // Section 3: 0 to 0.7m
  seatsShiftY: number;         // Section 3: 0 to 0.3m
  bodyPanelsSlide: number;     // Section 3: 0 to 0.5m
  chassisLiftY: number;        // Section 4: 0 to 0.35m (vehicle lifts slightly)
  batteryExposeY: number;      // Section 4: 0 to -0.25m (battery lowers slightly underneath)
  bodyOpacity: number;         // Section 4: 1.0 down to 0.25
  batteryOpenP: number;        // Section 5: 0 to 1 (modules & cells open)
  energyFlowActive: boolean;   // Section 5
  aiOverlayActive: boolean;    // Section 6
  reassembleProgress: number;  // Section 7: 0 to 1 (perfect reversal)
}

export function getRevealState(scrollProgress: number): RevealState {
  const p = clamp(scrollProgress, 0, 1);

  // Section 1: 0 - 15% (Complete Tesla Intro)
  // Section 2: 15 - 30% (Mechanical Articulation: Doors, Hood, Trunk, Mirrors)
  const doorsP   = getStepProgress(p, 0.15, 0.28);
  const hoodP    = getStepProgress(p, 0.18, 0.30);
  const trunkP   = getStepProgress(p, 0.20, 0.30);
  const mirrorP  = getStepProgress(p, 0.16, 0.25);

  // Section 3: 30 - 45% (Sequential Panel & Interior Separation)
  const roofP    = getStepProgress(p, 0.30, 0.42);
  const glassP   = getStepProgress(p, 0.32, 0.44);
  const seatsP   = getStepProgress(p, 0.35, 0.45);
  const panelsP  = getStepProgress(p, 0.38, 0.45);

  // Section 4: 45 - 60% (Underbody Fitted Battery Reveal)
  const opacityP = getStepProgress(p, 0.45, 0.55);
  const liftP    = getStepProgress(p, 0.47, 0.60);

  // Section 5: 60 - 75% (Battery Opening & Cell Modules)
  const batOpenP = getStepProgress(p, 0.60, 0.74);
  const energyFlowActive = p >= 0.58 && p < 0.88;

  // Section 6: 75 - 90% (AI System & Neural Overlays)
  const aiOverlayActive = p >= 0.74 && p < 0.92;

  // Section 7: 90 - 100% (Reassembly)
  const reassembleP = getStepProgress(p, 0.90, 0.98);
  const reassembleFactor = 1.0 - reassembleP;

  // Determine active section index (1 to 7)
  let stageIndex = 1;
  if (p >= 0.90) stageIndex = 7;
  else if (p >= 0.75) stageIndex = 6;
  else if (p >= 0.60) stageIndex = 5;
  else if (p >= 0.45) stageIndex = 4;
  else if (p >= 0.30) stageIndex = 3;
  else if (p >= 0.15) stageIndex = 2;

  return {
    stageIndex,
    doorsAngle: doorsP * (Math.PI / 4) * reassembleFactor,
    hoodAngle: hoodP * (Math.PI / 6) * reassembleFactor,
    trunkAngle: trunkP * (Math.PI / 5) * reassembleFactor,
    mirrorsAngle: mirrorP * (Math.PI / 8) * reassembleFactor,
    roofLiftY: roofP * 0.6 * reassembleFactor,
    glassLiftY: glassP * 0.7 * reassembleFactor,
    seatsShiftY: seatsP * 0.3 * reassembleFactor,
    bodyPanelsSlide: panelsP * 0.5 * reassembleFactor,
    chassisLiftY: liftP * 0.35 * reassembleFactor,
    batteryExposeY: -liftP * 0.25 * reassembleFactor,
    bodyOpacity: Math.min(1.0, (1.0 - opacityP * 0.75) + reassembleP * 0.75),
    batteryOpenP: batOpenP * reassembleFactor,
    energyFlowActive,
    aiOverlayActive,
    reassembleProgress: reassembleP
  };
}
