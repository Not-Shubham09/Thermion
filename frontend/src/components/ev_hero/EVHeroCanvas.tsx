import React, { Suspense, useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  useGLTF,
  Environment,
  Sparkles,
  ContactShadows,
  OrbitControls as DreiOrbitControls,
} from '@react-three/drei';
import {
  EffectComposer,
  Bloom,
  ToneMapping,
  ChromaticAberration,
} from '@react-three/postprocessing';
import * as THREE from 'three';
import { audioEngine } from '../../services/audioEngine';

const MODEL_PATH = '/models/tesla_model3/scene.gltf';
const DRACO_PATH = '/draco/';

import { VoxelNode } from '../../types/telemetry';

/* ─────────────────────── Props ─────────────────────── */
interface EVHeroCanvasProps {
  scrollProgress: number; // 0.0 → 1.0
  isInteractive: boolean;
  predictedTemp?: number;
  tempDistribution?: VoxelNode[];
}

/* ════════════════════════════════════════════════════════
   STAGE MAP (11 cinematic stages)
   ────────────────────────────────────────────────────────
   0.00 – 0.08  Stage 1   Premium EV in dark studio
   0.08 – 0.18  Stage 2   Doors / hood / trunk open
   0.18 – 0.28  Stage 3   Chassis → translucent; battery glows inside
   0.28 – 0.40  Stage 4   Holographic dissolve; camera descends
   0.40 – 0.50  Stage 5   Battery = sole hero, centered, spotlight
   0.50 – 0.60  Stage 6   Energy activation, arcs, pulsing cells
   0.60 – 0.70  Stage 7   7-layer exploded view
   0.70 – 0.78  Stage 8   Cinematic orbit around exploded battery
   0.78 – 0.85  Stage 9   Zoom into single cell; everything else fades
   0.85 – 0.92  Stage 10  Thermal intelligence heat spread
   0.92 – 1.00  Stage 11  AI interface fades in around battery
   ════════════════════════════════════════════════════════ */

