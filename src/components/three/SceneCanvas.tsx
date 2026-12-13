'use client';

import React, { Suspense } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer, Preload } from '@react-three/drei';
import PerformanceMonitor from './PerformanceMonitor';
import CameraRig from './CameraRig';
import Lighting from './Lighting';
import Moon from './Moon';
import Starfield from './Starfield';
import CosmicField from './CosmicField';
import SkySphere from './SkySphere';
import Sun from './Sun';
import Spacecraft from './Spacecraft';
import SpaceDust from './SpaceDust';
import PostFX from './PostFX';
import { useReducedMotion } from '@/hooks/useReducedMotion';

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

/** Resolution range for this screen: never render above the display's own DPR. */
function getDprRange() {
  const device = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  const max = Math.min(device, 1.5);
  const min = Math.max(0.75, Math.min(1, max * 0.6));
  return { min, max };
}

const INITIAL_FACTOR = 0.8;

export default function SceneCanvas() {
  const [dprRange] = React.useState(getDprRange);
  const [dpr, setDpr] = React.useState(
    () => Math.round((dprRange.min + (dprRange.max - dprRange.min) * INITIAL_FACTOR) * 20) / 20
  );
  const prefersReducedMotion = useReducedMotion();

  // Detect small screens once on mount (cinematic post-FX is desktop-first)
  const [isMobile, setIsMobile] = React.useState(() => typeof window !== 'undefined' ? window.innerWidth < 768 : false);
  // This component only ever renders in the browser (dynamic import, ssr: false),
  // so the capability probe can run once as lazy initial state.
  const [webglOk] = React.useState(detectWebGL);

  React.useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // At the bottom of the resolution range, drop the one purely cosmetic pass.
  // Bloom and vignette always stay, so the colour and glow never jump.
  const lowTier = dpr <= dprRange.min + 0.01;

  if (!webglOk) return null;

  return (
    <div className="fixed inset-0 z-0 h-full w-full pointer-events-auto">
      <Suspense fallback={null}>
        <Canvas
          camera={{ position: [0, 0, 10], fov: 35, near: 0.1, far: 250 }}
          dpr={dpr}
          gl={{
            // The EffectComposer below is ALWAYS mounted and owns MSAA, so the default
            // framebuffer needs none.
            antialias: false,
            powerPreference: 'high-performance',
            alpha: true,
            // three.js only tone-maps when drawing straight to the screen; the composer
            // renders offscreen, so the look we tuned has no tone mapping. Keep the direct
            // path identical so nothing can ever shift the colours.
            toneMapping: THREE.NoToneMapping,
          }}
        >
          <Preload all />

          <Environment resolution={128}>
            {/* Soft image-based fill for the spacecraft's metal panels only */}
            <group rotation={[-Math.PI / 4, -0.3, 0]}>
              <Lightformer intensity={1.6} rotation-x={Math.PI / 2} position={[0, 5, -9]} scale={[10, 10, 1]} color="#dfe8ff" />
              <Lightformer intensity={0.9} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={[20, 2, 1]} color="#5b8dd6" />
            </group>
          </Environment>
          
          <PerformanceMonitor
            setDpr={setDpr}
            minDpr={dprRange.min}
            maxDpr={dprRange.max}
            initialFactor={INITIAL_FACTOR}
          />

          <CameraRig />

          <Lighting />
          
          {/* Clean deep-space sky + the Milky Way band behind everything */}
          <SkySphere />

          <group position={[0, 0, 0]}>
            <Moon />
            <Starfield />
            <SpaceDust />
            <CosmicField />
            {!isMobile && <Spacecraft />}
          </group>

          {/* The light story: Sun, earthshine, corona. Mounted after the camera and
              Moon so it reads their positions from the same frame. */}
          <Sun />

          {/* Always-on post-processing: only its cost adapts, never its look */}
          <PostFX isMobile={isMobile} lowTier={lowTier || prefersReducedMotion} />
        </Canvas>
      </Suspense>
    </div>
  );
}
