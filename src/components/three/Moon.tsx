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

const smoothstep = (a: number, b: number, v: number) => {
  const x = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return x * x * (3 - 2 * x);
};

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
  const { viewport, gl } = useThree();
  const maxAniso = useMemo(() => gl.capabilities.getMaxAnisotropy(), [gl]);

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
          mat.envMapIntensity = 0.06; // very low so the shadow side reads near-black (contrast)

          // Mip-filter + MAX anisotropy on EVERY texture slot (not just the colour map).
          // Grazing-angle sampling on the shadow/terminator side is where the shimmer
          // came from — an un-mipped baked normal map aliases badly there.
          const maps = [
            mat.map, mat.normalMap, mat.roughnessMap, mat.metalnessMap,
            mat.aoMap, mat.bumpMap, mat.displacementMap,
          ];
          maps.forEach((t) => {
            if (t) {
              t.anisotropy = maxAniso;
              t.generateMipmaps = true;
              t.minFilter = THREE.LinearMipmapLinearFilter;
              t.magFilter = THREE.LinearFilter;
              t.needsUpdate = true;
            }
          });

          // Soften the baked normal relief so sub-pixel crater facets near the
          // terminator don't flicker between lit/shadow as the moon rotates.
          if (mat.normalMap && mat.normalScale) mat.normalScale.set(0.55, 0.55);
          if (mat.bumpMap) mat.bumpScale *= 0.55;

          mat.needsUpdate = true;
        }
        mesh.castShadow = false;
        mesh.receiveShadow = false;
      }
    });
    return root;
  }, [scene, maxAniso]);

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    const scrollVal = Math.max(0, Math.min(1, globalState.scrollProgress));

    // --- Anchor position: moon on the right through the journey, then it descends
    // large into the lower frame for the Earthrise finale. ---
    if (groupRef.current) {
      const isDesktop = viewport.width > 6;
      const anchorX = isDesktop ? viewport.width * 0.25 : 0;
      // Finale eased over the last ~45% of scroll (was the last 18%) so the moon
      // glides in at the SAME steady pace as the rest of the journey — no lurch/speed-up
      // at the hackathon section.
      const finaleT = smoothstep(0.55, 1.0, scrollVal);
      // Close, WIDE half-moon dome across the BOTTOM of the frame. Center sits below AND
      // in FRONT of the camera (negative z) at a safe distance — camera stays OUTSIDE
      // the sphere while its rounded top half fills the lower screen wide; bottom half
      // off-frame. Earth hangs above in the sky (matches the reference image).
      const tx = THREE.MathUtils.lerp(anchorX, 0, finaleT);
      const ty = THREE.MathUtils.lerp(0, -11.5, finaleT);
      const tz = THREE.MathUtils.lerp(0, -7, finaleT);
      easing.damp3(groupRef.current.position, [tx, ty, tz], 0.5, delta);

      // Bigger close-up (scale 4.2 → radius ≈ 13.4). Center is ~16 units from the
      // camera → still safely OUTSIDE the sphere, but the dome now spans wider and
      // reads closer, covering much more of the lower frame.
      const baseScale = hovered ? CONFIG.moon.hoverScale : 1.0;
      const targetScale = THREE.MathUtils.lerp(baseScale, 4.2, finaleT);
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
      const targetIntensity = hovered ? 3.9 : 3.4; // brighter lit side → deeper terminator contrast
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
      {/* Stable sunlight from the TOP-RIGHT (matches Earth sunDir ~(0.62,0.6,0.34)) →
          ~35% of the moon (bottom-left) in shadow. Brighter key for a punchier lit side. */}
      <directionalLight ref={keyLightRef} position={[6.5, 6, 4]} intensity={3.5} color={COLORS.keyLight} />

      {/* Cool back rim-light — moved further BEHIND (more -z, less side/down) so it
          catches the silhouette edge instead of grazing across the visible lower-left
          surface, and dimmed — this grazing light was the shimmer trigger there. */}
      <directionalLight position={[-3.5, 0.5, -7]} intensity={0.1} color={COLORS.rimLight} />

      {/* Realistic lunar surface */}
      <group ref={spinRef} rotation={[0.1, 0, 0]}>
        <primitive object={moon} />
      </group>
    </group>
  );
}

useGLTF.preload(MODEL_URL, DRACO_PATH);
