'use client';

import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useReducedMotion } from '@/hooks/useReducedMotion';

/**
 * SunRays — realistic off-screen sun glow + volumetric light shafts, positioned along
 * the SAME direction the scene's sunlight comes from (Earth uSunDir ≈ (0.62,0.6,0.34),
 * Moon key light [6.5,6,4]) — i.e. the top-right, tilted toward the camera. Purely a
 * background light source (never occludes, always behind), built from a shader that
 * draws a warm core glow plus soft radial god-ray streaks fanning out from that point.
 *
 * Additive, unlit, unfogged, depthTest off, low renderOrder → sits behind the moon/Earth
 * so they occlude it naturally where they overlap the light.
 */

// Unit direction the sunlight travels FROM (matches Earth/Moon lighting angle).
const SUN_DIR = new THREE.Vector3(0.62, 0.6, 0.34).normalize();
// Push the ray plane far out along that direction, behind the foreground.
const SUN_DISTANCE = 120;

export default function SunRays() {
  const meshRef = useRef<THREE.Mesh>(null);
  const reduce = useReducedMotion();
  const { camera } = useThree();

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          // Warm sunlight color (slightly golden white) + cooler outer haze
          uCore: { value: new THREE.Color('#fff4dc') },
          uHaze: { value: new THREE.Color('#b9a6ea') },
          uIntensity: { value: 0.9 },
        },
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
        fog: false,
        side: THREE.DoubleSide,
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          precision highp float;
          uniform float uTime;
          uniform vec3  uCore;
          uniform vec3  uHaze;
          uniform float uIntensity;
          varying vec2 vUv;

          // Hash for subtle ray-count variation
          float hash(float n) { return fract(sin(n) * 43758.5453123); }

          void main() {
            // Centered coords, the sun sits at the middle of this plane
            vec2 p = vUv - 0.5;
            float r = length(p) * 2.0;          // 0 at center → 1 at edge
            float ang = atan(p.y, p.x);

            // --- Core glow: bright hot center falling off smoothly ---
            float core = pow(clamp(1.0 - r, 0.0, 1.0), 3.0);
            float halo = pow(clamp(1.0 - r, 0.0, 1.0), 1.3) * 0.5;

            // --- God-ray streaks: sinusoidal spokes fanning from the center, animated
            // very slowly so they shimmer like real atmospheric shafts. ---
            float rays = 0.0;
            rays += 0.5 + 0.5 * sin(ang * 11.0 + uTime * 0.12);
            rays += 0.5 + 0.5 * sin(ang * 19.0 - uTime * 0.09 + 1.7);
            rays *= 0.5;
            // Rays are strongest in a mid-radius band, fade out at the rim
            float rayMask = smoothstep(1.05, 0.15, r) * smoothstep(0.0, 0.35, r);
            float shafts = pow(rays, 2.2) * rayMask * 0.6;

            float glow = core + halo;
            vec3 col = mix(uHaze, uCore, clamp(core * 1.4, 0.0, 1.0));
            float a = (glow + shafts) * uIntensity;
            // Soft outer cutoff so the plane edge never shows
            a *= smoothstep(1.0, 0.55, r);

            gl_FragColor = vec4(col, a);
          }
        `,
      }),
    []
  );

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    if (!reduce) material.uniforms.uTime.value += delta;
    // Anchor the ray plane at a fixed world point along the sun direction, and keep it
    // facing the camera so the glow always reads correctly as we move.
    const pos = SUN_DIR.clone().multiplyScalar(SUN_DISTANCE);
    meshRef.current.position.copy(pos);
    meshRef.current.quaternion.copy(camera.quaternion);
  });

  return (
    <mesh ref={meshRef} renderOrder={-80}>
      <planeGeometry args={[150, 150]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}
