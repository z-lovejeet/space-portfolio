'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { globalState } from '@/lib/store';
import { METEOR_GLSL, METEOR_SLOTS, createShower } from '@/lib/meteors';
import { useReducedMotion } from '@/hooks/useReducedMotion';

/**
 * The sky: a real photograph of the whole sky — ESO's Milky Way panorama (ESO/S.
 * Brunier, CC BY 4.0; credited in the footer), graded to true black by
 * `scripts/prepare-sky.mjs`. It is seen through a wider lens than the scene (so more
 * of the galaxy shows and its stars stay pin-sharp), the photo's own stars scintillate,
 * the sky drifts slowly and leans with the pointer, a sparse layer of crisp stars
 * sharpens it, and the meteor shower is drawn here too (first, so the Moon, Earth and
 * asteroids pass in front of it; a click on empty space launches one). The sphere
 * rides with the camera, infinitely far away.
 */

const URL = '/textures/sky/milkyway-eso-6k.webp';
const RADIUS = 200; // inside the camera's far plane (250)

/** How much wider the sky's lens is than the scene camera's (1 = the same). */
const SKY_WIDE = 2.0;

/**
 * World → panorama rotation. The panorama has the galactic centre at its middle
 * (direction -z) and the galactic plane level. We place the core up and to the left
 * of the Moon in the opening shot, with the band rising steeply through the frame,
 * like a vertical Milky Way photograph.
 */
