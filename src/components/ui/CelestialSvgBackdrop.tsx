'use client';

import React, { useRef, useEffect, useState } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useMotionTemplate,
} from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface CelestialSvgBackdropProps {
  mode?: 'light' | 'dark';
  className?: string;
}

const WAYPOINTS = [
  { id: '00', sectionId: 'home', label: 'ORIGIN', frac: 0.02, fallbackThreshold: 0.0 },
  { id: '01', sectionId: 'about', label: 'SELF', frac: 0.155, fallbackThreshold: 0.08 },
  { id: '02', sectionId: 'projects', label: 'WORK', frac: 0.295, fallbackThreshold: 0.2 },
  { id: '03', sectionId: 'skills', label: 'SKILLS', frac: 0.435, fallbackThreshold: 0.35 },
  { id: '04', sectionId: 'education', label: 'PATH', frac: 0.575, fallbackThreshold: 0.5 },
  { id: '05', sectionId: 'hackathons', label: 'ARENA', frac: 0.715, fallbackThreshold: 0.64 },
  { id: '06', sectionId: 'achievements', label: 'HONORS', frac: 0.855, fallbackThreshold: 0.8 },
  { id: '07', sectionId: 'contact', label: 'UPLINK', frac: 0.98, fallbackThreshold: 0.92 },
] as const;

// Clean peripheral trajectory inside the right gutter SVG (viewBox 0 0 88 900)
const GUTTER_SPINE_D =
  'M 12,34 C 19,165 8,310 14,450 C 20,590 9,735 14,866';

const STAGE_W = 1600;
const STAGE_H = 900;
const MOON_CX = 1110;
const MOON_CY = 435;
const MOON_R = 176;

const CRATERS = [
  { x: 52, y: -62, r: 19, op: 0.42 },
  { x: 92, y: 14, r: 14, op: 0.36 },
  { x: 18, y: 74, r: 24, op: 0.34 },
  { x: -16, y: -22, r: 16, op: 0.28 },
  { x: 112, y: -38, r: 10, op: 0.38 },
  { x: 66, y: 98, r: 11, op: 0.3 },
];

/**
 * CelestialSvgBackdrop — Architectural 2D Space Observatory
 *
 * Designed as a crisp, moody 2D counterpart to the 3D scene:
 *  - Obsidian void with soft feathered solar corona & galactic glow (zero scattered dots)
 *  - Sculpted vector crescent Moon with blurred basalt maria, sunlit regolith micro-grain,
 *    terminator craters, crescent limb bloom, and gradient-faded Keplerian orbital planes
 *  - Cursor-reactive parallax, subtle grid reveal spotlight, and optical azimuth vernier
 *  - Viewport-locked right-gutter orbital trajectory tracking all 8 real portfolio sections
 */
