'use client';

import { useRef, useMemo, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { easing } from 'maath';
import { CONFIG } from './config';
import { COLORS } from './constants';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { globalState } from '@/lib/store';

const MODEL_URL = '/models/moon.glb';
const DRACO_PATH = '/draco/';

/**
 * The Moon — realistic PBR lunar surface (real 520k-poly crater relief) presented
 * cinematically through lighting rather than fake glow:
 *   • a directional "sun" key light that carves a terminator across the craters
 *     and slowly sweeps as you scroll (the moon reveals itself through the journey)
 *   • a cool back rim-light that catches the silhouette edge naturally
 *   • fully matte surface + MSAA so the dense geometry doesn't shimmer
 * Inherits the orb's choreography: anchored right on desktop, damped scale,
 * majestic slow spin, calm at Contact.
 */
export default function Moon() {
  const groupRef = useRef<THREE.Group>(null);   // position / scale anchor
  const spinRef = useRef<THREE.Group>(null);    // majestic axial spin
  const keyLightRef = useRef<THREE.DirectionalLight>(null); // the "sun"
  const prefersReducedMotion = useReducedMotion();
  const { viewport } = useThree();

  const [hovered, setHovered] = useState(false);

  const { scene } = useGLTF(MODEL_URL, DRACO_PATH);

  // Normalize the loaded model: center at origin, scale to CONFIG.moon.radius,
  // and tune the surface for a matte, non-shimmering, realistic lunar look.
  const moon = useMemo(() => {
    const root = scene.clone(true);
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
          mat.roughness = 1.0;   // fully matte regolith → no sparkling specular
          mat.metalness = 0.0;
          mat.envMapIntensity = 0.12; // low so the shadow side stays dark
          if (mat.map) {
            mat.map.anisotropy = 8;          // crisp at grazing angles
            mat.map.generateMipmaps = true;  // mip filtering kills texture shimmer
            mat.map.minFilter = THREE.LinearMipmapLinearFilter;
          }
          mat.needsUpdate = true;
        }
        mesh.castShadow = false;
        mesh.receiveShadow = false;
      }
    });
    return root;
  }, [scene]);

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    const scrollVal = Math.max(0, Math.min(1, globalState.scrollProgress));

    // --- Anchor position: moon lives on the right, but drifts toward center as the
    // journey reaches Contact so the finale frames it directly (and rises a touch). ---
    if (groupRef.current) {
      const isDesktop = viewport.width > 6;
      const centerPull = 1.0 - scrollVal * 0.72; // right at hero → near-center at contact
      const targetX = isDesktop ? viewport.width * 0.25 * centerPull : 0;
      const targetY = scrollVal * 0.4;
      easing.damp3(groupRef.current.position, [targetX, targetY, 0], 0.6, delta);

      const targetScale = hovered ? CONFIG.moon.hoverScale : 1.0;
      easing.damp3(groupRef.current.scale, [targetScale, targetScale, targetScale], 0.35, delta);

      if (!prefersReducedMotion) {
        const tilt = 0.12 * (1.0 - scrollVal);
        easing.dampE(groupRef.current.rotation, [tilt, 0, 0.05 * (1.0 - scrollVal)], 0.6, delta);
      }
    }

    // --- Majestic axial spin ---
    if (spinRef.current && !prefersReducedMotion) {
      const speed = CONFIG.moon.idleRotationSpeed * (hovered ? 0.5 : 1.0) * (1.0 - scrollVal * 0.4);
      spinRef.current.rotation.y += delta * speed;
    }

    // --- Stable moonlight: fixed in the moon's frame so it never reads as a
    // roving external spotlight. The surface simply rotates beneath it. ---
    if (keyLightRef.current) {
      const targetIntensity = hovered ? 3.0 : 2.6;
      keyLightRef.current.intensity = THREE.MathUtils.lerp(keyLightRef.current.intensity, targetIntensity, 0.05);
    }
  });

  return (
    <group
      ref={groupRef}
      onPointerOver={() => {
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Stable sunlight from the TOP-RIGHT → ~35% of the moon (bottom-left) in shadow */}
      <directionalLight ref={keyLightRef} position={[6.5, 6, 4]} intensity={3.0} color={COLORS.keyLight} />

      {/* Cool back rim-light — very low so the shadowed side stays genuinely dark */}
      <directionalLight position={[-6, -1, -4]} intensity={0.28} color={COLORS.rimLight} />

      {/* Realistic lunar surface */}
      <group ref={spinRef} rotation={[0.1, 0, 0]}>
        <primitive object={moon} />
      </group>
    </group>
  );
}

useGLTF.preload(MODEL_URL, DRACO_PATH);
