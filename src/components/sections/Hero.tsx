'use client';

import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
  type Variants,
} from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { site } from '@/data/content';
import MagneticButton from '@/components/ui/MagneticButton';
import { gsap } from '@/lib/gsap-config';
import { useGSAP } from '@/hooks/useGSAP';

const [FIRST, ...REST] = site.name.split(' ');
const LAST = REST.join(' ');

const EASE = [0.16, 1, 0.3, 1] as const;

const heroContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.085, delayChildren: 0.04 } },
};

const lineReveal: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.85, ease: EASE } },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.72, ease: EASE } },
};

/**
 * Interactive Kinetic Nameplate
 * - Editorial Fraunces serif typography consistent with the portfolio design system
 * - Instant zero-delay frame-0 readiness
 * - Generous glyph bleed padding prevents clipping of italic swashes (e.g., "g" in Singh)
 * - Scrubbing drives per-character magnetic field displacement, lunar glow, and specular sweep
 */
function KineticNameplate({
  first,
  last,
  reduce,
}: {
  first: string;
  last?: string;
  reduce: boolean | null;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [hovered, setHovered] = useState(false);

  const rotX = useMotionValue(0);
  const rotY = useMotionValue(0);
  const smoothRotX = useSpring(rotX, { stiffness: 210, damping: 22 });
  const smoothRotY = useSpring(rotY, { stiffness: 210, damping: 22 });

  const resetCharacters = () => {
    charRefs.current.forEach((el) => {
      if (!el) return;
      el.style.transform = 'translate3d(0px, 0px, 0px) scale(1)';
      el.style.filter = '';
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || !wrapRef.current) return;

    const rect = wrapRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (sheenRef.current) {
      sheenRef.current.style.setProperty('--hx', `${x + 96}px`);
      sheenRef.current.style.setProperty('--hy', `${y + 96}px`);
    }

    const nx = (x / rect.width - 0.5) * 2;
    const ny = (y / rect.height - 0.5) * 2;
    rotX.set(-ny * 3.8);
    rotY.set(nx * 4.8);

    const radius = 128;
    charRefs.current.forEach((el) => {
      if (!el) return;
      const cRect = el.getBoundingClientRect();
      const cx = cRect.left - rect.left + cRect.width / 2;
      const cy = cRect.top - rect.top + cRect.height / 2;
      const dist = Math.hypot(cx - x, cy - y);

      if (dist < radius) {
        const strength = Math.pow(1 - dist / radius, 1.55);
        const angle = Math.atan2(cy - y, cx - x);
        const tx = Math.cos(angle) * strength * 4.8;
        const ty = Math.sin(angle) * strength * 4.2 - strength * 6;
        el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0px) scale(${(
          1 +
          strength * 0.035
        ).toFixed(3)})`;
        el.style.filter = `drop-shadow(0 8px 20px rgba(183, 155, 255, ${(strength * 0.55).toFixed(
          2
        )}))`;
      } else {
        el.style.transform = 'translate3d(0px, 0px, 0px) scale(1)';
        el.style.filter = '';
      }
    });
  };

  const handlePointerLeave = () => {
    setHovered(false);
    rotX.set(0);
    rotY.set(0);
    resetCharacters();
  };

  const firstChars = first.split('');
  const lastChars = (last ?? '').split('');

  return (
    <div
      data-cursor="nameplate"
      style={{ perspective: 1100 }}
      className="pointer-events-auto inline-block"
    >
      <motion.div
        ref={wrapRef}
        onPointerMove={handlePointerMove}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={handlePointerLeave}
        style={
          reduce
            ? undefined
            : {
                rotateX: smoothRotX,
                rotateY: smoothRotY,
                transformStyle: 'preserve-3d',
              }
        }
        className="relative cursor-default select-none"
      >
        {/* Ambient lunar corona behind typography during interaction */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-12 -z-10 rounded-full bg-[radial-gradient(circle,rgba(139,111,224,0.16)_0%,rgba(91,141,214,0.04)_48%,transparent_72%)] blur-2xl transition-opacity duration-700 ${
            hovered ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Cursor-tracking specular sweep halo */}
        <div
          ref={sheenRef}
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-24 -z-10 transition-opacity duration-500 ${
            hovered ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            background:
              'radial-gradient(150px circle at var(--hx, 50%) var(--hy, 50%), rgba(226, 214, 255, 0.14), transparent 62%)',
            maskImage:
              'radial-gradient(ellipse 68% 68% at 50% 50%, black 42%, transparent 94%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 68% 68% at 50% 50%, black 42%, transparent 94%)',
          }}
        />

        <h1 className="font-serif font-semibold tracking-[-0.03em] leading-[1.06] text-[3.1rem] sm:text-[4.45rem] lg:text-[5.9rem] xl:text-[6.55rem]">
          <motion.span variants={lineReveal} className="block pb-[0.06em] pr-[0.12em]">
            {firstChars.map((ch, idx) => (
              <span
                key={`f-${idx}`}
                ref={(el) => {
                  charRefs.current[idx] = el;
                }}
                className="inline-block px-[0.06em] mx-[-0.06em] pt-[0.06em] -mt-[0.06em] pb-[0.1em] bg-gradient-to-b from-[#ffffff] via-[#eef2fb] to-[#c4cede] bg-clip-text text-transparent transition-[transform,filter] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
              >
                {ch === ' ' ? '\u00A0' : ch}
              </span>
            ))}
          </motion.span>

          {last && (
            <motion.span
              variants={lineReveal}
              className="mt-[-0.04em] block italic font-light pl-[0.38em] pt-[0.06em] pb-[0.16em] pr-[0.26em]"
            >
              {lastChars.map((ch, idx) => (
                <span
                  key={`l-${idx}`}
                  ref={(el) => {
                    charRefs.current[firstChars.length + idx] = el;
                  }}
                  className="inline-block px-[0.18em] mx-[-0.18em] pt-[0.14em] -mt-[0.14em] pb-[0.2em] bg-gradient-to-b from-[#f0e9ff] via-[#d2beff] to-[#9b7ef0] bg-clip-text text-transparent transition-[transform,filter] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                >
                  {ch === ' ' ? '\u00A0' : ch}
                </span>
              ))}
            </motion.span>
          )}
        </h1>
      </motion.div>
    </div>
  );
}

export default function Hero() {
  const reduce = useReducedMotion();
  const { scope, prefersReducedMotion } = useGSAP();
  const scrollWrapRef = useRef<HTMLDivElement>(null);

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 45, damping: 18, mass: 0.5 });
  const sy = useSpring(py, { stiffness: 45, damping: 18, mass: 0.5 });
  const parallaxX = useTransform(sx, (v) => v * 8);
  const parallaxY = useTransform(sy, (v) => v * 8);

  useEffect(() => {
    if (prefersReducedMotion || !scrollWrapRef.current) return;

    const ctx = gsap.context(() => {
      gsap.to(scrollWrapRef.current, {
        scrollTrigger: {
          trigger: '#home',
          start: 'top top',
          end: '82% top',
          scrub: 0.5,
        },
        opacity: 0,
        scale: 0.96,
        y: -28,
        ease: 'none',
      });
    }, scope);

    return () => ctx.revert();
  }, [prefersReducedMotion, scope]);

  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduce) return;
    px.set(e.clientX / window.innerWidth - 0.5);
    py.set(e.clientY / window.innerHeight - 0.5);
  };

  const onLeave = () => {
    px.set(0);
    py.set(0);
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="home"
      ref={scope}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="relative z-10 flex min-h-[100dvh] w-full flex-col justify-center pt-24 pb-20 pointer-events-none"
    >
      <div ref={scrollWrapRef} className="mx-auto w-full max-w-7xl px-6 md:px-12">
        <motion.div
          style={reduce ? undefined : { x: parallaxX, y: parallaxY }}
          variants={heroContainer}
          initial={reduce ? false : 'hidden'}
          animate="show"
          className="grid grid-cols-1 lg:grid-cols-12 items-center gap-12"
        >
          {/* Left Editorial Monolith — right aperture reserved for 2D Observatory / 3D Moon */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            {/* Editorial Chapter Marker (timeless identity lockup) */}
            <motion.div
              variants={fadeUp}
              className="mb-5 flex items-center gap-3 text-[11px] font-mono uppercase tracking-[0.26em] text-rim-hi/75"
            >
              <span>{'// 000'}</span>
              <span className="h-px w-6 bg-rim/40" aria-hidden="true" />
              <span className="text-text/50">B.Tech CSE</span>
            </motion.div>

            <KineticNameplate first={FIRST} last={LAST} reduce={reduce} />

            {/* Crisp Horizon Rule */}
            <motion.div
              variants={fadeUp}
              style={{ transformOrigin: 'left' }}
              className="mt-5 h-px w-[min(22rem,78%)] bg-gradient-to-r from-rim/80 via-rim/25 to-transparent"
            />

            {/* Engineered Role & Refined Narrative */}
            <motion.p
              variants={fadeUp}
              className="mt-6 font-sans text-xl sm:text-[23px] font-light tracking-[-0.015em] text-text/95"
            >
              Agentic AI &amp; Systems Engineer
            </motion.p>

            <motion.p
              variants={fadeUp}
              className="mt-3 max-w-[44ch] font-inter text-sm sm:text-[15px] leading-[1.7] text-text/68"
            >
              Engineering autonomous intelligent systems, resilient architectures, and thoughtful
              software built from first principles.
            </motion.p>

            <motion.a
              variants={fadeUp}
              href="#hackathons"
              onClick={(e) => {
                e.preventDefault();
                scrollTo('hackathons');
              }}
              className="pointer-events-auto group mt-4 inline-flex items-center gap-2.5 text-[13px] font-sans tracking-wide text-text/78 transition-colors hover:text-white"
            >
              <span
                aria-hidden="true"
                className="h-3.5 w-[1.5px] rounded-full bg-rim transition-all duration-300 group-hover:h-4 group-hover:bg-rim-hi"
              />
              <span>
                Grand Prize Winner <span className="text-text/40">&middot;</span>{' '}
                <span className="text-rim-hi/95 transition-colors group-hover:text-white">
                  Stanford NNEA IncludAI
                </span>
              </span>
              <ArrowUpRight
                className="h-3.5 w-3.5 text-rim/80 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-rim-hi"
                aria-hidden="true"
              />
            </motion.a>

            {/* Primary & Secondary Actions */}
            <motion.div
              variants={fadeUp}
              className="pointer-events-auto mt-9 flex flex-wrap items-center gap-4"
            >
              <MagneticButton variant="primary" onClick={() => scrollTo('projects')}>
                <span>Explore Selected Work</span>
                <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
              </MagneticButton>
              <MagneticButton variant="ghost" onClick={() => scrollTo('contact')}>
                <span>Get in Touch</span>
              </MagneticButton>
            </motion.div>
          </div>

          <div className="hidden lg:block lg:col-span-5" aria-hidden="true" />
        </motion.div>
      </div>

      {/* Bottom Editorial Baseline Anchor */}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.65, duration: 0.8, ease: EASE }}
        className="pointer-events-none absolute inset-x-0 bottom-7 mx-auto hidden w-full max-w-7xl items-center justify-between px-6 sm:flex md:px-12"
      >
        <button
          type="button"
          onClick={() => scrollTo('about')}
          className="pointer-events-auto group inline-flex items-center gap-3 text-[10px] font-mono uppercase tracking-[0.24em] text-text/45 transition-colors hover:text-text/85"
        >
          <span className="relative flex h-6 w-px overflow-hidden bg-white/10">
            {!reduce && (
              <motion.span
                className="absolute inset-x-0 top-0 h-3 bg-gradient-to-b from-transparent via-rim-hi to-transparent"
                animate={{ y: ['-100%', '220%'] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              />
            )}
          </span>
          <span>Scroll to Explore</span>
        </button>

        <div className="hidden md:flex items-center gap-4 text-[10px] font-mono uppercase tracking-[0.22em] text-text/32">
          <span>Systems</span>
          <span className="text-rim/35">/</span>
          <span>Intelligence</span>
          <span className="text-rim/35">/</span>
          <span>Craft</span>
        </div>
      </motion.div>
    </section>
  );
}
