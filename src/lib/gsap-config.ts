'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register GSAP plugins once (safe to call multiple times)
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

// Custom easing matching the portfolio's existing cubic-bezier [0.16, 1, 0.3, 1]
// This is an aggressive ease-out, similar to "power4.out"
export const EASE_OUT = 'power4.out';
export const EASE_IN_OUT = 'power2.inOut';

// Reusable animation presets
// NOTE: filter:blur intentionally omitted — it forces per-element rasterization
// and Gaussian kernel computation, killing scroll performance at 60fps.
export const PRESETS = {
  fadeUp: {
    from: { opacity: 0, y: 28 },
    to: { opacity: 1, y: 0, duration: 0.8, ease: EASE_OUT },
  },
  fadeIn: {
    from: { opacity: 0 },
    to: { opacity: 1, duration: 0.6, ease: EASE_OUT },
  },
  slideLeft: {
    from: { opacity: 0, x: -60 },
    to: { opacity: 1, x: 0, duration: 0.9, ease: EASE_OUT },
  },
  slideRight: {
    from: { opacity: 0, x: 60 },
    to: { opacity: 1, x: 0, duration: 0.9, ease: EASE_OUT },
  },
  scaleIn: {
    from: { opacity: 0, scale: 0.85 },
    to: { opacity: 1, scale: 1, duration: 0.7, ease: 'back.out(1.7)' },
  },
} as const;

export { gsap, ScrollTrigger };
