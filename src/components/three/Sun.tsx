'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { globalState } from '@/lib/store';
import { createLunarSample, sampleLunar } from '@/lib/journey';
import { INTRO_PHASE, introLight, maybeStartIntro } from '@/lib/intro';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { CONFIG } from './config';
import { SUN_DIR } from './sunDirection';
import { createCoronaMaterial, createSunMaterial } from './shaders/corona';
import { flareState } from './effects/LensEffect';

const DEG = Math.PI / 180;
const SUN_DISTANCE = 110;
const SUN_SIZE = 34;
/** Corona quad half-size in units of the Moon's silhouette radius */
const CORONA_REACH = 3.2;

/**
 * THE LIGHT STORY. Every frame the current beat's phase angle θ and lit-side tilt φ
 * are turned into a real Sun direction *relative to the camera*:
 *
 *   sunDir = cosθ · v + sinθ · (cosφ · right + sinφ · up)     (v = Moon → camera)
 *
 * so the crescent, quarters, full moon, totality and sunrise read correctly whatever
 * the camera is doing. One directional light is the Sun for everything in the scene
 * (Moon, Earth via SUN_DIR, asteroids, station), a dim blue light from the viewer's
 * side is earthshine on the night side, and the Sun's disc and the corona are drawn
 * where that geometry puts them — the Moon's own depth produces the eclipse.
 */
