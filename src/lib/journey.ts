/**
 * THE JOURNEY — one lunar orbit told through light.
 *
 * Shared by the 3D scene, the 2D backdrop and the phase readout so every mode shows
 * the same moon at the same scroll position. Framework-free (no React / three).
 *
 *   scroll progress (0..1) ──measureStops──▶ beat coordinate u (0..1, 8 beats)
 *   u ──sampleLunar──▶ phase angle, lit side, corona, earthshine, star brightness
 *
 * Phase angle θ is the Sun–Moon–viewer angle: 0° = full, 90° = quarter, 180° = new.
 * At 180° the Sun sits directly behind the Moon: a total eclipse with the corona.
 * Tilt φ is where the lit side faces on screen: 0° = right, 90° = up, 180° = left.
 */

export const SECTION_IDS = [
  'home',
  'about',
  'projects',
  'skills',
  'education',
  'hackathons',
  'profile',
  'contact',
] as const;

export const BEAT_COUNT = SECTION_IDS.length - 1;

/** Fallback beat positions (scroll progress) used until the real layout is measured. */
export const DEFAULT_STOPS = [0.0, 0.11, 0.24, 0.37, 0.49, 0.62, 0.83, 0.94];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const smoothstep = (a: number, b: number, v: number) => smooth(clamp01((v - a) / (b - a)));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Where each section's beat lands in page-scroll progress. A beat "arrives" when the
 * section's top reaches ~36% of the viewport (the last at ~30%, so the finale
 * completes as Contact settles).
 */
export function measureStops(): number[] {
  if (typeof document === 'undefined') return DEFAULT_STOPS;
  const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
  const stops: number[] = [];
  let prev = -0.02;
  SECTION_IDS.forEach((id, idx) => {
    if (idx === 0) {
      stops.push(0);
      prev = 0;
      return;
    }
    const el = document.getElementById(id);
    let stop = DEFAULT_STOPS[idx];
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY;
      // The finale lands once Contact is well up the screen, so the end of Honors has
      // scrolled away by the time Earth stands over the horizon.
      const offset = idx === SECTION_IDS.length - 1 ? 0.3 : 0.36;
      stop = Math.min(0.98, Math.max(0, (top - window.innerHeight * offset) / maxScroll));
    }
    stop = Math.max(prev + 0.02, Math.min(0.985, stop));
    stops.push(stop);
    prev = stop;
  });
  return stops;
}

/**
 * Where each section's copy actually ends on the right, in CSS px from the viewport's
 * left edge: its lines of text and its controls, not their full-width boxes. The
 * camera and the 2D backdrop keep the Moon clear of it. null where nothing measured.
 */
export function measureTextEdges(): (number | null)[] {
  if (typeof document === 'undefined') return SECTION_IDS.map(() => null);
  const range = document.createRange();
  const filter: NodeFilter = {
    acceptNode: (n) =>
      n.nodeValue && n.nodeValue.trim() && !n.parentElement?.closest('.sr-only')
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_REJECT,
  };
  return SECTION_IDS.map((id) => {
    const section = document.getElementById(id);
    if (!section) return null;
    let right = 0;
    const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT, filter);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      range.selectNodeContents(n);
      const rects = range.getClientRects();
      for (let i = 0; i < rects.length; i++) if (rects[i].width > 0) right = Math.max(right, rects[i].right);
    }
    section.querySelectorAll('button, svg, img, input, textarea, select').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) right = Math.max(right, r.right);
    });
    return right > 0 ? right : null;
  });
}

/**
 * Re-measure the copy's right edges whenever the layout may have moved (load, fonts,
 * the opening titles settling, resizes, panels opening) and report them. Debounced,
 * since the walk touches every line of text. Returns a function that stops watching.
 */
export function watchTextEdges(onChange: (edges: (number | null)[]) => void): () => void {
  let disposed = false;
  let timer = 0;
  const run = () => {
    if (!disposed) onChange(measureTextEdges());
  };
  const schedule = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(run, 220);
  };
  schedule();
  const settled = window.setTimeout(schedule, 2800);
  document.fonts?.ready.then(schedule).catch(() => {});
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null;
  ro?.observe(document.body);
  window.addEventListener('resize', schedule);
  return () => {
    disposed = true;
    window.clearTimeout(timer);
    window.clearTimeout(settled);
    ro?.disconnect();
    window.removeEventListener('resize', schedule);
  };
}

