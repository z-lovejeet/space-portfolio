'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { globalState } from '@/lib/store';

/**
 * Human-made spacecraft near Earth — the ISS (orbital station), a satellite orbiting
 * Earth, and a probe slowly passing through. All lit by the scene, slowly rotating /
 * orbiting for a living orbit. Models are Draco-compressed; the ISS is the compressed
 * 4.4MB build.
 */

const DRACO = '/draco/';
const ISS_URL = '/models/spacestation/opt/ISS.glb';
const SAT_URL = '/models/satellite/satellite.glb';

// Earth's position is live (it moves during the Earthrise finale) — read from the store.
const EARTH = new THREE.Vector3();

/** Clone a loaded GLB, center it, and scale so its largest dimension = targetSize. */
function normalize(scene: THREE.Object3D, targetSize: number): THREE.Object3D {
  const root = scene.clone(true);
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const s = targetSize / maxDim;
  root.scale.setScalar(s);
  root.position.set(-center.x * s, -center.y * s, -center.z * s);
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) {
      m.castShadow = false;
      m.receiveShadow = false;
      m.frustumCulled = false; // avoid stale-bounds culling until first scroll
      // Make the surfaces less mirror-like → kills the sharp specular shimmer on the
      // ISS trusses/panels, and add anisotropy for crisper textures at grazing angles.
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      mats.forEach((mm) => {
        const sm = mm as THREE.MeshStandardMaterial;
        if (!sm) return;
        if ('roughness' in sm) sm.roughness = Math.max(sm.roughness ?? 0.5, 0.6);
        if ('metalness' in sm) sm.metalness = Math.min(sm.metalness ?? 0.5, 0.4);
        if ('envMapIntensity' in sm) sm.envMapIntensity = 0.35;
        if (sm.map) sm.map.anisotropy = 8;
        sm.needsUpdate = true;
      });
    }
  });
  return root;
}

export default function Spacecraft() {
  const prefersReducedMotion = useReducedMotion();

  const iss = useGLTF(ISS_URL, DRACO);
  const sat = useGLTF(SAT_URL, DRACO);

  const issModel = useMemo(() => normalize(iss.scene, 3.4), [iss.scene]);
  const satModel = useMemo(() => normalize(sat.scene, 1.3), [sat.scene]);

  const issRef = useRef<THREE.Group>(null);
  const satRef = useRef<THREE.Group>(null);
  const orbit = useRef(0);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const d = Math.min(delta, 0.05);
    EARTH.set(globalState.earthPos.x, globalState.earthPos.y, globalState.earthPos.z);

    // ISS: stays near Earth, drifts slowly along a small arc (moves a little,
    // never much) on the near side — always clear of Earth's disc.
    if (issRef.current) {
      const ang = 0.15 + (prefersReducedMotion ? 0 : Math.sin(t * 0.05) * 0.5);
      const R = 10;
      issRef.current.position.set(
        EARTH.x + Math.cos(ang) * R,
        EARTH.y + Math.sin(ang) * R * 0.9 - 2.5,
        EARTH.z + 9 + Math.sin(t * 0.04) * 1.2
      );
      if (!prefersReducedMotion) {
        issRef.current.rotation.y += d * 0.04;
        issRef.current.rotation.z = Math.sin(t * 0.1) * 0.03;
      }
    }

    // Satellite: orbits Earth in the screen plane at a radius clearly larger than
    // Earth's disc, and always in front of it → circles Earth without overlapping.
    if (satRef.current) {
      if (!prefersReducedMotion) orbit.current += d * 0.16;
      const a = orbit.current;
      const R = 7;
      satRef.current.position.set(
        EARTH.x + Math.cos(a) * R,
        EARTH.y + Math.sin(a) * R,
        EARTH.z + 6 + Math.sin(a) * 1.5
      );
      satRef.current.rotation.y += d * 0.3;
      satRef.current.rotation.x = Math.sin(t * 0.2) * 0.2;
    }
  });

  return (
    <group>
      {/* ISS — orbital station near Earth, clearly visible, clear of Earth's disc */}
      <group ref={issRef} position={[-6, 8, -23]}>
        <primitive object={issModel} />
      </group>

      {/* Satellite orbiting Earth */}
      <group ref={satRef}>
        <primitive object={satModel} />
      </group>
    </group>
  );
}

useGLTF.preload(ISS_URL, DRACO);
useGLTF.preload(SAT_URL, DRACO);
