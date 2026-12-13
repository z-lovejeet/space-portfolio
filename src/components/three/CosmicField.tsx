'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { easing } from 'maath';
import { globalState } from '@/lib/store';
import { BEAT_COUNT } from '@/lib/journey';
import Earth from './Earth';
import AsteroidField from './AsteroidField';

const smoothstep = (a: number, b: number, v: number) => {
  const x = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return x * x * (3 - 2 * x);
};

const FINALE_START = 6.0 / BEAT_COUNT;
/** Where Earth hangs in the Earthrise finale (the composition tuned to the reference). */
// Right of centre: the Contact copy and form sit on the left of the frame
const FINAL_DESKTOP = new THREE.Vector3(4.6, 5.6, -13);
const FINAL_NARROW = new THREE.Vector3(0, 11.0, -13);
/** Through the journey Earth hangs far off, up and to the right of the Moon. */
const JOURNEY = new THREE.Vector3(17, 10, -44);

/**
 * Earth, and the debris drifting near the lens.
 *
 * Earth is always in the sky: small and far beyond the Moon for most of the journey
 * (with its station and satellite nearby later), then it glides in for the Earthrise
 * finale above the lunar horizon.
 */
export default function CosmicField() {
  const earthRef = useRef<THREE.Group>(null);
  const target = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const u = globalState.beatU;
    const reveal = smoothstep(FINALE_START, 1.0, u);

    if (earthRef.current) {
      const final = state.viewport.width < 6 ? FINAL_NARROW : FINAL_DESKTOP;
      target.lerpVectors(JOURNEY, final, reveal);
      easing.damp3(earthRef.current.position, target, 0.35, delta);
      globalState.earthPos.x = earthRef.current.position.x;
      globalState.earthPos.y = earthRef.current.position.y;
      globalState.earthPos.z = earthRef.current.position.z;
      globalState.earthReveal = reveal;
    }

  });

  return (
    <>
      <group ref={earthRef} position={JOURNEY.toArray()}>
        <Earth position={[0, 0, 0]} radius={4.2} />
      </group>

      <AsteroidField />
    </>
  );
}