export default function Sun() {
  const { camera, scene } = useThree();
  const reduce = useReducedMotion();

  const keyLight = useRef<THREE.DirectionalLight>(null);
  const shineLight = useRef<THREE.DirectionalLight>(null);
  const sunMesh = useRef<THREE.Mesh>(null);
  const coronaMesh = useRef<THREE.Mesh>(null);

  const sample = useMemo(() => createLunarSample(), []);
  const sunMaterial = useMemo(() => createSunMaterial(), []);
  const coronaMaterial = useMemo(() => createCoronaMaterial(), []);
  const scratch = useMemo(
    () => ({
      moon: new THREE.Vector3(),
      v: new THREE.Vector3(),
      right: new THREE.Vector3(),
      up: new THREE.Vector3(),
      sunWorld: new THREE.Vector3(),
      toSun: new THREE.Vector3(),
      toMoon: new THREE.Vector3(),
      forward: new THREE.Vector3(),
      ndc: new THREE.Vector3(),
    }),
    []
  );
  // Directional lights aim at their target's world position; keep one on the Moon.
  const target = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    scene.add(target);
    if (keyLight.current) keyLight.current.target = target;
    if (shineLight.current) shineLight.current.target = target;
    return () => {
      scene.remove(target);
      sunMaterial.dispose();
      coronaMaterial.dispose();
    };
  }, [scene, target, sunMaterial, coronaMaterial]);

  const mountedAt = useRef(0);

  useFrame((state) => {
    // The opening starts once the loader has lifted (see lib/intro)
    const now = performance.now();
    if (!mountedAt.current) mountedAt.current = now;
    maybeStartIntro(now, mountedAt.current, reduce);
    const intro = introLight(now);

    sampleLunar(globalState.beatU, sample);
    // Opening: the Sun starts just behind the limb and slips out (diamond ring)
    sample.phase = INTRO_PHASE + (sample.phase - INTRO_PHASE) * intro;
    // the corona holds through the sunrise, then fades as daylight takes over
    sample.corona = Math.max(sample.corona, (1 - THREE.MathUtils.smoothstep(intro, 0.15, 0.6)) * 0.85);
    sample.stars *= 1 + (1 - intro) * 0.6;
    const { moon, v, right, up } = scratch;

    moon.set(globalState.moonPos.x, globalState.moonPos.y, globalState.moonPos.z);
    v.copy(camera.position).sub(moon);
    const dist = Math.max(v.length(), 0.001);
    v.divideScalar(dist);

    // The journey's near-totality angles are written for a Moon ~18° in radius (the 2D
    // framing). Rescale them to this shot's real apparent size, so the Sun meets the
    // limb exactly at the Sunrise beat (the diamond ring) whatever the camera distance.
    {
      const moonAngDeg = (Math.asin(Math.min((CONFIG.moon.radius * globalState.moonScale) / dist, 0.999)) * 180) / Math.PI;
      const delta = 180 - sample.phase;
      const k = THREE.MathUtils.lerp(moonAngDeg / 18, 1, THREE.MathUtils.smoothstep(delta, 25, 45));
      sample.phase = 180 - delta * k;
    }

    // Camera's right/up, made exactly perpendicular to the view line
    right.set(1, 0, 0).applyQuaternion(camera.quaternion);
    right.addScaledVector(v, -right.dot(v)).normalize();
    up.crossVectors(v, right).normalize();

    const th = sample.phase * DEG;
    const ph = sample.tilt * DEG;
    SUN_DIR.copy(v)
      .multiplyScalar(Math.cos(th))
      .addScaledVector(right, Math.sin(th) * Math.cos(ph))
      .addScaledVector(up, Math.sin(th) * Math.sin(ph))
      .normalize();

    target.position.copy(moon);
    target.updateMatrixWorld();

    if (keyLight.current) keyLight.current.position.copy(moon).addScaledVector(SUN_DIR, 30);
    if (shineLight.current) {
      shineLight.current.position.copy(moon).addScaledVector(v, 30);
      shineLight.current.intensity = sample.earthshine * 0.3;
    }

    const t = reduce ? 0 : state.clock.elapsedTime;

    if (sunMesh.current) {
      sunMesh.current.position.copy(moon).addScaledVector(SUN_DIR, SUN_DISTANCE);
      sunMesh.current.quaternion.copy(camera.quaternion);
      sunMaterial.uniforms.uTime.value = t;
    }

    if (coronaMesh.current) {
      const visible = sample.corona > 0.002;
      coronaMesh.current.visible = visible;
      if (visible) {
        // Silhouette radius of a sphere seen from `dist`, measured in its centre plane
        const R = CONFIG.moon.radius * globalState.moonScale;
        const k = Math.min(R / dist, 0.95);
        const silhouette = R / Math.sqrt(1 - k * k);
        coronaMesh.current.position.copy(moon);
        coronaMesh.current.quaternion.copy(camera.quaternion);
        coronaMesh.current.scale.setScalar(silhouette * CORONA_REACH * 2);
        coronaMaterial.uniforms.uInner.value = 1 / CORONA_REACH;
        coronaMaterial.uniforms.uIntensity.value = sample.corona;
        coronaMaterial.uniforms.uTime.value = t;
        // Where the Sun is about to break out, in screen terms (0 at exact totality)
        coronaMaterial.uniforms.uSunOffset.value.set(SUN_DIR.dot(right), SUN_DIR.dot(up)).multiplyScalar(3);
      }
    }

    // Lens: where the Sun lands on screen and how much of its disc clears the Moon's
    // limb. Drives the streak, ghosts and bloom — the flare appears exactly when the
    // Sun breaks the edge (the diamond ring) and never through the Moon.
    {
      const { sunWorld, toSun, toMoon, forward, ndc } = scratch;
      sunWorld.copy(moon).addScaledVector(SUN_DIR, SUN_DISTANCE);
      toSun.copy(sunWorld).sub(camera.position).normalize();
      toMoon.copy(moon).sub(camera.position);
      const moonDist = Math.max(toMoon.length(), 0.001);
      toMoon.divideScalar(moonDist);
      const sep = Math.acos(THREE.MathUtils.clamp(toSun.dot(toMoon), -1, 1));
      const R = CONFIG.moon.radius * globalState.moonScale;
      const moonAng = Math.asin(Math.min(R / moonDist, 0.999));
      const sunAng = 0.022;
      const clear = THREE.MathUtils.clamp((sep - moonAng + sunAng) / (2 * sunAng), 0, 1);
      forward.set(0, 0, -1).applyQuaternion(camera.quaternion);
      const inFront = toSun.dot(forward) > 0.05;
      ndc.copy(sunWorld).project(camera);
      const edge = Math.max(Math.abs(ndc.x), Math.abs(ndc.y));
      const onScreen = 1 - THREE.MathUtils.smoothstep(edge, 0.95, 1.2);
      flareState.uv.set(ndc.x * 0.5 + 0.5, ndc.y * 0.5 + 0.5);
      flareState.visible = inFront ? clear * onScreen : 0;
      flareState.bloom = Math.max(sample.corona, flareState.visible);
    }

    globalState.starBoost = sample.stars;
  });

  return (
    <>
      {/* The Sun's light: one source for the whole scene */}
      <directionalLight ref={keyLight} intensity={3.4} color="#fff3e0" />
      {/* Earthshine: sunlight bounced off Earth, faint and blue, from the viewer's side */}
      <directionalLight ref={shineLight} intensity={0.08} color="#9dbaff" />

      <mesh ref={sunMesh} renderOrder={-60}>
        <planeGeometry args={[SUN_SIZE, SUN_SIZE]} />
        <primitive object={sunMaterial} attach="material" />
      </mesh>

      <mesh ref={coronaMesh} renderOrder={-50} visible={false}>
        <planeGeometry args={[1, 1]} />
        <primitive object={coronaMaterial} attach="material" />
      </mesh>
    </>
  );
}
