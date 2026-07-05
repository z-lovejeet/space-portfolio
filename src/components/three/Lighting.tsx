'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { globalState } from '@/lib/store';
import { SPACE } from '@/theme/tokens';

/**
 * Deep-space lighting rig. Near-black ambient so the void reads as space, a cool
 * "starlight" fill, and a dim blue rim accent. The moon carries its own cinematic
 * sun (see Moon.tsx); this rig lights the wider scene and evolves subtly with scroll
 * — cooling and dimming slightly as the journey descends toward the serene Contact.
 */
export default function Lighting() {
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const fillRef = useRef<THREE.DirectionalLight>(null);
  const rimRef = useRef<THREE.PointLight>(null);

  const { baseAmbient, deepAmbient, baseFill, deepFill, baseRim } = useMemo(
    () => ({
      baseAmbient: new THREE.Color(SPACE.void2),
      deepAmbient: new THREE.Color(SPACE.void0),
      baseFill: new THREE.Color(SPACE.star),
      deepFill: new THREE.Color(SPACE.starDim),
      baseRim: new THREE.Color(SPACE.rim),
    }),
    []
  );

  const tmp = useMemo(() => new THREE.Color(), []);

  useFrame(() => {
    // Keep lighting constant throughout the whole page (no scroll-based dimming),
    // so the scene's brightness / bloom stays consistent as the user scrolls.
    const scrollVal = 0;

    if (ambientRef.current) {
      tmp.copy(baseAmbient).lerp(deepAmbient, scrollVal * 0.6);
      ambientRef.current.color.lerp(tmp, 0.05);
      ambientRef.current.intensity = THREE.MathUtils.lerp(
        ambientRef.current.intensity,
        0.12 - scrollVal * 0.04,
        0.05
      );
    }

    if (fillRef.current) {
      tmp.copy(baseFill).lerp(deepFill, scrollVal * 0.4);
      fillRef.current.color.lerp(tmp, 0.05);
      fillRef.current.intensity = THREE.MathUtils.lerp(
        fillRef.current.intensity,
        1.1 - scrollVal * 0.3,
        0.05
      );
    }

    if (rimRef.current) {
      rimRef.current.color.lerp(baseRim, 0.05);
      rimRef.current.intensity = THREE.MathUtils.lerp(
        rimRef.current.intensity,
        1.6 - scrollVal * 0.4,
        0.05
      );
    }
  });

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0.12} color={SPACE.void2} />
      {/* Cool starlight fill from upper-front */}
      <directionalLight ref={fillRef} position={[4, 5, 6]} intensity={1.1} color={SPACE.star} />
      {/* Dim blue rim accent from behind/below */}
      <pointLight ref={rimRef} position={[-6, -3, -5]} intensity={1.6} color={SPACE.rim} distance={26} />
    </>
  );
}
