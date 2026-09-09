'use client';

import React, { useRef, useEffect, useState } from 'react';
import { motion, useScroll, useTransform, useSpring, useMotionValue } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface CelestialSvgBackdropProps {
  /**
   * Theme mode:
   * - 'light': Professional/Executive mode (Lunar porcelain, deep indigo & technical slate strokes)
   * - 'dark': Cosmic mode (Void black, bioluminescent violet & electric cyan strokes)
   */
  mode?: 'light' | 'dark';
  className?: string;
}

/**
 * CelestialSvgBackdrop
 * 
 * An architectural, mathematical space cartography vector engine.
 * Designed as a high-performance, non-WebGL replacement for the 3D scene.
 * 
 * Core Systems:
 * 1. Multi-Ring Celestial Astrolabe (differential scroll-driven gear rotation)
 * 2. Keplerian Elliptical Trajectories with Apogee/Perigee indicators
 * 3. Scroll-Scrubbed Interplanetary Flight Path (progressively draws with scroll)
 * 4. Astrometric Constellation Polygons with coordinate crosshairs
 * 5. Precision Aerospace HUD telemetry (azimuth, declination, epoch scales)
 * 6. Spring-smoothed mouse parallax depth
 */
export interface Waypoint {
  index: string;
  label: string;
  sub: string;
  target: string;
  fraction: number;
  threshold: number;
  fallback: { x: number; y: number };
  align: 'left' | 'right';
}

export const PORTFOLIO_WAYPOINTS: Waypoint[] = [
  {
    index: '000',
    label: 'ORIGIN',
    sub: 'LAUNCH VECTOR · ATELIER',
    target: '#home',
    fraction: 0.000,
    threshold: 0.00,
    fallback: { x: 140, y: 160 },
    align: 'right',
  },
  {
    index: '001',
    label: 'THE SELF',
    sub: 'ORIGIN MATRIX',
    target: '#about',
    fraction: 0.101,
    threshold: 0.05,
    fallback: { x: 280, y: 380 },
    align: 'right',
  },
  {
    index: '002',
    label: 'THE WORK',
    sub: 'SELECTED PROJECTS',
    target: '#projects',
    fraction: 0.241,
    threshold: 0.17,
    fallback: { x: 620, y: 240 },
    align: 'right',
  },
  {
    index: '003',
    label: 'CAPABILITIES',
    sub: 'TECHNICAL MATRIX',
    target: '#skills',
    fraction: 0.385,
    threshold: 0.31,
    fallback: { x: 980, y: 360 },
    align: 'right',
  },
  {
    index: '004',
    label: 'TRAJECTORY',
    sub: 'ACADEMIC PATH',
    target: '#education',
    fraction: 0.543,
    threshold: 0.46,
    fallback: { x: 1350, y: 540 },
    align: 'right',
  },
  {
    index: '005',
    label: 'MISSIONS',
    sub: 'ARENA HACKATHONS',
    target: '#hackathons',
    fraction: 0.692,
    threshold: 0.62,
    fallback: { x: 1040, y: 720 },
    align: 'left',
  },
  {
    index: '006',
    label: 'MILESTONES',
    sub: 'JOURNEY & SPECS',
    target: '#profile',
    fraction: 0.870,
    threshold: 0.78,
    fallback: { x: 1440, y: 840 },
    align: 'right',
  },
  {
    index: '007',
    label: 'TERMINAL',
    sub: 'TRANSMISSION · UPLINK',
    target: '#contact',
    fraction: 1.000,
    threshold: 0.93,
    fallback: { x: 1760, y: 720 },
    align: 'left',
  },
];

const FLIGHT_PATH_D =
  'M 140,160 C 200,260 220,380 280,380 C 380,380 500,230 620,240 C 760,250 860,370 980,360 C 1120,350 1230,460 1350,540 C 1420,590 1200,690 1040,720 C 920,745 1280,840 1440,840 C 1560,840 1660,710 1760,720';

