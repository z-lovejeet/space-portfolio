'use client';

import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { easing } from 'maath';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { globalState } from '@/lib/store';

/**
 * CINEMATIC CAMERA — Phase 6.
 *
 * One continuous, directed drone shot down the page. Every scroll beat is a framed
 * composition; between them the camera dollies, rises, dips and rolls with heavy,
 * filmic momentum. A separate look-at path directs the viewer's eye, FOV breathes for
 * push-in drama, and a whisper of idle sway + mouse parallax keeps it alive.
 *
 * SHOT LIST (t = damped scroll 0→1):
 *   0.00  Hero        — wide establishing, pulled back, taking it all in
 *   0.16  About       — the approach: drift in, the moon grows
 *   0.33  Projects    — rise and orbit, the eye lifts into the field
 *   0.50  Skills      — high vantage, ascension
 *   0.66  Education   — dip low, intimate, close to the cratered surface
 *   0.83  Achievements— commanding, dramatic
 *   1.00  Contact     — close, quiet, facing the moon directly (serenity)
 */

// Camera positions — X kept modest so the moon stays framed and left-side text stays readable.
// Final beat lifts + pulls back a touch for the Earthrise reveal.
const POS = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0.0, 0.4, 12.0),
  new THREE.Vector3(-0.7, 0.1, 10.9),
  new THREE.Vector3(-1.1, 0.7, 9.9),
  new THREE.Vector3(-0.7, 1.0, 9.1),
  new THREE.Vector3(-1.0, -0.5, 8.4),
  new THREE.Vector3(-0.4, 0.5, 8.0),
  new THREE.Vector3(0.0, 0.6, 9.0),
]);

// Where the camera looks — toward the moon, up into the field, then LIFTS to the sky
// for the finale (moon low in frame, Earth risen above it).
const LOOK = new THREE.CatmullRomCurve3([
  new THREE.Vector3(1.2, 0.0, 0.0),
  new THREE.Vector3(0.9, 0.15, -1.5),
  new THREE.Vector3(0.5, 0.45, -3.0),
  new THREE.Vector3(0.9, 0.5, -2.0),
  new THREE.Vector3(1.2, 0.0, 0.0),
  new THREE.Vector3(1.0, 0.1, -0.5),
  new THREE.Vector3(-0.4, 2.0, -13.0),
]);

// FOV per beat — wide establishing → tighter mid-journey → widen for the finale reveal
const FOV = [40, 38, 36, 35, 33, 34, 55];
// Subtle dutch roll (radians) for cinematic energy; settles to level at the finale
const ROLL = [0.0, -0.012, 0.02, -0.024, 0.015, -0.01, 0.0];

/** Linear-sample a keyframe array across t∈[0,1]. */
function sampleArray(arr: number[], t: number): number {
  const n = arr.length - 1;
  const x = THREE.MathUtils.clamp(t, 0, 1) * n;
  const i = Math.floor(x);
  if (i >= n) return arr[n];
  return arr[i] + (arr[i + 1] - arr[i]) * (x - i);
}

export default function CameraRig() {
  const prefersReducedMotion = useReducedMotion();

  const smoothedScroll = useRef(0);
  const lookCurrent = useRef(new THREE.Vector3(1.2, 0, 0));
  const fovCurrent = useRef(40);
  const rollCurrent = useRef(0);
  const basePos = useMemo(() => new THREE.Vector3(), []);
  const baseLook = useMemo(() => new THREE.Vector3(), []);
  const posTarget = useMemo(() => new THREE.Vector3(), []);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const cam = state.camera as THREE.PerspectiveCamera;
    const d = Math.min(delta, 0.05);

    // Damped scroll → filmic momentum (the camera never snaps)
    const target = THREE.MathUtils.clamp(globalState.scrollProgress, 0, 1);
    const isMobile = state.viewport.width < 6;
    const dampSpeed = isMobile ? 8.0 : 2.2; // Much tighter tracking for touch scrolling
    smoothedScroll.current = THREE.MathUtils.damp(smoothedScroll.current, target, dampSpeed, d);
    const t = smoothedScroll.current;

    // getPointAt (arc-length parameterized) → the camera travels at a CONSTANT
    // world-space speed for every unit of scroll, so no section (e.g. the finale,
    // whose path segment is far longer) races ahead. Uniform pace top to bottom.
    POS.getPointAt(t, basePos);
    LOOK.getPointAt(t, baseLook);
    const targetFov = sampleArray(FOV, t);
    const targetRoll = sampleArray(ROLL, t);

    if (!prefersReducedMotion) {
      const time = state.clock.elapsedTime;
      // Idle life — a very slow sway so the shot breathes even when still
      const driftX = Math.sin(time * 0.18) * 0.08;
      const driftY = Math.cos(time * 0.14) * 0.06;
      // Mouse parallax layered on top (gives the viewer a touch of agency)
      const px = state.pointer.x * 0.35;
      const py = state.pointer.y * 0.28;

      posTarget.set(basePos.x + driftX + px, basePos.y + driftY + py, basePos.z);
      easing.damp3(cam.position, posTarget, 0.5, d); // heavy, cinematic

      // Look target leads slightly toward the mouse, then damps for orientation lag
      lookTarget.set(baseLook.x + px * 1.1, baseLook.y + py * 1.1, baseLook.z);
      easing.damp3(lookCurrent.current, lookTarget, 0.35, d);
      cam.lookAt(lookCurrent.current);
      rollCurrent.current = THREE.MathUtils.damp(rollCurrent.current, targetRoll, 3.0, d);
      cam.rotateZ(rollCurrent.current);
    } else {
      cam.position.copy(basePos);
      cam.lookAt(baseLook);
    }

    // FOV breathing (push-in drama)
    fovCurrent.current = THREE.MathUtils.damp(fovCurrent.current, targetFov, 2.5, d);
    if (Math.abs(cam.fov - fovCurrent.current) > 0.001) {
      cam.fov = fovCurrent.current;
      cam.updateProjectionMatrix();
    }
  });

  return null;
}
