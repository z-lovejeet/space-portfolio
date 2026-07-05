'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useReducedMotion } from '@/hooks/useReducedMotion';

/**
 * Space dust / particle sparkles — a fine field of small, dim motes drifting close
 * to the camera. Adds cinematic atmosphere and a subtle sense of depth as the camera
 * parallaxes past them. Very subtle so it never reads as "fog". Reduced-motion static.
 */

const COUNT = 480;

function dustTexture(): THREE.Texture | null {
  if (typeof document === 'undefined') return null;
  const s = 64;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.4, 'rgba(220,232,255,0.4)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const t = new THREE.CanvasTexture(c);
  t.needsUpdate = true;
  return t;
}

export default function SpaceDust() {
  const groupRef = useRef<THREE.Points>(null);
  const matRef = useRef<THREE.PointsMaterial>(null);
  const prefersReducedMotion = useReducedMotion();
  const tex = useMemo(() => dustTexture(), []);

  const geometry = useMemo(() => {
    const positions = new Float32Array(COUNT * 3);
    const sizes = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      // Near/mid field around the camera path
      const r = 4 + Math.random() * 20;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3 + 0] = Math.sin(phi) * Math.cos(theta) * r;
      positions[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * r;
      positions[i * 3 + 2] = Math.cos(phi) * r;
      sizes[i] = 0.02 + Math.random() * 0.06;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    return g;
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    if (!prefersReducedMotion) groupRef.current.rotation.y += delta * 0.01;
    // Gentle collective twinkle
    if (matRef.current) {
      matRef.current.opacity = 0.28 + Math.sin(state.clock.elapsedTime * 0.6) * 0.06;
    }
  });

  if (!tex) return null;

  return (
    <points ref={groupRef} frustumCulled={false}>
      <primitive object={geometry} attach="geometry" />
      <pointsMaterial
        ref={matRef}
        map={tex}
        size={0.16}
        sizeAttenuation
        transparent
        opacity={0.3}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        color="#dce8ff"
      />
    </points>
  );
}
