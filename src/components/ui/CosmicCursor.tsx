'use client';

import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

type CursorMode = 'default' | 'pointer' | 'text' | 'nameplate' | 'hidden';

type StarMote = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  hue: string;
};

const PALETTE_DEFAULT = ['#eef2fb', '#dcd0ff', '#b79bff', '#9fc2ff'];
const PALETTE_ACCENT = ['#ffffff', '#e8ddff', '#c4a8ff', '#a8caff'];

function resolveCursorMode(target: EventTarget | null): CursorMode {
  if (!(target instanceof Element)) return 'default';
  if (
    target.closest('input, textarea, select, [contenteditable="true"]')
  ) {
    return 'hidden';
  }
  if (target.closest('[data-cursor="nameplate"]')) {
    return 'nameplate';
  }
  if (
    target.closest(
      'a, button, [role="button"], label[for], summary, [data-cursor="pointer"], [tabindex]:not([tabindex="-1"]), .glass-hover'
    )
  ) {
    return 'pointer';
  }
  if (target.closest('h1, h2, h3, [data-cursor="text"]')) {
    return 'text';
  }
  return 'default';
}

/**
 * Global minimal 3D orbital cursor + silky cosmic stardust hover trail.
 * - Active across the full portfolio in both 2D and 3D modes
 * - Disabled cleanly on touch devices and under prefers-reduced-motion
 * - Single self-terminating RAF loop with zero idle CPU usage
 */
