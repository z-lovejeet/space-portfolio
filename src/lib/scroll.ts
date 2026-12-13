import type Lenis from 'lenis';

/** The page's smooth-scroll engine, when running (not under reduced motion). */
let instance: Lenis | null = null;

export function setLenis(lenis: Lenis | null) {
  instance = lenis;
}

/** Height reserved for the fixed navbar when landing on a section. */
export const NAV_OFFSET = 88;

/** A long, cinematic glide: slow start, fast middle, soft landing. */
const glide = (t: number) => (t < 0.5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2);

/** Scroll to an element, selector or pixel offset — smoothly when Lenis is running. */
export function scrollToTarget(target: string | number | HTMLElement, opts: { offset?: number; duration?: number } = {}) {
  const offset = opts.offset ?? (typeof target === 'number' ? 0 : -NAV_OFFSET);
  if (instance) {
    const distance =
      typeof target === 'number'
        ? Math.abs(target - window.scrollY)
        : Math.abs(
            (typeof target === 'string' ? document.querySelector(target) : target)?.getBoundingClientRect().top ?? 0
          );
    // Longer trips take a little longer, within a cinematic range
    const duration = opts.duration ?? Math.min(2.2, Math.max(1.1, 0.9 + distance / 4000));
    instance.scrollTo(target, { offset, duration, easing: glide });
    return;
  }
  if (typeof target === 'number') {
    window.scrollTo({ top: target + offset, behavior: 'smooth' });
  } else {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    el?.scrollIntoView({ behavior: 'smooth' });
  }
}
