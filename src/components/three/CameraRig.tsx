'use client';

import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { easing } from 'maath';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { globalState } from '@/lib/store';

/**
 * CINEMATIC CAMERA RIG — 8-Beat Directed Space Choreography
 *
 * One continuous, uninterrupted drone move choreographed strictly around the 8
 * real sections of the portfolio without touching any scene objects:
 *
 *   Beat 0 · Hero         — Wide anamorphic establishing frame, gentle opening dolly-in
 *   Beat 1 · About        — Gravitational capture: bank left toward lunar terminator
 *   Beat 2 · Projects     — Ascending orbital arc over the sunlit north limb
 *   Beat 3 · Skills       — High-polar cross-orbit flyby looking down across craters
 *   Beat 4 · Education    — Intimate low-pass skim past shadowed lunar crater relief
 *   Beat 5 · Hackathons   — Commanding crane pull-back clearing frame for arena cards
 *   Beat 6 · Achievements — Horizon pitch-up as backlit Earth breaches above Moon
 *   Beat 7 · Contact      — Wide IMAX Earthrise serenity (level lens, Earth + ISS framed)
 *
 * Technical architecture:
 *  - Centripetal Catmull-Rom splines evaluated identically via normalized `u` so camera
 *    position and camera aim never drift out of phase across uneven segment lengths.
 *  - Smooth C1 cubic Catmull-Rom 1D interpolation for FOV and Dutch roll (no slope kinks).
 *  - DOM-synchronized beat breakpoints measured against actual section scroll positions.
 *  - True camera-basis (right/up) orbital mouse parallax + scroll-velocity banking inertia.
 *  - Zero per-frame heap allocations inside `useFrame`.
 */

const SECTION_IDS = [
  'home',
  'about',
  'projects',
  'skills',
  'education',
  'hackathons',
  'achievements',
  'contact',
] as const;

const DEFAULT_STOPS = [0.0, 0.11, 0.24, 0.37, 0.49, 0.62, 0.83, 0.94];

const POS_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(-0.15, 0.30, 12.2),  // 0 Hero — clean establishing frame (keeps top-left Hero copy clear)
    new THREE.Vector3(-1.55, -0.15, 10.7), // 1 About
    new THREE.Vector3(-2.35, 1.45, 9.2),   // 2 Projects
    new THREE.Vector3(0.45, 2.25, 8.4),    // 3 Skills
    new THREE.Vector3(-1.65, -0.7, 7.25),  // 4 Education
    new THREE.Vector3(-0.45, 0.45, 8.5),   // 5 Hackathons
    new THREE.Vector3(0.2, 0.95, 9.1),     // 6 Achievements
    new THREE.Vector3(0.0, 0.95, 9.6),     // 7 Contact (Earthrise finale)
  ],
  false,
  'centripetal'
);

const LOOK_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(1.30, -0.18, 0.0),   // 0 Hero — Moon anchored right, top-left clear
    new THREE.Vector3(1.05, 0.25, -1.8),   // 1 About — grazing terminator
    new THREE.Vector3(0.55, 0.55, -3.5),   // 2 Projects — ridge into corridor
    new THREE.Vector3(1.1, 0.35, -1.2),    // 3 Skills — sunlit north pole below
    new THREE.Vector3(1.45, -0.08, 0.25),  // 4 Education — crater limb relief
    new THREE.Vector3(0.7, 0.4, -3.2),     // 5 Hackathons — pull-back arena corridor
    new THREE.Vector3(-0.25, 1.35, -8.5),  // 6 Achievements — pitch up toward Earthrise
    new THREE.Vector3(-0.15, 1.85, -13.0), // 7 Contact — Earth & ISS above lunar rim
  ],
  false,
  'centripetal'
);

// Lens FOV (degrees) per beat — tight Hero -> telephoto crater intimacy -> wide Earthrise vista
const FOV_KEYS = [34.5, 36.5, 35, 34, 31.5, 38.5, 45.5, 52];

// Subtle Dutch roll (radians) per beat — zero-G orbital bank, settling dead-level at Earthrise
const ROLL_KEYS = [0.015, -0.022, 0.028, -0.032, 0.018, -0.01, 0.004, 0.0];

const BEAT_COUNT = SECTION_IDS.length - 1;
const WORLD_UP = new THREE.Vector3(0, 1, 0);

