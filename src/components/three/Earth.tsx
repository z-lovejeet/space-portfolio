'use client';

import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { SUN_DIR } from './sunDirection';

const DAY = '/textures/earth/2k_earth_daymap.jpg';
const NIGHT = '/textures/earth/2k_earth_nightmap.jpg';
const CLOUDS = '/textures/earth/2k_earth_clouds.webp';
const NORMAL = '/textures/earth/2k_earth_normal_map.webp';

type Props = {
  position?: [number, number, number];
  radius?: number;
};

/**
 * Cinematic distant Earth — a custom-shaded globe that shows the sunlit blue-marble
 * day side AND glowing city lights on the night side, split by a soft terminator that
 * matches the scene's sun. Surface relief comes from the normal map (derivative-based
 * tangent frame, no precomputed tangents), plus a drifting cloud layer and a cool
 * atmosphere rim. Replaces the plain backdrop planet in CosmicField.
 */
export default function Earth({ position = [-16, 7, -32], radius = 4.2 }: Props) {
  const earthRef = useRef<THREE.Mesh>(null);
  const cloudRef = useRef<THREE.Mesh>(null);
  const prefersReducedMotion = useReducedMotion();

  const [dayMap, nightMap, cloudsMap, normalMap] = useTexture([DAY, NIGHT, CLOUDS, NORMAL]);

  // Earth's own key light: the scene's Sun (updated by <Sun /> every frame), swung a
  // little toward the viewer. A cinematographer's cheat: the lunar horizon keeps its
  // low, raking light while Earth still reads as a bright, half-lit blue marble.
  const sunDir = useMemo(() => new THREE.Vector3().copy(SUN_DIR), []);
  const scratch = useMemo(() => ({ world: new THREE.Vector3(), toCam: new THREE.Vector3() }), []);

  const earthMaterial = useMemo(() => {
    dayMap.colorSpace = THREE.SRGBColorSpace;
    nightMap.colorSpace = THREE.SRGBColorSpace;
    normalMap.colorSpace = THREE.NoColorSpace;
    [dayMap, nightMap, normalMap].forEach((t) => (t.anisotropy = 8));

    return new THREE.ShaderMaterial({
      uniforms: {
        uDay: { value: dayMap },
        uNight: { value: nightMap },
        uNormalMap: { value: normalMap },
        uSunDir: { value: sunDir },
        uAtmo: { value: new THREE.Color('#88b4ff') }, // realistic blue atmosphere
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vN;
        varying vec3 vView;
        varying vec3 vPos;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vPos = wp.xyz;
          vN = normalize(mat3(modelMatrix) * normal);
          vView = normalize(cameraPosition - wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uDay;
        uniform sampler2D uNight;
        uniform sampler2D uNormalMap;
        uniform vec3 uSunDir;
        uniform vec3 uAtmo;

        varying vec2 vUv;
        varying vec3 vN;
        varying vec3 vView;
        varying vec3 vPos;

        // Derivative-based cotangent frame (no precomputed tangents)
        mat3 cotangentFrame(vec3 N, vec3 p, vec2 uv) {
          vec3 dp1 = dFdx(p);
          vec3 dp2 = dFdy(p);
          vec2 duv1 = dFdx(uv);
          vec2 duv2 = dFdy(uv);
          vec3 dp2perp = cross(dp2, N);
          vec3 dp1perp = cross(N, dp1);
          vec3 T = dp2perp * duv1.x + dp1perp * duv2.x;
          vec3 B = dp2perp * duv1.y + dp1perp * duv2.y;
          float invmax = inversesqrt(max(dot(T, T), dot(B, B)));
          return mat3(T * invmax, B * invmax, N);
        }

        void main() {
          vec3 N = normalize(vN);

          // Perturb normal with the surface relief map
          vec3 nTex = texture2D(uNormalMap, vUv).xyz * 2.0 - 1.0;
          nTex.xy *= 0.75;
          mat3 TBN = cotangentFrame(N, vPos, vUv);
          vec3 Np = normalize(TBN * nTex);

          float diff = dot(Np, uSunDir);
          float day = smoothstep(0.04, 0.34, diff); // clean terminator (~35% night)
          float lit = clamp(diff, 0.0, 1.0);

          // Day = blue-marble, with contrast + saturation so Earth reads vivid, not dull
          vec3 dayTex = texture2D(uDay, vUv).rgb;
          dayTex = (dayTex - 0.5) * 1.2 + 0.5;                       // contrast
          float luma = dot(dayTex, vec3(0.299, 0.587, 0.114));
          dayTex = clamp(mix(vec3(luma), dayTex, 1.28), 0.0, 1.0);   // saturation
          vec3 dayCol = dayTex * (0.05 + 1.18 * lit);

          // Night = pure night texture (city lights), bright — NO foggy base wash
          vec3 nightCol = texture2D(uNight, vUv).rgb * 3.6;

          vec3 col = mix(nightCol, dayCol, day);

          // Thin but clearly visible atmospheric limb (blue glow at the edge)
          float fres = pow(1.0 - max(dot(N, vView), 0.0), 3.2);
          float limbLit = smoothstep(-0.25, 0.55, dot(N, uSunDir));
          col += vec3(0.35, 0.56, 1.0) * fres * (0.35 + limbLit * 0.75);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, [dayMap, nightMap, normalMap, sunDir]);

  const cloudMaterial = useMemo(() => {
    cloudsMap.colorSpace = THREE.NoColorSpace;
    cloudsMap.anisotropy = 8;
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uClouds: { value: cloudsMap },
        uSunDir: { value: sunDir },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vN;
        void main() {
          vUv = uv;
          vN = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uClouds;
        uniform vec3 uSunDir;
        varying vec2 vUv;
        varying vec3 vN;
        void main() {
          float c = texture2D(uClouds, vUv).r;
          float sun = dot(normalize(vN), uSunDir);
          float dayMask = smoothstep(0.0, 0.4, sun); // 0 on the night side → no fog there
          float lit = clamp(sun, 0.0, 1.0);
          float alpha = c * dayMask * 0.9;           // clouds only on the sunlit side
          vec3 col = vec3(1.0) * (0.25 + 0.75 * lit);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
  }, [cloudsMap, sunDir]);

  useEffect(() => {
    return () => {
      earthMaterial.dispose();
      cloudMaterial.dispose();
    };
  }, [earthMaterial, cloudMaterial]);

  useFrame(({ camera }, delta) => {
    if (earthRef.current) {
      earthRef.current.getWorldPosition(scratch.world);
      scratch.toCam.copy(camera.position).sub(scratch.world).normalize();
      sunDir.copy(SUN_DIR).addScaledVector(scratch.toCam, 0.65).normalize();
    }
    if (prefersReducedMotion) return;
    if (earthRef.current) earthRef.current.rotation.y += delta * 0.025;
    if (cloudRef.current) cloudRef.current.rotation.y += delta * 0.032;
  });

  return (
    <group position={position}>
      {/* Planet surface (day/night terminator + relief) */}
      <mesh ref={earthRef}>
        <sphereGeometry args={[radius, 64, 64]} />
        <primitive object={earthMaterial} attach="material" />
      </mesh>

      {/* Drifting cloud layer */}
      <mesh ref={cloudRef}>
        <sphereGeometry args={[radius * 1.012, 64, 64]} />
        <primitive object={cloudMaterial} attach="material" />
      </mesh>
    </group>
  );
}

useTexture.preload([DAY, NIGHT, CLOUDS, NORMAL]);