export default function CosmicCursor() {
  const prefersReduced = useReducedMotion();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const gimbalWrapRef = useRef<HTMLDivElement>(null);
  const gimbalRingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReduced) return;

    const finePointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!finePointerMq.matches) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    document.documentElement.classList.add('cosmic-cursor-active');

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    const syncCanvasSize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncCanvasSize();

    // Pointer & physics state (0 React state re-renders)
    let targetX = vw * 0.5;
    let targetY = vh * 0.5;
    let coreX = targetX;
    let coreY = targetY;
    let ringX = targetX;
    let ringY = targetY;
    let lastEmitX = targetX;
    let lastEmitY = targetY;
    let hasMoved = false;
    let isInside = false;
    let isPressed = false;
    let curMode: CursorMode = 'default';
    let scaleCurr = 1;
    let spinDeg = 0;
    let tiltX = 0;
    let tiltY = 0;
    let opacityCurr = 0;

    const motes: StarMote[] = [];
    let rafId: number | null = null;
    let lastTs = performance.now();

    const spawnMotes = (
      x: number,
      y: number,
      dx: number,
      dy: number,
      count: number,
      accent = false
    ) => {
      const palette = accent ? PALETTE_ACCENT : PALETTE_DEFAULT;
      for (let i = 0; i < count; i++) {
        motes.push({
          x: x + (Math.random() - 0.5) * 10,
          y: y + (Math.random() - 0.5) * 10,
          vx: dx * 0.13 + (Math.random() - 0.5) * 0.75,
          vy: dy * 0.13 + (Math.random() - 0.5) * 0.75,
          life: 0,
          maxLife: 24 + Math.random() * 20,
          size: (accent ? 1.05 : 0.85) + Math.random() * 1.25,
          hue: palette[Math.floor(Math.random() * palette.length)],
        });
      }
      if (motes.length > 110) {
        motes.splice(0, motes.length - 110);
      }
    };

    const startLoop = () => {
      if (rafId !== null) return;
      lastTs = performance.now();

      const tick = (now: number) => {
        const dt = Math.min(0.05, Math.max(0.004, (now - lastTs) / 1000));
        lastTs = now;

        // Exponential damping — crisp zero-lag core, fluid gyroscopic ring
        const coreAlpha = 1 - Math.exp(-dt * 42);
        const ringAlpha = 1 - Math.exp(-dt * 15);
        const stateAlpha = 1 - Math.exp(-dt * 14);

        const prevRingX = ringX;
        const prevRingY = ringY;
        coreX += (targetX - coreX) * coreAlpha;
        coreY += (targetY - coreY) * coreAlpha;
        ringX += (targetX - ringX) * ringAlpha;
        ringY += (targetY - ringY) * ringAlpha;

        const velX = (ringX - prevRingX) / Math.max(dt, 0.008);
        const velY = (ringY - prevRingY) / Math.max(dt, 0.008);

        // Minimal 3D tilt driven smoothly by pointer velocity vector
        const tiltDamp = curMode === 'pointer' ? 0.35 : 1;
        const desiredTiltX = Math.max(-32, Math.min(32, -velY * 0.022 * tiltDamp));
        const desiredTiltY = Math.max(-32, Math.min(32, velX * 0.022 * tiltDamp));
        tiltX += (desiredTiltX - tiltX) * stateAlpha;
        tiltY += (desiredTiltY - tiltY) * stateAlpha;

        const targetScale =
          isPressed
            ? 0.82
            : curMode === 'pointer'
              ? 1.42
              : curMode === 'nameplate'
                ? 1.28
                : curMode === 'text'
                  ? 1.18
                  : 1;
        scaleCurr += (targetScale - scaleCurr) * stateAlpha;

        const targetOpacity = !isInside || !hasMoved || curMode === 'hidden' ? 0 : 1;
        opacityCurr += (targetOpacity - opacityCurr) * (1 - Math.exp(-dt * 18));

        // Subtle continuous gyro rotation only while pointer is hovered/moving
        spinDeg = (spinDeg + dt * (curMode === 'pointer' ? 58 : 22)) % 360;

        if (coreRef.current) {
          const coreScale = isPressed ? 1.25 : curMode === 'pointer' ? 0.65 : 1;
          coreRef.current.style.opacity = `${opacityCurr.toFixed(3)}`;
          coreRef.current.style.transform = `translate3d(${coreX.toFixed(2)}px, ${coreY.toFixed(2)}px, 0) translate(-50%, -50%) rotate(45deg) scale(${coreScale})`;
        }

        if (gimbalWrapRef.current && gimbalRingRef.current) {
          gimbalWrapRef.current.style.opacity = `${(opacityCurr * (curMode === 'pointer' ? 0.96 : 0.82)).toFixed(3)}`;
          gimbalWrapRef.current.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0) translate(-50%, -50%) perspective(360px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) scale(${scaleCurr.toFixed(3)})`;
          gimbalRingRef.current.style.transform = `rotate(${spinDeg.toFixed(2)}deg)`;
          gimbalRingRef.current.style.borderColor =
            curMode === 'pointer' || curMode === 'nameplate'
              ? 'rgba(183, 155, 255, 0.72)'
              : 'rgba(183, 155, 255, 0.42)';
          gimbalRingRef.current.style.boxShadow =
            curMode === 'pointer' || curMode === 'nameplate'
              ? '0 0 18px rgba(139, 111, 224, 0.24), inset 0 0 12px rgba(183, 155, 255, 0.14)'
              : '0 0 10px rgba(139, 111, 224, 0.08)';
        }

        // Render global stardust canvas trail
        ctx.clearRect(0, 0, vw, vh);
        for (let i = motes.length - 1; i >= 0; i--) {
          const m = motes[i];
          m.x += m.vx;
          m.y += m.vy;
          m.vx *= 0.93;
          m.vy = m.vy * 0.93 - 0.016;
          m.life += 1;

          if (m.life >= m.maxLife) {
            motes.splice(i, 1);
            continue;
          }

          const t = m.life / m.maxLife;
          const alpha = Math.sin(Math.min(t * 4, 1) * (Math.PI / 2)) * (1 - t);
          ctx.save();
          ctx.globalAlpha = alpha * 0.82;
          ctx.fillStyle = m.hue;
          ctx.shadowBlur = 8;
          ctx.shadowColor = '#8b6fe0';
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.size * (1 - t * 0.35), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        const distSettled =
          Math.hypot(targetX - ringX, targetY - ringY) < 0.25 &&
          Math.abs(tiltX) < 0.25 &&
          Math.abs(tiltY) < 0.25 &&
          Math.abs(targetScale - scaleCurr) < 0.01 &&
          Math.abs(targetOpacity - opacityCurr) < 0.01;

        if (motes.length > 0 || !distSettled) {
          rafId = requestAnimationFrame(tick);
        } else {
          rafId = null;
        }
      };

      rafId = requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;

      targetX = e.clientX;
      targetY = e.clientY;
      isInside = true;

      if (!hasMoved) {
        hasMoved = true;
        coreX = targetX;
        coreY = targetY;
        ringX = targetX;
        ringY = targetY;
        lastEmitX = targetX;
        lastEmitY = targetY;
      }

      curMode = resolveCursorMode(e.target);

      const dx = targetX - lastEmitX;
      const dy = targetY - lastEmitY;
      const dist = Math.hypot(dx, dy);

      // Emit subtle silky stardust proportional to travel distance across entire site
      if (dist >= 5 && curMode !== 'hidden') {
        const count = Math.min(
          curMode === 'nameplate' ? 4 : 2,
          Math.max(1, Math.floor(dist / 12))
        );
        spawnMotes(
          targetX,
          targetY,
          dx,
          dy,
          count,
          curMode === 'nameplate' || curMode === 'pointer'
        );
        lastEmitX = targetX;
        lastEmitY = targetY;
      }

      startLoop();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      isPressed = true;
      curMode = resolveCursorMode(e.target);
      if (curMode !== 'hidden') {
        spawnMotes(e.clientX, e.clientY, 0, -2, 5, true);
      }
      startLoop();
    };

    const onPointerUp = () => {
      isPressed = false;
      startLoop();
    };

    const onPointerLeave = () => {
      isInside = false;
      startLoop();
    };

    const onMqChange = (ev: MediaQueryListEvent) => {
      if (!ev.matches) {
        document.documentElement.classList.remove('cosmic-cursor-active');
        isInside = false;
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.documentElement.addEventListener('mouseleave', onPointerLeave);
    window.addEventListener('resize', syncCanvasSize);
    finePointerMq.addEventListener('change', onMqChange);

    return () => {
      document.documentElement.classList.remove('cosmic-cursor-active');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.documentElement.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('resize', syncCanvasSize);
      finePointerMq.removeEventListener('change', onMqChange);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [prefersReduced]);

  if (prefersReduced) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9998]">
      {/* Global stardust trail canvas across 2D & 3D modes */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 mix-blend-screen"
      />

      {/* Outer 3D Orbital Gimbal Ring */}
      <div
        ref={gimbalWrapRef}
        style={{ opacity: 0 }}
        className="pointer-events-none fixed left-0 top-0 z-[9999] will-change-transform"
      >
        <div
          ref={gimbalRingRef}
          className="relative h-7 w-7 rounded-full border border-rim-hi/40 transition-[border-color,box-shadow] duration-200"
        >
          {/* Inner 3D hairline orbital meridian */}
          <span className="absolute inset-[5px] rounded-full border border-white/15 border-t-transparent border-b-transparent" />
          {/* Minimalist specular crescent arcs on opposite poles of the 3D gimbal */}
          <span className="absolute -inset-[1px] rounded-full border-t-[1.5px] border-t-white/75 border-r-transparent border-b-rim-hi/45 border-l-transparent" />
          <span className="absolute -top-[2px] left-1/2 h-[3.5px] w-[1px] -translate-x-1/2 bg-white/85" />
          <span className="absolute -bottom-[2px] left-1/2 h-[3.5px] w-[1px] -translate-x-1/2 bg-rim-hi/65" />
        </div>
      </div>

      {/* Zero-lag Faceted Precision Core */}
      <div
        ref={coreRef}
        style={{ opacity: 0 }}
        className="pointer-events-none fixed left-0 top-0 z-[9999] h-1.5 w-1.5 bg-[#EEF2FB] shadow-[0_0_10px_rgba(183,155,255,0.9)] will-change-transform"
      />
    </div>
  );
}
