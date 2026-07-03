'use client';

import { useScroll, useMotionValueEvent } from 'framer-motion';
import { globalState } from '@/lib/store';

/**
 * Headless component that tracks scroll progress via framer-motion
 * and mutates the global state object for R3F useFrame.
 */
export default function ScrollTracker() {
  const { scrollYProgress } = useScroll();

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    globalState.scrollProgress = latest;
  });

  return null;
}
