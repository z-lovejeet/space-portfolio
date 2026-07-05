'use client';

import { PerformanceMonitor as DreiPerformanceMonitor } from '@react-three/drei';

interface Props {
  setDpr: (dpr: number) => void;
  /** Optional: gate the cinematic post-FX off when the GPU can't keep up. */
  setPerfOk?: (ok: boolean) => void;
}

export default function PerformanceMonitor({ setDpr, setPerfOk }: Props) {
  return (
    <DreiPerformanceMonitor
      onDecline={() => {
        setDpr(1.25);
        setPerfOk?.(false); // drop the heavy post stack on weak GPUs
      }}
      onIncline={() => {
        setDpr(2); // full sharpness when the GPU can afford it
        setPerfOk?.(true);
      }}
    />
  );
}
