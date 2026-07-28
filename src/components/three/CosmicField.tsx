'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { easing } from 'maath';
import { globalState } from '@/lib/store';
import Earth from './Earth';
import AsteroidField from './AsteroidField';

const smoothstep = (a: number, b: number, v: number) => {
  const x = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return x * x * (3 - 2 * x);
};

/**
 * Cosmic environment — the distant Earth and the asteroid field. During the journey
 * Earth sits far in the upper-left; for the Earthrise finale it rises into the sky
 * above the descending moon. Asteroids recede clear so nothing collides at the reveal.
 */
export default function CosmicField() {
  const earthRef = useRef<THREE.Group>(null);
  const asteroidRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const scrollVal = Math.max(0, Math.min(1, globalState.scrollProgress));
    // Same finale window as the moon (last ~45%) so Earth glides in at the steady
    // journey pace — no speed-up at the hackathon section.
    const finaleT = smoothstep(0.55, 1.0, scrollVal);

    // Earth flies from the far upper-left to sit up-front in the sky above the close
    // lunar horizon — a clear, prominent disc "seen from the moon".
    if (earthRef.current) {
      const isMobile = state.viewport.width < 6;
      // Full disc up in front, clearly above the close half-moon dome, slightly left
      // of centre — a prominent Earth "seen from the moon" (close-up finale).
      // On mobile, push Earth much higher (y=11) so it stays above the full-width Contact form.
      const finalX = isMobile ? 0 : -1.0;
      const finalY = isMobile ? 11.0 : 5.4;
      
      const ex = THREE.MathUtils.lerp(-16, finalX, finaleT);
      const ey = THREE.MathUtils.lerp(7, finalY, finaleT);
      const ez = THREE.MathUtils.lerp(-32, -13, finaleT);
      easing.damp3(earthRef.current.position, [ex, ey, ez], 0.6, delta);
      // Publish live Earth position so spacecraft orbit it wherever it goes
      globalState.earthPos.x = earthRef.current.position.x;
      globalState.earthPos.y = earthRef.current.position.y;
      globalState.earthPos.z = earthRef.current.position.z;
    }

    // Asteroids recede on deep scroll and clear right out for the finale reveal
    if (asteroidRef.current) {
      const deep = Math.max(0, (scrollVal - 0.55) / 0.45);
      easing.damp(asteroidRef.current.position, 'z', -deep * 8 - finaleT * 22, 0.6, delta);
    }
  });

  return (
    <>
      <group ref={earthRef} position={[-16, 7, -32]}>
        <Earth position={[0, 0, 0]} radius={4.2} />
      </group>

      <group ref={asteroidRef}>
        <AsteroidField />
      </group>
    </>
  );
}
