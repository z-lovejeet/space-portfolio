'use client';

import {
  EffectComposer,
  Bloom,
  Vignette,
  Noise,
  ChromaticAberration,
  SMAA,
} from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';

interface Props {
  /** When true, the full cinematic stack runs. When false, nothing renders. */
  enabled: boolean;
}

/**
 * Cinematic post-processing stack:
 *   • SMAA   — anti-aliasing (composer disables the Canvas MSAA)
 *   • Bloom  — HDR glow on the moon limb, bright stars, Earth city lights
 *   • ChromaticAberration — a whisper of lens fringing at the edges
 *   • Vignette + Noise — filmic edge darkening + subtle grain
 *
 * Adaptive: the parent gates `enabled` off for reduced-motion / low-perf / mobile.
 */
export default function PostFX({ enabled }: Props) {
  if (!enabled) return null;

  return (
    <EffectComposer multisampling={0}>
      <SMAA />
      <Bloom
        intensity={0.9}
        luminanceThreshold={0.62}
        luminanceSmoothing={0.32}
        mipmapBlur
        radius={0.78}
      />
      <ChromaticAberration
        blendFunction={BlendFunction.NORMAL}
        offset={new THREE.Vector2(0.0004, 0.0004)}
        radialModulation={false}
        modulationOffset={0}
      />
      <Vignette eskil={false} offset={0.32} darkness={0.68} />
      <Noise premultiply blendFunction={BlendFunction.OVERLAY} opacity={0.2} />
    </EffectComposer>
  );
}
