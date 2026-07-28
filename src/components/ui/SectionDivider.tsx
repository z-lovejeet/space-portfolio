'use client';

import { useRef, useEffect } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap-config';
import { useReducedMotion } from '@/hooks/useReducedMotion';

/**
 * Scroll-scrubbed transition divider between sections.
 * Creates a horizontal gradient wipe with a subtle scanline sweep effect.
 */
export default function SectionDivider() {
  const dividerRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion || !dividerRef.current) return;

    const ctx = gsap.context(() => {
      // Main line draws from center outward
      gsap.fromTo(
        lineRef.current,
        { scaleX: 0, opacity: 0 },
        {
          scaleX: 1,
          opacity: 1,
          duration: 1,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: dividerRef.current,
            start: 'top 90%',
            end: 'top 50%',
            scrub: 0.8,
          },
        }
      );

      // Scanline glow sweeps left to right
      gsap.fromTo(
        glowRef.current,
        { x: '-100%', opacity: 0 },
        {
          x: '200%',
          opacity: 1,
          duration: 1,
          ease: 'power2.inOut',
          scrollTrigger: {
            trigger: dividerRef.current,
            start: 'top 80%',
            end: 'top 40%',
            scrub: 1.2,
          },
        }
      );
    }, dividerRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <div
      ref={dividerRef}
      className="relative w-full flex items-center justify-center py-8 md:py-12 pointer-events-none z-10"
    >
      <div className="relative w-full max-w-5xl mx-auto px-6">
        {/* Main gradient line */}
        <div
          ref={lineRef}
          className="h-px w-full bg-gradient-to-r from-transparent via-rim/40 to-transparent"
          style={{ transformOrigin: 'center' }}
        />
        {/* Traveling scanline glow */}
        <div className="absolute inset-0 overflow-hidden">
          <div
            ref={glowRef}
            className="absolute top-1/2 -translate-y-1/2 w-24 h-[3px] bg-gradient-to-r from-transparent via-rim/80 to-transparent blur-[2px]"
          />
        </div>
      </div>
    </div>
  );
}
