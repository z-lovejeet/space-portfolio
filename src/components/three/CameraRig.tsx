'use client';

import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { easing } from 'maath';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { globalState } from '@/lib/store';
import { DEFAULT_STOPS, mapScrollToBeatU, measureStops, watchTextEdges } from '@/lib/journey';
import { introCamera, introPending } from '@/lib/intro';
import { CONFIG } from './config';

/**
 * CAMERA — one continuous orbit around the Moon, one shot per section.
 *
 * Each beat is authored as a *shot* around the Moon (distance, azimuth, elevation),
 * plus where the Moon should sit in frame (offset to the right of centre so copy on
 * the left stays clear), the lens and a touch of roll. The light (phase, eclipse) is
 * art-directed separately in lib/journey.ts and applied relative to this camera, so
 * the camera is free to move cinematically without breaking the phase story.
 *
 *   0 Hero       wide establishing frame, slow dolly-in on load      (crescent)
 *   1 About      arc left and closer                                 (first quarter)
 *   2 Projects   rise over the north limb                            (gibbous)
 *   3 Skills     pull back wide, the whole lit disc                  (full)
 *   4 Education  low, close pass along the craters                   (waning)
 *   5 Hackathons swing wide for totality                             (eclipse)
 *   6 Honors     ease in as the Sun breaks the limb                   (sunrise)
 *   7 Contact    the Earthrise finale from the lunar horizon (unchanged composition)
 */

type Shot = {
  distance: number;
  azimuth: number; // degrees around the Moon (0 = +Z)
  elevation: number; // degrees above the equator
  frameX: number; // how far right of centre the Moon sits (world units at the Moon)
  frameY: number; // + pushes the Moon lower in frame
  fov: number;
  roll: number; // radians
  /** Keep the whole disc in frame when fitting (its lit limb or corona must show) */
  whole?: boolean;
};

// Framing keeps the Moon clear of each section's text column (the left ~60–70% of
// a 16:10 screen). In NDC: centre x ≈ frameX / (0.504·distance), and the Moon's
// radius ≈ 3.2 / (0.315·distance) vertically — so distance sets the size.
const SHOTS: Shot[] = [
  { distance: 13.6, azimuth: 0, elevation: 3, frameX: 3.7, frameY: 0.15, fov: 35, roll: 0.012, whole: true }, // Hero
  { distance: 14.0, azimuth: -22, elevation: 9, frameX: 5.2, frameY: -0.25, fov: 35, roll: -0.02 }, // About
  { distance: 16.0, azimuth: -40, elevation: 18, frameX: 6.4, frameY: 0.2, fov: 35, roll: 0.024 }, // Projects
  { distance: 18.0, azimuth: -14, elevation: 4, frameX: 7.3, frameY: 0.0, fov: 35, roll: -0.014 }, // Skills
  { distance: 9.5, azimuth: 22, elevation: -7, frameX: 4.2, frameY: 0.5, fov: 35, roll: 0.03 }, // Education
  { distance: 17.5, azimuth: 36, elevation: 2, frameX: 5.0, frameY: 0.1, fov: 35, roll: 0, whole: true }, // Hackathons
  { distance: 20.0, azimuth: 20, elevation: 8, frameX: 6.9, frameY: -0.4, fov: 35, roll: -0.01 }, // Honors
];

// The finale (beat 7) keeps the Earthrise composition tuned against the reference
// image: standing above the lunar horizon, looking up at Earth.
const FINALE_POS = new THREE.Vector3(0, 0.95, 9.6);
const FINALE_LOOK = new THREE.Vector3(-0.15, 1.85, -13.0);
const FINALE_FOV = 52;
const FINALE_ROLL = 0;

const WORLD_UP = new THREE.Vector3(0, 1, 0);
const BEATS = 7;
const DEG = Math.PI / 180;

type Pose = { distance: number; frameX: number };

const MOON_R = CONFIG.moon.radius;
/** Clear space between the copy's right edge and the Moon's limb (NDC, ~3% of width). */
const CLEARANCE = 0.06;

