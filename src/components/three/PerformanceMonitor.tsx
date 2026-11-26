'use client';

import { PerformanceMonitor as DreiPerformanceMonitor } from '@react-three/drei';

interface Props {
  setDpr: (dpr: number) => void;
  /** Gate cinematic post-FX off when sustained FPS fallback occurs. */
  setPerfOk?: (ok: boolean) => void;
  /** Upper DPR bound the GPU is allowed to climb to (desktop 1.5, mobile ~1.15). */
  maxDpr?: number;
}

export default function PerformanceMonitor({ setDpr, setPerfOk, maxDpr = 1.5 }: Props) {
  return (
    <DreiPerformanceMonitor
      flipflops={3}
      onFallback={() => {
        setDpr(1);
        setPerfOk?.(false);
      }}
      onDecline={() => {
        setDpr(1);
      }}
      onIncline={() => {
        setDpr(maxDpr);
        setPerfOk?.(true);
      }}
    />
  );
}
