'use client';

import {
  EffectComposer,
  Bloom,
  Vignette,
  ChromaticAberration,
} from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';

const CA_OFFSET = new THREE.Vector2(0.00055, 0.00055);

interface Props {
  /** When true, the full cinematic stack runs. When false, nothing renders. */
  enabled: boolean;
  /** When true, a lightweight post-processing stack is used. */
  isMobile?: boolean;
}

/**
 * Streamlined cinematic post-processing stack:
 *   • WebGL2 2x hardware MSAA (eliminates stacked morphological SMAA screen passes)
 *   • Bloom  — HDR glow on the moon limb, bright stars, Earth city lights
 *   • ChromaticAberration — radial edge lens fringing (zero center distortion)
 *   • Vignette — filmic edge framing (grain handled globally in CSS)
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
    <EffectComposer multisampling={2}>
      <Bloom
        intensity={0.9}
        luminanceThreshold={0.7}
        luminanceSmoothing={0.4}
        mipmapBlur
        radius={0.76}
      />
      <ChromaticAberration
        blendFunction={BlendFunction.NORMAL}
        offset={CA_OFFSET}
        radialModulation
        modulationOffset={0.35}
      />
      <Vignette eskil={false} offset={0.32} darkness={0.68} />
    </EffectComposer>
  );
}