export default function CelestialSvgBackdrop({
  mode = 'dark',
  className = '',
}: CelestialSvgBackdropProps) {
  const stageSvgRef = useRef<SVGSVGElement>(null);
  const spinePathRef = useRef<SVGPathElement>(null);
  const craftGroupRef = useRef<SVGGElement>(null);
  const craftHeadingRef = useRef<SVGGElement>(null);
  const moonSatRef = useRef<SVGGElement>(null);
  const vernierGroupRef = useRef<SVGGElement>(null);
  const thresholdsRef = useRef<number[]>(WAYPOINTS.map((w) => w.fallbackThreshold));

  const prefersReduced = useReducedMotion();
  const [isCompact, setIsCompact] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [spinePts, setSpinePts] = useState<{ x: number; y: number }[]>([
    { x: 12, y: 48 },
    { x: 15, y: 162 },
    { x: 11, y: 278 },
    { x: 13, y: 396 },
    { x: 16, y: 514 },
    { x: 15, y: 632 },
    { x: 11, y: 748 },
    { x: 14, y: 852 },
  ]);

  // Global scroll tracking
  const { scrollYProgress } = useScroll();
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 46,
    damping: 22,
    mass: 0.85,
    restDelta: 0.0001,
  });

  // Global pointer tracking (0 React re-renders during cursor movement)
  const ptrPctX = useMotionValue(72);
  const ptrPctY = useMotionValue(46);
  const parallaxRawX = useMotionValue(0);
  const parallaxRawY = useMotionValue(0);

  const smoothPctX = useSpring(ptrPctX, { stiffness: 95, damping: 24 });
  const smoothPctY = useSpring(ptrPctY, { stiffness: 95, damping: 24 });
  const pxSpring = useSpring(parallaxRawX, { stiffness: 42, damping: 20 });
  const pySpring = useSpring(parallaxRawY, { stiffness: 42, damping: 20 });

  useEffect(() => {
    const syncViewport = () => {
      setIsCompact(window.innerWidth < 1024);
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const measured = WAYPOINTS.map((wp, i) => {
        if (i === 0) return 0;
        const el = document.getElementById(wp.sectionId);
        if (!el) return wp.fallbackThreshold;
        const top = el.getBoundingClientRect().top + window.scrollY;
        const triggerY = Math.max(0, top - window.innerHeight * 0.42);
        return Math.min(0.97, triggerY / maxScroll);
      });
      thresholdsRef.current = measured;
    };

    syncViewport();
    const timer = window.setTimeout(syncViewport, 450);
    window.addEventListener('resize', syncViewport);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', syncViewport);
    };
  }, []);

  // --- Choreographed Scroll Journey ---
  // Desktop: Moon anchors right in Hero, softens slightly through dense text/cards, settles gently along bottom at Contact
  const moonTranslateX = useTransform(
    smoothScroll,
    [0, 0.5, 1],
    isCompact ? [0, -10, -25] : [0, 35, -310]
  );
  const moonTranslateY = useTransform(
    smoothScroll,
    [0, 0.5, 1],
    isCompact ? [0, 40, 120] : [0, 50, 390]
  );
  const moonScale = useTransform(
    smoothScroll,
    [0, 0.5, 1],
    isCompact ? [0.76, 0.82, 0.92] : [1, 1.05, 1.48]
  );
  const moonSpinAngle = useTransform(smoothScroll, [0, 1], [0, -28]);
  const moonStageOpacity = useTransform(
    smoothScroll,
    [0, 0.25, 0.72, 1],
    isCompact ? [0.48, 0.34, 0.32, 0.42] : [1, 0.68, 0.62, 0.78]
  );

  // Fade orbital ring highlight slightly over dense middle headings (`MISSIONS`, `Education`), keep crisp in Hero & Uplink
  const ringPlaneOpacity = useTransform(
    smoothScroll,
    [0, 0.22, 0.55, 0.82, 1],
    isCompact ? [0.35, 0.2, 0.2, 0.2, 0.25] : [0.95, 0.45, 0.38, 0.45, 0.7]
  );
  const orbitTilt = useTransform(smoothScroll, [0, 1], [-22, 12]);
  const ringRotateOuter = useTransform(smoothScroll, [0, 1], [0, -72]);

  // Distant Earthrise crescent in upper-center open gap at Contact (desktop only — avoids overlapping mobile text)
  const earthOpacity = useTransform(
    smoothScroll,
    [0.62, 0.82, 1],
    isCompact ? [0, 0, 0] : [0, 0.45, 0.72]
  );
  const earthY = useTransform(smoothScroll, [0.6, 1], [90, 0]);
  const earthScale = useTransform(smoothScroll, [0.6, 1], [0.78, 1]);

  // Cursor Parallax Layers
  const bgShiftX = useTransform(pxSpring, (v) => v * -0.35);
  const bgShiftY = useTransform(pySpring, (v) => v * -0.35);
  const moonParallaxX = useTransform(pxSpring, (v) => v * 0.65);
  const moonParallaxY = useTransform(pySpring, (v) => v * 0.65);
  const earthParallaxX = useTransform(pxSpring, (v) => v * 0.3);
  const ringTiltFromMouse = useTransform(pxSpring, [-18, 18], [-4.5, 4.5]);

  const moonFinalX = useTransform([moonTranslateX, moonParallaxX], (vals: number[]) => vals[0] + vals[1]);
  const moonFinalY = useTransform([moonTranslateY, moonParallaxY], (vals: number[]) => vals[0] + vals[1]);
  const combinedOrbitTilt = useTransform(
    [orbitTilt, ringTiltFromMouse],
    (vals: number[]) => vals[0] + vals[1]
  );

  // Shortest-path silky angular tracking for Moon optical vernier ("antenna")
  // Accounts for real scrolled+parallaxed Moon center and eliminates +/-180deg flip jumps
  useEffect(() => {
    if (prefersReduced) return;

    let currentAngle = -35;
    let targetAngle = -35;
    let lastClientX = window.innerWidth * 0.72;
    let lastClientY = window.innerHeight * 0.46;
    let rafId: number | null = null;
    let lastTs = performance.now();

    const computeTargetAngle = (clientX: number, clientY: number) => {
      const svgRect = stageSvgRef.current?.getBoundingClientRect();
      const vw = svgRect?.width || window.innerWidth || 1;
      const vh = svgRect?.height || window.innerHeight || 1;
      const left = svgRect?.left ?? 0;
      const top = svgRect?.top ?? 0;
      const scale = Math.max(vw / STAGE_W, vh / STAGE_H);
      const offsetX = (vw - STAGE_W * scale) / 2;
      const offsetY = (vh - STAGE_H * scale) / 2;
      const svgX = (clientX - left - offsetX) / scale;
      const svgY = (clientY - top - offsetY) / scale;

      const curMoonX = MOON_CX + moonFinalX.get();
      const curMoonY = MOON_CY + moonFinalY.get();
      const rawDeg = Math.atan2(svgY - curMoonY, svgX - curMoonX) * (180 / Math.PI);

      // Wrap along the shortest circular arc so crossing left (-180 / +180) never reverses spin
      const shortestDelta = ((((rawDeg - targetAngle) % 360) + 540) % 360) - 180;
      targetAngle += shortestDelta;
    };

    const startAngularRaf = () => {
      if (rafId !== null) return;
      lastTs = performance.now();

      const tick = (now: number) => {
        const dt = Math.min(0.05, Math.max(0.004, (now - lastTs) / 1000));
        lastTs = now;

        const diff = targetAngle - currentAngle;
        currentAngle += diff * (1 - Math.exp(-dt * 14));

        if (vernierGroupRef.current) {
          vernierGroupRef.current.setAttribute(
            'transform',
            `rotate(${currentAngle.toFixed(3)})`
          );
        }

        if (Math.abs(targetAngle - currentAngle) > 0.04) {
          rafId = requestAnimationFrame(tick);
        } else {
          currentAngle = targetAngle;
          if (vernierGroupRef.current) {
            vernierGroupRef.current.setAttribute(
              'transform',
              `rotate(${currentAngle.toFixed(3)})`
            );
          }
          rafId = null;
        }
      };

      rafId = requestAnimationFrame(tick);
    };

    const handlePointerMove = (e: PointerEvent) => {
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      const nx = e.clientX / vw;
      const ny = e.clientY / vh;

      ptrPctX.set(nx * 100);
      ptrPctY.set(ny * 100);
      parallaxRawX.set((nx - 0.5) * 34);
      parallaxRawY.set((ny - 0.5) * 26);

      computeTargetAngle(e.clientX, e.clientY);
      startAngularRaf();
    };

    const unsubX = moonFinalX.on('change', () => {
      computeTargetAngle(lastClientX, lastClientY);
      startAngularRaf();
    });
    const unsubY = moonFinalY.on('change', () => {
      computeTargetAngle(lastClientX, lastClientY);
      startAngularRaf();
    });

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      unsubX();
      unsubY();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [prefersReduced, ptrPctX, ptrPctY, parallaxRawX, parallaxRawY, moonFinalX, moonFinalY]);

  // Spine path progress
  const spineLength = useTransform(smoothScroll, [0, 1], [0.025, 1]);

  // Interactive cursor spotlight revealing architectural coordinate lattice
  const gridRevealMask = useMotionTemplate`radial-gradient(420px circle at ${smoothPctX}% ${smoothPctY}%, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.22) 48%, rgba(255,255,255,0.03) 82%)`;
  const cursorBeam = useMotionTemplate`radial-gradient(500px circle at ${smoothPctX}% ${smoothPctY}%, ${
    mode === 'light' ? 'rgba(99, 102, 241, 0.11)' : 'rgba(139, 111, 224, 0.15)'
  }, transparent 72%)`;

  const isLight = mode === 'light';
  const s = isLight
    ? {
        bg: '#F8F9FD',
        gridLine: 'rgba(15, 23, 42, 0.065)',
        accent: '#6366F1',
        accentSoft: '#8B5CF6',
        rimStroke: 'rgba(99, 102, 241, 0.62)',
        mutedStroke: 'rgba(15, 23, 42, 0.18)',
        faintStroke: 'rgba(15, 23, 42, 0.075)',
        textPrimary: '#0F172A',
        textDim: 'rgba(71, 85, 105, 0.78)',
        moonLit: '#E2E8F0',
        moonMid: '#64748B',
        moonDark: '#0F172A',
        earthLit: '#3B82F6',
        coreDot: '#0F172A',
      }
    : {
        bg: '#05060A',
        gridLine: 'rgba(238, 242, 251, 0.055)',
        accent: '#B79BFF',
        accentSoft: '#8B6FE0',
        rimStroke: 'rgba(183, 155, 255, 0.65)',
        mutedStroke: 'rgba(234, 242, 255, 0.18)',
        faintStroke: 'rgba(255, 255, 255, 0.065)',
        textPrimary: '#EEF2FB',
        textDim: 'rgba(234, 242, 255, 0.56)',
        moonLit: '#F3F6FF',
        moonMid: '#242D49',
        moonDark: '#05060A',
        earthLit: '#60A5FA',
        coreDot: '#FFFFFF',
      };

  // Synchronize probe travel & active milestone cleanly without React thrashing
  useEffect(() => {
    const path = spinePathRef.current;
    if (!path) return;

    let totalLen = 840;
    try {
      totalLen = path.getTotalLength() || 840;
      const pts = WAYPOINTS.map((wp) => {
        const pt = path.getPointAtLength(wp.frac * totalLen);
        return { x: pt.x, y: pt.y };
      });
      setSpinePts(pts);
    } catch {
      totalLen = 840;
    }

    const syncMotion = (progress: number) => {
      const p = Math.max(0.02, Math.min(0.98, progress));

      if (path) {
        const dist = p * totalLen;
        const pt = path.getPointAtLength(dist);
        const ahead = path.getPointAtLength(Math.min(dist + 4, totalLen));
        const angle = Math.atan2(ahead.y - pt.y, ahead.x - pt.x) * (180 / Math.PI);

        if (craftGroupRef.current) {
          craftGroupRef.current.setAttribute('transform', `translate(${pt.x}, ${pt.y})`);
        }
        if (craftHeadingRef.current) {
          craftHeadingRef.current.setAttribute('transform', `rotate(${angle + 90})`);
        }
      }

      if (moonSatRef.current) {
        // Keep probe biased nicely across the outer sunlit quadrant on Hero
        const theta = p * Math.PI * 1.8 - 0.55;
        moonSatRef.current.setAttribute(
          'transform',
          `translate(${Math.cos(theta) * 280}, ${Math.sin(theta) * 82})`
        );
      }

      const th = thresholdsRef.current;
      let cur = 0;
      for (let i = 0; i < th.length; i++) {
        if (progress >= th[i]) cur = i;
      }
      setActiveIdx((prev) => (prev !== cur ? cur : prev));
    };

    syncMotion(smoothScroll.get());
    const unsub = smoothScroll.on('change', syncMotion);
    return () => unsub();
  }, [smoothScroll]);

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none transition-colors duration-700 ${className}`}
      style={{ backgroundColor: s.bg }}
    >
      {/* Layer 0: Deep Nebula & Warm Top-Right Solar Grazing Corona */}
      <motion.div
        className="absolute -inset-12 pointer-events-none"
        style={
          prefersReduced
            ? {
                background: isLight
                  ? 'radial-gradient(ellipse 58% 52% at 74% 44%, rgba(99,102,241,0.09), transparent 72%)'
                  : 'radial-gradient(circle at 88% 12%, rgba(255,244,224,0.07) 0%, rgba(139,111,224,0.09) 24%, transparent 56%), radial-gradient(ellipse 68% 42% at 62% 52%, rgba(91,141,214,0.09), transparent 74%), radial-gradient(ellipse 50% 45% at 22% 84%, rgba(139,111,224,0.06), transparent 72%)',
              }
            : {
                x: bgShiftX,
                y: bgShiftY,
                background: isLight
                  ? 'radial-gradient(ellipse 58% 52% at 74% 44%, rgba(99,102,241,0.09), transparent 72%)'
                  : 'radial-gradient(circle at 88% 12%, rgba(255,244,224,0.07) 0%, rgba(139,111,224,0.09) 24%, transparent 56%), radial-gradient(ellipse 68% 42% at 62% 52%, rgba(91,141,214,0.09), transparent 74%), radial-gradient(ellipse 50% 45% at 22% 84%, rgba(139,111,224,0.06), transparent 72%)',
              }
        }
      />

      {/* Layer 1: Architectural Drafting Grid Revealed Softly ONLY by Cursor Spotlight (Zero Dots) */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(to right, ${s.gridLine} 1px, transparent 1px), linear-gradient(to bottom, ${s.gridLine} 1px, transparent 1px)`,
          backgroundSize: '112px 112px',
          maskImage: prefersReduced ? undefined : gridRevealMask,
          WebkitMaskImage: prefersReduced ? undefined : gridRevealMask,
          opacity: prefersReduced ? 0.25 : 1,
        }}
      />

      {!prefersReduced && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ background: cursorBeam }}
        />
      )}

      {/* Layer 2: Sculptural Celestial Observatory SVG */}
      <svg
        ref={stageSvgRef}
        className="w-full h-full object-cover"
        viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          {/* Galactic diagonal glow belt */}
          <linearGradient id="milkyBandGrad2" x1="15%" y1="5%" x2="88%" y2="95%">
            <stop offset="0%" stopColor={s.accentSoft} stopOpacity="0" />
            <stop offset="38%" stopColor="#5B8DD6" stopOpacity="0.055" />
            <stop offset="56%" stopColor={s.accent} stopOpacity="0.065" />
            <stop offset="100%" stopColor={s.accentSoft} stopOpacity="0" />
          </linearGradient>

          {/* Off-screen top-right sunlight corona */}
          <radialGradient id="sunCoronaGrad2" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF5E1" stopOpacity="0.24" />
            <stop offset="28%" stopColor={s.accent} stopOpacity="0.1" />
            <stop offset="68%" stopColor="#5B8DD6" stopOpacity="0.03" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>

          {/* Dramatic Lunar Crescent Eclipse Shader (High-contrast backlit obsidian vs luminous crescent) */}
          <radialGradient id="moonBodyShader2" cx="84%" cy="18%" r="74%" fx="88%" fy="14%">
            <stop offset="0%" stopColor={s.moonLit} stopOpacity="0.98" />
            <stop offset="22%" stopColor="#B8C4E0" stopOpacity="0.62" />
            <stop offset="48%" stopColor={s.moonMid} stopOpacity="0.48" />
            <stop offset="76%" stopColor="#090C18" stopOpacity="0.96" />
            <stop offset="100%" stopColor={s.moonDark} stopOpacity="1" />
          </radialGradient>

          {/* Soft lunar corona halo behind sunlit upper-right limb */}
          <radialGradient id="moonBacklitHalo" cx="78%" cy="22%" r="60%">
            <stop offset="0%" stopColor="#C4B5FD" stopOpacity="0.22" />
            <stop offset="48%" stopColor={s.accentSoft} stopOpacity="0.07" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>

          {/* Razor sunlit crescent rim stroke */}
          <linearGradient id="moonRimArc2" x1="92%" y1="8%" x2="18%" y2="82%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
            <stop offset="26%" stopColor="#DDD6FE" stopOpacity="0.72" />
            <stop offset="52%" stopColor={s.accentSoft} stopOpacity="0.14" />
            <stop offset="78%" stopColor={s.bg} stopOpacity="0" />
          </linearGradient>

          {/* Gradient-faded orbital ring stroke so rings melt naturally into the night side */}
          <linearGradient id="orbitFadeGrad" x1="88%" y1="12%" x2="12%" y2="88%">
            <stop offset="0%" stopColor={s.accent} stopOpacity="0.58" />
            <stop offset="42%" stopColor={s.mutedStroke} stopOpacity="0.28" />
            <stop offset="100%" stopColor={s.bg} stopOpacity="0.03" />
          </linearGradient>

          {/* Gradient masking grain & crater relief so ONLY the sunlit crescent carries geological texture */}
          <linearGradient id="crescentReliefMaskGrad" x1="90%" y1="10%" x2="25%" y2="78%">
            <stop offset="0%" stopColor="white" stopOpacity="0.92" />
            <stop offset="42%" stopColor="white" stopOpacity="0.45" />
            <stop offset="68%" stopColor="white" stopOpacity="0.06" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <mask id="crescentReliefMask">
            <circle cx="0" cy="0" r={MOON_R} fill="url(#crescentReliefMaskGrad)" />
          </mask>

          {/* Feathered organic basalt maria filter — completely removes cartoon flat vector shapes */}
          <filter id="mariaFeather" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="22" />
          </filter>

          {/* Subtle regolith mineral stone micro-texture (zero colorful noise) */}
          <filter id="regolithStone" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.52" numOctaves="3" seed="17" result="noise" />
            <feColorMatrix type="saturate" values="0" in="noise" result="gray" />
            <feComponentTransfer in="gray">
              <feFuncA type="linear" slope="0.16" />
            </feComponentTransfer>
          </filter>

          {/* Soft atmospheric rim glow */}
          <filter id="rimBloom" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="6.5" />
          </filter>

          {/* Distant sapphire Earthrise atmospheric shaders */}
          <radialGradient id="earthBodyShader2" cx="76%" cy="24%" r="72%">
            <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.92" />
            <stop offset="28%" stopColor={s.earthLit} stopOpacity="0.72" />
            <stop offset="60%" stopColor="#172554" stopOpacity="0.58" />
            <stop offset="100%" stopColor={s.bg} stopOpacity="0.98" />
          </radialGradient>
          <linearGradient id="earthRimGrad2" x1="88%" y1="12%" x2="22%" y2="82%">
            <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.88" />
            <stop offset="42%" stopColor={s.accent} stopOpacity="0.28" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </linearGradient>
          <filter id="earthCloudBlur" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="9" />
          </filter>

          <clipPath id="moonClip2">
            <circle cx="0" cy="0" r={MOON_R} />
          </clipPath>
          <clipPath id="earthClip2">
            <circle cx="0" cy="0" r="70" />
          </clipPath>
        </defs>

        {/* Galactic Light Band + Top-Right Solar Corona */}
        <g opacity={isLight ? 0.4 : 1}>
          <ellipse
            cx="920"
            cy="460"
            rx="980"
            ry="190"
            transform="rotate(-24 920 460)"
            fill="url(#milkyBandGrad2)"
          />
          <g transform="translate(1480, 72)">
            <circle r="380" fill="url(#sunCoronaGrad2)" />
          </g>
        </g>

        {/* Distant Earthrise Horizon (Emerges cleanly in upper-center open gap at Contact) */}
        <motion.g
          style={{
            opacity: prefersReduced ? 0 : earthOpacity,
            y: prefersReduced ? 0 : earthY,
            scale: prefersReduced ? 1 : earthScale,
            x: prefersReduced ? 0 : earthParallaxX,
            transformOrigin: '615px 185px',
          }}
        >
          <g transform="translate(615, 185)">
            <circle r="86" fill="none" stroke={s.faintStroke} strokeWidth="0.65" />
            <g clipPath="url(#earthClip2)">
              <circle cx="0" cy="0" r="70" fill="url(#earthBodyShader2)" />
              <g filter="url(#earthCloudBlur)" opacity="0.32">
                <ellipse cx="26" cy="-22" rx="34" ry="11" transform="rotate(-18 26 -22)" fill="#FFFFFF" />
                <ellipse cx="38" cy="18" rx="28" ry="8" transform="rotate(-12 38 18)" fill="#E0F2FE" />
              </g>
            </g>
            <circle cx="0" cy="0" r="70" fill="none" stroke="url(#earthRimGrad2)" strokeWidth="1.8" />
          </g>
        </motion.g>

        {/* Heroic Sculptural 2D Lunar Crescent Observatory */}
        <motion.g
          style={{
            opacity: prefersReduced ? (isCompact ? 0.45 : 1) : moonStageOpacity,
            x: prefersReduced ? (isCompact ? 95 : 0) : moonFinalX,
            y: prefersReduced ? (isCompact ? 110 : 0) : moonFinalY,
            scale: prefersReduced ? (isCompact ? 0.78 : 1) : moonScale,
            transformOrigin: `${MOON_CX}px ${MOON_CY}px`,
          }}
        >
          <g transform={`translate(${MOON_CX}, ${MOON_CY})`}>
            {/* Subtle Atmospheric Crescent Bloom */}
            <circle cx="38" cy="-38" r={MOON_R + 55} fill="url(#moonBacklitHalo)" />

            {/* Outer Graduated Astrometric Reticle Ring */}
            <motion.g
              style={{
                rotate: prefersReduced ? 0 : ringRotateOuter,
                opacity: prefersReduced ? 0.4 : ringPlaneOpacity,
              }}
            >
              <circle r="276" fill="none" stroke="url(#orbitFadeGrad)" strokeWidth="0.7" />
              {Array.from({ length: 36 }).map((_, i) => {
                const rad = (i * 10 * Math.PI) / 180;
                const major = i % 3 === 0;
                const r1 = major ? 262 : 268;
                const r2 = 276;
                return (
                  <line
                    key={i}
                    x1={Math.cos(rad) * r1}
                    y1={Math.sin(rad) * r1}
                    x2={Math.cos(rad) * r2}
                    y2={Math.sin(rad) * r2}
                    stroke={major ? s.rimStroke : s.mutedStroke}
                    strokeWidth={major ? '0.85' : '0.45'}
                    opacity={major ? 0.55 : 0.35}
                  />
                );
              })}
            </motion.g>

            {/* Refined Optical Sighting Vernier Arc (Tracks Cursor Bearing Smoothly via Shortest Path) */}
            {!isCompact && (
              <motion.g
                style={{
                  opacity: prefersReduced ? 0.35 : ringPlaneOpacity,
                }}
              >
                <g ref={vernierGroupRef} transform="rotate(-35)">
                  <path
                    d="M 271,-48 A 276,276 0 0,1 271,48"
                    fill="none"
                    stroke={s.accent}
                    strokeWidth="1.1"
                    strokeLinecap="round"
                    opacity="0.72"
                  />
                  <line x1="276" y1="0" x2="290" y2="0" stroke={s.accent} strokeWidth="1.25" strokeLinecap="round" />
                  <circle cx="292" cy="0" r="1.4" fill={s.coreDot} opacity="0.85" />
                  <line x1="266" y1="-21" x2="275" y2="-22" stroke={s.rimStroke} strokeWidth="0.75" />
                  <line x1="266" y1="21" x2="275" y2="22" stroke={s.rimStroke} strokeWidth="0.75" />
                </g>
              </motion.g>
            )}

            {/* Lunar Sphere: Feathered Basalt Maria + Sunlit Regolith Relief + Terminator Craters */}
            <motion.g style={{ rotate: prefersReduced ? 0 : moonSpinAngle }}>
              <g clipPath="url(#moonClip2)">
                {/* Dark Obsidian Body Shader */}
                <circle cx="0" cy="0" r={MOON_R} fill="url(#moonBodyShader2)" />

                {/* Feathered Organic Maria (Blurred so shades melt into spherical shading) */}
                <g filter="url(#mariaFeather)" opacity="0.65">
                  <path
                    d="M -38,-132 C 18,-146 68,-110 82,-64 C 98,-18 58,28 18,36 C -26,44 -70,8 -84,-42 C -96,-88 -78,-122 -38,-132 Z"
                    fill="#090D1C"
                  />
                  <path
                    d="M 42,-16 C 88,-24 134,14 128,68 C 122,110 74,136 28,124 C -10,114 -16,58 2,24 Z"
                    fill="#0B1022"
                  />
                  <ellipse cx="-65" cy="65" rx="68" ry="52" fill="#04050B" />
                </g>

                {/* Terminator Relief Layer (Fine mineral stone grain + crater bowls masked to sunlit side) */}
                <g mask="url(#crescentReliefMask)">
                  <rect
                    x={-MOON_R}
                    y={-MOON_R}
                    width={MOON_R * 2}
                    height={MOON_R * 2}
                    filter="url(#regolithStone)"
                  />
                  {CRATERS.map((c, idx) => (
                    <g key={idx} transform={`translate(${c.x}, ${c.y})`} opacity={c.op}>
                      <circle r={c.r} fill="rgba(5, 6, 14, 0.32)" />
                      <path
                        d={`M ${-c.r * 0.72},${-c.r * 0.72} A ${c.r},${c.r} 0 0,1 ${c.r * 0.72},${c.r * 0.72}`}
                        fill="none"
                        stroke="rgba(255, 255, 255, 0.24)"
                        strokeWidth="0.7"
                      />
                      <path
                        d={`M ${c.r * 0.72},${c.r * 0.72} A ${c.r},${c.r} 0 0,1 ${-c.r * 0.72},${-c.r * 0.72}`}
                        fill="none"
                        stroke="rgba(4, 5, 10, 0.78)"
                        strokeWidth="1.05"
                      />
                    </g>
                  ))}
                  {/* Subtle astronomical meridian engraved lines */}
                  <ellipse
                    cx="0"
                    cy="0"
                    rx="92"
                    ry={MOON_R}
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="0.55"
                  />
                  <path
                    d={`M -${MOON_R},-34 Q 0,-10 ${MOON_R},-34 M -${MOON_R},42 Q 0,66 ${MOON_R},42`}
                    fill="none"
                    stroke="rgba(255,255,255,0.07)"
                    strokeWidth="0.55"
                  />
                </g>
              </g>

              {/* Soft Rim Bloom + Razor Illuminated Limb */}
              <circle
                cx="0"
                cy="0"
                r={MOON_R}
                fill="none"
                stroke="url(#moonRimArc2)"
                strokeWidth="3.2"
                opacity="0.32"
                filter="url(#rimBloom)"
              />
              <circle
                cx="0"
                cy="0"
                r={MOON_R}
                fill="none"
                stroke="url(#moonRimArc2)"
                strokeWidth="1.6"
              />
            </motion.g>

            {/* Inclined Keplerian Orbital Plane (Hidden on mobile to keep copy clean) */}
            {!isCompact && (
              <motion.g
                style={{
                  rotate: prefersReduced ? -22 : combinedOrbitTilt,
                  opacity: prefersReduced ? 0.5 : ringPlaneOpacity,
                }}
              >
                <ellipse
                  rx="280"
                  ry="82"
                  fill="none"
                  stroke="url(#orbitFadeGrad)"
                  strokeWidth="0.85"
                />
                <ellipse
                  rx="280"
                  ry="82"
                  fill="none"
                  stroke={s.rimStroke}
                  strokeWidth="1.2"
                  strokeDasharray="140 1100"
                  strokeLinecap="round"
                  opacity="0.7"
                />
                {/* Restrained micro-satellite explorer */}
                <g ref={moonSatRef} transform="translate(280, 0)">
                  <circle r="4.5" fill="none" stroke={s.rimStroke} strokeWidth="0.65" opacity="0.75" />
                  <circle r="1.6" fill={s.coreDot} />
                </g>
              </motion.g>
            )}
          </g>
        </motion.g>
      </svg>

      {/* Layer 3: Viewport-Locked Right-Gutter Trajectory Spine (All 8 Chapters Visible, Clear of Form & Content) */}
      <svg
        className="hidden lg:block fixed right-1.5 xl:right-2 top-[13vh] bottom-[10vh] w-[40px] min-[1380px]:w-[88px] h-[77vh] pointer-events-none"
        viewBox="0 0 88 900"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="spineProgressGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={s.accentSoft} stopOpacity="0.25" />
            <stop offset="50%" stopColor={s.accent} stopOpacity="0.92" />
            <stop offset="100%" stopColor={s.accentSoft} stopOpacity="0.3" />
          </linearGradient>
        </defs>

        {/* Ghost Full Trajectory */}
        <path
          d={GUTTER_SPINE_D}
          fill="none"
          stroke={s.faintStroke}
          strokeWidth="1"
          strokeDasharray="2 6"
        />

        {/* Illuminated Traversed Orbital Arc */}
        <motion.path
          ref={spinePathRef}
          d={GUTTER_SPINE_D}
          fill="none"
          stroke="url(#spineProgressGrad)"
          strokeWidth="1.5"
          strokeLinecap="round"
          style={{ pathLength: prefersReduced ? 1 : spineLength }}
        />

        {/* Minimal Precision Capstone Nodes + All 8 Portfolio Chapters */}
        {WAYPOINTS.map((wp, idx) => {
          const pt = spinePts[idx];
          if (!pt) return null;
          const isActive = activeIdx === idx;
          const isPassed = activeIdx > idx;
          const isEndpoint = idx === 0 || idx === WAYPOINTS.length - 1;

          return (
            <g key={wp.id} transform={`translate(${pt.x}, ${pt.y})`}>
              {isActive && (
                <motion.circle
                  r={8}
                  fill="none"
                  stroke={s.accent}
                  strokeWidth="0.75"
                  initial={{ scale: 0.82, opacity: 0.2 }}
                  animate={
                    prefersReduced
                      ? { scale: 1, opacity: 0.28 }
                      : { scale: [0.85, 1.32, 0.85], opacity: [0.16, 0.38, 0.16] }
                  }
                  transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                />
              )}

              {isEndpoint ? (
                <g>
                  <circle
                    r="5"
                    fill={s.bg}
                    stroke={isActive ? s.accent : s.mutedStroke}
                    strokeWidth="0.9"
                  />
                  <circle
                    r="1.9"
                    fill={isActive ? s.accent : isPassed ? s.accentSoft : s.mutedStroke}
                  />
                </g>
              ) : (
                <rect
                  x="-2.8"
                  y="-2.8"
                  width="5.6"
                  height="5.6"
                  transform="rotate(45)"
                  fill={isActive ? s.accent : isPassed ? s.accentSoft : s.bg}
                  stroke={isActive || isPassed ? s.accent : s.mutedStroke}
                  strokeWidth="0.85"
                />
              )}

              <text
                x="11"
                y="3"
                fill={isActive ? s.textPrimary : isPassed ? s.accent : s.textDim}
                fontSize="7.6"
                fontWeight={isActive ? '600' : '400'}
                fontFamily="ui-monospace, monospace"
                letterSpacing="0.1em"
                opacity={isActive ? 0.98 : isPassed ? 0.72 : 0.48}
              >
                <tspan>{wp.id}</tspan>
                <tspan className="hidden min-[1380px]:inline"> {wp.label}</tspan>
              </text>
            </g>
          );
        })}

        {/* Sleek Orbital Telemetry Delta Craft */}
        <g ref={craftGroupRef} transform="translate(12, 34)">
          <motion.circle
            r={9}
            fill="none"
            stroke={s.accent}
            strokeWidth="0.7"
            initial={{ scale: 0.9, opacity: 0.12 }}
            animate={
              prefersReduced
                ? { scale: 1, opacity: 0.22 }
                : { scale: [0.9, 1.38, 0.9], opacity: [0.1, 0.28, 0.1] }
            }
            transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <g ref={craftHeadingRef}>
            <line
              x1="0"
              y1="3"
              x2="0"
              y2="11"
              stroke={s.accentSoft}
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.75"
            />
            <path
              d="M 0,-6.5 L 3.8,2.5 L 0,0.8 L -3.8,2.5 Z"
              fill={s.accent}
              stroke={s.coreDot}
              strokeWidth="0.6"
            />
          </g>
          <circle r="1.4" fill={s.coreDot} />
        </g>
      </svg>
    </div>
  );
}
