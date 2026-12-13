'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

/**
 * The 2D mode's sky: light enough for any phone, alive enough to feel like space.
 *
 *   the Milky Way   a real photograph (ESO/S. Brunier, CC BY 4.0) laid diagonally,
 *                   drifting very slowly
 *   stars           three SVG depths that part as you scroll and move the pointer
 *   twinkle         the brightest stars breathe, a few with diffraction spikes
 *   objects         asteroids tumbling in place, a satellite crossing with a blinking light
 *   meteors         a shower from one radiant (up and to the right), in clusters of
 *                   one to three; every streak
 *                   reappears somewhere new, and a click or tap on empty space
 *                   launches one from that spot
 *
 * Desktop and phones get their own composition (CSS picks one; the other is never
 * painted). Everything is SVG + CSS animation: no WebGL, no 3D models. Under
 * reduced motion it all holds still.
 */

type Comp = {
  key: 'd' | 'm';
  w: number;
  h: number;
  far: number;
  mid: number;
  bright: number;
  meteors: number;
  asteroids: { x: number; y: number; r: number }[];
  satellite: { y: number; dur: number };
};

const DESKTOP: Comp = {
  key: 'd',
  w: 1440,
  h: 900,
  far: 230,
  mid: 80,
  bright: 26,
  meteors: 6, // clusters
  asteroids: [
    { x: 1250, y: 690, r: 15 },
    { x: 1330, y: 230, r: 9 },
    { x: 930, y: 820, r: 6 },
  ],
  satellite: { y: 120, dur: 95 },
};

const MOBILE: Comp = {
  key: 'm',
  w: 390,
  h: 844,
  far: 120,
  mid: 40,
  bright: 14,
  meteors: 4, // clusters
  asteroids: [
    { x: 330, y: 600, r: 9 },
    { x: 60, y: 760, r: 6 },
  ],
  satellite: { y: 90, dur: 60 },
};

// The shower's radiant, in composition units (up and to the right, off screen)
const RADIANT = (c: Comp) => ({ x: c.w * 1.22, y: -c.h * 0.28 });

/** Small, seedable PRNG: the same sky on the server and in the browser. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STAR_COLOURS = ['#F4F6FF', '#F4F6FF', '#F4F6FF', '#F4F6FF', '#F4F6FF', '#D6E4FF', '#D6E4FF', '#FFE8CC'];
const r2 = (v: number) => Math.round(v * 100) / 100;

type Star = { x: number; y: number; r: number; o: number; c: string };
function makeStars(seed: number, n: number, c: Comp, rMin: number, rMax: number, oMin: number, oMax: number): Star[] {
  const rand = mulberry32(seed);
  return Array.from({ length: n }, () => {
    const k = rand();
    return {
      x: r2(rand() * c.w),
      y: r2(rand() * c.h),
      r: r2(rMin + (rMax - rMin) * k * k),
      o: r2(oMin + (oMax - oMin) * rand()),
      c: STAR_COLOURS[Math.floor(rand() * STAR_COLOURS.length)],
    };
  });
}

/** An irregular rock outline around (0, 0): a closed, softened polygon. */
function rockPath(seed: number, r: number) {
  const rand = mulberry32(seed);
  const n = 10;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (0.72 + 0.38 * rand());
    return [Math.cos(a) * rr, Math.sin(a) * rr * (0.78 + 0.2 * rand())];
  });
  const mid = (p: number[], q: number[]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  let d = `M ${r2(mid(pts[n - 1], pts[0])[0])} ${r2(mid(pts[n - 1], pts[0])[1])}`;
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const m = mid(p, pts[(i + 1) % n]);
    d += ` Q ${r2(p[0])} ${r2(p[1])} ${r2(m[0])} ${r2(m[1])}`;
  }
  return `${d} Z`;
}

