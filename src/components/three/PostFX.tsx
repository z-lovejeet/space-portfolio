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

const CA_OFFSET = new THREE.Vector2(0.0006, 0.0006);

interface Props {
  /** When true, the full cinematic stack runs. When false, nothing renders. */
  enabled: boolean;
  /** When true, a lightweight post-processing stack is used (no SMAA, no noise). */
  isMobile?: boolean;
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
export default function PostFX({ enabled, isMobile }: Props) {
  if (!enabled) return null;

  if (isMobile) {
    return (
      <EffectComposer multisampling={0}>
        <Bloom
          intensity={0.9}
          luminanceThreshold={0.7}
          luminanceSmoothing={0.4}
          mipmapBlur
          radius={0.78}
          resolutionX={256}
          resolutionY={256}
        />
        <Vignette eskil={false} offset={0.32} darkness={0.68} />
      </EffectComposer>
    );
  }

  return (
    // multisampling={4} → MSAA 4x on the geometry render target (WebGL2). This is the
    // real fix for the crater "crawl": the 520k-tri moon was being rasterized with NO
    // multisampling (was 0), so sub-pixel triangle edges near the terminator sparkled
    // every frame. SMAA (post, morphological) can't resolve sub-pixel GEOMETRY aliasing;
    // MSAA resolves it at the source. SMAA is kept for shading/specular edges MSAA misses.
    <EffectComposer multisampling={4}>
      <SMAA />
      <Bloom
        intensity={0.9}
        luminanceThreshold={0.7}
        luminanceSmoothing={0.4}
        mipmapBlur
        radius={0.78}
      />
      <ChromaticAberration
        blendFunction={BlendFunction.NORMAL}
        offset={CA_OFFSET}
        // radialModulation confines the R/G/B split to the extreme frame corners and
        // leaves the center (the moon) fringe-free. Uniform CA was fanning every bright
        // sub-pixel speck into the rainbow dots seen in the screenshot.
        radialModulation
        modulationOffset={0.35}
      />
      <Vignette eskil={false} offset={0.32} darkness={0.68} />
      <Noise premultiply blendFunction={BlendFunction.OVERLAY} opacity={0.2} />
    </EffectComposer>
  );
}
