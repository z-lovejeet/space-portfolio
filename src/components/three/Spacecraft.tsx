'use client';

import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { globalState } from '@/lib/store';
import { CONFIG } from './config';
import { mergeByMaterial, type MergedModel } from './utils/mergeByMaterial';

/**
 * Human-made spacecraft — a space station and a satellite — as small, close flybys.
 *
 * Scale is what sells the Moon: anything that slipped behind it would have to be
 * enormous, so each craft crosses the frame a few units in front of the lens, always
 * nearer than the Moon's surface, drifting with its own slow motion (so the camera's
 * moves give it parallax) and returning from a random side after a while. Models are
 * Draco-compressed and merged per material.
 */

const DRACO = '/draco/';
const ISS_URL = '/models/spacestation/opt/ISS.glb';
const SAT_URL = '/models/satellite/satellite.glb';

type Flyby = {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  spin: THREE.Vector3;
  wait: number; // seconds until the next pass (while hidden)
  active: boolean;
};

const MOON = new THREE.Vector3();
const tmp = new THREE.Vector3();
const dir = new THREE.Vector3();

/** Is p nearer to the camera than the Moon's surface (so it can never pass behind it)? */
function inFrontOfMoon(p: THREE.Vector3, camPos: THREE.Vector3) {
  MOON.set(globalState.moonPos.x, globalState.moonPos.y, globalState.moonPos.z);
  const R = CONFIG.moon.radius * globalState.moonScale;
  return p.distanceTo(MOON) > R * 1.1 && p.distanceTo(camPos) < camPos.distanceTo(MOON) - R * 1.1;
}

/**
 * Start a pass: just off one side of the frame at `depth`, heading across to the other
 * side over about `crossSeconds`, a little up or down. World-locked from here on.
 */
function launch(f: Flyby, cam: THREE.PerspectiveCamera, depth: number, crossSeconds: number) {
  const tanV = Math.tan((cam.fov * Math.PI) / 360);
  const tanH = tanV * cam.aspect;
  const side = Math.random() < 0.5 ? -1 : 1;
  const y0 = (-0.15 + 0.75 * Math.random()) * tanV * depth;
  tmp.set(side * 1.12 * tanH * depth, y0, -depth).applyMatrix4(cam.matrixWorld);
  f.pos.copy(tmp);
  // velocity: across the frame (camera space), then into world space
  dir.set(-side * 2.3 * tanH * depth, (Math.random() - 0.5) * 0.5 * tanV * depth, (Math.random() - 0.5) * 0.4)
    .divideScalar(crossSeconds)
    .applyQuaternion(cam.quaternion);
  f.vel.copy(dir);
  f.spin.set((Math.random() - 0.5) * 0.08, (Math.random() - 0.5) * 0.12, (Math.random() - 0.5) * 0.06);
  f.active = true;
}

/**
 * Merge a loaded GLB by material (the ISS ships as 131 meshes → ~28 draw calls),
 * center it, and scale so its largest dimension = targetSize.
 */
function normalize(scene: THREE.Object3D, targetSize: number): MergedModel {
  const merged = mergeByMaterial(scene);
  const root = merged.group;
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
      // Culling stays ON: merged geometries carry correct bounds, so the station is
      // skipped entirely on frames where it is off-screen.
      m.frustumCulled = true;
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
  return merged;
}

export default function Spacecraft() {
  const prefersReducedMotion = useReducedMotion();

  const iss = useGLTF(ISS_URL, DRACO);
  const sat = useGLTF(SAT_URL, DRACO);

  const issMerged = useMemo(() => normalize(iss.scene, 3.4), [iss.scene]);
  const satMerged = useMemo(() => normalize(sat.scene, 1.3), [sat.scene]);
  const issModel = issMerged.group;
  const satModel = satMerged.group;

  useEffect(
    () => () => {
      issMerged.dispose();
      satMerged.dispose();
    },
    [issMerged, satMerged]
  );

  const issRef = useRef<THREE.Group>(null);
  const satRef = useRef<THREE.Group>(null);
  const flights = useMemo(
    () => ({
      iss: { pos: new THREE.Vector3(), vel: new THREE.Vector3(), spin: new THREE.Vector3(), wait: 2.5, active: false } as Flyby,
      sat: { pos: new THREE.Vector3(), vel: new THREE.Vector3(), spin: new THREE.Vector3(), wait: 7, active: false } as Flyby,
    }),
    []
  );
  const ndc = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera }, delta) => {
    const cam = camera as THREE.PerspectiveCamera;
    const d = Math.min(delta, 0.05);
    MOON.set(globalState.moonPos.x, globalState.moonPos.y, globalState.moonPos.z);
    const room = cam.position.distanceTo(MOON) - CONFIG.moon.radius * globalState.moonScale * 1.2;

    const fly = (f: Flyby, ref: THREE.Group | null, depth: number, cross: number, gap: [number, number]) => {
      if (!ref) return;
      if (!f.active) {
        ref.visible = false;
        if (prefersReducedMotion) return;
        f.wait -= d;
        // only fly where there is room in front of the Moon
        if (f.wait <= 0 && room > depth + 0.6) launch(f, cam, depth, cross);
        return;
      }
      f.pos.addScaledVector(f.vel, d);
      ref.rotation.x += f.spin.x * d;
      ref.rotation.y += f.spin.y * d;
      ref.rotation.z += f.spin.z * d;
      ref.position.copy(f.pos);
      ref.visible = true;
      ndc.copy(f.pos).project(cam);
      if (Math.abs(ndc.x) > 1.3 || Math.abs(ndc.y) > 1.3 || ndc.z > 1 || !inFrontOfMoon(f.pos, cam.position)) {
        f.active = false;
        f.wait = gap[0] + Math.random() * (gap[1] - gap[0]);
      }
    };

    fly(flights.iss, issRef.current, 6.2, 55, [10, 22]);
    fly(flights.sat, satRef.current, 4.6, 30, [6, 14]);
  });

  return (
    <group>
      {/* The station: a slow, close flyby (~0.7 units long) */}
      <group ref={issRef} scale={0.21} visible={false}>
        <primitive object={issModel} />
      </group>

      {/* The satellite: smaller, closer, a little quicker */}
      <group ref={satRef} scale={0.19} visible={false}>
        <primitive object={satModel} />
      </group>
    </group>
  );
}

useGLTF.preload(ISS_URL, DRACO);
useGLTF.preload(SAT_URL, DRACO);
