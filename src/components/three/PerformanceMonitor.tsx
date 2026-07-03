'use client';

import { PerformanceMonitor as DreiPerformanceMonitor } from '@react-three/drei';

interface Props {
  setDpr: (dpr: number) => void;
}

export default function PerformanceMonitor({ setDpr }: Props) {
  return (
    <DreiPerformanceMonitor 
      onDecline={() => setDpr(1)} 
      onIncline={() => setDpr(2)} 
    />
  );
}
