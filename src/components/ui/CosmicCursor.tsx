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
  spriteIdx: number;
};

const SPRITE_HUES = ['#eef2fb', '#dcd0ff', '#b79bff', '#9fc2ff'] as const;
const SPRITE_DIM = 40;

/**
 * Pre-bake glowing circular starlight sprites once at startup so the RAF loop
 * executes fast GPU texture blits (`drawImage`) instead of per-particle `shadowBlur`.
 */
function buildGlowSprites(): HTMLCanvasElement[] {
  return SPRITE_HUES.map((hex) => {
    const off = document.createElement('canvas');
    off.width = SPRITE_DIM;
    off.height = SPRITE_DIM;
    const octx = off.getContext('2d');
    if (octx) {
      const half = SPRITE_DIM / 2;
      const g = octx.createRadialGradient(half, half, 0, half, half, half);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.24, hex);
      g.addColorStop(0.5, 'rgba(139, 111, 224, 0.28)');
      g.addColorStop(1, 'rgba(139, 111, 224, 0)');
      octx.fillStyle = g;
      octx.fillRect(0, 0, SPRITE_DIM, SPRITE_DIM);
    }
    return off;
  });
}

function resolveCursorMode(target: EventTarget | null): CursorMode {
  if (!(target instanceof Element)) return 'default';
  if (target.closest('input, textarea, select, [contenteditable="true"]')) {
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
 * Global minimal 3D orbital cursor + hardware-friendly starlight hover trail.
 * - Active across 2D & 3D modes on fine-pointer desktop displays only
 * - Uses pre-baked offscreen glow sprites (zero runtime shadowBlur bottlenecks)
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

    const sprites = buildGlowSprites();
    document.documentElement.classList.add('cosmic-cursor-active');

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    const syncCanvasSize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      // Cap DPR at 1.5 for crisp sprites with ~44% less fullscreen fill-rate on Retina screens
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncCanvasSize();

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
    let lastStyledAccent: boolean | null = null;
    let scaleCurr = 1;
    let spinDeg = 0;
    let tiltX = 0;
    let tiltY = 0;
    let opacityCurr = 0;
    let canvasDirty = false;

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
      for (let i = 0; i < count; i++) {
        motes.push({
          x: x + (Math.random() - 0.5) * 9,
          y: y + (Math.random() - 0.5) * 9,
          vx: dx * 0.12 + (Math.random() - 0.5) * 0.65,
          vy: dy * 0.12 + (Math.random() - 0.5) * 0.65,
          life: 0,
          maxLife: 22 + Math.random() * 16,
          size: (accent ? 2.4 : 1.9) + Math.random() * 2.2,
          spriteIdx: accent ? Math.floor(Math.random() * 3) : Math.floor(Math.random() * SPRITE_HUES.length),
        });
      }
      if (motes.length > 72) {
        motes.splice(0, motes.length - 72);
      }
    };

    const startLoop = () => {
      if (rafId !== null) return;
      lastTs = performance.now();

      const tick = (now: number) => {
        const dt = Math.min(0.05, Math.max(0.004, (now - lastTs) / 1000));
        lastTs = now;

        // Crisp high-responsiveness core & smooth damped 3D orbital ring
        const coreAlpha = 1 - Math.exp(-dt * 60);
        const ringAlpha = 1 - Math.exp(-dt * 21);
        const stateAlpha = 1 - Math.exp(-dt * 18);

        const prevRingX = ringX;
        const prevRingY = ringY;
        coreX += (targetX - coreX) * coreAlpha;
        coreY += (targetY - coreY) * coreAlpha;
        ringX += (targetX - ringX) * ringAlpha;
        ringY += (targetY - ringY) * ringAlpha;

        const velX = (ringX - prevRingX) / Math.max(dt, 0.008);
        const velY = (ringY - prevRingY) / Math.max(dt, 0.008);

        const tiltDamp = curMode === 'pointer' ? 0.35 : 1;
        const desiredTiltX = Math.max(-24, Math.min(24, -velY * 0.016 * tiltDamp));
        const desiredTiltY = Math.max(-24, Math.min(24, velX * 0.016 * tiltDamp));
        tiltX += (desiredTiltX - tiltX) * stateAlpha;
        tiltY += (desiredTiltY - tiltY) * stateAlpha;

        const targetScale = isPressed
          ? 0.84
          : curMode === 'pointer'
            ? 1.4
            : curMode === 'nameplate'
              ? 1.24
              : curMode === 'text'
                ? 1.16
                : 1;
        scaleCurr += (targetScale - scaleCurr) * stateAlpha;

        const targetOpacity = !isInside || !hasMoved || curMode === 'hidden' ? 0 : 1;
        opacityCurr += (targetOpacity - opacityCurr) * stateAlpha;

        const speed2 = velX * velX + velY * velY;
        if (speed2 > 4) {
          spinDeg = (spinDeg + dt * (curMode === 'pointer' ? 54 : 24)) % 360;
        }

        if (coreRef.current) {
          const coreScale = isPressed ? 1.2 : curMode === 'pointer' ? 0.65 : 1;
          coreRef.current.style.opacity = `${opacityCurr.toFixed(3)}`;
          coreRef.current.style.transform = `translate3d(${coreX.toFixed(1)}px, ${coreY.toFixed(1)}px, 0) translate(-50%, -50%) rotate(45deg) scale(${coreScale})`;
        }

        if (gimbalWrapRef.current && gimbalRingRef.current) {
          gimbalWrapRef.current.style.opacity = `${(opacityCurr * (curMode === 'pointer' ? 0.95 : 0.82)).toFixed(3)}`;
          gimbalWrapRef.current.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0) translate(-50%, -50%) perspective(340px) rotateX(${tiltX.toFixed(1)}deg) rotateY(${tiltY.toFixed(1)}deg) scale(${scaleCurr.toFixed(3)})`;
          gimbalRingRef.current.style.transform = `rotate(${spinDeg.toFixed(1)}deg)`;

          const isAccent = curMode === 'pointer' || curMode === 'nameplate';
          if (isAccent !== lastStyledAccent) {
            lastStyledAccent = isAccent;
            gimbalRingRef.current.style.borderColor = isAccent
              ? 'rgba(183, 155, 255, 0.72)'
              : 'rgba(183, 155, 255, 0.42)';
            gimbalRingRef.current.style.boxShadow = isAccent
              ? '0 0 14px rgba(139, 111, 224, 0.22)'
              : 'none';
          }
        }

        // Fast sprite blit loop (0 shadowBlur, 0 path tessellation)
        if (motes.length > 0 || canvasDirty) {
          ctx.clearRect(0, 0, vw, vh);
          canvasDirty = motes.length > 0;

          for (let i = motes.length - 1; i >= 0; i--) {
            const m = motes[i];
            m.x += m.vx;
            m.y += m.vy;
            m.vx *= 0.92;
            m.vy = m.vy * 0.92 - 0.014;
            m.life += 1;

            if (m.life >= m.maxLife) {
              motes.splice(i, 1);
              continue;
            }

            const t = m.life / m.maxLife;
            const alpha = Math.sin(Math.min(t * 4, 1) * (Math.PI / 2)) * (1 - t);
            const r = m.size * (1.2 - t * 0.35);
            ctx.globalAlpha = alpha * 0.85;
            ctx.drawImage(sprites[m.spriteIdx], m.x - r, m.y - r, r * 2, r * 2);
          }
          ctx.globalAlpha = 1;
        }

        const distSettled =
          Math.hypot(targetX - ringX, targetY - ringY) < 0.2 &&
          Math.hypot(targetX - coreX, targetY - coreY) < 0.2 &&
          Math.abs(tiltX) < 0.2 &&
          Math.abs(tiltY) < 0.2 &&
          Math.abs(targetScale - scaleCurr) < 0.01 &&
          Math.abs(targetOpacity - opacityCurr) < 0.01;

        if (motes.length > 0 || canvasDirty || !distSettled) {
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

      if (dist >= 6 && curMode !== 'hidden') {
        const count = Math.min(
          curMode === 'nameplate' ? 3 : 2,
          Math.max(1, Math.floor(dist / 14))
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
        spawnMotes(e.clientX, e.clientY, 0, -1.8, 4, true);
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
      {/* Fast pre-baked sprite stardust trail canvas */}
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0" />

      {/* Outer 3D Orbital Gimbal Ring */}
      <div
        ref={gimbalWrapRef}
        style={{ opacity: 0 }}
        className="pointer-events-none fixed left-0 top-0 z-[9999] will-change-transform"
      >
        <div
          ref={gimbalRingRef}
          className="relative h-7 w-7 rounded-full border border-rim-hi/40 transition-[border-color] duration-200"
        >
          <span className="absolute inset-[5px] rounded-full border border-white/15 border-t-transparent border-b-transparent" />
          <span className="absolute -inset-[1px] rounded-full border-t-[1.5px] border-t-white/75 border-r-transparent border-b-rim-hi/45 border-l-transparent" />
          <span className="absolute -top-[2px] left-1/2 h-[3.5px] w-[1px] -translate-x-1/2 bg-white/85" />
          <span className="absolute -bottom-[2px] left-1/2 h-[3.5px] w-[1px] -translate-x-1/2 bg-rim-hi/65" />
        </div>
      </div>

      {/* Zero-lag Faceted Precision Core */}
      <div
        ref={coreRef}
        style={{ opacity: 0 }}
        className="pointer-events-none fixed left-0 top-0 z-[9999] h-1.5 w-1.5 bg-[#EEF2FB] shadow-[0_0_8px_rgba(183,155,255,0.85)] will-change-transform"
      />
    </div>
  );
}
