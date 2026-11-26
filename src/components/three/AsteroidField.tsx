'use client';

import { useRef, useMemo, useLayoutEffect, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const DRACO = '/draco/';
const DIR = '/models/asteroids/opt/';
const MODELS = [
  'antarctic_meteorite_sample_gro_170630.glb',
  'antarctic_meteorite_sample_mil_153070.glb',
  'asteroid.glb',
  'asteroid_low_poly.glb',
  'meteorite.glb',
];

const INSTANCES_PER_TYPE = 4; // 5 types × 4 = 20 asteroids

type InstanceData = {
  pos: THREE.Vector3;
  rot: THREE.Euler;
  scale: number;
  spin: THREE.Vector3;   // per-axis tumble speed
  driftAmp: number;
  driftPhase: number;
};

/** One instanced draw call for a single asteroid model, scattered + tumbling. */
function AsteroidType({ url, index }: { url: string; index: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scene } = useGLTF(url, DRACO);
  const dummy = useMemo(() => new THREE.Object3D(), []);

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

    // Normalize geometry to ~unit radius so per-instance scale is predictable
    const g = geo as THREE.BufferGeometry;
    g.computeBoundingSphere();
    const r = g.boundingSphere?.radius || 1;
    const norm = 1 / r;

    const src = mat as unknown as THREE.MeshStandardMaterial;
    const rock = (src?.clone?.() as THREE.MeshStandardMaterial) || new THREE.MeshStandardMaterial();
    // Kill any baked emissive (some models glow) and make it a matte rock
    rock.emissive = new THREE.Color(0x000000);
    rock.emissiveIntensity = 0;
    if ('roughness' in rock) rock.roughness = 1;
    if ('metalness' in rock) rock.metalness = 0;

    // Bake the normalization into a cloned geometry scale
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

  // Deterministic-enough scatter, varied per type via index
  const instances = useMemo<InstanceData[]>(() => {
    const rand = (min: number, max: number) => min + Math.random() * (max - min);
    // Keep asteroids out of the Earth + spacecraft zone so nothing collides
    const EARTH = new THREE.Vector3(-16, 7, -32);
    const CLEAR = 17;
    const scatter = () => {
      let p = new THREE.Vector3();
      for (let a = 0; a < 12; a++) {
        p = new THREE.Vector3(rand(-16, 16) + index * 2, rand(-9, 10), rand(-30, -8));
        if (p.distanceTo(EARTH) > CLEAR) break;
      }
      return p;
    };
    const arr: InstanceData[] = [];
    for (let i = 0; i < INSTANCES_PER_TYPE; i++) {
      arr.push({
        pos: scatter(),
        rot: new THREE.Euler(rand(0, Math.PI * 2), rand(0, Math.PI * 2), rand(0, Math.PI * 2)),
        scale: rand(0.35, 1.25),
        spin: new THREE.Vector3(rand(-0.12, 0.12), rand(-0.12, 0.12), rand(-0.08, 0.08)),
        driftAmp: rand(0.2, 0.7),
        driftPhase: rand(0, Math.PI * 2),
      });
    }
    return arr;
  }, [index]);

  // Place instances once
  useLayoutEffect(() => {
    if (!meshRef.current) return;
    instances.forEach((inst, i) => {
      dummy.position.copy(inst.pos);
      dummy.rotation.copy(inst.rot);
      dummy.scale.setScalar(inst.scale);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [instances, dummy]);

  useFrame((state) => {
    if (prefersReducedMotion || !meshRef.current) return;
    const t = state.clock.elapsedTime;
    instances.forEach((inst, i) => {
      dummy.position.set(
        inst.pos.x + Math.sin(t * 0.1 + inst.driftPhase) * inst.driftAmp,
        inst.pos.y + Math.cos(t * 0.08 + inst.driftPhase) * inst.driftAmp * 0.6,
        inst.pos.z
      );
      dummy.rotation.set(
        inst.rot.x + t * inst.spin.x,
        inst.rot.y + t * inst.spin.y,
        inst.rot.z + t * inst.spin.z
      );
      dummy.scale.setScalar(inst.scale);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (!geometry || !material) return null;

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, INSTANCES_PER_TYPE]}
      frustumCulled={false}
    />
  );
}

/** Field of real, tumbling asteroids/meteorites — 5 model types, instanced. */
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
