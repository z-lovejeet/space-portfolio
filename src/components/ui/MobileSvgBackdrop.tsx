'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

type TapRipple = {
  id: number;
  x: number;
  y: number;
};

const MOBILE_CHAPTERS = [0.02, 0.16, 0.30, 0.44, 0.58, 0.72, 0.86, 0.96];
const ARC_PATH = 'M 338,-18 C 378,210 284,468 352,864';
const RAIL_X = 376;
const RAIL_TOP = 128;
const RAIL_BOTTOM = 744;

/**
 * MobileSvgBackdrop — Bespoke Interactive 2D Portrait Canvas (Mobile Viewports < 768px)
 *
 * Crafted strictly for portrait mobile displays:
 *  - High-contrast obsidian surface keeping Hero & Section typography completely unobstructed
 *  - Lower-right sculptural backlit crescent horizon & flowing parabolic orbital conic curve
 *  - Discreet right-gutter vertical progress bead & section ticks (never touches cards)
 *  - Interactive touch-tap ripples + smooth drag/scroll atmospheric shimmer (zero idle cost)
 */
export default function MobileSvgBackdrop() {
  const prefersReduced = useReducedMotion();
  const nextRippleId = useRef(0);
  const [ripples, setRipples] = useState<TapRipple[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);

  const { scrollYProgress } = useScroll();
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 52,
    damping: 22,
    mass: 0.8,
  });

  // Touch spotlight & subtle depth parallax (0 React re-renders during drag)
  const touchPctX = useMotionValue(78);
  const touchPctY = useMotionValue(68);
  const shiftRawX = useMotionValue(0);
  const shiftRawY = useMotionValue(0);

  const smoothPctX = useSpring(touchPctX, { stiffness: 80, damping: 24 });
  const smoothPctY = useSpring(touchPctY, { stiffness: 80, damping: 24 });
  const pxSpring = useSpring(shiftRawX, { stiffness: 45, damping: 22 });
  const pySpring = useSpring(shiftRawY, { stiffness: 45, damping: 22 });

  const crescentY = useTransform(smoothScroll, [0, 0.55, 1], [0, 26, -34]);
  const crescentScale = useTransform(smoothScroll, [0, 0.55, 1], [1, 1.04, 1.18]);
  const arcProgress = useTransform(smoothScroll, [0, 1], [0.08, 1]);
  const railBeadY = useTransform(smoothScroll, [0, 1], [RAIL_TOP, RAIL_BOTTOM]);
  const horizonGlowOp = useTransform(smoothScroll, [0.55, 0.85, 1], [0.15, 0.55, 0.85]);

  const combinedShiftX = useTransform(pxSpring, (v) => v * 0.45);
  const combinedShiftY = useTransform([crescentY, pySpring], (vals: number[]) => vals[0] + vals[1] * 0.45);

  const touchAurora = useMotionTemplate`radial-gradient(280px circle at ${smoothPctX}% ${smoothPctY}%, rgba(139, 111, 224, 0.16), transparent 72%)`;

  // Keep active chapter dot synced with scroll progress
  useEffect(() => {
    const syncStep = (p: number) => {
      let cur = 0;
      for (let i = 0; i < MOBILE_CHAPTERS.length; i++) {
        if (p >= MOBILE_CHAPTERS[i] - 0.04) cur = i;
      }
      setActiveIdx((prev) => (prev !== cur ? cur : prev));
    };
    syncStep(smoothScroll.get());
    const unsub = smoothScroll.on('change', syncStep);
    return () => unsub();
  }, [smoothScroll]);

  // Interactive tap ripples & smooth touch-drag light response on window
  useEffect(() => {
    if (prefersReduced) return;

    const toSvgCoords = (clientX: number, clientY: number) => {
      const vw = window.innerWidth || 390;
      const vh = window.innerHeight || 844;
      const scale = Math.max(vw / 390, vh / 844);
      const ox = (vw - 390 * scale) / 2;
      const oy = (vh - 844 * scale) / 2;
      return {
        x: (clientX - ox) / scale,
        y: (clientY - oy) / scale,
        nx: clientX / vw,
        ny: clientY / vh,
      };
    };

    const onPointerDown = (e: PointerEvent) => {
      const { x, y, nx, ny } = toSvgCoords(e.clientX, e.clientY);
      touchPctX.set(nx * 100);
      touchPctY.set(ny * 100);
      shiftRawX.set((nx - 0.5) * -14);
      shiftRawY.set((ny - 0.5) * -14);

      const id = ++nextRippleId.current;
      setRipples((prev) => [...prev.slice(-2), { id, x, y }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== id));
      }, 950);
    };

    const onPointerMove = (e: PointerEvent) => {
      const vw = window.innerWidth || 390;
      const vh = window.innerHeight || 844;
      const nx = e.clientX / vw;
      const ny = e.clientY / vh;
      touchPctX.set(nx * 100);
      touchPctY.set(ny * 100);
      shiftRawX.set((nx - 0.5) * -12);
      shiftRawY.set((ny - 0.5) * -12);
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [prefersReduced, touchPctX, touchPctY, shiftRawX, shiftRawY]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden bg-[#05060A] pointer-events-none select-none md:hidden"
    >
      {/* Subtle vertical atmospheric veil tuned for legibility behind mobile Hero left text */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 88% 12%, rgba(255,244,224,0.06) 0%, rgba(139,111,224,0.10) 28%, transparent 62%), radial-gradient(ellipse 80% 50% at 80% 82%, rgba(91,141,214,0.10), transparent 72%)',
        }}
      />

      {/* Interactive touch-tracking radial aurora */}
      {!prefersReduced && (
        <motion.div className="absolute inset-0" style={{ background: touchAurora }} />
      )}

      <svg
        className="h-full w-full object-cover"
        viewBox="0 0 390 844"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="mobCrescentFill" cx="80%" cy="22%" r="76%">
            <stop offset="0%" stopColor="#EEF2FF" stopOpacity="0.46" />
            <stop offset="28%" stopColor="#8B6FE0" stopOpacity="0.22" />
            <stop offset="65%" stopColor="#141C36" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#05060A" stopOpacity="0.96" />
          </radialGradient>

          <linearGradient id="mobCrescentRim" x1="88%" y1="10%" x2="20%" y2="85%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
            <stop offset="36%" stopColor="#B79BFF" stopOpacity="0.38" />
            <stop offset="72%" stopColor="#8B6FE0" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#05060A" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="mobArcGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#B79BFF" stopOpacity="0.18" />
            <stop offset="50%" stopColor="#B79BFF" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#8B6FE0" stopOpacity="0.14" />
          </linearGradient>

          <linearGradient id="mobHorizonGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#60A5FA" stopOpacity="0" />
            <stop offset="48%" stopColor="#B79BFF" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#60A5FA" stopOpacity="0" />
          </linearGradient>

          <filter id="mobFeather" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="16" />
          </filter>
        </defs>

        {/* Distant Atmospheric Twilight Horizon Curve (rises gently toward Contact) */}
        <motion.g style={{ opacity: prefersReduced ? 0.3 : horizonGlowOp }}>
          <path
            d="M -20,256 Q 195,212 410,256"
            stroke="url(#mobHorizonGrad)"
            strokeWidth="1.2"
            fill="none"
          />
        </motion.g>

        {/* Sculptural Lower-Right Minimalist Crescent Monolith */}
        <motion.g
          style={{
            x: prefersReduced ? 0 : combinedShiftX,
            y: prefersReduced ? 0 : combinedShiftY,
            scale: prefersReduced ? 1 : crescentScale,
            transformOrigin: '335px 735px',
          }}
        >
          <g transform="translate(335, 735)">
            {/* Subtle backlit shadow glow */}
            <circle cx="-18" cy="-24" r="215" fill="rgba(139,111,224,0.06)" filter="url(#mobFeather)" />
            {/* Precision outer orbit hairline */}
            <circle r="228" stroke="rgba(183,155,255,0.12)" strokeWidth="0.65" strokeDasharray="2 7" />
            {/* Crescent sphere body */}
            <circle r="176" fill="url(#mobCrescentFill)" />
            <circle r="176" stroke="url(#mobCrescentRim)" strokeWidth="1.4" />
            {/* Soft inner elevation hairline */}
            <path
              d="M -110,-96 A 142,142 0 0,1 124,-78"
              stroke="rgba(238,242,251,0.09)"
              strokeWidth="0.7"
              fill="none"
            />
          </g>
        </motion.g>

        {/* Sweeping Parabolic Trajectory Curve along Right Margin */}
        <path
          d={ARC_PATH}
          stroke="rgba(255,255,255,0.04)"
          strokeWidth="0.8"
          strokeDasharray="2 6"
          fill="none"
        />
        <motion.path
          d={ARC_PATH}
          stroke="url(#mobArcGrad)"
          strokeWidth="1.2"
          strokeLinecap="round"
          fill="none"
          style={{ pathLength: prefersReduced ? 1 : arcProgress }}
        />

        {/* Subtle Portrait Chapter Rail (Tucked strictly at x=376 clear of cards/copy) */}
        <g>
          <line
            x1={RAIL_X}
            y1={RAIL_TOP}
            x2={RAIL_X}
            y2={RAIL_BOTTOM}
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="0.75"
          />
          {MOBILE_CHAPTERS.map((frac, idx) => {
            const cy = RAIL_TOP + frac * (RAIL_BOTTOM - RAIL_TOP);
            const active = activeIdx === idx;
            return (
              <rect
                key={idx}
                x={RAIL_X - 1.75}
                y={cy - 1.75}
                width="3.5"
                height="3.5"
                transform={`rotate(45 ${RAIL_X} ${cy})`}
                fill={active ? '#B79BFF' : '#05060A'}
                stroke={active ? '#EEF2FB' : 'rgba(183,155,255,0.28)'}
                strokeWidth="0.75"
              />
            );
          })}
          {!prefersReduced && (
            <motion.circle
              cx={RAIL_X}
              cy={railBeadY}
              r={3.2}
              fill="#EEF2FB"
              opacity={0.85}
            />
          )}
        </g>

        {/* Touch-Tap Harmonic Ripples */}
        {!prefersReduced &&
          ripples.map((r) => (
            <motion.circle
              key={r.id}
              cx={r.x}
              cy={r.y}
              r={10}
              fill="none"
              stroke="#B79BFF"
              strokeWidth="0.9"
              initial={{ scale: 0.4, opacity: 0.45 }}
              animate={{ scale: 6.5, opacity: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: `${r.x}px ${r.y}px` }}
            />
          ))}
      </svg>
    </div>
  );
}
