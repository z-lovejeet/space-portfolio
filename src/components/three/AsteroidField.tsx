'use client';

import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { globalState } from '@/lib/store';
import { CONFIG } from './config';

const DRACO = '/draco/';
const DIR = '/models/asteroids/opt/';
const MODELS = [
  'antarctic_meteorite_sample_gro_170630.glb',
  'antarctic_meteorite_sample_mil_153070.glb',
  'asteroid.glb',
  'asteroid_low_poly.glb',
  'meteorite.glb',
];

/** Small, fast, seedable PRNG. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const INSTANCES_PER_TYPE = 3; // 5 types × 3 = 15 small rocks near the lens

type Rock = {
  pos: THREE.Vector3;
  vel: THREE.Vector3; // slow drift through space (world units / s)
  rot: THREE.Euler;
  spin: THREE.Vector3; // per-axis tumble speed
  size: number;
  age: number; // seconds since it was placed (fades in by growing)
};

/**
 * Debris near the camera, never out by the Moon. A rock that slips behind the Moon
 * would have to be hundreds of kilometres across to look this big, so every rock is
 * placed a few units in front of the lens and always nearer than the Moon's surface:
 * small, close, sliding past with parallax as the camera moves, which is what makes
 * the Moon read as enormous. A rock that drifts out of view is placed again elsewhere
 * in view (growing in from nothing, far enough that it reads as arriving).
 */
const tmpCam = new THREE.Vector3();
const tmpMoon = new THREE.Vector3();

function clearOfMoon(p: THREE.Vector3, camPos: THREE.Vector3) {
  tmpMoon.set(globalState.moonPos.x, globalState.moonPos.y, globalState.moonPos.z);
  const R = CONFIG.moon.radius * globalState.moonScale;
  const camToMoon = camPos.distanceTo(tmpMoon);
  return p.distanceTo(tmpMoon) > R * 1.08 && p.distanceTo(camPos) < camToMoon - R * 1.05;
}

function place(rock: Rock, camera: THREE.PerspectiveCamera, rand: () => number, fresh: boolean) {
  tmpMoon.set(globalState.moonPos.x, globalState.moonPos.y, globalState.moonPos.z);
  const R = CONFIG.moon.radius * globalState.moonScale;
  const room = camera.position.distanceTo(tmpMoon) - R * 1.15; // free space before the Moon
  const dMax = Math.max(1.6, Math.min(7.5, room));
  const dMin = Math.min(2.2, dMax * 0.6);
  const tanV = Math.tan((camera.fov * Math.PI) / 360);
  const tanH = tanV * camera.aspect;
  for (let tries = 0; tries < 12; tries++) {
    // new arrivals come in deep; the first scatter fills the whole near field
    const d = fresh ? dMin + (dMax - dMin) * rand() : dMax - (dMax - dMin) * 0.35 * rand();
    // weighted to the right of frame, where there is no copy
    const nx = rand() < 0.7 ? 0.05 + 0.9 * rand() : -0.95 + 0.9 * rand();
    const ny = -0.85 + 1.7 * rand();
    tmpCam.set(nx * tanH * d, ny * tanV * d, -d).applyMatrix4(camera.matrixWorld);
    if (clearOfMoon(tmpCam, camera.position)) break;
  }
  rock.pos.copy(tmpCam);
  rock.vel.set(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize().multiplyScalar(0.015 + 0.04 * rand());
  rock.rot.set(rand() * Math.PI * 2, rand() * Math.PI * 2, rand() * Math.PI * 2);
  rock.spin.set((rand() - 0.5) * 0.5, (rand() - 0.5) * 0.5, (rand() - 0.5) * 0.35);
  rock.size = 0.03 + 0.085 * Math.pow(rand(), 1.6); // pebbles to small boulders
  rock.age = fresh ? 99 : 0;
}

/** One instanced draw call for a single rock model. */
function AsteroidType({ url, index }: { url: string; index: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scene } = useGLTF(url, DRACO);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const ndc = useMemo(() => new THREE.Vector3(), []);
  const rand = useMemo(() => mulberry32(0x5eed + index * 977), [index]);
  const rocks = useMemo<Rock[]>(
    () =>
      Array.from({ length: INSTANCES_PER_TYPE }, () => ({
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        rot: new THREE.Euler(),
        spin: new THREE.Vector3(),
        size: 0,
        age: 0,
      })),
    []
  );
  const placed = useRef(false);

  // Pull the first mesh's geometry, normalize to unit radius, matte the material.
  const { geometry, material } = useMemo(() => {
    let geo: THREE.BufferGeometry | null = null;
    let mat: THREE.Material | null = null;
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && !geo) {
        geo = m.geometry;
        mat = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.Material;
      }
    });
    if (!geo) return { geometry: null, material: null };

    const g = geo as THREE.BufferGeometry;
    g.computeBoundingSphere();
    const norm = 1 / (g.boundingSphere?.radius || 1);
    const src = mat as unknown as THREE.MeshStandardMaterial;
    const rock = (src?.clone?.() as THREE.MeshStandardMaterial) || new THREE.MeshStandardMaterial();
    rock.emissive = new THREE.Color(0x000000);
    rock.emissiveIntensity = 0;
    if ('roughness' in rock) rock.roughness = 1;
    if ('metalness' in rock) rock.metalness = 0;
    const ng = g.clone();
    ng.scale(norm, norm, norm);
    ng.computeVertexNormals();
    return { geometry: ng, material: rock };
  }, [scene]);

  useEffect(() => {
    return () => {
      geometry?.dispose();
      material?.dispose();
    };
  }, [geometry, material]);

  useFrame(({ camera }, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const cam = camera as THREE.PerspectiveCamera;
    const d = Math.min(delta, 0.05);
    if (!placed.current) {
      cam.updateMatrixWorld();
      rocks.forEach((r) => place(r, cam, rand, true));
      placed.current = true;
    }
    rocks.forEach((r, i) => {
      if (!prefersReducedMotion) {
        r.pos.addScaledVector(r.vel, d);
        r.rot.x += r.spin.x * d;
        r.rot.y += r.spin.y * d;
        r.rot.z += r.spin.z * d;
      }
      r.age += d;
      // out of view, too near or too far, or the Moon has come between: place again
      ndc.copy(r.pos).project(cam);
      const dist = r.pos.distanceTo(cam.position);
      if (Math.abs(ndc.x) > 1.25 || Math.abs(ndc.y) > 1.25 || ndc.z > 1 || dist < 1 || dist > 9.5 || !clearOfMoon(r.pos, cam.position)) {
        place(r, cam, rand, false);
      }
      const grow = Math.min(1, r.age / 1.6);
      dummy.position.copy(r.pos);
      dummy.rotation.copy(r.rot);
      dummy.scale.setScalar(r.size * grow * grow * (3 - 2 * grow));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  if (!geometry || !material) return null;

  return <instancedMesh ref={meshRef} args={[geometry, material, INSTANCES_PER_TYPE]} frustumCulled={false} />;
}

/** Near-field debris — 5 real rock models, instanced, small and close to the lens. */
export default function AsteroidField() {
  return (
    <group>
      {MODELS.map((m, i) => (
        <AsteroidType key={m} url={DIR + m} index={i} />
      ))}
    </group>
  );
}

MODELS.forEach((m) => useGLTF.preload(DIR + m, DRACO));
