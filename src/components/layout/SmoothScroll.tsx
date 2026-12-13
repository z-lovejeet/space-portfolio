'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { scrollToTarget, setLenis } from '@/lib/scroll';

/**
 * Inertial smooth scrolling for the whole page, so every scroll-driven shot glides
 * instead of stepping. Wheel and trackpad only — touch keeps native scrolling, and
 * reduced-motion visitors get plain scrolling. In-page links (#section) glide too.
 */
export default function SmoothScroll() {
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const lenis = new Lenis({ lerp: 0.085, smoothWheel: true, syncTouch: false, autoRaf: true });
    setLenis(lenis);

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!link) return;
      const hash = link.getAttribute('href') ?? '';
      if (hash === '#main') return; // the skip link should jump, not glide
      const target = hash === '#' || hash === '#home' ? 0 : hash;
      if (typeof target === 'string' && !document.querySelector(target)) return;
      e.preventDefault();
      scrollToTarget(target);
      history.replaceState(null, '', hash === '#home' ? window.location.pathname : hash);
    };
    document.addEventListener('click', onClick);

    return () => {
      document.removeEventListener('click', onClick);
      setLenis(null);
      lenis.destroy();
    };
  }, [reduce]);

  return null;
}
