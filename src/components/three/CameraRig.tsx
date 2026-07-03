'use client';

import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { easing } from 'maath';
import { CONFIG } from './config';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { globalState } from '@/lib/store';

// Cinematic flight path through the atelier
// A single uninterrupted drone shot that slowly orbits the anchored Orb.
// By moving the camera negative X, we keep the Orb on the right side of the screen for the UI.
const cameraPath = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 0, 10),      // 0.0 Hero (Straight on, observing from a distance)
  new THREE.Vector3(-1, -0.2, 9),   // ~0.2 About (Slow orbit left, pushing in slightly)
  new THREE.Vector3(-2, 0.5, 8.5),  // ~0.4 Skills/Projects (Continuing orbit, rising slightly)
  new THREE.Vector3(-1.5, -0.5, 7), // ~0.6 Hackathons (Dipping down, intimate focus)
  new THREE.Vector3(-0.5, 0, 6),    // ~0.8 Achievements (Coming back towards center)
  new THREE.Vector3(0, 0, 4.5)      // 1.0 Contact (Close, quiet, facing the Orb directly)
]);

export default function CameraRig() {
  const prefersReducedMotion = useReducedMotion();

  // State for delayed/cinematic scroll tracking
  const cameraState = useRef({
    smoothedScroll: 0
  });

  useFrame((state, delta) => {
    // 1. Cinematic Scroll Damping
    // Instead of locking directly to scrollVal, we damp it so the camera has physical momentum
    const targetScroll = Math.max(0, Math.min(1, globalState.scrollProgress));
    cameraState.current.smoothedScroll = THREE.MathUtils.damp(
      cameraState.current.smoothedScroll, 
      targetScroll, 
      2.0, // High lambda = slower drag, more momentum
      delta
    );
    
    const basePos = cameraPath.getPoint(cameraState.current.smoothedScroll);

    if (!prefersReducedMotion) {
      // 2. Base parallax target from pointer
      const parallaxX = state.pointer.x * CONFIG.camera.parallaxFactor;
      const parallaxY = state.pointer.y * CONFIG.camera.parallaxFactor;

      // 3. Final Position Damping (Heavy camera)
      // Removed procedural breathing and micro-reframing to create a heavier, more stable cinematic rig.
      const targetX = basePos.x + parallaxX;
      const targetY = basePos.y + parallaxY;
      const targetZ = basePos.z;

      easing.damp3(
        state.camera.position,
        [targetX, targetY, targetZ],
        1.5, // Extremely heavy position damping
        delta
      );

      // 4. Camera Rotation (Tracking)
      easing.dampE(
        state.camera.rotation,
        [
          -state.pointer.y * 0.05, // reduced look intensity
          -state.pointer.x * 0.05,
          0
        ],
        2.0, // Heavy rotation smoothing
        delta
      );
    } else {
      // Static camera for reduced motion, but still follows scroll
      state.camera.position.set(basePos.x, basePos.y, basePos.z);
      state.camera.lookAt(0, 0, 0);
    }
  });

  return null;
}
