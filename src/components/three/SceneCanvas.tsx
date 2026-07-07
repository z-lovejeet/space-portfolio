'use client';

import React, { Suspense } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, Preload } from '@react-three/drei';
import PerformanceMonitor from './PerformanceMonitor';
import Fallback from './Fallback';
import CameraRig from './CameraRig';
import Lighting from './Lighting';
import Moon from './Moon';
import Starfield from './Starfield';
import InteractionController from './InteractionController';
import CosmicField from './CosmicField';
import SpaceBackdrop from './SpaceBackdrop';
import MilkyWay from './MilkyWay';
import SunRays from './SunRays';
import Spacecraft from './Spacecraft';
import SpaceDust from './SpaceDust';
import PostFX from './PostFX';
import { globalState } from '@/lib/store';
import { useReducedMotion } from '@/hooks/useReducedMotion';

function CSSVariableSyncer() {
  useFrame((state) => {
    const scrollVal = Math.max(0, Math.min(1, globalState.scrollProgress));
    // Calculate a subtle heartbeat for the orb energy (syncs with orb core pulse)
    const time = performance.now() / 1000;
    const energy = 1.0 + Math.sin(time * 2.0) * 0.1;

    document.documentElement.style.setProperty('--orb-energy', energy.toFixed(3));
    document.documentElement.style.setProperty('--scroll-progress', scrollVal.toFixed(3));

    // Export normalized mouse coordinates (-1 to 1) for DOM reactions
    document.documentElement.style.setProperty('--mouse-x', state.pointer.x.toFixed(3));
    document.documentElement.style.setProperty('--mouse-y', state.pointer.y.toFixed(3));

    // Constant HDR exposure across the whole page (no scroll dimming), with just a
    // whisper of breathing so the image feels alive but never fades on scroll.
    const targetExposure = 1.08 + Math.sin(time * 0.25) * 0.015;
    state.gl.toneMappingExposure = THREE.MathUtils.lerp(state.gl.toneMappingExposure, targetExposure, 0.04);
  });
  return null;
}

export default function SceneCanvas() {
  const [dpr, setDpr] = React.useState(1.75); // Sharper; PerformanceMonitor drops it if fps dips
  const [perfOk, setPerfOk] = React.useState(true); // gated off if GPU declines
  const prefersReducedMotion = useReducedMotion();

  // Detect small screens once on mount (cinematic post-FX is desktop-first)
  const [isMobile, setIsMobile] = React.useState(false);
  React.useEffect(() => {
    setIsMobile(window.innerWidth < 768);
  }, []);

  // Full cinematic stack only when the device can afford it and motion is allowed.
  const fxEnabled = perfOk && !prefersReducedMotion && !isMobile;

  return (
    <div className="fixed inset-0 z-0 h-full w-full pointer-events-auto">
      <Suspense fallback={<Fallback />}>
        <Canvas
          camera={{ position: [0, 0, 10], fov: 35, near: 0.1, far: 250 }}
          dpr={dpr}
          gl={{
            // MSAA is the fallback AA when the post-FX composer (which brings its own
            // SMAA) is disabled for low-power / reduced-motion / mobile.
            antialias: true,
            powerPreference: 'high-performance',
            alpha: true,
            toneMapping: THREE.ACESFilmicToneMapping, // HDR filmic tone mapping
            toneMappingExposure: 1.05,
          }}
        >
          <Preload all />
          {/* Removed solid background to let CSS gradient show through */}
          <CSSVariableSyncer />
          
          <Environment resolution={256}>
            <group rotation={[-Math.PI / 4, -0.3, 0]}>
              <Lightformer intensity={2.2} rotation-x={Math.PI / 2} position={[0, 5, -9]} scale={[10, 10, 1]} color="#dfe8ff" />
              <Lightformer intensity={1.4} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={[20, 2, 1]} color="#5b8dd6" />
              <Lightformer intensity={1.0} rotation-y={-Math.PI / 2} position={[10, 1, 0]} scale={[20, 2, 1]} color="#8fb8ff" />
            </group>
          </Environment>
          
          <PerformanceMonitor setDpr={setDpr} setPerfOk={setPerfOk} />
          
          <CameraRig />
          <InteractionController />
          
          <Lighting />
          
          {/* Clean deep-space sky + the Milky Way band behind everything */}
          <SpaceBackdrop />
          <MilkyWay />
          {/* Realistic sun glow + volumetric shafts from the sunlight's own angle */}
          <SunRays />

          <group position={[0, 0, 0]}>
            <Moon />
            <Starfield />
            <SpaceDust />
            <CosmicField />
            <Spacecraft />
          </group>

          {/* Cinematic post-processing (adaptive — see fxEnabled gating above) */}
          <PostFX enabled={fxEnabled} />
        </Canvas>
      </Suspense>
    </div>
  );
}