/** Where a meteor starts and which way its tail points (away from the radiant). */
function meteorPlacement(c: Comp, rand: () => number) {
  const x = c.w * (0.08 + 0.92 * rand());
  const y = c.h * (0.04 + 0.62 * rand());
  const R = RADIANT(c);
  const dx = x - R.x;
  const dy = y - R.y;
  const deg = (Math.atan2(-dy, -dx) * 180) / Math.PI; // tail points back toward the radiant
  return `translate(${r2(x)} ${r2(y)}) rotate(${r2(deg)})`;
}

type Spawned = { id: number; transform: string };

function Sky({ c, reduce }: { c: Comp; reduce: boolean }) {
  const p = `sky-${c.key}`;
  const seed = c.key === 'd' ? 11 : 29;
  const far = makeStars(seed, c.far, c, 0.35, 0.9, 0.22, 0.62);
  const mid = makeStars(seed + 1, c.mid, c, 0.6, 1.25, 0.5, 0.92);
  const bright = makeStars(seed + 2, c.bright, c, 0.9, 1.8, 0.75, 1);
  const rand = mulberry32(seed + 3);
  // The shower arrives in clusters: each cluster shares a rhythm, its 1-3 members
  // (now and then 4) a beat apart, so several often streak at once
  const meteors = Array.from({ length: c.meteors }, (_, k) => {
    const r = rand();
    const size = r < 0.3 ? 1 : r < 0.7 ? 2 : r < 0.95 ? 3 : 4;
    const period = r2(8 + rand() * 7);
    const base = -rand() * period;
    return Array.from({ length: size }, (_, j) => ({
      transform: meteorPlacement(c, rand),
      period,
      delay: r2(base + j * (0.06 + rand() * 0.3)),
      travel: Math.round((c.key === 'd' ? 380 : 220) + rand() * (c.key === 'd' ? 320 : 160)),
      scale: r2(0.7 + rand() * 0.9),
      fire: (k + j) % 5 === 4,
    }));
  }).flat();
  const [spawned, setSpawned] = useState<Spawned[]>([]);
  const meteorSvg = useRef<SVGSVGElement>(null);
  const root = useRef<HTMLDivElement>(null);

  // Parallax: the depths part as you scroll (everywhere) and move the pointer (mouse)
  useEffect(() => {
    if (reduce) return;
    const layers = Array.from(root.current?.querySelectorAll<HTMLDivElement>('[data-depth]') ?? []);
    const target = { x: 0, y: 0, s: 0 };
    const cur = { x: 0, y: 0, s: 0 };
    let raf = 0;
    const apply = () => {
      raf = 0;
      cur.x += (target.x - cur.x) * 0.08;
      cur.y += (target.y - cur.y) * 0.08;
      cur.s += (target.s - cur.s) * 0.12;
      layers.forEach((el) => {
        const k = Number(el.dataset.depth);
        el.style.transform = `translate3d(${r2(cur.x * 26 * k)}px, ${r2(cur.y * 18 * k - cur.s * 90 * k)}px, 0)`;
      });
      if (Math.abs(target.x - cur.x) + Math.abs(target.y - cur.y) + Math.abs(target.s - cur.s) > 0.001) raf = requestAnimationFrame(apply);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      target.x = -((e.clientX / window.innerWidth) * 2 - 1);
      target.y = -((e.clientY / window.innerHeight) * 2 - 1);
      kick();
    };
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      target.s = window.scrollY / max - 0.5;
      kick();
    };
    onScroll();
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, [reduce]);

  // A click or tap on empty space launches a shooting star from that spot
  useEffect(() => {
    if (reduce) return;
    let id = 0;
    const onDown = (e: PointerEvent) => {
      const svg = meteorSvg.current;
      if (!svg || svg.getClientRects().length === 0) return; // this composition isn't showing
      const t = e.target as Element | null;
      if (t?.closest('a, button, input, textarea, select, label, summary, [role="button"], [contenteditable="true"]')) return;
      const ctm = svg.getScreenCTM();
      if (!ctm) return;
      const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
      const R = RADIANT(c);
      const deg = (Math.atan2(-(pt.y - R.y), -(pt.x - R.x)) * 180) / Math.PI;
      const next = { id: ++id, transform: `translate(${r2(pt.x)} ${r2(pt.y)}) rotate(${r2(deg)})` };
      setSpawned((list) => [...list.slice(-3), next]);
    };
    window.addEventListener('pointerdown', onDown, { passive: true });
    return () => window.removeEventListener('pointerdown', onDown);
  }, [reduce, c]);

  const box = `0 0 ${c.w} ${c.h}`;
  const bleed = '-inset-[110px]';

  return (
    <div ref={root} className={`absolute inset-0 ${c.key === 'd' ? 'hidden md:block' : 'md:hidden'}`}>
      {/* The Milky Way, a real photograph, slowly drifting */}
      <div data-depth="0.35" className={`absolute ${bleed} will-change-transform`}>
        <div className={`sky-band sky-band-${c.key}`} />
      </div>

      {/* Far and mid stars: static drawings, moved only as whole layers */}
      <div data-depth="0.6" className={`absolute ${bleed} will-change-transform`}>
        <svg viewBox={box} preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          {far.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={s.c} opacity={s.o} />
          ))}
        </svg>
      </div>
      <div data-depth="1" className={`absolute ${bleed} will-change-transform`}>
        <svg viewBox={box} preserveAspectRatio="xMidYMid slice" className="sky-drift h-full w-full">
          {mid.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={s.c} opacity={s.o} />
          ))}
        </svg>
      </div>

      {/* Near: the brightest stars (twinkling), the rocks and the satellite */}
      <div data-depth="1.4" className={`absolute ${bleed} will-change-transform`}>
        <svg viewBox={box} preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <defs>
            <radialGradient id={`${p}-glow`}>
              <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
              <stop offset="0.25" stopColor="#dfe8ff" stopOpacity="0.35" />
              <stop offset="1" stopColor="#dfe8ff" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={`${p}-rock`} cx="0.32" cy="0.3" r="0.85">
              <stop offset="0" stopColor="#8a857c" />
              <stop offset="0.55" stopColor="#3b3833" />
              <stop offset="1" stopColor="#141311" />
            </radialGradient>
            <linearGradient id={`${p}-panel`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#3a4f7a" />
              <stop offset="1" stopColor="#121a2c" />
            </linearGradient>
          </defs>

          {bright.map((s, i) => (
            <g
              key={i}
              className="sky-twinkle"
              style={{ ['--o' as string]: s.o, ['--d' as string]: `${r2(2.6 + (i % 7) * 0.7)}s`, ['--dl' as string]: `${r2(-i * 0.83)}s` } as CSSProperties}
            >
              <circle cx={s.x} cy={s.y} r={s.r * 5} fill={`url(#${p}-glow)`} opacity={0.55} />
              <circle cx={s.x} cy={s.y} r={s.r * 0.75} fill="#fff" />
              {i % 6 === 0 && (
                <path
                  d={`M ${s.x - s.r * 7} ${s.y} H ${s.x + s.r * 7} M ${s.x} ${s.y - s.r * 7} V ${s.y + s.r * 7}`}
                  stroke="#e8eeff"
                  strokeOpacity="0.28"
                  strokeWidth="0.5"
                />
              )}
            </g>
          ))}

          {c.asteroids.map((a, i) => (
            <g key={i} transform={`translate(${a.x} ${a.y})`}>
              <g className="sky-bob" style={{ ['--bd' as string]: `${9 + i * 3}s`, ['--bdl' as string]: `${-i * 2.3}s` } as CSSProperties}>
                <g className="sky-tumble" style={{ ['--td' as string]: `${70 + i * 25}s`, ['--tdir' as string]: i % 2 ? 'reverse' : 'normal' } as CSSProperties}>
                  <path d={rockPath(seed + 10 + i, a.r)} fill={`url(#${p}-rock)`} />
                  <circle cx={a.r * 0.25} cy={-a.r * 0.1} r={a.r * 0.16} fill="#000" opacity="0.25" />
                  <circle cx={-a.r * 0.3} cy={a.r * 0.3} r={a.r * 0.1} fill="#000" opacity="0.22" />
                </g>
              </g>
            </g>
          ))}

          {/* A satellite crossing high, slowly, with a blinking light */}
          <g transform={`translate(0 ${c.satellite.y})`}>
            <g className="sky-cross" style={{ ['--cd' as string]: `${c.satellite.dur}s`, ['--cw' as string]: `${c.w + 160}px` } as CSSProperties}>
              <g transform="rotate(-8)">
                <rect x="-15" y="-2.6" width="11" height="5.2" fill={`url(#${p}-panel)`} stroke="#6b7ea8" strokeWidth="0.3" />
                <rect x="4" y="-2.6" width="11" height="5.2" fill={`url(#${p}-panel)`} stroke="#6b7ea8" strokeWidth="0.3" />
                <path d="M -9.5 -2.6 V 2.6 M 9.5 -2.6 V 2.6" stroke="#6b7ea8" strokeWidth="0.25" />
                <rect x="-3.6" y="-2.2" width="7.2" height="4.4" rx="0.8" fill="#c9c4b8" />
                <path d="M 0 -2.2 V -5.4" stroke="#c9c4b8" strokeWidth="0.4" />
                <circle cx="0" cy="-5.6" r="0.8" fill="#ff4d4d" className="sky-blink" />
              </g>
            </g>
          </g>
        </svg>
      </div>

      {/* The meteor shower */}
      <div data-depth="0.2" className={`absolute ${bleed} will-change-transform`}>
        <svg ref={meteorSvg} viewBox={box} preserveAspectRatio="xMidYMid slice" className="h-full w-full overflow-visible">
          <defs>
            <linearGradient id={`${p}-tail`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="140" y2="0">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="0.15" stopColor="#dfe8ff" stopOpacity="0.55" />
              <stop offset="1" stopColor="#dfe8ff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`${p}-fire`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="140" y2="0">
              <stop offset="0" stopColor="#f2fff4" stopOpacity="1" />
              <stop offset="0.12" stopColor="#9dffc0" stopOpacity="0.7" />
              <stop offset="1" stopColor="#bfe6ff" stopOpacity="0" />
            </linearGradient>
            <radialGradient id={`${p}-head`}>
              <stop offset="0" stopColor="#fff" stopOpacity="1" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
          </defs>
          {meteors.map((m, i) => (
            <g key={i} transform={m.transform}>
              <g
                className="sky-meteor"
                style={{ ['--mp' as string]: `${m.period}s`, ['--mdl' as string]: `${m.delay}s`, ['--mt' as string]: `${m.travel}px` } as CSSProperties}
                onAnimationIteration={(e) => {
                  // land somewhere new next time
                  (e.currentTarget.parentNode as SVGGElement | null)?.setAttribute('transform', meteorPlacement(c, Math.random));
                }}
              >
                <line
                  x1="0"
                  y1="0"
                  x2="140"
                  y2="0"
                  transform={`scale(${m.scale} 1)`}
                  stroke={`url(#${p}-${m.fire ? 'fire' : 'tail'})`}
                  strokeWidth={m.fire ? 2 : 1.35}
                  strokeLinecap="round"
                />
                <circle r={m.fire ? 3.6 : 2.3} fill={`url(#${p}-head)`} />
              </g>
            </g>
          ))}
          {spawned.map((m) => (
            <g key={m.id} transform={m.transform}>
              <g
                className="sky-meteor-once"
                style={{ ['--mt' as string]: `${c.key === 'd' ? 520 : 300}px` } as CSSProperties}
                onAnimationEnd={() => setSpawned((list) => list.filter((x) => x.id !== m.id))}
              >
                <line x1="0" y1="0" x2="140" y2="0" transform="scale(1.4 1)" stroke={`url(#${p}-fire)`} strokeWidth="1.8" strokeLinecap="round" />
                <circle r="3.4" fill={`url(#${p}-head)`} />
              </g>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

export default function SpaceBackdrop2D() {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden="true" className="sky-2d pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-void">
      <Sky c={DESKTOP} reduce={reduce} />
      <Sky c={MOBILE} reduce={reduce} />
    </div>
  );
}