/* ─────────────────────── Camera Rig ─────────────────── */
const CameraRig: React.FC<{
  scrollProgress: number;
  isInteractive: boolean;
}> = ({ scrollProgress, isInteractive }) => {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(0, 2.0, 9.2));
  const targetLookAt = useRef(new THREE.Vector3(0, 0.3, 0));
  const currentLookAt = useRef(new THREE.Vector3(0, 0.3, 0));

  useFrame((_, delta) => {
    if (isInteractive) return;
    const t = Math.min(1.0, 2.8 * delta); // slower, more cinematic easing

    if (scrollProgress < 0.08) {
      // Stage 1 – hero silhouette, gentle slow orbit
      const angle = scrollProgress / 0.08 * Math.PI * 0.15;
      targetPos.current.set(Math.sin(angle) * 9.2, 2.0, Math.cos(angle) * 9.2);
      targetLookAt.current.set(0, 0.3, 0);
    } else if (scrollProgress < 0.18) {
      // Stage 2 – orbit while doors open
      const norm = (scrollProgress - 0.08) / 0.10;
      const angle = norm * Math.PI * 1.0;
      targetPos.current.set(Math.sin(angle) * 9.2, 2.2, Math.cos(angle) * 9.2);
      targetLookAt.current.set(0, 0.3, 0);
    } else if (scrollProgress < 0.28) {
      // Stage 3 – hold 3/4 front view, battery glow inside
      targetPos.current.set(6.5, 1.8, 6.5);
      targetLookAt.current.set(0, 0.1, 0);
    } else if (scrollProgress < 0.40) {
      // Stage 4 – camera descends toward underbody during dissolve
      const norm = (scrollProgress - 0.28) / 0.12;
      const y = THREE.MathUtils.lerp(1.8, 0.6, norm);
      const r = THREE.MathUtils.lerp(6.5, 5.5, norm);
      targetPos.current.set(r * 0.72, y, r * 0.72);
      targetLookAt.current.set(0, THREE.MathUtils.lerp(0.1, -0.2, norm), 0);
    } else if (scrollProgress < 0.50) {
      // Stage 5 – battery hero, slight zoom-in
      const norm = (scrollProgress - 0.40) / 0.10;
      const r = THREE.MathUtils.lerp(5.5, 4.8, norm);
      targetPos.current.set(r * 0.72, 0.6, r * 0.72);
      targetLookAt.current.set(0, -0.2, 0);
    } else if (scrollProgress < 0.60) {
      // Stage 6 – energy activation, slow orbit around battery
      const norm = (scrollProgress - 0.50) / 0.10;
      const angle = norm * Math.PI * 0.8;
      targetPos.current.set(Math.sin(angle) * 4.8, 0.8, Math.cos(angle) * 4.8);
      targetLookAt.current.set(0, -0.15, 0);
    } else if (scrollProgress < 0.70) {
      // Stage 7 – exploded view, elevated angle
      targetPos.current.set(5.0, 3.2, 5.0);
      targetLookAt.current.set(0, 0.4, 0);
    } else if (scrollProgress < 0.78) {
      // Stage 8 – cinematic orbit around exploded battery
      const norm = (scrollProgress - 0.70) / 0.08;
      const angle = norm * Math.PI * 1.2 + Math.PI * 0.3;
      targetPos.current.set(Math.sin(angle) * 5.5, 3.0, Math.cos(angle) * 5.5);
      targetLookAt.current.set(0, 0.3, 0);
    } else if (scrollProgress < 0.85) {
      // Stage 9 – zoom into single cell
      const norm = (scrollProgress - 0.78) / 0.07;
      targetPos.current.set(
        THREE.MathUtils.lerp(4.0, 0.6, norm),
        THREE.MathUtils.lerp(2.5, 0.25, norm),
        THREE.MathUtils.lerp(4.0, 0.8, norm)
      );
      targetLookAt.current.set(0, 0, 0);
    } else if (scrollProgress < 0.92) {
      // Stage 10 – hold close-up on cell with thermal view
      targetPos.current.set(0.6, 0.25, 0.8);
      targetLookAt.current.set(0, 0, 0);
    } else {
      // Stage 11 – pull back for dashboard overlay
      const norm = (scrollProgress - 0.92) / 0.08;
      const r = THREE.MathUtils.lerp(0.8, 5.5, norm);
      targetPos.current.set(r * 0.72, THREE.MathUtils.lerp(0.25, 1.8, norm), r * 0.72);
      targetLookAt.current.set(0, THREE.MathUtils.lerp(0, 0.1, norm), 0);
    }

    camera.position.lerp(targetPos.current, t);
    currentLookAt.current.lerp(targetLookAt.current, t);
    camera.lookAt(currentLookAt.current);
  });

  return null;
};

/* ─────────── Illuminated Circular Platform ─────────── */
const StudioPlatform: React.FC<{ scrollProgress: number }> = ({ scrollProgress }) => {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.y += delta * 0.05;
    }
  });

  // Platform glow brightens when battery is hero (Stage 5+)
  const platformGlow = scrollProgress >= 0.40 ? 0.6 : 0.15;

  return (
    <group>
      {/* Main dark reflective floor */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial
          color="#020304"
          metalness={0.97}
          roughness={0.04}
          envMapIntensity={3.5}
        />
      </mesh>

      {/* Illuminated ring around battery position */}
      <mesh
        ref={ringRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.01, 0]}
      >
        <ringGeometry args={[2.0, 2.15, 64]} />
        <meshBasicMaterial
          color="#3FD8FF"
          transparent
          opacity={platformGlow}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Inner subtle disc glow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.015, 0]}>
        <circleGeometry args={[2.0, 64]} />
        <meshStandardMaterial
          color="#050810"
          metalness={0.95}
          roughness={0.06}
          emissive="#3FD8FF"
          emissiveIntensity={platformGlow * 0.3}
        />
      </mesh>
    </group>
  );
};

