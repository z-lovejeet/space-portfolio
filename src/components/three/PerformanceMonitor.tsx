'use client';

import { PerformanceMonitor as DreiPerformanceMonitor } from '@react-three/drei';

interface Props {
  setDpr: (dpr: number) => void;
  /** Optional: gate the cinematic post-FX off when the GPU can't keep up. */
  setPerfOk?: (ok: boolean) => void;
  /** Upper DPR bound the GPU is allowed to climb to (desktop 1.5, mobile ~1.15). */
  maxDpr?: number;
}

export default function PerformanceMonitor({ setDpr, setPerfOk, maxDpr = 1.5 }: Props) {
  return (
    <DreiPerformanceMonitor
      // If the fps keeps oscillating around the threshold, stop chasing it and lock
      // to a safe low DPR — avoids a visible resolution yo-yo and holds a steady 60.
      flipflops={3}
      onFallback={() => {
        setDpr(1);
        setPerfOk?.(false);
      }}
      onDecline={() => {
        setDpr(1);
        setPerfOk?.(false); // drop the heavy post stack on weak GPUs
      }}
      onIncline={() => {
        setDpr(maxDpr); // climb back to the (capped) ceiling when there's headroom
        setPerfOk?.(true);
      }}
    />
  );
}
