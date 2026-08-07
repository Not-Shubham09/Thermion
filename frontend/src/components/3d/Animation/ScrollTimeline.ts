export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function getStepProgress(progress: number, start: number, end: number): number {
  if (progress <= start) return 0;
  if (progress >= end) return 1;
  return (progress - start) / (end - start);
}

export interface RevealState {
  bodyOpacity: number;       // 1.0 (opaque) to 0.2 (transparent)
  hoodAngle: number;         // 0 to Math.PI / 7 (25 deg)
  rearHatchAngle: number;    // 0 to Math.PI / 9 (20 deg)
  doorAngle: number;         // 0 to Math.PI / 9 (20 deg)
  suspensionDropY: number;   // 0.0 to -0.08m
  spotlightIntensity: number;// 0.0 to 3.5
  batterySlideY: number;     // 0.0 to -0.75m
  showTextCard: boolean;
}

export function getRevealState(scrollProgress: number): RevealState {
  const p = clamp(scrollProgress, 0, 1);

  // Step 4: Opacity reduction (s in 0.35 to 0.50)
  const opacityP = getStepProgress(p, 0.35, 0.50);
  const bodyOpacity = 1.0 - opacityP * 0.8;

  // Step 5: Hood & Doors opening (s in 0.50 to 0.65)
  const openP = getStepProgress(p, 0.50, 0.65);
  const hoodAngle = openP * (Math.PI / 7);
  const rearHatchAngle = openP * (Math.PI / 9);
  const doorAngle = openP * (Math.PI / 9);

  // Step 6: Suspension lowering (s in 0.65 to 0.75)
  const suspP = getStepProgress(p, 0.65, 0.75);
  const suspensionDropY = -suspP * 0.08;

  // Step 7: Spotlight illumination (s in 0.75 to 0.88)
  const spotP = getStepProgress(p, 0.75, 0.88);
  const spotlightIntensity = spotP * 3.5;

  // Step 8: Battery slide downward (s in 0.88 to 1.00)
  const slideP = getStepProgress(p, 0.88, 1.00);
  const batterySlideY = -slideP * 0.75;
  const showTextCard = p >= 0.85;

  return {
    bodyOpacity,
    hoodAngle,
    rearHatchAngle,
    doorAngle,
    suspensionDropY,
    spotlightIntensity,
    batterySlideY,
    showTextCard
  };
}
