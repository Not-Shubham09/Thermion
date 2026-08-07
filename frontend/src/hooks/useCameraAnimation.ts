import * as THREE from 'three';

// 8-stage cinematic camera scroll progression.
// Progress values are normalized 0.0 → 1.0.
interface CameraStage {
  progress: number;
  pos: THREE.Vector3;
  target: THREE.Vector3;
}

const cameraStages: CameraStage[] = [
  // 0% — Front three-quarter elevated view (hero)
  { progress: 0.00, pos: new THREE.Vector3(5.2, 3.2, 5.8), target: new THREE.Vector3(0, 0.3, 0) },
  // 15% — Orbit slightly around the front
  { progress: 0.15, pos: new THREE.Vector3(6.5, 2.5, 3.0), target: new THREE.Vector3(0, 0.4, 0) },
  // 30% — Side view
  { progress: 0.30, pos: new THREE.Vector3(0.0, 2.2, 7.0), target: new THREE.Vector3(0, 0.4, 0) },
  // 45% — Begin moving downward (architecture reveal)
  { progress: 0.45, pos: new THREE.Vector3(-5.0, 1.2, 3.5), target: new THREE.Vector3(0, 0.5, 0) },
  // 60% — Underbody becomes visible
  { progress: 0.60, pos: new THREE.Vector3(0.0, -0.2, 5.5), target: new THREE.Vector3(0, -0.3, 0) },
  // 75% — Battery becomes visible
  { progress: 0.75, pos: new THREE.Vector3(0.0, -0.7, 4.5), target: new THREE.Vector3(0, -0.6, 0) },
  // 90% — Camera approaches battery
  { progress: 0.90, pos: new THREE.Vector3(0.5, -0.9, 3.8), target: new THREE.Vector3(0, -0.8, 0) },
  // 100% — Battery primary focus
  { progress: 1.00, pos: new THREE.Vector3(0.0, -1.0, 3.2), target: new THREE.Vector3(0, -0.9, 0) }
];

export function getCameraState(progress: number) {
  const p = Math.max(0, Math.min(1, progress));

  let startStage = cameraStages[0];
  let endStage = cameraStages[cameraStages.length - 1];

  for (let i = 0; i < cameraStages.length - 1; i++) {
    if (p >= cameraStages[i].progress && p <= cameraStages[i + 1].progress) {
      startStage = cameraStages[i];
      endStage = cameraStages[i + 1];
      break;
    }
  }

  const range = endStage.progress - startStage.progress;
  const t = range > 0 ? (p - startStage.progress) / range : 0;
  // Smoothstep ease for organic cinematic feel
  const eased = t * t * (3 - 2 * t);

  const currentPos = new THREE.Vector3().lerpVectors(startStage.pos, endStage.pos, eased);
  const currentTarget = new THREE.Vector3().lerpVectors(startStage.target, endStage.target, eased);

  return { pos: currentPos, target: currentTarget };
}

// Helper to get a normalized 0→1 value within a scroll sub-range
export function getScrollRange(progress: number, start: number, end: number): number {
  if (progress <= start) return 0;
  if (progress >= end) return 1;
  const t = (progress - start) / (end - start);
  return t * t * (3 - 2 * t); // smoothstep
}
