'use client';

import { PerformanceMonitor as DreiPerformanceMonitor } from '@react-three/drei';

interface Props {
  /** Receives the new device-pixel-ratio whenever the measured frame rate moves it. */
  setDpr: (dpr: number) => void;
  /** Lowest resolution scale the scene may drop to under sustained load. */
  minDpr: number;
  /** Highest resolution scale the GPU may climb to (never above the screen's own DPR). */
  maxDpr: number;
  /** Starting point inside [minDpr, maxDpr], 0..1. */
  initialFactor: number;
}

/** Snap to 0.05 steps so small fps wobbles don't resize the drawing buffer. */
const quantize = (v: number) => Math.round(v * 20) / 20;

/**
 * Adaptive resolution ONLY.
 *
 * The old monitor flipped the whole post-processing stack off after 4 adjustments.
 * drei counts every step (up *or* down) as a "flip", so a smooth 120 Hz MacBook that
 * kept stepping quality UP hit the limit in ~10 s. Removing the EffectComposer also
 * switched three.js onto its direct-to-screen path, which applies ACES tone mapping
 * — the scene visibly darkened and lost its bloom. Now the look never changes: only
 * the render resolution scales between minDpr and maxDpr, and it can always recover.
 */
export default function PerformanceMonitor({ setDpr, minDpr, maxDpr, initialFactor }: Props) {
  return (
    <DreiPerformanceMonitor
      factor={initialFactor}
      step={0.15}
      flipflops={Infinity}
      // Decline when most samples sit clearly below the display rate; incline only when
      // the GPU comfortably holds it (works for 60 Hz and 120 Hz ProMotion panels).
      bounds={(refresh) => (refresh > 100 ? [75, 112] : [47, 58])}
      onChange={({ factor }) => setDpr(quantize(minDpr + (maxDpr - minDpr) * factor))}
    />
  );
}