const SKY_ROT = (() => {
  // the opening shot's camera basis (see CameraRig: hero shot)
  const view = new THREE.Vector3(-0.2365, -0.0402, -0.9708);
  const right = new THREE.Vector3(0.9716, 0, -0.2367);
  const up = new THREE.Vector3(-0.0095, 0.9992, -0.0391);
  const tanH = 0.5045 * SKY_WIDE;
  const tanV = 0.3153 * SKY_WIDE;
  // where the core sits on screen (NDC) and the band's angle there
  const core = view.clone().addScaledVector(right, 0.1 * tanH).addScaledVector(up, 0.55 * tanV).normalize();
  const a = (68 * Math.PI) / 180;
  const band = right.clone().multiplyScalar(Math.cos(a)).addScaledVector(up, Math.sin(a));
  band.addScaledVector(core, -band.dot(core)).normalize();
  const north = band.clone().cross(core).normalize();
  // rows: band → +x, north → +y, core → -z
  return new THREE.Matrix3().set(
    band.x, band.y, band.z,
    north.x, north.y, north.z,
    -core.x, -core.y, -core.z
  );
})();
const vertexShader = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vDir = world.xyz - cameraPosition;
    gl_Position = projectionMatrix * viewMatrix * world;
    gl_Position.z = gl_Position.w * 0.99999; // always at the back
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec2 uRes;    // drawing-buffer size (px)
  uniform mat3 uSkyRot; // world → panorama (with the slow drift and pointer lean)
  uniform mat3 uView;   // world → camera (rotation only)
  uniform float uWide;  // sky lens widening
  uniform sampler2D uMap;
  uniform float uGain;
  uniform float uStars;
  uniform float uRadPx; // radians per drawing-buffer pixel
  uniform float uPx;    // device pixel ratio
  uniform float uTime;
  varying vec3 vDir;

  const float PI = 3.14159265359;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }
  vec2 hash22(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy);
  }
  float starLayer(vec2 p, float cell, float density, float size, float seed) {
    vec2 g = floor(p / cell);
    vec2 f = p - g * cell;
    if (hash12(g + seed) > density) return 0.0;
    vec2 pos = (0.2 + 0.6 * hash22(g + seed * 1.7)) * cell;
    float b = hash12(g + seed * 3.1);
    float d = length(f - pos);
    float twinkle = 0.7 + 0.3 * sin(uTime * (0.5 + b * 1.8) + b * 40.0);
    return exp(-d * d / (size * size * (0.35 + b))) * (0.18 + 0.82 * b * b * b) * twinkle;
  }

  ${METEOR_GLSL}

  void main() {
    // a wider lens for the sky alone: more galaxy in frame, stars about a pixel each
    vec3 v = uView * normalize(vDir);
    v = normalize(vec3(v.xy * uWide, v.z));
    vec3 dir = uSkyRot * (v * uView);
    float lon = atan(dir.x, -dir.z);
    float lat = asin(clamp(dir.y, -1.0, 1.0));
    vec2 uv = vec2(lon / (2.0 * PI) + 0.5, lat / PI + 0.5);
    vec3 sky = texture2D(uMap, uv).rgb;

    // the photo's own stars scintillate: split them from the glow and let each flicker
    vec3 glow = textureLod(uMap, uv, 3.0).rgb;
    vec3 detail = max(sky - glow, 0.0);
    float h = hash12(floor(uv * vec2(3000.0, 1500.0)));
    float flicker = 0.72 + 0.5 * sin(uTime * (0.7 + 2.6 * h) + h * 60.0);
    sky = min(sky, glow) + detail * flicker;

    float band = clamp(dot(glow, vec3(0.2126, 0.7152, 0.0722)) * 4.0, 0.0, 1.0);
    vec3 col = sky * uGain;

    // a sparse layer of crisp stars, a little denser in the band, to sharpen the photo
    vec2 sp = vec2(lon * cos(lat), lat) / uRadPx;
    float px = uPx;
    float stars = starLayer(sp, 11.0 * px, 0.04 + 0.12 * band, 0.5 * px, 1.0)
                + starLayer(sp, 29.0 * px, 0.05, 0.85 * px, 7.0);
    col += vec3(0.9, 0.93, 1.0) * stars * 0.55 * uStars;
    col += meteorShower(gl_FragCoord.xy, uRes, px, uTime);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export default function SkySphere() {
  const tex = useTexture(URL);
  const { gl } = useThree();
  const reduce = useReducedMotion();
  const mesh = useRef<THREE.Mesh>(null);
  const shower = useMemo(() => createShower(), []);
  const live = useRef({ now: 0, aspect: 1.6, px: 0, py: 0, lx: 0, ly: 0 });
  const scratch = useMemo(
    () => ({ m4: new THREE.Matrix4(), m3: new THREE.Matrix3(), euler: new THREE.Euler(0, 0, 0, 'YXZ') }),
    []
  );

  // The sky leans a little with the pointer, and a click on empty space (not on a
  // link, button or field) launches a shooting star from that spot
  useEffect(() => {
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      live.current.px = (e.clientX / window.innerWidth) * 2 - 1;
      live.current.py = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (t?.closest('a, button, input, textarea, select, label, summary, [role="button"], [contenteditable="true"]')) return;
      shower.spawnAt(live.current.now, e.clientX / window.innerWidth, 1 - e.clientY / window.innerHeight, live.current.aspect);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [reduce, shower]);

  const material = useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: tex },
        uGain: { value: 0.55 },
        uStars: { value: 1 },
        uRadPx: { value: 0.001 },
        uPx: { value: 1 },
        uTime: { value: 0 },
        uRes: { value: new THREE.Vector2(1, 1) },
        uSkyRot: { value: SKY_ROT.clone() },
        uView: { value: new THREE.Matrix3() },
        uWide: { value: SKY_WIDE },
        uMeteorA: { value: new Float32Array(METEOR_SLOTS * 4) },
        uMeteorB: { value: new Float32Array(METEOR_SLOTS * 4) },
      },
      vertexShader,
      fragmentShader,
      side: THREE.BackSide,
      depthWrite: false,
      depthTest: false,
      toneMapped: false,
      fog: false,
    });
  }, [tex]);

  useEffect(() => () => material.dispose(), [material]);

  useFrame(({ camera, clock, size }, delta) => {
    const m = mesh.current;
    if (m) m.position.copy(camera.position);
    const u = material.uniforms;
    const boost = globalState.starBoost;
    // Brighter in totality, washed out by a full Moon — as a camera would see it
    u.uGain.value = THREE.MathUtils.damp(u.uGain.value, THREE.MathUtils.clamp(boost, 0.7, 1.25), 2.5, Math.min(delta, 0.05));
    u.uStars.value = boost;
    const dpr = gl.getPixelRatio();
    const fov = (camera as THREE.PerspectiveCamera).fov ?? 35;
    u.uRadPx.value = (2 * Math.tan((fov * Math.PI) / 360)) / Math.max(1, size.height * dpr);
    u.uPx.value = dpr;
    u.uTime.value = clock.elapsedTime;
    u.uRes.value.set(size.width * dpr, size.height * dpr);

    // camera rotation for the wide sky lens
    u.uView.value.setFromMatrix4(camera.matrixWorldInverse);

    // a slow drift (the sky turning, very gently) and a lean toward the pointer
    const L = live.current;
    const d = Math.min(delta, 0.05);
    L.lx = THREE.MathUtils.damp(L.lx, reduce ? 0 : L.px, 1.6, d);
    L.ly = THREE.MathUtils.damp(L.ly, reduce ? 0 : L.py, 1.6, d);
    const drift = reduce ? 0 : clock.elapsedTime * 0.0035;
    scratch.euler.set(L.ly * 0.035, drift + L.lx * 0.05, 0);
    scratch.m4.makeRotationFromEuler(scratch.euler);
    scratch.m3.setFromMatrix4(scratch.m4);
    u.uSkyRot.value.multiplyMatrices(SKY_ROT, scratch.m3);

    L.now = clock.elapsedTime;
    L.aspect = size.width / Math.max(1, size.height);
    if (!reduce) shower.update(clock.elapsedTime, L.aspect);
    shower.pack(u.uMeteorA.value, u.uMeteorB.value);
  });

  return (
    <mesh ref={mesh} renderOrder={-1000} frustumCulled={false} raycast={() => null}>
      <sphereGeometry args={[RADIUS, 48, 24]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

useTexture.preload(URL);