/** Narrow (tablet) screens pull the Moon toward centre so it isn't cropped. */
const frameScaleFor = (aspect: number) => THREE.MathUtils.clamp((aspect - 0.75) / 0.95, 0.35, 1);

/**
 * Fit a shot to this screen and this section's copy. Where the authored composition
 * already clears the text it is kept as is; otherwise the Moon slides right until its
 * inner limb sits a margin past the text, and if that would carry its centre out of
 * frame the camera pulls back instead. `edge` is the copy's right edge in NDC.
 */
function fitShot(s: Shot, aspect: number, frameScale: number, edge: number | null): Pose {
  const D0 = s.distance;
  const F0 = s.frameX * frameScale;
  // Narrow screens: the copy spans the width, the Moon is a backdrop behind it
  if (edge === null || aspect < 1.2 || edge > 0.45) return { distance: D0, frameX: F0 };

  const tanH = Math.tan((s.fov * DEG) / 2) * aspect;
  const limb = Math.atan((edge + CLEARANCE) * tanH); // the limb may start no further left
  const authored = Math.atan(F0 / D0);

  if (s.whole) {
    // Both limbs in frame: between the copy and the right edge, pulling back to fit
    const right = Math.atan(0.97 * tanH);
    let D = D0;
    let beta = Math.asin(Math.min(MOON_R / D, 0.99));
    if (limb + 2 * beta > right) {
      D = Math.min(D0 * 1.7, MOON_R / Math.sin(Math.max((right - limb) / 2, 0.05)));
      beta = Math.asin(Math.min(MOON_R / D, 0.99));
    }
    const alpha = Math.min(Math.max(authored, limb + beta), Math.max(right - beta, authored));
    return { distance: D, frameX: D * Math.tan(alpha) };
  }

  const maxAlpha = Math.max(authored, Math.atan(0.9 * tanH));
  let alpha = Math.max(authored, limb + Math.asin(Math.min(MOON_R / D0, 0.99)));
  let D = D0;
  if (alpha > maxAlpha) {
    alpha = maxAlpha;
    D = Math.min(D0 * 1.7, MOON_R / Math.sin(Math.max(alpha - limb, 0.05)));
  }
  return { distance: D, frameX: D * Math.tan(alpha) };
}

/** Turn a shot into a camera position and look target (Moon at the origin). */
function shotToPose(s: Shot, pose: Pose, pos: THREE.Vector3, look: THREE.Vector3) {
  const az = s.azimuth * DEG;
  const el = s.elevation * DEG;
  pos.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(pose.distance);
  const fwd = new THREE.Vector3().copy(pos).negate().normalize();
  const right = new THREE.Vector3().crossVectors(fwd, WORLD_UP).normalize();
  const up = new THREE.Vector3().crossVectors(right, fwd).normalize();
  // Aim left of the Moon (and a little above) so the Moon sits right of centre
  look.set(0, 0, 0).addScaledVector(right, -pose.frameX).addScaledVector(up, s.frameY);
}

/** Catmull-Rom through the fitted poses, sampled with the same parameter as the light story. */
function buildCurves(aspect: number, edges: (number | null)[]) {
  const frameScale = frameScaleFor(aspect);
  const posPts: THREE.Vector3[] = [];
  const lookPts: THREE.Vector3[] = [];
  SHOTS.forEach((s, i) => {
    const p = new THREE.Vector3();
    const l = new THREE.Vector3();
    shotToPose(s, fitShot(s, aspect, frameScale, edges[i] ?? null), p, l);
    posPts.push(p);
    lookPts.push(l);
  });
  posPts.push(FINALE_POS.clone());
  lookPts.push(FINALE_LOOK.clone());
  return {
    pos: new THREE.CatmullRomCurve3(posPts, false, 'centripetal'),
    look: new THREE.CatmullRomCurve3(lookPts, false, 'centripetal'),
  };
}

const FOV_KEYS = [...SHOTS.map((s) => s.fov), FINALE_FOV];
const ROLL_KEYS = [...SHOTS.map((s) => s.roll), FINALE_ROLL];

/** C1-smooth Catmull-Rom over evenly spaced scalar keys. */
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
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}

