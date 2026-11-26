'use client';

import { useMemo, useEffect } from 'react';
import * as THREE from 'three';

/**
 * SpaceBackdrop — a clean, deep, cloud-free space sky rendered on the inside of a
 * large sphere behind everything. Just a very dark backdrop with an ultra-subtle
 * vertical gradient (no nebula/fog/clouds), so the stars read crisply in front of it.
 */
const BACKDROP_RADIUS = 90;

export default function SpaceBackdrop() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          // Deeper, higher-contrast void — near-black with just a whisper of violet at
          // the top, dropping to true black below so stars/Milky Way pop harder.
          uTop: { value: new THREE.Color('#080510') },
          uBottom: { value: new THREE.Color('#010102') },
        },
        side: THREE.BackSide,
        depthWrite: false,
        depthTest: false,
        fog: false,
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          precision highp float;
          uniform vec3 uTop;
          uniform vec3 uBottom;
          varying vec3 vDir;
          void main() {
            float t = clamp(vDir.y * 0.5 + 0.5, 0.0, 1.0);
            gl_FragColor = vec4(mix(uBottom, uTop, t), 1.0);
          }
          // (uScroll intentionally unused — backdrop brightness is constant)
        `,
      }),
    []
  );

  useEffect(() => {
    return () => material.dispose();
  }, [material]);

  return (
    <mesh renderOrder={-100}>
      <sphereGeometry args={[BACKDROP_RADIUS, 32, 32]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}