/* ──────── Vertical Studio Light Bars (4 pillars) ──────── */
const StudioLightBars: React.FC = () => {
  const positions: [number, number, number][] = [
    [-6, 3, -6],
    [6, 3, -6],
    [-6, 3, 6],
    [6, 3, 6],
  ];

  return (
    <>
      {positions.map((pos, i) => (
        <mesh key={`bar-${i}`} position={pos}>
          <boxGeometry args={[0.04, 6, 0.04]} />
          <meshBasicMaterial color="#3FD8FF" transparent opacity={0.08} />
        </mesh>
      ))}
    </>
  );
};

/* ──────── Holographic Dissolve Particles ──────── */
const DissolveParticles: React.FC<{ progress: number }> = ({ progress }) => {
  // progress 0 = invisible, 1 = fully dissolved into particles
  const particlesRef = useRef<THREE.Points>(null);

  const { positions, velocities } = useMemo(() => {
    const count = 800;
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Distribute in a car-like bounding box shape
      pos[i * 3] = (Math.random() - 0.5) * 4.4;     // width
      pos[i * 3 + 1] = Math.random() * 1.5;           // height
      pos[i * 3 + 2] = (Math.random() - 0.5) * 2.0;  // depth
      // Upward drift with slight scatter
      vel[i * 3] = (Math.random() - 0.5) * 0.3;
      vel[i * 3 + 1] = 0.5 + Math.random() * 1.5;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.3;
    }
    return { positions: pos, velocities: vel };
  }, []);

  useFrame(() => {
    if (!particlesRef.current) return;
    const geo = particlesRef.current.geometry;
    const posAttr = geo.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;

    for (let i = 0; i < arr.length / 3; i++) {
      arr[i * 3] = positions[i * 3] + velocities[i * 3] * progress * 2.0;
      arr[i * 3 + 1] = positions[i * 3 + 1] + velocities[i * 3 + 1] * progress * 2.0;
      arr[i * 3 + 2] = positions[i * 3 + 2] + velocities[i * 3 + 2] * progress * 2.0;
    }
    posAttr.needsUpdate = true;
  });

  if (progress <= 0) return null;

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={800}
          array={positions.slice()}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#3FD8FF"
        size={0.035}
        transparent
        opacity={Math.max(0, 1.0 - progress * 0.8)}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

/* ──────── Electrical Arc Lines ──────── */
const ElectricalArcs: React.FC<{ visible: boolean }> = ({ visible }) => {
  const groupRef = useRef<THREE.Group>(null);

  const arcs = useMemo(() => {
    const lines: { start: THREE.Vector3; end: THREE.Vector3 }[] = [];
    for (let i = 0; i < 8; i++) {
      const sx = (Math.random() - 0.5) * 1.2;
      const sz = (Math.random() - 0.5) * 2.4;
      const ex = sx + (Math.random() - 0.5) * 0.5;
      const ez = sz + (Math.random() - 0.5) * 0.5;
      lines.push({
        start: new THREE.Vector3(sx, -0.1, sz),
        end: new THREE.Vector3(ex, 0.1, ez),
      });
    }
    return lines;
  }, []);

  useFrame((state) => {
    if (!groupRef.current || !visible) return;
    // Flicker visibility
    groupRef.current.visible = Math.sin(state.clock.elapsedTime * 12) > 0.3;
  });

  if (!visible) return null;

  return (
    <group ref={groupRef}>
      {arcs.map((arc, i) => {
        const mid = new THREE.Vector3().lerpVectors(arc.start, arc.end, 0.5);
        mid.y += 0.15;
        const curve = new THREE.QuadraticBezierCurve3(arc.start, mid, arc.end);
        const pts = curve.getPoints(8);
        const geo = new THREE.BufferGeometry().setFromPoints(pts);
        return (
          <line key={`arc-${i}`}>
            <primitive object={geo} attach="geometry" />
            <lineBasicMaterial color="#3FD8FF" transparent opacity={0.7} />
          </line>
        );
      })}
    </group>
  );
};