/** Map raw scroll progress onto the beat coordinate u ∈ [0,1] (beat i at u = i / 7). */
export function mapScrollToBeatU(t: number, stops: number[]): number {
  const clamped = clamp01(t);
  const last = stops.length - 1;
  if (clamped <= stops[0]) return 0;
  if (clamped >= stops[last]) return 1;
  for (let i = 0; i < last; i++) {
    const a = stops[i];
    const b = stops[i + 1];
    if (clamped >= a && clamped <= b) {
      return (i + (clamped - a) / Math.max(0.0001, b - a)) / BEAT_COUNT;
    }
  }
  return clamped;
}

type LunarKey = {
  /** Sun–Moon–viewer angle in degrees */
  phase: number;
  /** Lit-side direction arriving at / leaving this beat (flips only while invisible) */
  tiltIn: number;
  tiltOut: number;
  label: string;
};

/**
 * One beat per section. The lit side flips from right (waxing) to left (waning) at
 * full moon, and again during totality — both moments where the flip can't be seen.
 */
export const LUNAR_KEYS: LunarKey[] = [
  { phase: 132, tiltIn: 24, tiltOut: 24, label: 'Waxing crescent' }, // Hero
  { phase: 94, tiltIn: 22, tiltOut: 22, label: 'First quarter' }, // About
  { phase: 50, tiltIn: 20, tiltOut: 20, label: 'Waxing gibbous' }, // Projects
  { phase: 4, tiltIn: 20, tiltOut: 160, label: 'Full moon' }, // Skills
  { phase: 66, tiltIn: 160, tiltOut: 160, label: 'Waning gibbous' }, // Education
  { phase: 180, tiltIn: 165, tiltOut: 125, label: 'Total eclipse' }, // Hackathons
  { phase: 160, tiltIn: 125, tiltOut: 125, label: 'Sunrise' }, // Honors (breaks the upper-left limb, in view)
  { phase: 104, tiltIn: 16, tiltOut: 16, label: 'Earthrise' }, // Contact: a low Sun rakes the horizon (long shadows)
];

export type LunarSample = {
  /** Continuous beat position, 0..7 */
  beat: number;
  phase: number;
  tilt: number;
  /** Illuminated fraction of the visible disc, 0..1 */
  lit: number;
  /** Corona strength, 0..1 (peaks at totality) */
  corona: number;
  /** Faint blue light on the night side, stronger as the visible disc darkens */
  earthshine: number;
  /** Star brightness multiplier (moon glare dims them, totality reveals them) */
  stars: number;
  /** Finale (Earthrise) progress, 0..1 */
  finale: number;
  label: string;
};

export function createLunarSample(): LunarSample {
  return { beat: 0, phase: 142, tilt: 24, lit: 0.1, corona: 0, earthshine: 0.1, stars: 1, finale: 0, label: LUNAR_KEYS[0].label };
}

/** Phase, light and atmosphere for beat coordinate u. Writes into `out` (no allocation). */
export function sampleLunar(u: number, out: LunarSample): LunarSample {
  const x = clamp01(u) * BEAT_COUNT;
  const i = Math.min(BEAT_COUNT - 1, Math.floor(x));
  const s = smooth(x - i); // hold on each beat, move between them
  const a = LUNAR_KEYS[i];
  const b = LUNAR_KEYS[i + 1];

  out.beat = x;
  out.phase = lerp(a.phase, b.phase, s);
  out.tilt = lerp(a.tiltOut, b.tiltIn, s);
  out.lit = (1 + Math.cos((out.phase * Math.PI) / 180)) / 2;
  out.corona = smoothstep(150, 179, out.phase);
  out.earthshine = 0.035 + 0.1 * smoothstep(80, 172, out.phase);
  out.stars = 0.82 + 0.55 * out.corona - 0.22 * smoothstep(45, 0, out.phase);
  out.finale = smoothstep(6.1, 7, x);
  out.label = LUNAR_KEYS[Math.min(BEAT_COUNT, Math.round(x))].label;
  return out;
}
