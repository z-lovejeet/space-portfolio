'use client';

import { useEffect, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
  type Variants,
} from 'framer-motion';
import { site } from '@/data/content';
import MagneticButton from '@/components/ui/MagneticButton';
import { globalState } from '@/lib/store';

// Name split into two display lines (presentation only — copy unchanged)
const [FIRST, ...REST] = site.name.split(' ');
const LAST = REST.join(' ');

// Rotating professional titles
const ROLES = ['AI Engineer', 'ML Engineer', 'Software Developer'];

const EASE = [0.16, 1, 0.3, 1] as const;

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.15 } },
};
// Name line reveal — slide up + fade, NO overflow clipping (so italic descenders
// like the "j" in Lovejeet and the "g" in Singh can never be cut off).
const nameLine: Variants = {
  hidden: { opacity: 0, y: 46 },
  show: { opacity: 1, y: 0, transition: { duration: 1.0, ease: EASE } },
};
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18, filter: 'blur(6px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.8, ease: EASE } },
};
const lineDraw: Variants = {
  hidden: { scaleX: 0, opacity: 0 },
  show: { scaleX: 1, opacity: 1, transition: { duration: 1.1, ease: EASE } },
};

/** Live mission clock (IST) — mounts client-side to avoid hydration mismatch. */
function useClock() {
  const [t, setT] = useState('');
  useEffect(() => {
    const fmt = () =>
      new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
        timeZone: 'Asia/Kolkata',
      }).format(new Date());
    setT(fmt());
    const id = setInterval(() => setT(fmt()), 1000);
    return () => clearInterval(id);
  }, []);
  return t;
}

