'use client';

import React, { Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, Preload } from '@react-three/drei';
import * as THREE from 'three';
import PerformanceMonitor from './PerformanceMonitor';
import Fallback from './Fallback';
import CameraRig from './CameraRig';
import Lighting from './Lighting';
import AgentOrb from './AgentOrb';
import Particles from './Particles';
import InteractionController from './InteractionController';
import EnvironmentNodes from './EnvironmentNodes';
import { COLORS } from './constants';
import { globalState } from '@/lib/store';
import { easing } from 'maath';

function FogManager() {
  const fogRef = React.useRef<THREE.Fog>(null);
  useFrame((state, delta) => {
    if (fogRef.current) {
      // Define colors as THREE.Color objects for interpolation
      const baseColor = new THREE.Color('#2a1535');
      const coolColor = new THREE.Color('#101a35');
      const warmColor = new THREE.Color('#2a1810');
      
      const scrollVal = Math.max(0, Math.min(1, globalState.scrollProgress));
      const targetNear = THREE.MathUtils.lerp(10, 15, scrollVal);
      const targetFar = THREE.MathUtils.lerp(25, 45, scrollVal);
      
      let targetColor = baseColor.clone();
      
      // Extremely subtle color shift
      targetColor.lerpColors(baseColor, warmColor, scrollVal * 0.2);

      easing.damp(fogRef.current, 'near', targetNear, 1.0, delta);
      easing.damp(fogRef.current, 'far', targetFar, 1.0, delta);
      easing.dampC(fogRef.current.color, targetColor, 1.0, delta);
    }
  });
  return <fog ref={fogRef} attach="fog" args={['#2a1535', 8, 30]} />;
}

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
  });
  return null;
}

export default function SceneCanvas() {
  const [dpr, setDpr] = React.useState(2); // Start with high resolution

  return (
    <div className="fixed inset-0 z-0 h-full w-full pointer-events-auto">
      <Suspense fallback={<Fallback />}>
        <Canvas
          camera={{ position: [0, 0, 10], fov: 35, near: 0.1, far: 100 }}
          dpr={dpr}
          gl={{
            antialias: false, // Turn off native antialias for performance (rely on DPR)
            powerPreference: 'high-performance',
            alpha: true,
          }}
        >
          <Preload all />
          {/* Removed solid background to let CSS gradient show through */}
          <CSSVariableSyncer />
          <FogManager />
          
          <Environment resolution={256}>
            <group rotation={[-Math.PI / 4, -0.3, 0]}>
              <Lightformer intensity={4} rotation-x={Math.PI / 2} position={[0, 5, -9]} scale={[10, 10, 1]} />
              <Lightformer intensity={2} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={[20, 2, 1]} color="#a06bff" />
              <Lightformer intensity={2} rotation-y={-Math.PI / 2} position={[10, 1, 0]} scale={[20, 2, 1]} color="#e8b25c" />
            </group>
          </Environment>
          
          <PerformanceMonitor setDpr={setDpr} />
          
          <CameraRig />
          <InteractionController />
          
          <Lighting />
          
          <group position={[0, 0, 0]}>
            <AgentOrb />
            <Particles />
            <EnvironmentNodes />
          </group>
        </Canvas>
      </Suspense>
    </div>
  );
}
