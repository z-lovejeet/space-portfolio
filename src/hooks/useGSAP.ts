'use client';

import { useRef, useEffect, useCallback } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap-config';
import { useReducedMotion } from '@/hooks/useReducedMotion';

/**
 * Custom hook for GSAP animations with automatic cleanup and reduced motion support.
 * 
 * Uses gsap.context() for safe cleanup of all GSAP animations and ScrollTriggers
 * when the component unmounts. Also respects the user's reduced motion preference.
 * 
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { scope, prefersReducedMotion } = useGSAP();
 * 
 *   useEffect(() => {
 *     if (prefersReducedMotion) return;
 *     const ctx = gsap.context(() => {
 *       gsap.from('.my-element', {
 *         opacity: 0, y: 40,
 *         scrollTrigger: { trigger: '.my-element', start: 'top 85%' }
 *       });
 *     }, scope);
 *     return () => ctx.revert();
 *   }, [prefersReducedMotion]);
 * 
 *   return <div ref={scope}>...</div>;
 * }
 * ```
 */
export function useGSAP() {
  const scope = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  // Refresh ScrollTrigger after fonts/images load to recalculate positions
  useEffect(() => {
    const handleLoad = () => {
      ScrollTrigger.refresh();
    };

    // Refresh after a brief delay to account for Next.js hydration
    const timer = setTimeout(handleLoad, 500);
    window.addEventListener('load', handleLoad);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('load', handleLoad);
    };
  }, []);

  return { scope, prefersReducedMotion };
}

export { gsap, ScrollTrigger };