/** Rotating job title with a masked vertical swap. */
function RoleRotator() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setI((v) => (v + 1) % ROLES.length), 2600);
    return () => clearInterval(id);
  }, [reduce]);
  return (
    <span className="relative inline-flex h-[1.25em] overflow-hidden align-bottom">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={i}
          initial={{ y: '115%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-115%', opacity: 0 }}
          transition={{ duration: 0.55, ease: EASE }}
          className="bg-gradient-to-r from-[#d7c9ff] via-[#b79bff] to-[#8b6fe0] bg-clip-text font-medium text-transparent"
        >
          {ROLES[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export default function Hero() {
  const reduce = useReducedMotion();
  const clock = useClock();

  // Pointer-driven parallax (layered depth). Spring-smoothed for weight.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 45, damping: 18, mass: 0.5 });
  const sy = useSpring(py, { stiffness: 45, damping: 18, mass: 0.5 });
  const nameX = useTransform(sx, (v) => v * 10);
  const nameY = useTransform(sy, (v) => v * 10);
  const hudX = useTransform(sx, (v) => v * 22);
  const hudY = useTransform(sy, (v) => v * 22);
  const glowX = useTransform(sx, (v) => v * -18);
  const glowY = useTransform(sy, (v) => v * -18);

  const onMove = (e: React.MouseEvent) => {
    if (reduce) return;
    px.set(e.clientX / window.innerWidth - 0.5);
    py.set(e.clientY / window.innerHeight - 0.5);
  };
  const onLeave = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <motion.section
      id="home"
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="relative z-10 flex min-h-screen w-full flex-col justify-center pointer-events-none"
      onViewportEnter={() => {
        globalState.currentSection = 'hero';
      }}
      viewport={{ amount: 0.2, margin: '-150px' }}
    >
      {/* Breathing violet bloom behind the headline. Feathered with a radial mask so it
          fades fully to nothing on all sides — no hard clipped edge / seam vs the next
          section. (The section no longer uses overflow-hidden, which caused that line.) */}
      <motion.div
        aria-hidden
        style={{
          x: glowX,
          y: glowY,
          WebkitMaskImage: 'radial-gradient(circle, #000 30%, transparent 68%)',
          maskImage: 'radial-gradient(circle, #000 30%, transparent 68%)',
        }}
        className="pointer-events-none absolute left-[-4%] top-[46%] h-[40rem] w-[40rem] -translate-y-1/2 rounded-full"
      >
        <motion.div
          className="h-full w-full rounded-full bg-[radial-gradient(circle,rgba(139,111,224,0.16),rgba(139,111,224,0.04)_48%,transparent_72%)] blur-2xl"
          animate={reduce ? undefined : { scale: [1, 1.07, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.div>

      {/* Vertical edge marker (cinematic framing) */}
      <div className="pointer-events-none absolute left-6 top-1/2 hidden -translate-y-1/2 lg:block">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          transition={{ delay: 1.2, duration: 1 }}
          className="font-mono text-[10px] uppercase tracking-[0.5em] text-rim-hi/60 [writing-mode:vertical-rl] rotate-180"
        >
          Transmission · 001
        </motion.p>
      </div>

      <div className="mx-auto flex w-full max-w-7xl px-6 md:flex-row md:items-center md:justify-start">
        <motion.div
          style={{ x: nameX, y: nameY }}
          variants={container}
          initial="hidden"
          animate="show"
          className="relative z-10 mt-24 flex flex-col items-start text-left md:mt-0 md:w-[55%] lg:w-[52%] md:pr-10 lg:pr-16"
        >
          {/* Entire hero column floats as ONE synced unit (single speed/phase), matching
              the always-on drift of the other sections' cards. The float lives on this
              inner wrapper so it composes with the parent's pointer-parallax transform. */}
          <div className="animate-float-up w-full" style={{ animationDuration: '6s' }}>
            {/* Slim live-status row (real-time clock kept, boot line removed) */}
            <motion.div variants={fadeUp} className="mb-6 flex items-center gap-2.5">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rim opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-rim" />
              </span>
              <span className="font-mono text-[11px] tabular-nums uppercase tracking-[0.28em] text-text/45">
                {clock ? `${clock} IST` : '—:—:—'}
              </span>
            </motion.div>

            {/* Nameplate — bespoke editorial wordmark (Fraunces), living gradient sheen.
                PERMANENT descender fix: no overflow-hidden anywhere on the name. Each
                line just fades + slides up, with leading-normal + a touch of pb so the
                "j" in Lovejeet and the italic "g" in Singh always render in full. */}
            <h1 className="relative select-none font-serif font-semibold leading-[1.12] tracking-[-0.03em] drop-shadow-[0_6px_50px_rgba(139,111,224,0.18)]">
              <motion.span
                variants={nameLine}
                className="block bg-gradient-to-r from-white via-[#c9d0e2] to-white bg-[length:200%_auto] bg-clip-text pb-[0.08em] pr-[0.1em] text-transparent text-[2.9rem] sm:text-[3.9rem] lg:text-[6.4rem] [animation:gradient-shift_7s_ease-in-out_infinite]"
              >
                {FIRST}
              </motion.span>
              {LAST && (
                <motion.span
                  variants={nameLine}
                  className="mt-[-0.05em] block bg-gradient-to-r from-[#a98fe6] via-[#d8c9ff] to-[#8b6fe0] bg-[length:200%_auto] bg-clip-text pb-[0.14em] pl-[0.5em] pr-[0.14em] italic text-transparent text-[2.9rem] sm:text-[3.9rem] lg:text-[6.4rem] [animation:gradient-shift_7s_ease-in-out_infinite_reverse]"
                >
                  {LAST}
                  <span className="not-italic text-rim">.</span>
                </motion.span>
              )}
            </h1>

            {/* Draw-in hairline */}
            <motion.div
              variants={lineDraw}
              style={{ transformOrigin: 'left' }}
              className="mt-6 h-px w-[min(22rem,80%)] bg-gradient-to-r from-rim/70 via-rim/25 to-transparent"
            />

            {/* Tagline — animated role rotator */}
            <motion.p
              variants={fadeUp}
              className="mt-6 flex items-baseline gap-2.5 text-2xl font-light text-text/85 sm:text-3xl"
            >
              <span className="translate-y-[-0.05em] font-mono text-lg text-rim/50">/</span>
              <RoleRotator />
            </motion.p>
            <motion.p variants={fadeUp} className="mt-3 max-w-md text-sm leading-relaxed text-text/50">
              Building AI agents, ML systems &amp; scalable software.
            </motion.p>

            {/* CTAs */}
            <motion.div variants={fadeUp} className="pointer-events-auto mt-11 flex flex-wrap items-center gap-4">
              <MagneticButton
                variant="primary"
                onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Explore the Work
              </MagneticButton>
              <MagneticButton
                variant="ghost"
                onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Get in Touch
              </MagneticButton>
            </motion.div>

            {/* Status chip */}
            <motion.div variants={fadeUp} className="mt-8 flex items-center gap-2.5">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/80" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-text/50">
                Open to opportunities
              </span>
            </motion.div>
          </div>
        </motion.div>

        {/* Spacer for the 3D moon/earth on the right */}
        <div className="hidden h-full md:block md:w-[45%] lg:w-[48%]" aria-hidden="true" />
      </div>

      {/* Animated scroll cue */}
      <motion.div
        aria-hidden
        style={{ x: hudX, y: hudY }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 1 }}
        className="pointer-events-none absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.4em] text-text/40">Scroll</span>
        <div className="relative h-10 w-px overflow-hidden bg-white/10">
          <motion.div
            className="absolute inset-x-0 top-0 h-3 bg-gradient-to-b from-rim-hi to-transparent"
            animate={reduce ? undefined : { y: [-12, 40] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>
      </motion.div>
    </motion.section>
  );
}
