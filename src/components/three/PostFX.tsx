'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette, ChromaticAberration } from '@react-three/postprocessing';
import { BlendFunction, type BloomEffect } from 'postprocessing';
import * as THREE from 'three';
import { LensEffect, flareState } from './effects/LensEffect';

const CA_OFFSET = new THREE.Vector2(0.00055, 0.00055);

interface Props {
  /** Small screens: lower-resolution bloom, no MSAA. */
  isMobile?: boolean;
  /** Under sustained GPU load: drop the cosmetic lens-fringe pass. */
  lowTier?: boolean;
}

/** Bloom breathes with the light story: stronger at totality and as the Sun breaks the limb. */
function BloomDriver({ bloom }: { bloom: React.RefObject<BloomEffect | null> }) {
  const level = useRef(0);
  useFrame((_, delta) => {
    level.current = THREE.MathUtils.damp(level.current, flareState.bloom, 2.5, Math.min(delta, 0.05));
    if (bloom.current) bloom.current.intensity = 0.9 + 0.55 * level.current;
  });
  return null;
}

/**
 * Always-mounted cinematic post-processing.
 *
 * It must never unmount at runtime: the composer renders the scene offscreen (where
 * three.js skips tone mapping), so removing it switches the whole colour pipeline and
 * the scene visibly darkens. Bloom, the lens (streak, ghosts, grade, grain) and the
 * vignette define the look and always stay; only the subtle chromatic aberration is
 * dropped on the low tier.
 */
export default function PostFX({ isMobile, lowTier }: Props) {
  const bloom = useRef<BloomEffect | null>(null);
  const lens = useMemo(() => new LensEffect(), []);

  return (
    <>
      <BloomDriver bloom={bloom} />
      <EffectComposer multisampling={isMobile ? 0 : 2}>
        <Bloom
          ref={bloom}
          intensity={0.9}
          luminanceThreshold={0.7}
          luminanceSmoothing={0.4}
          mipmapBlur
          radius={0.76}
          {...(isMobile ? { resolutionX: 256, resolutionY: 256 } : {})}
        />
        <primitive object={lens} dispose={null} />
        {!lowTier && !isMobile ? (
          <ChromaticAberration
            blendFunction={BlendFunction.NORMAL}
            offset={CA_OFFSET}
            radialModulation
            modulationOffset={0.35}
          />
        ) : (
          <></>
        )}
        <Vignette eskil={false} offset={0.32} darkness={0.68} />
      </EffectComposer>
    </>
  );
}
