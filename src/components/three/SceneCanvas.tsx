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
import { useReducedMotion } from '@/hooks/useReducedMotion';

function CSSVariableSyncer() {
  // Track last-written pointer so we only touch the DOM when it actually changes.
  const last = React.useRef({ mx: 2, my: 2, init: false });
  useFrame((state) => {
    // Constant HDR exposure (GPU state only — no DOM cost).
    state.gl.toneMappingExposure = 1.08;

    // Write the mouse CSS vars ONLY when the pointer actually moved. Previously the
    // syncer wrote --orb-energy (a per-frame sine "breathing") + mouse vars every
    // single frame, which forced a style recalc + repaint of every .glass element
    // 60×/sec even while idle. Now idle frames do zero DOM work → steadier 60fps.
    // (--orb-energy uses its CSS fallback of 1; --scroll-progress was unused → dropped.)
    const mx = Math.round(state.pointer.x * 1000) / 1000;
    const my = Math.round(state.pointer.y * 1000) / 1000;
    if (!last.current.init || mx !== last.current.mx || my !== last.current.my) {
      const root = document.documentElement.style;
      root.setProperty('--mouse-x', mx.toFixed(3));
      root.setProperty('--mouse-y', my.toFixed(3));
      last.current = { mx, my, init: true };
    }
  });
  return null;
}

/** One-time WebGL capability probe (SSR-safe). */
function detectWebGL(): boolean {
  if (typeof window === 'undefined') return true; // assume yes during SSR; re-checked on mount
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export default function SceneCanvas() {
  // DPR ceiling is the biggest 60fps lever (bloom + additive overdraw scale with pixel
  // count). 1.5 + SMAA is still crisp; PerformanceMonitor drops it further if fps dips.
  const [dpr, setDpr] = React.useState(() => (typeof window !== 'undefined' && window.innerWidth < 768) ? 1 : 1.5);
  const [perfOk, setPerfOk] = React.useState(true); // gated off if GPU declines
  const prefersReducedMotion = useReducedMotion();

  // Detect small screens once on mount (cinematic post-FX is desktop-first)
  const [isMobile, setIsMobile] = React.useState(() => typeof window !== 'undefined' ? window.innerWidth < 768 : false);
  const [webglOk, setWebglOk] = React.useState(true);
  
  React.useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    setWebglOk(detectWebGL());
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Full cinematic stack only when the device can afford it and motion is allowed.
  const fxEnabled = perfOk && !prefersReducedMotion && !isMobile;

  // Graceful fallback: if WebGL is unavailable, skip the Canvas entirely. The DOM
  // <Background /> (deep-space gradient + glows) shows through, so the site stays
  // beautiful and fully usable rather than blanking on a failed context.
  if (!webglOk) return null;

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
          
          <PerformanceMonitor setDpr={setDpr} setPerfOk={setPerfOk} maxDpr={isMobile ? 1 : 1.5} />
          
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
            {!isMobile && <Spacecraft />}
          </group>

          {/* Cinematic post-processing (adaptive — see fxEnabled gating above) */}
          <PostFX enabled={fxEnabled} />
        </Canvas>
      </Suspense>
    </div>
  );
}
