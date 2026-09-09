'use client';

import { useEffect, useState, useRef } from 'react';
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
import { gsap, ScrollTrigger } from '@/lib/gsap-config';
import { useGSAP } from '@/hooks/useGSAP';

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
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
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

/**
 * StardustText — Hover over the name and particles scatter like stardust.
 * At rest: canvas is fully transparent, text shows through cleanly.
 * On hover: particles near cursor disperse with violet glow, then magnetically return.
 */
function StardustText({ text, className }: { text: string; className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const mouseRef = useRef({ x: -9999, y: -9999, active: false });
  const rafRef = useRef<number>(0);
  const initializedRef = useRef(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce || !containerRef.current || !canvasRef.current || !textRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const initParticles = () => {
      const textEl = textRef.current!;
      const rect = textEl.getBoundingClientRect();
      const containerRect = containerRef.current!.getBoundingClientRect();

      const dpr = Math.min(window.devicePixelRatio, 2);
      canvas.width = containerRect.width * dpr;
      canvas.height = containerRect.height * dpr;
      canvas.style.width = `${containerRect.width}px`;
      canvas.style.height = `${containerRect.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const computed = window.getComputedStyle(textEl);
      const fontSize = parseFloat(computed.fontSize);

      // Offscreen canvas to sample text pixel positions
      const offscreen = document.createElement('canvas');
      const offCtx = offscreen.getContext('2d', { willReadFrequently: true })!;
      offscreen.width = Math.ceil(rect.width * dpr);
      offscreen.height = Math.ceil(rect.height * dpr);
      offCtx.scale(dpr, dpr);
      offCtx.font = `${computed.fontStyle} ${computed.fontWeight} ${fontSize}px ${computed.fontFamily}`;
      offCtx.fillStyle = '#fff';
      offCtx.textBaseline = 'top';
      offCtx.fillText(text, 0, 0);

      const imageData = offCtx.getImageData(0, 0, offscreen.width, offscreen.height);
      const particles: Particle[] = [];
      // Sparse sampling — fewer particles = cleaner look + better perf
      const gap = Math.max(3, Math.round(fontSize / 12));
      const offsetX = rect.left - containerRect.left;
      const offsetY = rect.top - containerRect.top;

      for (let py = 0; py < offscreen.height; py += gap * dpr) {
        for (let px = 0; px < offscreen.width; px += gap * dpr) {
          const i = (py * offscreen.width + px) * 4;
          if (imageData.data[i + 3] > 128) {
            const x = px / dpr + offsetX;
            const y = py / dpr + offsetY;
            particles.push({
              x, y,
              originX: x, originY: y,
              vx: 0, vy: 0,
              size: Math.random() * 1.8 + 0.8,
              hue: 255 + Math.random() * 40, // violet range
            });
          }
        }
      }
      particlesRef.current = particles;
      initializedRef.current = true;
    };

    const animate = () => {
      if (!ctx) return;
      const { width, height } = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, width, height);

      const mouse = mouseRef.current;
      const particles = particlesRef.current;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Cursor repulsion
        if (mouse.active) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const distSq = dx * dx + dy * dy;
          const radius = 90;
          if (distSq < radius * radius) {
            const dist = Math.sqrt(distSq);
            const force = (radius - dist) / radius;
            const angle = Math.atan2(dy, dx);
            p.vx += Math.cos(angle) * force * 1.2;
            p.vy += Math.sin(angle) * force * 1.2;
            p.vx += (Math.random() - 0.5) * force * 0.6;
            p.vy += (Math.random() - 0.5) * force * 0.6;
          }
        }

        // Spring back to origin
        p.vx += (p.originX - p.x) * 0.045;
        p.vy += (p.originY - p.y) * 0.045;
        p.vx *= 0.9;
        p.vy *= 0.9;
        p.x += p.vx;
        p.y += p.vy;

        // Only draw if displaced — at rest the canvas stays transparent
        const displacement = Math.abs(p.x - p.originX) + Math.abs(p.y - p.originY);
        if (displacement < 0.5) continue; // Skip — particle is home

        // Alpha proportional to displacement (fades in as it scatters)
        const alpha = Math.min(displacement / 15, 1);
        const isLight = typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') === 'professional';

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = isLight
          ? `hsla(${p.hue}, 80%, 42%, ${alpha * 0.95})`
          : `hsla(${p.hue}, 65%, 78%, ${alpha * 0.9})`;
        ctx.fill();
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    const initTimeout = setTimeout(() => {
      initParticles();
      rafRef.current = requestAnimationFrame(animate);
    }, 1800);

    const onResize = () => { if (initializedRef.current) initParticles(); };
    window.addEventListener('resize', onResize);

    return () => {
      clearTimeout(initTimeout);
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', onResize);
    };
  }, [reduce, text]);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top, active: true };
  };

  return (
    <div
      ref={containerRef}
      className="relative inline-block pointer-events-auto cursor-default"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => { mouseRef.current.active = false; }}
    >
      <span ref={textRef} className={className}>{text}</span>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none"
        style={{ zIndex: 1 }}
        aria-hidden
      />
    </div>
  );
}

type Particle = {
  x: number; y: number;
  originX: number; originY: number;
  vx: number; vy: number;
  size: number; hue: number;
};

export default function Hero() {
  const reduce = useReducedMotion();
  const clock = useClock();
  
  const { scope, prefersReducedMotion } = useGSAP();
  const heroContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion || !heroContentRef.current) return;

    const ctx = gsap.context(() => {
      gsap.to(heroContentRef.current, {
        scrollTrigger: {
          trigger: '#home',
          start: 'top top',
          end: '80% top',
          scrub: 0.5,
        },
        opacity: 0,
        scale: 0.95,
        y: -30,
        ease: 'none',
      });
    }, scope);

    return () => ctx.revert();
  }, [prefersReducedMotion, scope]);

  // Pointer-driven parallax (layered depth). Spring-smoothed for weight.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 45, damping: 18, mass: 0.5 });
  const sy = useSpring(py, { stiffness: 45, damping: 18, mass: 0.5 });
  const nameX = useTransform(sx, (v) => v * 10);
  const nameY = useTransform(sy, (v) => v * 10);
  const hudX = useTransform(sx, (v) => v * 22);
  const hudY = useTransform(sy, (v) => v * 22);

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
      ref={scope}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="relative z-10 flex min-h-screen w-full flex-col justify-center pointer-events-none"
      onViewportEnter={() => {
        globalState.currentSection = 'hero';
      }}
      viewport={{ amount: 0.2, margin: '-150px' }}
    >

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
          <div ref={heroContentRef} className="animate-float-up w-full" style={{ animationDuration: '6s' }}>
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
                className="hero-name-first block bg-gradient-to-r from-white via-[#c9d0e2] to-white bg-[length:200%_auto] bg-clip-text pb-[0.08em] pr-[0.1em] text-transparent text-[2.9rem] sm:text-[3.9rem] lg:text-[6.4rem] [animation:gradient-shift_7s_ease-in-out_infinite]"
              >
                <StardustText text={FIRST} />
              </motion.span>
              {LAST && (
                <motion.span
                  variants={nameLine}
                  className="hero-name-last mt-[-0.05em] block bg-gradient-to-r from-[#a98fe6] via-[#d8c9ff] to-[#8b6fe0] bg-[length:200%_auto] bg-clip-text pb-[0.14em] pl-[0.5em] pr-[0.14em] italic text-transparent text-[2.9rem] sm:text-[3.9rem] lg:text-[6.4rem] [animation:gradient-shift_7s_ease-in-out_infinite_reverse]"
                >
                  <StardustText text={LAST} />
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
