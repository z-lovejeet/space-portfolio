'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { easing } from 'maath';
import { globalState } from '@/lib/store';
import Earth from './Earth';
import AsteroidField from './AsteroidField';

/**
 * Cosmic environment behind the moon — the distant Earth and a field of real
 * tumbling asteroids/meteorites. The whole field recedes gently as the scroll
 * journey deepens, keeping the moon + text the focus toward Contact.
 */
export default function CosmicField() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const scrollVal = Math.max(0, Math.min(1, globalState.scrollProgress));
    const deep = Math.max(0, (scrollVal - 0.55) / 0.45); // 0 until 55%, then ramps
    if (groupRef.current) {
      easing.damp(groupRef.current.position, 'z', -deep * 12, 0.6, delta);
    }
  });

  return (
    <group ref={groupRef}>
      {/* Distant Earth — cinematic day/night globe */}
      <Earth position={[-16, 7, -32]} radius={4.2} />

      {/* Real tumbling asteroids / meteorites */}
      <AsteroidField />
    </group>
  );
}