/** C1-smooth Catmull-Rom 1D interpolation across evenly spaced scalar keyframes. */
function sampleCubic1D(keys: number[], u: number): number {
  const n = keys.length - 1;
  const scaled = THREE.MathUtils.clamp(u, 0, 1) * n;
  const i = Math.min(n - 1, Math.floor(scaled));
  const t = scaled - i;

  const p0 = keys[Math.max(0, i - 1)];
  const p1 = keys[i];
  const p2 = keys[Math.min(n, i + 1)];
  const p3 = keys[Math.min(n, i + 2)];

  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

/** Map raw scroll progress t in [0,1] onto synchronized beat spline coordinate u in [0,1]. */
function mapScrollToBeatU(t: number, stops: number[]): number {
  const clamped = THREE.MathUtils.clamp(t, 0, 1);
  const last = stops.length - 1;
  if (clamped <= stops[0]) return 0;
  if (clamped >= stops[last]) return 1;

  for (let i = 0; i < last; i++) {
    const a = stops[i];
    const b = stops[i + 1];
    if (clamped >= a && clamped <= b) {
      const span = Math.max(0.0001, b - a);
      const local = (clamped - a) / span;
      return (i + local) / BEAT_COUNT;
    }
  }
  return clamped;
}

export default function CameraRig() {
  const prefersReducedMotion = useReducedMotion();

  const stopsRef = useRef<number[]>(DEFAULT_STOPS);
  const smoothedScroll = useRef(0);
  const scrollVelocity = useRef(0);
  const introElapsed = useRef(0);

  const lookCurrent = useRef(new THREE.Vector3(1.25, -0.05, 0));
  const fovCurrent = useRef(39);
  const rollCurrent = useRef(0);

  // Pre-allocated scratch vectors for zero per-frame GC churn
  const basePos = useMemo(() => new THREE.Vector3(), []);
  const baseLook = useMemo(() => new THREE.Vector3(), []);
  const posTarget = useMemo(() => new THREE.Vector3(), []);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);
  const viewFwd = useMemo(() => new THREE.Vector3(), []);
  const viewRight = useMemo(() => new THREE.Vector3(), []);
  const viewUp = useMemo(() => new THREE.Vector3(), []);
  const dollyTangent = useMemo(() => new THREE.Vector3(), []);

  // Measure real section scroll offsets so every beat lands cleanly on its section
  useEffect(() => {
    const measureSections = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const measured: number[] = [];
      let prev = -0.02;

      SECTION_IDS.forEach((id, idx) => {
        if (idx === 0) {
          measured.push(0);
          prev = 0;
          return;
        }
        const el = document.getElementById(id);
        let stop = DEFAULT_STOPS[idx];
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY;
          const offset = idx === SECTION_IDS.length - 1 ? 0.58 : 0.36;
          stop = THREE.MathUtils.clamp((top - window.innerHeight * offset) / maxScroll, 0, 0.98);
        }
        stop = Math.max(prev + 0.02, Math.min(0.985, stop));
        measured.push(stop);
        prev = stop;
      });

      stopsRef.current = measured;
    };

    measureSections();
    const delayed = window.setTimeout(measureSections, 500);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measureSections) : null;
    ro?.observe(document.body);
    window.addEventListener('resize', measureSections);
    return () => {
      window.clearTimeout(delayed);
      ro?.disconnect();
      window.removeEventListener('resize', measureSections);
    };
  }, []);

  useFrame((state, delta) => {
    const cam = state.camera as THREE.PerspectiveCamera;
    const d = Math.min(delta, 0.05);

    const rawScroll = THREE.MathUtils.clamp(globalState.scrollProgress, 0, 1);
    const isMobile = state.viewport.width < 6;
    const dampSpeed = isMobile ? 7.5 : 3.4;

    const prevSmoothed = smoothedScroll.current;
    smoothedScroll.current = THREE.MathUtils.damp(
      smoothedScroll.current,
      rawScroll,
      dampSpeed,
      d
    );

    // Track instantaneous scroll velocity for restrained filmic banking & dolly inertia
    const rawVel = d > 0.0001 ? (smoothedScroll.current - prevSmoothed) / d : 0;
    scrollVelocity.current = THREE.MathUtils.damp(
      scrollVelocity.current,
      THREE.MathUtils.clamp(rawVel, -0.7, 0.7),
      5.5,
      d
    );

    const u = mapScrollToBeatU(smoothedScroll.current, stopsRef.current);

    // Evaluate paired centripetal splines at exact unified parameter `u`
    POS_CURVE.getPoint(u, basePos);
    LOOK_CURVE.getPoint(u, baseLook);

    let targetFov = sampleCubic1D(FOV_KEYS, u);
    let targetRoll = sampleCubic1D(ROLL_KEYS, u);

    // Responsive framing harmony for portrait mobile screens (Moon centered Hero & high Earth Contact)
    if (isMobile) {
      const heroBlend = 1 - THREE.MathUtils.smoothstep(u, 0.0, 0.2);
      const finaleBlend = THREE.MathUtils.smoothstep(u, 0.76, 1.0);
      basePos.x = THREE.MathUtils.lerp(basePos.x, 0, heroBlend * 0.85);
      basePos.z += heroBlend * 1.15;
      baseLook.x = THREE.MathUtils.lerp(baseLook.x, 0, heroBlend);
      baseLook.y = THREE.MathUtils.lerp(baseLook.y, -0.35, heroBlend * 0.75);
      baseLook.x = THREE.MathUtils.lerp(baseLook.x, 0, finaleBlend);
      baseLook.y = THREE.MathUtils.lerp(baseLook.y, 4.15, finaleBlend);
      targetFov = THREE.MathUtils.lerp(targetFov, 56, finaleBlend);
    }

    // Smooth opening establishing dolly-in over first ~1.9s on Hero load
    if (!prefersReducedMotion && introElapsed.current < 1.9) {
      introElapsed.current = Math.min(1.9, introElapsed.current + d);
      const p = introElapsed.current / 1.9;
      const easedIn = 1 - Math.pow(1 - p, 3);
      const introRemain = (1 - easedIn) * (1 - THREE.MathUtils.smoothstep(u, 0.0, 0.08));
      basePos.z += introRemain * 1.65;
      basePos.y += introRemain * 0.18;
      targetFov += introRemain * 4.2;
    }

    if (!prefersReducedMotion) {
      const time = state.clock.elapsedTime;
      const finaleStillness = 1 - THREE.MathUtils.smoothstep(u, 0.85, 1.0) * 0.45;

      // Multi-harmonic non-repeating orbital breath (zero-G drift)
      const driftX = (Math.sin(time * 0.17) * 0.065 + Math.cos(time * 0.29) * 0.025) * finaleStillness;
      const driftY = (Math.cos(time * 0.13) * 0.05 + Math.sin(time * 0.23) * 0.02) * finaleStillness;
      const driftZ = Math.sin(time * 0.11) * 0.05 * finaleStillness;

      // Build camera-aligned orthonormal basis so pointer parallax orbits cleanly perpendicular to view ray
      viewFwd.subVectors(baseLook, basePos).normalize();
      viewRight.crossVectors(viewFwd, WORLD_UP);
      if (viewRight.lengthSq() < 1e-6) {
        viewRight.set(1, 0, 0);
      } else {
        viewRight.normalize();
      }
      viewUp.crossVectors(viewRight, viewFwd).normalize();

      const px = state.pointer.x * 0.38 * finaleStillness;
      const py = state.pointer.y * 0.26 * finaleStillness;

      // Scroll momentum: subtle tangent lag/bank + imperceptible FOV speed breath
      POS_CURVE.getTangent(u, dollyTangent);
      const velMag = scrollVelocity.current;
      targetRoll += THREE.MathUtils.clamp(-velMag * 0.032, -0.025, 0.025) * finaleStillness;
      targetFov += Math.abs(velMag) * 1.45 * finaleStillness;

      posTarget
        .copy(basePos)
        .addScaledVector(viewRight, px)
        .addScaledVector(viewUp, py)
        .addScaledVector(dollyTangent, -velMag * 0.14);
      posTarget.x += driftX;
      posTarget.y += driftY;
      posTarget.z += driftZ;

      easing.damp3(cam.position, posTarget, 0.28, d);

      // Gaze leads slightly into cursor direction for agency, lagging organically behind body motion
      lookTarget
        .copy(baseLook)
        .addScaledVector(viewRight, px * 0.55)
        .addScaledVector(viewUp, py * 0.55);
      easing.damp3(lookCurrent.current, lookTarget, 0.22, d);

      cam.up.copy(WORLD_UP);
      cam.lookAt(lookCurrent.current);
      rollCurrent.current = THREE.MathUtils.damp(rollCurrent.current, targetRoll, 3.2, d);
      cam.rotateZ(rollCurrent.current);
    } else {
      cam.position.copy(basePos);
      cam.up.copy(WORLD_UP);
      cam.lookAt(baseLook);
    }

    // Filmic lens breathing
    fovCurrent.current = THREE.MathUtils.damp(fovCurrent.current, targetFov, 2.8, d);
    if (Math.abs(cam.fov - fovCurrent.current) > 0.001) {
      cam.fov = fovCurrent.current;
      cam.updateProjectionMatrix();
    }
  });

  return null;
}