/* ═══════════════════════════════════════════════════════
   MAIN VEHICLE + BATTERY ASSEMBLY
   ═══════════════════════════════════════════════════════ */
const EVVehicleAssembly: React.FC<{
  scrollProgress: number;
  predictedTemp: number;
  tempDistribution?: VoxelNode[];
}> = ({ scrollProgress, predictedTemp, tempDistribution }) => {
  const { scene } = useGLTF(MODEL_PATH, DRACO_PATH);
  const carGroupRef = useRef<THREE.Group>(null);
  const headlightsLightRef = useRef<THREE.SpotLight>(null);
  const underglowLightRef = useRef<THREE.PointLight>(null);
  const batterySpotRef = useRef<THREE.SpotLight>(null);
  const packRef = useRef<THREE.Group>(null);

  // 7 Exploded Layer Refs
  const topCoverRef = useRef<THREE.Group>(null);
  const coldPlateRef = useRef<THREE.Group>(null);
  const busbarsRef = useRef<THREE.Group>(null);
  const modulesRef = useRef<THREE.Group>(null);
  const cellsRef = useRef<THREE.Group>(null);
  const coolingChannelsRef = useRef<THREE.Group>(null);
  const basePlateRef = useRef<THREE.Group>(null);

  // Thermal heatmap color for cell rendering
  const thermalProgress = useMemo(() => {
    // During Stage 10 (0.85–0.92) heat spreads from cool to hot
    if (scrollProgress < 0.85) return 0.0;
    if (scrollProgress > 0.92) return 1.0;
    return (scrollProgress - 0.85) / 0.07;
  }, [scrollProgress]);

  // Compute cell color based on thermal progress
  const cellColor = useMemo(() => {
    const hue = (1.0 - thermalProgress) * 0.55; // cyan → red
    return new THREE.Color().setHSL(hue, 0.92, 0.50);
  }, [thermalProgress]);

  // Auto-center & PBR-enhance GLTF
  const parts = useMemo(() => {
    if (!scene) return null;
    const cloned = scene.clone(true);

    const box = new THREE.Box3().setFromObject(cloned);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    const scale = maxDim > 0 ? 4.4 / maxDim : 1.0;

    cloned.scale.set(scale, scale, scale);
    cloned.position.x = -center.x * scale;
    cloned.position.y = -box.min.y * scale;
    cloned.position.z = -center.z * scale;

    const categorized = {
      doors: [] as THREE.Object3D[],
      hood: [] as THREE.Object3D[],
      trunk: [] as THREE.Object3D[],
      glass: [] as THREE.Object3D[],
      body: [] as THREE.Object3D[],
    };

    cloned.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const n = (child.name || '').toLowerCase();
      if (n.includes('door')) categorized.doors.push(child);
      else if (n.includes('hood') || n.includes('front') || n.includes('bump_front'))
        categorized.hood.push(child);
      else if (n.includes('boot') || n.includes('rear') || n.includes('trunk'))
        categorized.trunk.push(child);
      else if (n.includes('glass') || n.includes('windscreen') || n.includes('roof'))
        categorized.glass.push(child);
      else categorized.body.push(child);

      // PBR automotive materials
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (!mat) return;
      if (n.includes('glass')) {
        mat.transparent = true;
        mat.opacity = 0.28;
        mat.color = new THREE.Color('#1a3a4f');
        mat.roughness = 0.02;
        mat.metalness = 0.15;
        mat.envMapIntensity = 2.0;
      } else if (n.includes('chrome') || n.includes('belt')) {
        mat.metalness = 1.0;
        mat.roughness = 0.02;
        mat.envMapIntensity = 4.0;
      } else {
        mat.metalness = 0.95;
        mat.roughness = 0.10;
        mat.envMapIntensity = 3.2;
        mat.color = new THREE.Color('#0a0a0f'); // black metallic paint
      }
    });

    return { cloned, categorized };
  }, [scene]);

  // SFX triggers
  const lastMilestone = useRef(0);
  useEffect(() => {
    const p = scrollProgress;
    const lm = lastMilestone.current;
    if (p >= 0.18 && lm < 0.18) audioEngine.playLaserSweep();
    else if (p >= 0.28 && lm < 0.28) audioEngine.playServoSound();
    else if (p >= 0.50 && lm < 0.50) audioEngine.playEnergyPulse();
    else if (p >= 0.92 && lm < 0.92) audioEngine.playCompletionChime();
    lastMilestone.current = p;
  }, [scrollProgress]);

  useFrame((_, delta) => {
    const t = Math.min(1.0, 2.8 * delta);
    const sp = scrollProgress;

    /* ── Headlights & underglow ── */
    if (headlightsLightRef.current) {
      headlightsLightRef.current.intensity = THREE.MathUtils.lerp(
        headlightsLightRef.current.intensity,
        sp >= 0.05 && sp < 0.40 ? 12.0 : 0.0,
        t
      );
    }
    if (underglowLightRef.current) {
      underglowLightRef.current.intensity = THREE.MathUtils.lerp(
        underglowLightRef.current.intensity,
        sp >= 0.05 && sp < 0.40 ? 3.5 : 0.0,
        t
      );
    }

    /* ── Battery hero spotlight (Stage 5+) ── */
    if (batterySpotRef.current) {
      batterySpotRef.current.intensity = THREE.MathUtils.lerp(
        batterySpotRef.current.intensity,
        sp >= 0.40 ? 18.0 : 0.0,
        t
      );
    }

    /* ── Stage 2: Doors / Hood / Trunk open ── */
    const openAmount = sp >= 0.08 && sp < 0.40 ? 1.0 : 0.0;
    if (parts?.categorized) {
      parts.categorized.doors.forEach((d) => {
        d.position.x = THREE.MathUtils.lerp(d.position.x, openAmount * 0.48, t);
      });
      parts.categorized.hood.forEach((h) => {
        h.position.y = THREE.MathUtils.lerp(h.position.y, openAmount * 0.38, t);
      });
      parts.categorized.trunk.forEach((tr) => {
        tr.position.y = THREE.MathUtils.lerp(tr.position.y, openAmount * 0.42, t);
      });
    }

    /* ── Stage 3: Translucent chassis; battery visible inside ── */
    if (parts?.categorized) {
      let bodyOpacity = 1.0;
      if (sp >= 0.40) bodyOpacity = 0.0;           // fully dissolved
      else if (sp >= 0.28) {
        // Holographic dissolve 100% → 0%
        const dissolveNorm = (sp - 0.28) / 0.12;
        bodyOpacity = Math.max(0, 1.0 - dissolveNorm);
      } else if (sp >= 0.18) bodyOpacity = 0.18;   // translucent

      const allBodyParts = [
        ...parts.categorized.body,
        ...parts.categorized.doors,
        ...parts.categorized.hood,
        ...parts.categorized.trunk,
      ];
      allBodyParts.forEach((obj) => {
        const mat = (obj as THREE.Mesh).material as THREE.MeshStandardMaterial;
        if (!mat) return;
        mat.transparent = sp >= 0.18;
        mat.opacity = THREE.MathUtils.lerp(mat.opacity, bodyOpacity, t);
      });
      parts.categorized.glass.forEach((g) => {
        const mat = (g as THREE.Mesh).material as THREE.MeshStandardMaterial;
        if (!mat) return;
        mat.transparent = true;
        mat.opacity = THREE.MathUtils.lerp(
          mat.opacity,
          sp >= 0.40 ? 0.0 : sp >= 0.18 ? 0.08 : 0.28,
          t
        );
      });
    }

    /* ── Battery pack visibility & position ── */
    if (packRef.current) {
      // Visible from Stage 3 onward (glowing inside car first)
      packRef.current.visible = sp >= 0.18;

      // At Stage 5 (0.40+) battery moves to center (y = 0)
      // Before that it sits inside the car chassis
      let packY = 0.15;
      if (sp >= 0.40) packY = 0.0; // centered on platform
      packRef.current.position.y = THREE.MathUtils.lerp(
        packRef.current.position.y,
        packY,
        t
      );
    }

    /* ── Stage 7: Exploded 7-layer elevation ── */
    const explode = sp >= 0.60 && sp < 0.85 ? 1.0 : 0.0;
    if (topCoverRef.current)
      topCoverRef.current.position.y = THREE.MathUtils.lerp(
        topCoverRef.current.position.y,
        explode * 2.0 + 0.3,
        t
      );
    if (coldPlateRef.current)
      coldPlateRef.current.position.y = THREE.MathUtils.lerp(
        coldPlateRef.current.position.y,
        explode * 1.5 + 0.12,
        t
      );
    if (busbarsRef.current)
      busbarsRef.current.position.y = THREE.MathUtils.lerp(
        busbarsRef.current.position.y,
        explode * 1.0 + 0.02,
        t
      );
    if (modulesRef.current)
      modulesRef.current.position.y = THREE.MathUtils.lerp(
        modulesRef.current.position.y,
        explode * 0.4 - 0.05,
        t
      );
    if (cellsRef.current)
      cellsRef.current.position.y = THREE.MathUtils.lerp(
        cellsRef.current.position.y,
        -explode * 0.3,
        t
      );
    if (coolingChannelsRef.current)
      coolingChannelsRef.current.position.y = THREE.MathUtils.lerp(
        coolingChannelsRef.current.position.y,
        -explode * 0.8 - 0.25,
        t
      );
    if (basePlateRef.current)
      basePlateRef.current.position.y = THREE.MathUtils.lerp(
        basePlateRef.current.position.y,
        -explode * 1.3 - 0.4,
        t
      );
  });

  /* ── Computed glow values ── */
  // Glow swells from 0 → 1.2 across Stages 3–5
  const batteryGlow = (() => {
    if (scrollProgress < 0.18) return 0;
    if (scrollProgress < 0.50) return Math.min(1.2, ((scrollProgress - 0.18) / 0.32) * 1.2);
    return 1.2;
  })();

  // Heartbeat pulse during Stage 6
  const heartbeat =
    scrollProgress >= 0.50 && scrollProgress < 0.60
      ? 0.85 + Math.sin(Date.now() * 0.004) * 0.25
      : 1.0;

  // Dissolve particle progress for Stage 4
  const dissolveProgress = (() => {
    if (scrollProgress < 0.28) return 0;
    if (scrollProgress > 0.40) return 1;
    return (scrollProgress - 0.28) / 0.12;
  })();

  // Stage 9: single cell isolation (fade non-selected layers)
  const cellIsolation = scrollProgress >= 0.78 && scrollProgress < 0.92;
  const isolationOpacity = cellIsolation ? 0.12 : 1.0;

  return (
    <group ref={carGroupRef}>
      {/* Headlights */}
      <spotLight
        ref={headlightsLightRef}
        position={[0, 0.6, 2.2]}
        angle={0.45}
        penumbra={0.4}
        intensity={0}
        color="#ffffff"
        castShadow
      />

      {/* Blue underglow */}
      <pointLight
        ref={underglowLightRef}
        position={[0, 0.1, 0]}
        intensity={0}
        color="#3FD8FF"
        distance={5}
      />

      {/* Battery hero spotlight (only visible from Stage 5) */}
      <spotLight
        ref={batterySpotRef}
        position={[0, 8, 0]}
        angle={0.35}
        penumbra={0.9}
        intensity={0}
        color="#ffffff"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />

      {/* GLTF Vehicle (dissolves in Stage 4) */}
      {parts?.cloned && <primitive object={parts.cloned} />}

      {/* Holographic dissolve particles (Stage 4) */}
      <DissolveParticles progress={dissolveProgress} />

      {/* ═══════ Battery Pack Assembly ═══════ */}
      <group ref={packRef} position={[0, 0.15, 0]} visible={false}>
        {/* Layer 1: Top Cover */}
        <group ref={topCoverRef}>
          <mesh position={[0, 0.25, 0]}>
            <boxGeometry args={[1.7, 0.04, 3.2]} />
            <meshStandardMaterial
              color="#1a2a35"
              transparent
              opacity={Math.min(0.65, batteryGlow * 0.5) * isolationOpacity}
              metalness={0.4}
              roughness={0.12}
              emissive="#3FD8FF"
              emissiveIntensity={batteryGlow * 0.2}
            />
          </mesh>
        </group>

        {/* Layer 2: Liquid Cooling Cold Plate (Cyan glow) */}
        <group ref={coldPlateRef}>
          <mesh position={[0, 0.12, 0]}>
            <boxGeometry args={[1.6, 0.04, 3.0]} />
            <meshStandardMaterial
              color="#5A8CFF"
              emissive="#3FD8FF"
              emissiveIntensity={batteryGlow * 0.8 * heartbeat}
              metalness={0.88}
              roughness={0.12}
              transparent
              opacity={isolationOpacity}
            />
          </mesh>
        </group>

        {/* Layer 3: High-Current Copper Busbars (Gold glow) */}
        <group ref={busbarsRef}>
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[1.5, 0.03, 2.8]} />
            <meshStandardMaterial
              color="#FFB84D"
              metalness={0.96}
              roughness={0.06}
              emissive="#FFB84D"
              emissiveIntensity={batteryGlow * 1.2 * heartbeat}
              transparent
              opacity={isolationOpacity}
            />
          </mesh>
        </group>

        {/* Layer 4: Module Trays */}
        <group ref={modulesRef}>
          <mesh position={[0, -0.05, 0]}>
            <boxGeometry args={[1.65, 0.05, 3.1]} />
            <meshStandardMaterial
              color="#171D25"
              metalness={0.82}
              roughness={0.18}
              transparent
              opacity={isolationOpacity}
            />
          </mesh>
        </group>

        {/* Layer 5: 25 Cylindrical Cells */}
        <group ref={cellsRef}>
          {Array.from({ length: 5 }).map((_, ix) =>
            Array.from({ length: 5 }).map((_, iz) => (
              <mesh
                key={`cell-${ix}-${iz}`}
                position={[(ix - 2) * 0.3, 0, (iz - 2) * 0.55]}
              >
                <cylinderGeometry args={[0.12, 0.12, 0.6, 24]} />
                <meshStandardMaterial
                  color={cellColor}
                  metalness={0.88}
                  roughness={0.14}
                  emissive={cellColor}
                  emissiveIntensity={batteryGlow * 0.7 * heartbeat}
                />
              </mesh>
            ))
          )}
        </group>

        {/* Layer 6: Coolant Distribution Channels */}
        <group ref={coolingChannelsRef}>
          <mesh position={[0, -0.25, 0]}>
            <boxGeometry args={[1.55, 0.03, 2.9]} />
            <meshStandardMaterial
              color="#3FD8FF"
              transparent
              opacity={0.5 * isolationOpacity}
              metalness={0.92}
              roughness={0.08}
              emissive="#3FD8FF"
              emissiveIntensity={batteryGlow * 0.5 * heartbeat}
            />
          </mesh>
        </group>

        {/* Layer 7: Carbon Base Plate */}
        <group ref={basePlateRef}>
          <mesh position={[0, -0.4, 0]}>
            <boxGeometry args={[1.8, 0.08, 3.4]} />
            <meshStandardMaterial
              color="#030406"
              metalness={0.96}
              roughness={0.08}
              transparent
              opacity={isolationOpacity}
            />
          </mesh>
        </group>

        {/* Electrical arcs during Stage 6 */}
        <ElectricalArcs
          visible={scrollProgress >= 0.50 && scrollProgress < 0.60}
        />
      </group>
    </group>
  );
};

