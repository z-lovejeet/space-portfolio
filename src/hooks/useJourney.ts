'use client';

import { useEffect, useRef } from 'react';
import { useScroll, useTransform, type MotionValue } from 'framer-motion';
import { DEFAULT_STOPS, mapScrollToBeatU, measureStops } from '@/lib/journey';

/**
 * The journey's beat coordinate u ∈ [0,1] (one beat per section) as a live motion
 * value, measured against the real section layout. Used by the 2D backdrop and the
 * phase readout; the 3D camera rig computes the same value inside the render loop.
 */
export function useJourneyU(): MotionValue<number> {
  const { scrollYProgress } = useScroll();
  const stops = useRef<number[]>(DEFAULT_STOPS);

  useEffect(() => {
    const measure = () => {
      stops.current = measureStops();
    };
    measure();
    const delayed = window.setTimeout(measure, 600);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(document.body);
    window.addEventListener('resize', measure);
    return () => {
      window.clearTimeout(delayed);
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  return useTransform(scrollYProgress, (p) => mapScrollToBeatU(p, stops.current));
}