export default function CameraRig() {
  const prefersReducedMotion = useReducedMotion();

  const stopsRef = useRef<number[]>(DEFAULT_STOPS);
  const smoothedU = useRef(0);
  const velocity = useRef(0);
  // Text edges (px) per section; the path is rebuilt when they or the screen change
  const edgesRef = useRef<(number | null)[]>([]);
  const layoutRef = useRef({ aspect: 0, version: 0, built: -1 });
  const curvesRef = useRef<ReturnType<typeof buildCurves> | null>(null);

  const lookCurrent = useRef(new THREE.Vector3(-3.7, 0.15, 0));
  const fovCurrent = useRef(39);
  const rollCurrent = useRef(0);

  // Scratch vectors — zero allocations per frame
  const basePos = useMemo(() => new THREE.Vector3(), []);
  const baseLook = useMemo(() => new THREE.Vector3(), []);
  const posTarget = useMemo(() => new THREE.Vector3(), []);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);
  const viewFwd = useMemo(() => new THREE.Vector3(), []);
  const viewRight = useMemo(() => new THREE.Vector3(), []);
  const viewUp = useMemo(() => new THREE.Vector3(), []);
  const tangent = useMemo(() => new THREE.Vector3(), []);
  const introLimb = useMemo(() => new THREE.Vector3(), []);
  const introRight = useMemo(() => new THREE.Vector3(), []);
  const introUp = useMemo(() => new THREE.Vector3(), []);
  const introAxis = useMemo(() => new THREE.Vector3(), []);

  // Beat stops and text edges come from the real layout; re-measure when anything resizes
  useEffect(() => {
    const measure = () => {
      stopsRef.current = measureStops();
    };
    measure();
    const delayed = window.setTimeout(measure, 500);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(document.body);
    window.addEventListener('resize', measure);
    const stopEdges = watchTextEdges((edges) => {
      edgesRef.current = edges;
      layoutRef.current.version++;
    });
    return () => {
      window.clearTimeout(delayed);
      ro?.disconnect();
      window.removeEventListener('resize', measure);
      stopEdges();
    };
  }, []);

  useFrame((state, delta) => {
    const cam = state.camera as THREE.PerspectiveCamera;
    const d = Math.min(delta, 0.05);

    // Rebuild the path only when the screen shape or the copy's extent changes
    const w = Math.max(1, state.size.width);
    const aspect = w / Math.max(1, state.size.height);
    const layout = layoutRef.current;
    if (!curvesRef.current || layout.built !== layout.version || Math.abs(aspect - layout.aspect) > 0.01) {
      layout.built = layout.version;
      layout.aspect = aspect;
      const edges = edgesRef.current.map((px) => (px === null ? null : (px / w) * 2 - 1));
      curvesRef.current = buildCurves(aspect, edges);
    }
    const curves = curvesRef.current;

    const rawU = mapScrollToBeatU(globalState.scrollProgress, stopsRef.current);
    const prevU = smoothedU.current;
    // Reduced motion: no easing anywhere — the camera cuts straight to each shot
    const snap = prefersReducedMotion;
    smoothedU.current = snap ? rawU : THREE.MathUtils.damp(prevU, rawU, 3.2, d);
    const u = smoothedU.current;
    globalState.beatU = u;

    const rawVel = d > 0.0001 ? (u - prevU) / d : 0;
    velocity.current = THREE.MathUtils.damp(velocity.current, THREE.MathUtils.clamp(rawVel, -0.6, 0.6), 5, d);

    // Composed shots: ease into each beat, hold while the section is read, ease out
    // toward the next — instead of drifting at a constant speed.
    const beatX = u * BEATS;
    const bi = Math.min(BEATS - 1, Math.floor(beatX));
    const bt = beatX - bi;
    const ue = (bi + bt * bt * (3 - 2 * bt)) / BEATS;

    curves.pos.getPoint(ue, basePos);
    curves.look.getPoint(ue, baseLook);
    let targetFov = sampleCubic1D(FOV_KEYS, ue);
    let targetRoll = sampleCubic1D(ROLL_KEYS, ue);

    // Opening (a moonrise): begin close, the Moon's limb a tilted horizon across the
    // lower frame, looking just past it into the sky where the Sun is about to rise;
    // then sweep up and around in an arc, pulling back to reveal the whole crescent
    const remain = (1 - introCamera()) * (1 - THREE.MathUtils.smoothstep(u, 0, 0.06));
    if (remain > 0.0005) {
      // the arc: swing round and down, and in
      basePos.applyAxisAngle(WORLD_UP, remain * 0.55);
      introAxis.crossVectors(basePos, WORLD_UP).normalize();
      basePos.applyAxisAngle(introAxis, -remain * 0.26);
      basePos.multiplyScalar(1 - remain * 0.5);
      // the limb where the Sun rises (lit side up and to the right), seen from here
      introLimb.copy(basePos).negate().normalize();
      introRight.crossVectors(introLimb, WORLD_UP).normalize();
      introUp.crossVectors(introRight, introLimb).normalize();
      introLimb
        .copy(introRight)
        .multiplyScalar(Math.cos(0.42))
        .addScaledVector(introUp, Math.sin(0.42))
        .multiplyScalar(CONFIG.moon.radius * 1.32); // just beyond the limb, in the sky
      baseLook.lerp(introLimb, remain);
      targetFov -= remain * 8;
      targetRoll += remain * 0.2;
    }

    // While the loader is up, hold exactly on the opening shot, so it is already
    // composed the instant the curtain lifts
    const hold = snap || introPending();
    if (hold) {
      cam.position.copy(basePos);
      cam.up.copy(WORLD_UP);
      cam.lookAt(baseLook);
      lookCurrent.current.copy(baseLook);
      rollCurrent.current = targetRoll;
      cam.rotateZ(targetRoll);
    } else {
      const time = state.clock.elapsedTime;
      const stillness = 1 - THREE.MathUtils.smoothstep(u, 0.86, 1.0) * 0.5;

      // Zero-g drift: slow, non-repeating
      const driftX = (Math.sin(time * 0.17) * 0.06 + Math.cos(time * 0.29) * 0.022) * stillness;
      const driftY = (Math.cos(time * 0.13) * 0.045 + Math.sin(time * 0.23) * 0.018) * stillness;

      viewFwd.subVectors(baseLook, basePos).normalize();
      viewRight.crossVectors(viewFwd, WORLD_UP);
      if (viewRight.lengthSq() < 1e-6) viewRight.set(1, 0, 0);
      else viewRight.normalize();
      viewUp.crossVectors(viewRight, viewFwd).normalize();

      const px = state.pointer.x * 0.34 * stillness;
      const py = state.pointer.y * 0.22 * stillness;

      curves.pos.getTangent(ue, tangent);
      const vel = velocity.current;
      targetRoll += THREE.MathUtils.clamp(-vel * 0.03, -0.022, 0.022) * stillness;
      targetFov += Math.abs(vel) * 1.2 * stillness;

      posTarget
        .copy(basePos)
        .addScaledVector(viewRight, px + driftX)
        .addScaledVector(viewUp, py + driftY)
        .addScaledVector(tangent, -vel * 0.12);
      easing.damp3(cam.position, posTarget, 0.26, d);

      lookTarget.copy(baseLook).addScaledVector(viewRight, px * 0.5).addScaledVector(viewUp, py * 0.5);
      easing.damp3(lookCurrent.current, lookTarget, 0.2, d);

      cam.up.copy(WORLD_UP);
      cam.lookAt(lookCurrent.current);
      rollCurrent.current = THREE.MathUtils.damp(rollCurrent.current, targetRoll, 3.2, d);
      cam.rotateZ(rollCurrent.current);
    }

    fovCurrent.current = hold ? targetFov : THREE.MathUtils.damp(fovCurrent.current, targetFov, 2.8, d);
    if (Math.abs(cam.fov - fovCurrent.current) > 0.001) {
      cam.fov = fovCurrent.current;
      cam.updateProjectionMatrix();
    }
  });

  return null;
}