export default function CelestialSvgBackdrop({
  mode = 'dark',
  className = '',
}: CelestialSvgBackdropProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const probeGroupRef = useRef<SVGGElement>(null);
  const probeHeadingRef = useRef<SVGGElement>(null);
  const telemetryCoordRef = useRef<SVGTextElement>(null);

  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);

  // Global scroll tracking (0 to 1)
  const { scrollYProgress } = useScroll();

  // Luxurious spring-damped scroll values for buttery, organic physics
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 45,
    damping: 22,
    mass: 0.8,
    restDelta: 0.0001,
  });

  // Fast scroll for inner mechanical chronometer rings
  const fastScroll = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 18,
  });

  // Mouse Parallax (Spring-smoothed)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothMouseX = useSpring(mouseX, { stiffness: 35, damping: 25 });
  const smoothMouseY = useSpring(mouseY, { stiffness: 35, damping: 25 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (prefersReduced) return;
    const { clientX, clientY } = e;
    const { innerWidth, innerHeight } = window;
    mouseX.set((clientX / innerWidth - 0.5) * 40);
    mouseY.set((clientY / innerHeight - 0.5) * 40);
  };

  // --- Scroll-Synchronized Transforms ---
  // Astrolabe differential rotation: outer rings rotate counter-clockwise, middle clockwise, inner fast
  const outerRingRotate = useTransform(smoothScroll, [0, 1], [0, -180]);
  const middleRingRotate = useTransform(smoothScroll, [0, 1], [0, 240]);
  const innerGearRotate = useTransform(fastScroll, [0, 1], [0, -540]);
  const ellipseOrbitRotate = useTransform(smoothScroll, [0, 1], [28, 95]);

  // Trajectory Flight Path draw-in (0% to 100% path length)
  const pathDrawLength = useTransform(smoothScroll, [0, 1], [0.08, 1]);
  const pathOpacity = useTransform(smoothScroll, [0, 0.05, 0.95, 1], [0.4, 0.85, 0.85, 0.4]);

  // Parallax subtle camera drifting
  const astrolabeX = useTransform(smoothMouseX, (v) => v * 0.8);
  const astrolabeY = useTransform(smoothMouseY, (v) => v * 0.8);

  // Palette definitions
  const isLight = mode === 'light';

  const themeStyles = isLight
    ? {
        bg: '#F8F9FD',
        gridLine: 'rgba(30, 41, 59, 0.045)',
        gridCross: 'rgba(99, 102, 241, 0.25)',
        strokePrimary: 'rgba(99, 102, 241, 0.55)',      // Electric Indigo
        strokeSecondary: 'rgba(15, 23, 42, 0.22)',     // Technical Slate
        strokeFaint: 'rgba(15, 23, 42, 0.08)',         // Faint coordinate line
        accentSolid: '#6366F1',                         // Indigo
        accentSecondary: '#8B5CF6',                     // Violet
        textFaint: 'rgba(71, 85, 105, 0.65)',          // Muted slate
        glowColor: 'rgba(99, 102, 241, 0.15)',
      }
    : {
        bg: '#05060A',
        gridLine: 'rgba(255, 255, 255, 0.03)',
        gridCross: 'rgba(139, 111, 224, 0.4)',
        strokePrimary: 'rgba(183, 155, 255, 0.65)',    // Space Violet
        strokeSecondary: 'rgba(234, 242, 255, 0.25)',  // Celestial White
        strokeFaint: 'rgba(255, 255, 255, 0.08)',
        accentSolid: '#B79BFF',
        accentSecondary: '#8B6FE0',
        textFaint: 'rgba(234, 242, 255, 0.45)',
        glowColor: 'rgba(139, 111, 224, 0.25)',
      };

  useEffect(() => {
    setMounted(true);
    const path = pathRef.current;
    if (!path) return;

    let totalLength = 2665;
    try {
      totalLength = path.getTotalLength() || 2665;
    } catch {
      totalLength = 2665;
    }

    const updateProbe = (progress: number) => {
      const p = Math.max(0, Math.min(1, progress));
      const dist = p * totalLength;
      const pt = path.getPointAtLength(dist);
      const nextPt = path.getPointAtLength(Math.min(dist + 3, totalLength));
      const angle = Math.atan2(nextPt.y - pt.y, nextPt.x - pt.x) * (180 / Math.PI);

      if (probeGroupRef.current) {
        probeGroupRef.current.setAttribute('transform', `translate(${pt.x}, ${pt.y})`);
      }
      if (probeHeadingRef.current) {
        probeHeadingRef.current.setAttribute('transform', `rotate(${angle + 90})`);
      }
      if (telemetryCoordRef.current) {
        telemetryCoordRef.current.textContent = `POS: [X:${Math.round(pt.x).toString().padStart(4, '0')} · Y:${Math.round(pt.y).toString().padStart(4, '0')}] · PRG: ${(p * 100).toFixed(1)}%`;
      }

      let currentIdx = 0;
      for (let i = 0; i < PORTFOLIO_WAYPOINTS.length; i++) {
        if (p >= PORTFOLIO_WAYPOINTS[i].threshold) {
          currentIdx = i;
        }
      }
      setActiveIdx((prev) => (prev !== currentIdx ? currentIdx : prev));
    };

    updateProbe(smoothScroll.get());

    const unsub = smoothScroll.on('change', (latest) => {
      updateProbe(latest);
    });

    return () => unsub();
  }, [smoothScroll]);

  const handleWaypointClick = (target: string) => {
    const el = document.querySelector(target);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      aria-hidden="true"
      className={`fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none transition-colors duration-700 ${className}`}
      style={{ backgroundColor: themeStyles.bg }}
    >
      {/* Dynamic Ambient Radiant Mesh (Ultra-lightweight gradient) */}
      <div
        className="absolute inset-0 opacity-60 transition-opacity duration-1000"
        style={{
          background: isLight
            ? 'radial-gradient(ellipse 70% 60% at 75% 45%, rgba(99, 102, 241, 0.06), transparent 75%), radial-gradient(ellipse 50% 50% at 20% 80%, rgba(139, 92, 246, 0.04), transparent 70%)'
            : 'radial-gradient(ellipse 70% 60% at 75% 45%, rgba(139, 111, 224, 0.12), transparent 75%), radial-gradient(ellipse 50% 50% at 20% 80%, rgba(91, 141, 214, 0.08), transparent 70%)',
        }}
      />

      {/* Main SVG Vector Canvas */}
      <svg
        className="w-full h-full object-cover"
        viewBox="0 0 1920 1080"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          {/* Linear gradient for grand flight trajectory */}
          <linearGradient id="trajectoryGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={themeStyles.accentSecondary} stopOpacity="0.1" />
            <stop offset="35%" stopColor={themeStyles.accentSolid} stopOpacity="0.85" />
            <stop offset="70%" stopColor={themeStyles.accentSecondary} stopOpacity="0.9" />
            <stop offset="100%" stopColor={themeStyles.accentSolid} stopOpacity="0.2" />
          </linearGradient>

          {/* Radial glow for focal orbital core */}
          <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={themeStyles.accentSolid} stopOpacity="0.35" />
            <stop offset="70%" stopColor={themeStyles.accentSecondary} stopOpacity="0.08" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>

          {/* Precision Micro Grid Pattern */}
          <pattern id="celestialGrid" width="80" height="80" patternUnits="userSpaceOnUse">
            <path
              d="M 80 0 L 0 0 0 80"
              fill="none"
              stroke={themeStyles.gridLine}
              strokeWidth="1"
            />
            {/* Precision intersection crosshair */}
            <path
              d="M -3 0 L 3 0 M 0 -3 L 0 3"
              stroke={themeStyles.gridCross}
              strokeWidth="0.75"
            />
          </pattern>

          {/* Horizon scale ticks mask */}
          <mask id="radialFadeMask">
            <radialGradient id="maskGrad" cx="68%" cy="50%" r="55%">
              <stop offset="20%" stopColor="white" stopOpacity="1" />
              <stop offset="75%" stopColor="white" stopOpacity="0.6" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </radialGradient>
            <rect width="1920" height="1080" fill="url(#maskGrad)" />
          </mask>
        </defs>

        {/* 1. Engineering Background Grid */}
        <rect width="1920" height="1080" fill="url(#celestialGrid)" />

        {/* 2. Aerospace Horizon Calibration Rails (Top & Bottom rulers) */}
        <g opacity="0.6">
          {/* Top ruler */}
          <line x1="120" y1="48" x2="1800" y2="48" stroke={themeStyles.strokeFaint} strokeWidth="1" />
          {Array.from({ length: 43 }).map((_, i) => (
            <line
              key={`top-tick-${i}`}
              x1={120 + i * 40}
              y1={i % 5 === 0 ? 40 : 44}
              x2={120 + i * 40}
              y2={48}
              stroke={i % 5 === 0 ? themeStyles.strokeSecondary : themeStyles.strokeFaint}
              strokeWidth={i % 5 === 0 ? '1' : '0.5'}
            />
          ))}
          {/* Bottom ruler */}
          <line x1="120" y1="1032" x2="1800" y2="1032" stroke={themeStyles.strokeFaint} strokeWidth="1" />
          {Array.from({ length: 43 }).map((_, i) => (
            <line
              key={`bottom-tick-${i}`}
              x1={120 + i * 40}
              y1={1032}
              x2={120 + i * 40}
              y2={i % 5 === 0 ? 1040 : 1036}
              stroke={i % 5 === 0 ? themeStyles.strokeSecondary : themeStyles.strokeFaint}
              strokeWidth={i % 5 === 0 ? '1' : '0.5'}
            />
          ))}
        </g>

        {/* 3. Grand Interplanetary Flight Path (Scroll-Drawn Trajectory) */}
        <g id="flight-trajectory-system">
          {/* Inactive trajectory track guide */}
          <path
            d={FLIGHT_PATH_D}
            fill="none"
            stroke={themeStyles.strokeFaint}
            strokeWidth="1.5"
            strokeDasharray="4 8"
          />

          {/* Active scroll-scrubbed glowing flight path */}
          <motion.path
            ref={pathRef}
            d={FLIGHT_PATH_D}
            fill="none"
            stroke="url(#trajectoryGrad)"
            strokeWidth="2.5"
            strokeLinecap="round"
            style={{
              pathLength: pathDrawLength,
              opacity: pathOpacity,
            }}
          />

          {/* Waypoint telemetry nodes along the path */}
          {PORTFOLIO_WAYPOINTS.map((wp, idx) => {
            const isActive = activeIdx === idx;
            const isPassed = activeIdx > idx;
            const isLeft = wp.align === 'left';
            const textX = isLeft ? -28 : 28;
            const textAnchor = isLeft ? 'end' : 'start';

            if (idx === 0) {
              /* --- REFINED START NODE (Origin / Launch Vector) --- */
              return (
                <g
                  key="start-node"
                  transform={`translate(${wp.fallback.x}, ${wp.fallback.y})`}
                  onClick={() => handleWaypointClick(wp.target)}
                  className="cursor-pointer pointer-events-auto transition-all duration-300 group"
                  role="button"
                  tabIndex={0}
                  aria-label="Start Node: Origin Atelier"
                >
                  {/* Subtle, smooth ambient aura (no harsh flash) */}
                  <motion.circle
                    fill={themeStyles.accentSolid}
                    animate={
                      prefersReduced
                        ? { r: 15, opacity: 0.04 }
                        : {
                            r: [13, 16, 13],
                            opacity: [0.025, 0.06, 0.025],
                          }
                    }
                    transition={{
                      duration: 4.5,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />

                  {/* Outer calibration ring with micro-dashes */}
                  <circle
                    r="13"
                    fill="none"
                    stroke={isActive ? themeStyles.accentSolid : themeStyles.strokeSecondary}
                    strokeWidth="0.75"
                    strokeDasharray="2 3"
                    className="transition-all duration-300 group-hover:scale-105"
                  />

                  {/* Cardinal micro-ticks (N, S, E, W) */}
                  <line x1="-17" y1="0" x2="-13" y2="0" stroke={themeStyles.strokePrimary} strokeWidth="0.75" />
                  <line x1="13" y1="0" x2="17" y2="0" stroke={themeStyles.strokePrimary} strokeWidth="0.75" />
                  <line x1="0" y1="-17" x2="0" y2="-13" stroke={themeStyles.strokePrimary} strokeWidth="0.75" />
                  <line x1="0" y1="13" x2="0" y2="17" stroke={themeStyles.strokePrimary} strokeWidth="0.75" />

                  {/* Inner focal launch emitter */}
                  <circle
                    r="3.5"
                    fill={themeStyles.accentSolid}
                    className="transition-all duration-300 group-hover:scale-115"
                  />
                  <circle r="1.2" fill="#ffffff" opacity="0.9" />

                  {/* Silky-smooth active calibration pulse (soft, continuous, zero pop) */}
                  {isActive && (
                    <motion.circle
                      fill="none"
                      stroke={themeStyles.accentSolid}
                      strokeWidth="0.75"
                      animate={
                        prefersReduced
                          ? { r: 14, opacity: 0.2 }
                          : {
                              r: [12, 17, 12],
                              opacity: [0.12, 0.32, 0.12],
                            }
                      }
                      transition={{
                        duration: 3.8,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                    />
                  )}

                  {/* Clean, minimal, non-overlapping label */}
                  <text
                    x="24"
                    y="-4"
                    fill="#ffffff"
                    fontSize="8.5"
                    fontWeight="600"
                    fontFamily="ui-monospace, monospace"
                    letterSpacing="0.22em"
                    className="transition-colors duration-300 group-hover:fill-white"
                  >
                    000 // ORIGIN
                  </text>
                  <text
                    x="24"
                    y="9"
                    fill={themeStyles.textFaint}
                    fontSize="7"
                    fontFamily="ui-monospace, monospace"
                    letterSpacing="0.16em"
                  >
                    LAUNCH VECTOR · ATELIER
                  </text>
                </g>
              );
            }

            if (idx === 7) {
              /* --- REFINED END NODE (Terminal / Contact Vector) --- */
              return (
                <g
                  key="end-node"
                  transform={`translate(${wp.fallback.x}, ${wp.fallback.y})`}
                  onClick={() => handleWaypointClick(wp.target)}
                  className="cursor-pointer pointer-events-auto transition-all duration-300 group"
                  role="button"
                  tabIndex={0}
                  aria-label="End Node: Terminal Uplink"
                >
                  {/* Subtle, smooth arrival aura (no harsh flash) */}
                  <motion.circle
                    fill={themeStyles.accentSolid}
                    animate={
                      prefersReduced
                        ? { r: 15, opacity: 0.04 }
                        : {
                            r: [13, 16, 13],
                            opacity: [0.025, 0.06, 0.025],
                          }
                    }
                    transition={{
                      duration: 4.5,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />

                  {/* Target reticle outer circle */}
                  <circle
                    r="13"
                    fill="none"
                    stroke={isActive ? themeStyles.accentSolid : themeStyles.strokeSecondary}
                    strokeWidth="0.75"
                    className="transition-all duration-300 group-hover:scale-105"
                  />

                  {/* Precision target corner brackets */}
                  <path
                    d="M -13 -6 L -13 -13 L -6 -13 M 6 -13 L 13 -13 L 13 -6 M 13 6 L 13 13 L 6 13 M -6 13 L -13 13 L -13 6"
                    fill="none"
                    stroke={themeStyles.strokePrimary}
                    strokeWidth="0.75"
                  />

                  {/* Inner focal terminal node */}
                  <circle
                    r="3.5"
                    fill={themeStyles.accentSolid}
                    className="transition-all duration-300 group-hover:scale-115"
                  />
                  <circle r="1.2" fill="#ffffff" opacity="0.9" />

                  {/* Silky-smooth active arrival pulse (soft, continuous, zero pop) */}
                  {isActive && (
                    <motion.circle
                      fill="none"
                      stroke={themeStyles.accentSolid}
                      strokeWidth="0.75"
                      animate={
                        prefersReduced
                          ? { r: 14, opacity: 0.2 }
                          : {
                              r: [12, 17, 12],
                              opacity: [0.12, 0.32, 0.12],
                            }
                      }
                      transition={{
                        duration: 3.8,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                    />
                  )}

                  {/* Clean, minimal, non-overlapping label (aligned to the left) */}
                  <text
                    x="-24"
                    y="-4"
                    fill="#ffffff"
                    fontSize="8.5"
                    fontWeight="600"
                    fontFamily="ui-monospace, monospace"
                    textAnchor="end"
                    letterSpacing="0.22em"
                    className="transition-colors duration-300 group-hover:fill-white"
                  >
                    007 // TERMINAL
                  </text>
                  <text
                    x="-24"
                    y="9"
                    fill={themeStyles.textFaint}
                    fontSize="7"
                    fontFamily="ui-monospace, monospace"
                    textAnchor="end"
                    letterSpacing="0.16em"
                  >
                    TRANSMISSION · UPLINK
                  </text>
                </g>
              );
            }

            /* --- INTERMEDIATE SECTION NODES (001 to 006) --- */
            return (
              <g
                key={`wp-${wp.index}`}
                transform={`translate(${wp.fallback.x}, ${wp.fallback.y})`}
                onClick={() => handleWaypointClick(wp.target)}
                className="cursor-pointer pointer-events-auto transition-all duration-300 group"
                role="button"
                tabIndex={0}
                aria-label={`Jump to ${wp.index} ${wp.label}`}
              >
                {/* Target glow aura when active (smooth breathing) */}
                {isActive && (
                  <motion.circle
                    fill={themeStyles.glowColor}
                    animate={
                      prefersReduced
                        ? { r: 14, opacity: 0.08 }
                        : {
                            r: [12, 16, 12],
                            opacity: [0.03, 0.08, 0.03],
                          }
                    }
                    transition={{
                      duration: 3.6,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />
                )}

                {/* Minimal technical diamond marker */}
                <rect
                  x="-7"
                  y="-7"
                  width="14"
                  height="14"
                  fill={isActive ? themeStyles.accentSolid : 'none'}
                  stroke={
                    isActive
                      ? themeStyles.accentSolid
                      : isPassed
                      ? themeStyles.strokePrimary
                      : themeStyles.strokeSecondary
                  }
                  strokeWidth={isActive ? '1.5' : '1'}
                  transform="rotate(45)"
                  className="transition-all duration-300 group-hover:scale-125"
                />

                {/* Center node dot */}
                <circle
                  r={isActive ? 2.5 : 2}
                  fill={
                    isActive
                      ? '#ffffff'
                      : isPassed
                      ? themeStyles.accentSolid
                      : themeStyles.strokeSecondary
                  }
                />

                {/* Smooth calibration radar wave when active (no ping pop) */}
                {isActive && (
                  <motion.circle
                    fill="none"
                    stroke={themeStyles.accentSolid}
                    strokeWidth="0.75"
                    animate={
                      prefersReduced
                        ? { r: 15, opacity: 0.2 }
                        : {
                            r: [11, 16, 11],
                            opacity: [0.12, 0.3, 0.12],
                          }
                    }
                    transition={{
                      duration: 3.6,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />
                )}

                {/* Primary index & label */}
                <text
                  x={textX}
                  y="-4"
                  fill={
                    isActive
                      ? '#ffffff'
                      : isPassed
                      ? themeStyles.accentSolid
                      : themeStyles.textFaint
                  }
                  fontSize="9"
                  fontWeight={isActive ? '700' : '500'}
                  fontFamily="ui-monospace, monospace"
                  textAnchor={textAnchor}
                  letterSpacing="0.2em"
                  className="transition-colors duration-300 group-hover:fill-white"
                >
                  {wp.index} // {wp.label}
                </text>

                {/* Subtitle / status tag */}
                <text
                  x={textX}
                  y="9"
                  fill={
                    isActive
                      ? themeStyles.accentSolid
                      : themeStyles.textFaint
                  }
                  fontSize="7.5"
                  fontFamily="ui-monospace, monospace"
                  textAnchor={textAnchor}
                  letterSpacing="0.14em"
                  opacity={isActive ? 1 : 0.7}
                >
                  {isActive
                    ? `● LOCKED · ${wp.sub}`
                    : isPassed
                    ? `✓ TRAVERSED`
                    : `○ ${wp.sub}`}
                </text>
              </g>
            );
          })}

          {/* 3.5 The Travelling Probe (Clean & Minimal Aerospace Telemetry Craft) */}
          <g
            ref={probeGroupRef}
            transform={`translate(${PORTFOLIO_WAYPOINTS[0].fallback.x}, ${PORTFOLIO_WAYPOINTS[0].fallback.y})`}
            className="pointer-events-none"
          >
            {/* Minimal smooth radar beacon wave */}
            <motion.circle
              fill="none"
              stroke={themeStyles.accentSolid}
              strokeWidth="0.75"
              animate={
                prefersReduced
                  ? { r: 10, opacity: 0.15 }
                  : {
                      r: [8, 13, 8],
                      opacity: [0.08, 0.22, 0.08],
                    }
              }
              transition={{
                duration: 3.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />

            {/* Rotatable aerospace delta drone */}
            <g ref={probeHeadingRef}>
              {/* Trailing ion flame */}
              <line
                x1="0"
                y1="4"
                x2="0"
                y2="14"
                stroke={themeStyles.accentSecondary}
                strokeWidth="1.5"
                strokeLinecap="round"
                opacity="0.85"
              />

              {/* Minimal aerospace delta silhouette */}
              <path
                d="M 0,-8 L 4,3 L 0,1 L -4,3 Z"
                fill={themeStyles.accentSolid}
                stroke="#ffffff"
                strokeWidth="0.75"
              />
            </g>

            {/* Radiant Core Dot */}
            <circle r="2" fill="#ffffff" />
          </g>
        </g>

        {/* 5. Master Celestial Astrolabe (Scroll-Driven Differential Engine) */}
        {/* Anchored at right-center: x=1350, y=540 */}
        <motion.g
          style={{ x: astrolabeX, y: astrolabeY }}
          transform="translate(1350, 540)"
          mask="url(#radialFadeMask)"
        >
          {/* Ambient Core Glow */}
          <circle r="460" fill="url(#coreGlow)" />

          {/* --- Outer Celestial Sphere Ring 1 (Rotates Counter-Clockwise) --- */}
          <motion.g style={{ rotate: prefersReduced ? 0 : outerRingRotate }}>
            {/* Primary Outer Ring */}
            <circle
              r="440"
              fill="none"
              stroke={themeStyles.strokeSecondary}
              strokeWidth="1.25"
            />
            {/* Outer dotted track */}
            <circle
              r="424"
              fill="none"
              stroke={themeStyles.strokeFaint}
              strokeWidth="1"
              strokeDasharray="2 6"
            />

            {/* 360-degree precision radial ticks (sampled every 15 deg) */}
            {Array.from({ length: 24 }).map((_, i) => {
              const angle = (i * 15 * Math.PI) / 180;
              const x1 = Math.cos(angle) * 424;
              const y1 = Math.sin(angle) * 424;
              const x2 = Math.cos(angle) * (i % 2 === 0 ? 440 : 434);
              const y2 = Math.sin(angle) * (i % 2 === 0 ? 440 : 434);
              return (
                <line
                  key={`ast-tick-${i}`}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={i % 2 === 0 ? themeStyles.strokePrimary : themeStyles.strokeSecondary}
                  strokeWidth={i % 2 === 0 ? '1.5' : '0.75'}
                />
              );
            })}

            {/* Cardinal azimuth labels */}
            {[
              { text: '000° // NOR', angle: 0 },
              { text: '090° // EST', angle: 90 },
              { text: '180° // SOU', angle: 180 },
              { text: '270° // OCC', angle: 270 },
            ].map((c, i) => {
              const rad = (c.angle * Math.PI) / 180;
              const x = Math.cos(rad) * 458;
              const y = Math.sin(rad) * 458;
              return (
                <text
                  key={`cardinal-${i}`}
                  x={x}
                  y={y + 3}
                  fill={themeStyles.textFaint}
                  fontSize="8"
                  fontFamily="ui-monospace, monospace"
                  textAnchor="middle"
                  letterSpacing="0.2em"
                >
                  {c.text}
                </text>
              );
            })}
          </motion.g>

          {/* --- Middle Ring 2: Keplerian Ellipse (Clockwise Planetary Motion) --- */}
          <motion.g style={{ rotate: prefersReduced ? 28 : ellipseOrbitRotate }}>
            <ellipse
              rx="490"
              ry="240"
              fill="none"
              stroke={themeStyles.strokePrimary}
              strokeWidth="1.2"
              strokeDasharray="6 8"
              opacity="0.75"
            />
            {/* Periapsis & Apoapsis tangent vectors */}
            <circle cx="490" cy="0" r="5" fill={themeStyles.accentSolid} />
            <circle cx="-490" cy="0" r="4" fill="none" stroke={themeStyles.accentSolid} strokeWidth="1" />
            <line x1="490" y1="-30" x2="490" y2="30" stroke={themeStyles.accentSolid} strokeWidth="1" />
            <text
              x="505"
              y="4"
              fill={themeStyles.accentSolid}
              fontSize="8"
              fontFamily="ui-monospace, monospace"
              letterSpacing="0.15em"
            >
              PERIAPSIS // 1.02 AU
            </text>
          </motion.g>

          {/* --- Middle Ring 3: Vernier Micro-Scale (Counter-Clockwise) --- */}
          <motion.g style={{ rotate: prefersReduced ? 0 : outerRingRotate }}>
            <circle
              r="320"
              fill="none"
              stroke={themeStyles.strokeSecondary}
              strokeWidth="1"
            />
            <circle
              r="298"
              fill="none"
              stroke={themeStyles.strokeFaint}
              strokeWidth="0.75"
              strokeDasharray="1 5"
            />
            {/* Vernier scale degree ticks */}
            {Array.from({ length: 36 }).map((_, i) => {
              const angle = (i * 10 * Math.PI) / 180;
              const x1 = Math.cos(angle) * 298;
              const y1 = Math.sin(angle) * 298;
              const x2 = Math.cos(angle) * (i % 3 === 0 ? 320 : 312);
              const y2 = Math.sin(angle) * (i % 3 === 0 ? 320 : 312);
              return (
                <line
                  key={`vernier-${i}`}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={themeStyles.strokeSecondary}
                  strokeWidth="0.75"
                />
              );
            })}
          </motion.g>

          {/* --- Inner Core Gear 4: High-Velocity Mechanical Chronometer --- */}
          <motion.g style={{ rotate: prefersReduced ? 0 : innerGearRotate }}>
            <circle
              r="180"
              fill="none"
              stroke={themeStyles.strokePrimary}
              strokeWidth="1"
              strokeDasharray="8 6 2 6"
            />
            <circle
              r="140"
              fill="none"
              stroke={themeStyles.strokeSecondary}
              strokeWidth="0.75"
            />
            {/* Crosshair target reticle */}
            <line x1="-190" y1="0" x2="190" y2="0" stroke={themeStyles.strokeFaint} strokeWidth="1" />
            <line x1="0" y1="-190" x2="0" y2="190" stroke={themeStyles.strokeFaint} strokeWidth="1" />
            
            {/* 12-hour coordinate axes markers */}
            {Array.from({ length: 12 }).map((_, i) => {
              const angle = (i * 30 * Math.PI) / 180;
              const x = Math.cos(angle) * 160;
              const y = Math.sin(angle) * 160;
              return (
                <circle
                  key={`core-dot-${i}`}
                  cx={x}
                  cy={y}
                  r="2"
                  fill={i % 3 === 0 ? themeStyles.accentSolid : themeStyles.strokeSecondary}
                />
              );
            })}
          </motion.g>

          {/* Center Singularity / Focal Emitter Node */}
          <g>
            <circle r="22" fill={themeStyles.bg} stroke={themeStyles.accentSolid} strokeWidth="1.5" />
            <circle r="7" fill={themeStyles.accentSolid} />
            <circle r="3" fill="#ffffff" />
            {/* Smooth focal radar wave */}
            <motion.circle
              fill="none"
              stroke={themeStyles.accentSolid}
              strokeWidth="0.75"
              animate={
                prefersReduced
                  ? { r: 32, opacity: 0.12 }
                  : {
                      r: [26, 36, 26],
                      opacity: [0.04, 0.16, 0.04],
                    }
              }
              transition={{
                duration: 4.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          </g>
        </motion.g>

        {/* 6. Technical Telemetry HUD Stamps (Corners) */}
        <g id="telemetry-hud-overlays">
          {/* Top-Left Stamp: System Header */}
          <g transform="translate(64, 88)">
            <path d="M 0 16 L 0 0 L 16 0" fill="none" stroke={themeStyles.strokePrimary} strokeWidth="1.5" />
            <text
              x="24"
              y="12"
              fill={themeStyles.accentSolid}
              fontSize="10"
              fontWeight="600"
              fontFamily="ui-monospace, monospace"
              letterSpacing="0.22em"
            >
              SYS // CELESTIAL TELEMETRY
            </text>
            <text
              x="24"
              y="28"
              fill={themeStyles.textFaint}
              fontSize="8"
              fontFamily="ui-monospace, monospace"
              letterSpacing="0.16em"
            >
              VECTOR: {PORTFOLIO_WAYPOINTS[activeIdx]?.index} // {PORTFOLIO_WAYPOINTS[activeIdx]?.label}
            </text>
          </g>

          {/* Top-Right Stamp: Angular Coordinates */}
          <g transform="translate(1856, 88)">
            <path d="M 0 16 L 0 0 L -16 0" fill="none" stroke={themeStyles.strokePrimary} strokeWidth="1.5" />
            <text
              x="-24"
              y="12"
              fill={themeStyles.accentSolid}
              fontSize="10"
              fontWeight="600"
              fontFamily="ui-monospace, monospace"
              textAnchor="end"
              letterSpacing="0.22em"
            >
              DEC +28° 34&apos; 12&quot; // RA 19h 50m
            </text>
            <text
              x="-24"
              y="28"
              fill={themeStyles.textFaint}
              fontSize="8"
              fontFamily="ui-monospace, monospace"
              textAnchor="end"
              letterSpacing="0.16em"
            >
              ORBITAL STABILITY: 99.98%
            </text>
          </g>

          {/* Bottom-Left Stamp: Metric Calibration */}
          <g transform="translate(64, 992)">
            <path d="M 0 -16 L 0 0 L 16 0" fill="none" stroke={themeStyles.strokePrimary} strokeWidth="1.5" />
            <text
              x="24"
              y="-14"
              fill={themeStyles.textFaint}
              fontSize="8"
              fontFamily="ui-monospace, monospace"
              letterSpacing="0.18em"
            >
              SCALE: 1 AU ≙ 1.496 × 10⁸ KM · 8 SECTORS
            </text>
            <text
              x="24"
              y="2"
              fill={themeStyles.accentSolid}
              fontSize="9.5"
              fontWeight="600"
              fontFamily="ui-monospace, monospace"
              letterSpacing="0.22em"
            >
              SECTOR TRACKING: {PORTFOLIO_WAYPOINTS[activeIdx]?.label} ACTIVE
            </text>
          </g>

          {/* Bottom-Right Stamp: Status Lock */}
          <g transform="translate(1856, 992)">
            <path d="M 0 -16 L 0 0 L -16 0" fill="none" stroke={themeStyles.strokePrimary} strokeWidth="1.5" />
            <text
              x="-24"
              y="-14"
              fill={themeStyles.textFaint}
              fontSize="8"
              fontFamily="ui-monospace, monospace"
              textAnchor="end"
              letterSpacing="0.18em"
            >
              REFRESH RATE: 60 HZ LOCKED
            </text>
            <text
              x="-24"
              y="2"
              fill={themeStyles.accentSolid}
              fontSize="9.5"
              fontWeight="600"
              fontFamily="ui-monospace, monospace"
              textAnchor="end"
              letterSpacing="0.22em"
            >
              CARRIER LOCK // NOMINAL
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
}
