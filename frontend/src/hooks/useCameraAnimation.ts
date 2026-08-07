import * as THREE from 'three';

interface CameraStage {
  progress: number;
  pos: THREE.Vector3;
  target: THREE.Vector3;
}

const cameraStages: CameraStage[] = [
  { progress: 0.00, pos: new THREE.Vector3(5.2, 3.2, 5.8), target: new THREE.Vector3(0, 0.3, 0) },
  { progress: 0.20, pos: new THREE.Vector3(6.5, 2.5, 3.0), target: new THREE.Vector3(0, 0.4, 0) },
  { progress: 0.40, pos: new THREE.Vector3(0.0, 2.0, 7.0), target: new THREE.Vector3(0, 0.4, 0) },
  { progress: 0.55, pos: new THREE.Vector3(-5.5, 1.2, 3.5), target: new THREE.Vector3(0, 0.6, 0) },
  { progress: 0.70, pos: new THREE.Vector3(0.0, -0.4, 6.0), target: new THREE.Vector3(0, -0.4, 0) },
  { progress: 0.85, pos: new THREE.Vector3(0.0, -0.6, 4.5), target: new THREE.Vector3(0, -0.5, 0) },
  { progress: 1.00, pos: new THREE.Vector3(0.0, -0.8, 3.8), target: new THREE.Vector3(0, -0.7, 0) }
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
  const factor = range > 0 ? (p - startStage.progress) / range : 0;

  const currentPos = new THREE.Vector3().lerpVectors(startStage.pos, endStage.pos, factor);
  const currentTarget = new THREE.Vector3().lerpVectors(startStage.target, endStage.target, factor);

  return { pos: currentPos, target: currentTarget };
}
