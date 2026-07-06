'use client';

import { useMemo } from 'react';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

/**
 * The Milky Way band — the reference panorama on a large plane deep behind everything.
 * A custom shader feathers the plane's edges to zero and drops the image's black, so
 * there is NO visible rectangle — it dissolves seamlessly into the star field. Additive,
 * faint violet tint, unlit, unfogged.
 */

const URL = '/textures/galaxy/milkyway.png';
const ASPECT = 1502 / 608;

export default function MilkyWay() {
  const tex = useTexture(URL);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uMap: { value: tex },
          uTint: { value: new THREE.Color('#d8d0ec') },
          uOpacity: { value: 1.0 },
          uFeather: { value: 0.32 }, // fraction of the plane faded at each edge
        },
        transparent: true,
        depthWrite: false,
        depthTest: true, // closer opaque objects (ISS/satellite/asteroids) occlude it
        blending: THREE.AdditiveBlending,
        toneMapped: false,
        fog: false,
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform sampler2D uMap;
          uniform vec3 uTint;
          uniform float uOpacity;
          uniform float uFeather;
          varying vec2 vUv;
          void main() {
            vec3 col = texture2D(uMap, vUv).rgb * uTint;
            // Feather the rectangle edges so the plane boundary is invisible
            vec2 d = min(vUv, 1.0 - vUv);
            float edge = smoothstep(0.0, uFeather, d.x) * smoothstep(0.0, uFeather, d.y);
            // Additive: contribution scales by alpha → black stays black, edges dissolve
            gl_FragColor = vec4(col, edge * uOpacity);
          }
        `,
      }),
    [tex]
  );

  // ~18% bigger and nudged a little lower than before
  const W = 132;
  const H = W / ASPECT;

  return (
    <mesh position={[4, 8, -108]} rotation={[0, 0, -0.05]} renderOrder={-90}>
      <planeGeometry args={[W, H]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

useTexture.preload(URL);
