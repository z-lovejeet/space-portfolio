'use client';

import { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { globalState } from '@/lib/store';
import { StarShaderMaterial } from './shaders/starShader';
import { SPACE } from '@/theme/tokens';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const hexToRgb = (hex: string): [number, number, number] => {
  const h = hex.replace('#', '');
  return [
    parseInt(h.slice(0, 2), 16) / 255,
    parseInt(h.slice(2, 4), 16) / 255,
    parseInt(h.slice(4, 6), 16) / 255,
  ];
};
const STAR_COLORS: [number, number, number][] = [
  hexToRgb(SPACE.star),    // icy white
  hexToRgb(SPACE.starDim), // distant blue
  hexToRgb('#ffe6c0'),     // rare warm
];

// Global distance range → used to derive a consistent parallax weight (aDepth)
const R_MIN_GLOBAL = 10;
const R_MAX_GLOBAL = 74;

// The Milky Way band plane (tilted) — band stars cluster near this great circle.
const BAND_AXIS = new THREE.Vector3(0.35, 0.9, 0.25).normalize();

type LayerCfg = {
  key: string;
  count: number;
  size: number;
  rMin: number;
  rMax: number;
  twinkle: boolean;
  band: boolean;
  minScale: number;
  maxScale: number;
  drift: number;
};

/**
 * Deep-space starfield in three layers at different depths (so the camera's moves
 * show parallax); the Milky Way's own dense star clouds are drawn by <SkySphere />.
 *   1. Tiny stars        — dense, far, minimal parallax
 *   2. Medium stars      — subtle twinkle, mid distance
 *   3. Large near stars  — big, bright (bloom), strong mouse parallax
 */
export default function Starfield() {
  const prefersReducedMotion = useReducedMotion();
  const { gl } = useThree();

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const m = isMobile ? 0.4 : 1; // mobile count scaling

  const LAYERS = useMemo<LayerCfg[]>(
    () => [
      { key: 'tiny',   count: Math.round(6000 * m), size: 16, rMin: 34, rMax: 78, twinkle: true, band: false, minScale: 0.15, maxScale: 0.7, drift: 0 },
      { key: 'medium', count: Math.round(2200 * m), size: 28, rMin: 20, rMax: 52, twinkle: true, band: false, minScale: 0.3, maxScale: 1.0, drift: 0.05 },
      { key: 'large',  count: Math.round(300 * m),  size: 64, rMin: 11, rMax: 22, twinkle: true,  band: false, minScale: 0.8, maxScale: 2.2, drift: 0.12 },
    ],
    [m]
  );

  const layers = useMemo(() => {
    const pixelRatio = Math.min(gl.getPixelRatio(), 2);

    return LAYERS.map((cfg) => {
      const { count } = cfg;
      const positions = new Float32Array(count * 3);
      const scales = new Float32Array(count);
      const colors = new Float32Array(count * 3);
      const twinkles = new Float32Array(count * 2);
      const depths = new Float32Array(count);

      // Basis for band clustering
      const tmp = new THREE.Vector3();

      for (let i = 0; i < count; i++) {
        const u = Math.random();
        const v = Math.random();
        const theta = 2 * Math.PI * u;
        const phi = Math.acos(2 * v - 1);
        const r = cfg.rMin + Math.random() * (cfg.rMax - cfg.rMin);

        let dx = Math.sin(phi) * Math.cos(theta);
        let dy = Math.sin(phi) * Math.sin(theta);
        let dz = Math.cos(phi);

        if (cfg.band) {
          // Pull direction toward the band plane (reduce component along band axis)
          tmp.set(dx, dy, dz);
          const along = tmp.dot(BAND_AXIS);
          tmp.addScaledVector(BAND_AXIS, -along * 0.86); // tightness
          tmp.normalize();
          dx = tmp.x; dy = tmp.y; dz = tmp.z;
        }

        positions[i * 3 + 0] = dx * r;
        positions[i * 3 + 1] = dy * r;
        positions[i * 3 + 2] = dz * r;

        const rnd = Math.random();
        scales[i] = cfg.minScale + rnd * rnd * (cfg.maxScale - cfg.minScale);

        depths[i] = THREE.MathUtils.clamp((r - R_MIN_GLOBAL) / (R_MAX_GLOBAL - R_MIN_GLOBAL), 0, 1);

        // Slow, majestic twinkle
        twinkles[i * 2 + 0] = cfg.twinkle ? 0.2 + Math.random() * 0.8 : 0.0;
        twinkles[i * 2 + 1] = Math.random() * Math.PI * 2;

        // Band stars trend whiter/bluer; others use the weighted palette
        let col: [number, number, number];
        if (cfg.band) {
          col = Math.random() < 0.5 ? STAR_COLORS[0] : STAR_COLORS[1];
        } else {
          const c = Math.random();
          col = c < 0.74 ? STAR_COLORS[0] : c < 0.93 ? STAR_COLORS[1] : STAR_COLORS[2];
        }
        colors[i * 3 + 0] = col[0];
        colors[i * 3 + 1] = col[1];
        colors[i * 3 + 2] = col[2];
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
      geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
      geo.setAttribute('aTwinkle', new THREE.BufferAttribute(twinkles, 2));
      geo.setAttribute('aDepth', new THREE.BufferAttribute(depths, 1));

      const mat = new THREE.ShaderMaterial({
        uniforms: THREE.UniformsUtils.clone(StarShaderMaterial.uniforms),
        vertexShader: StarShaderMaterial.vertexShader,
        fragmentShader: StarShaderMaterial.fragmentShader,
        transparent: true,
        depthWrite: false,
        depthTest: true,
        blending: THREE.AdditiveBlending,
      });
      mat.uniforms.uSize.value = cfg.size;
      mat.uniforms.uDrift.value = prefersReducedMotion ? 0 : cfg.drift;
      mat.uniforms.uPixelRatio.value = pixelRatio;

      return { geo, mat };
    });
  }, [LAYERS, prefersReducedMotion, gl]);

  const parallaxTarget = useRef(new THREE.Vector2(0, 0));

  useEffect(() => {
    return () => {
      layers.forEach(({ geo, mat }) => {
        geo.dispose();
        mat.dispose();
      });
    };
  }, [layers]);

  const brightness = useRef(1);

  useFrame((state, delta) => {
    // Follow the light story (eclipse reveals stars, a full moon washes them out)
    brightness.current = THREE.MathUtils.damp(brightness.current, globalState.starBoost, 2.5, Math.min(delta, 0.05));
    for (const { mat } of layers) mat.uniforms.uBrightness.value = brightness.current;

    if (prefersReducedMotion) return;
    parallaxTarget.current.set(state.pointer.x * 0.5, state.pointer.y * 0.5);
    for (const { mat } of layers) {
      mat.uniforms.uTime.value = state.clock.elapsedTime;
      mat.uniforms.uParallax.value.lerp(parallaxTarget.current, 0.04);
    }
  });

  return (
    <>
      {layers.map(({ geo, mat }, i) => (
        <points key={i} frustumCulled={false}>
          <primitive object={geo} attach="geometry" />
          <primitive object={mat} attach="material" />
        </points>
      ))}
    </>
  );
}
