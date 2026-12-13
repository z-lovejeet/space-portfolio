'use client';

import { useRef, useMemo, useState, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { easing } from 'maath';
import { CONFIG } from './config';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { globalState } from '@/lib/store';
import { BEAT_COUNT } from '@/lib/journey';
import { mergeByMaterial } from './utils/mergeByMaterial';

const MODEL_URL = '/models/moon.glb';
const DRACO_PATH = '/draco/';

const smoothstep = (a: number, b: number, v: number) => {
  const x = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return x * x * (3 - 2 * x);
};

/** The finale starts just after the Honors beat and completes as Contact settles. */
const FINALE_START = 6.1 / BEAT_COUNT;

/**
 * The Moon — real crater relief (520k-triangle mesh, 4K albedo), presented purely
 * through light. It carries no lights of its own: <Sun /> lights it, so its phase
 * follows the journey. It stays at the origin (the camera frames it) until the
 * Earthrise finale, where it grows and sinks into a horizon across the lower frame.
 * The surface position and scale are published for the Sun, corona and Earth.
 */
export default function Moon() {
  const groupRef = useRef<THREE.Group>(null); // position / scale anchor
  const spinRef = useRef<THREE.Group>(null); // slow axial spin
  const prefersReducedMotion = useReducedMotion();
  const { gl } = useThree();
  const maxAniso = useMemo(() => gl.capabilities.getMaxAnisotropy(), [gl]);

  const [hovered, setHovered] = useState(false);

  const { scene } = useGLTF(MODEL_URL, DRACO_PATH);

  // 5 sphere patches → 1 draw call
  const merged = useMemo(() => mergeByMaterial(scene), [scene]);
  useEffect(() => () => merged.dispose(), [merged]);

  // Normalize: centre at origin, scale to CONFIG.moon.radius, matte regolith.
  const moon = useMemo(() => {
    const root = merged.group;
    // Reset first so re-running this memo can never compound the normalisation
    root.scale.setScalar(1);
    root.position.set(0, 0, 0);
    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = (CONFIG.moon.radius * 2) / maxDim;

    root.scale.setScalar(scale);
    root.position.set(-center.x * scale, -center.y * scale, -center.z * scale);

    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) {
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (mat) {
          mat.roughness = 1.0; // fully matte regolith → no sparkling specular
          mat.metalness = 0.0;
          mat.envMapIntensity = 0.05; // keep the night side dark so earthshine reads
          if (mat.map) {
            mat.map.anisotropy = maxAniso;
            mat.map.generateMipmaps = true;
            mat.map.minFilter = THREE.LinearMipmapLinearFilter;
            mat.map.magFilter = THREE.LinearFilter;
            mat.map.needsUpdate = true;
          }
          // Closed sphere: front faces only (no silhouette z-fight, no wasted overdraw)
          mat.side = THREE.FrontSide;
          // Lunar photometry: regolith scatters light by the Lommel–Seeliger law, not
          // Lambert's — a full Moon looks evenly bright to the limb. Blended with Lambert
          // so crater relief still reads along the terminator. Spliced into three's
          // diffuse term for this material only.
          mat.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
              '#include <lights_physical_pars_fragment>',
              THREE.ShaderChunk.lights_physical_pars_fragment.replace(
                'vec3 irradiance = dotNL * directLight.color;',
                `float dotNVls = saturate( dot( geometryNormal, geometryViewDir ) );
                 vec3 irradiance = mix( 2.0 * dotNL / ( dotNL + dotNVls + 1e-4 ), dotNL, 0.55 ) * directLight.color;`
              )
            );
          };
          mat.customProgramCacheKey = () => 'lunar-lommel-seeliger';
          mat.needsUpdate = true;
        }
        // Hover uses the low-poly collider below, never the 520k-triangle mesh
        mesh.raycast = () => {};
        mesh.castShadow = false;
        mesh.receiveShadow = false;
      }
    });
    return root;
  }, [merged, maxAniso]);

  useFrame((_, delta) => {
    const u = globalState.beatU;
    const finaleT = smoothstep(FINALE_START, 1.0, u);

    if (groupRef.current) {
      // Earthrise: a wide dome across the bottom of the frame, centre below and in
      // front of the camera at a safe distance (camera stays outside the sphere).
      const tx = 0;
      const ty = THREE.MathUtils.lerp(0, -11.5, finaleT);
      const tz = THREE.MathUtils.lerp(0, -7, finaleT);
      easing.damp3(groupRef.current.position, [tx, ty, tz], 0.5, delta);

      const baseScale = hovered && finaleT < 0.05 ? CONFIG.moon.hoverScale : 1.0;
      const targetScale = THREE.MathUtils.lerp(baseScale, 4.2, finaleT);
      easing.damp3(groupRef.current.scale, [targetScale, targetScale, targetScale], 0.35, delta);

      if (!prefersReducedMotion) {
        const tilt = 0.1 * (1.0 - u);
        easing.dampE(groupRef.current.rotation, [tilt, 0, 0.04 * (1.0 - u)], 0.6, delta);
      }

      globalState.moonPos.x = groupRef.current.position.x;
      globalState.moonPos.y = groupRef.current.position.y;
      globalState.moonPos.z = groupRef.current.position.z;
      globalState.moonScale = groupRef.current.scale.x;
    }

    // Slow axial spin, calmer as the journey ends
    if (spinRef.current && !prefersReducedMotion) {
      const speed = CONFIG.moon.idleRotationSpeed * (hovered ? 0.5 : 1.0) * (1.0 - u * 0.5);
      spinRef.current.rotation.y += delta * speed;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Low-poly invisible collider: cheap hover raycasts */}
      <mesh onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)}>
        <sphereGeometry args={[CONFIG.moon.radius, 16, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>

      <group ref={spinRef} rotation={[0.1, 0, 0]}>
        <primitive object={moon} />
      </group>
    </group>
  );
}

useGLTF.preload(MODEL_URL, DRACO_PATH);