/* ═══════════════════════════════════════════════════════
   ROOT CANVAS
   ═══════════════════════════════════════════════════════ */
export const EVHeroCanvas: React.FC<EVHeroCanvasProps> = ({
  scrollProgress,
  isInteractive,
  predictedTemp = 32.4,
  tempDistribution,
}) => {
  // Compute ambient intensity based on story stage
  const ambientIntensity = (() => {
    if (scrollProgress < 0.08) return 0.04; // dark reveal
    if (scrollProgress >= 0.40) return 0.15; // darker when battery is hero
    return 0.35;
  })();

  // Overhead key intensity dims when battery is hero
  const keyIntensity = (() => {
    if (scrollProgress < 0.08) return 0.5;
    if (scrollProgress >= 0.40) return 3.0; // dimmer, let battery spot dominate
    return 7.0;
  })();

  return (
    <div className="relative w-full h-screen bg-[#020304] overflow-hidden select-none">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        performance={{ min: 0.5 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          alpha: false,
        }}
        camera={{ fov: 42, near: 0.1, far: 100, position: [0, 2.0, 9.2] }}
      >
        <color attach="background" args={['#020304']} />
        <fog attach="fog" args={['#020304', 8, 28]} />

        <Suspense fallback={null}>
          {/* Ambient */}
          <ambientLight intensity={ambientIntensity} />

          {/* Overhead key spotlight */}
          <spotLight
            position={[0, 18, 0]}
            angle={0.55}
            penumbra={0.85}
            intensity={keyIntensity}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
          />

          {/* Cyan rim (left-rear) */}
          <directionalLight
            position={[-10, 8, -10]}
            intensity={1.8}
            color="#3FD8FF"
          />

          {/* Blue rim (right-front) */}
          <directionalLight
            position={[10, -2, 10]}
            intensity={0.8}
            color="#5A8CFF"
          />

          {/* Studio HDRI (reflections only, no background) */}
          <Environment
            preset="night"
            environmentIntensity={0.6}
            background={false}
          />

          {/* Camera Rig */}
          <CameraRig
            scrollProgress={scrollProgress}
            isInteractive={isInteractive}
          />

          {/* Interactive controls when dashboard active */}
          {isInteractive && (
            <DreiOrbitControls
              makeDefault
              enableDamping
              dampingFactor={0.08}
              minDistance={2.5}
              maxDistance={18.0}
              maxPolarAngle={Math.PI / 2.05}
              minPolarAngle={Math.PI / 12}
            />
          )}

          {/* Vehicle + Battery Assembly */}
          <EVVehicleAssembly
            scrollProgress={scrollProgress}
            predictedTemp={predictedTemp}
            tempDistribution={tempDistribution}
          />

          {/* Premium Studio Environment */}
          <StudioPlatform scrollProgress={scrollProgress} />
          <StudioLightBars />

          {/* Contact shadows */}
          <ContactShadows
            position={[0, -0.01, 0]}
            opacity={0.92}
            scale={22}
            blur={1.5}
            far={6}
            color="#000000"
          />

          {/* Floating holographic particles (always subtle) */}
          <Sparkles
            count={40}
            scale={14}
            size={1.5}
            speed={0.2}
            color="#3FD8FF"
            opacity={0.15}
          />

          {/* Energy particles during Stage 6 & cell fly-through */}
          {scrollProgress >= 0.50 && scrollProgress < 0.60 && (
            <Sparkles
              count={100}
              scale={3}
              size={3.0}
              speed={1.0}
              color="#3FD8FF"
            />
          )}

          {/* Thermal particles during Stage 10 */}
          {scrollProgress >= 0.85 && scrollProgress < 0.92 && (
            <Sparkles
              count={120}
              scale={2}
              size={2.5}
              speed={0.6}
              color="#FF6B3D"
            />
          )}

          {/* Post-Processing */}
          <EffectComposer multisampling={4}>
            <Bloom
              luminanceThreshold={0.4}
              luminanceSmoothing={0.85}
              intensity={1.6}
              mipmapBlur
            />
            <ToneMapping />
            <ChromaticAberration
              offset={new THREE.Vector2(0.0006, 0.0006)}
              radialModulation={true}
              modulationOffset={0.5}
            />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  );
};

export default EVHeroCanvas;
