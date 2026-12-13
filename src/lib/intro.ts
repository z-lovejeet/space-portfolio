/**
 * THE OPENING (3D) — a moonrise, in three movements.
 *
 *   hold     low and close on the Moon's dark limb, the corona glowing, stars bright
 *   sunrise  the Sun breaks over that limb: a diamond ring and a lens streak
 *   reveal   the camera sweeps up and around in a slow arc to the hero shot while the
 *            crescent widens
 *
 * Light and camera run on separate, overlapping ease-in-out curves, so nothing lunges.
 * It starts as the loader lifts (no dead air: the Sun is moving within half a
 * second, the camera right after), plays once, and is
 * skipped when the page loads mid-scroll or the visitor prefers reduced motion.
 */

export const INTRO_MS = 6500;
/**
 * Phase the opening starts from: the Sun a whisker behind the limb as seen from the
 * close opening shot (where the Moon fills much of the frame), so it breaks over the
 * edge within a few hundred milliseconds instead of after a long dark hold.
 */
export const INTRO_PHASE = 162;

let startedAt: number | null = null;
let readyAt: number | null = null;
let skipped = false;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Plain smoothstep: eases in and out, but gets moving sooner than smootherstep. */
const smooth = (x: number) => x * x * (3 - 2 * x);
const soon = (t: number, a: number, b: number) => smooth(clamp01((t - a) / (b - a)));

/** The loader calls this as it fades away: the scene is on screen. */
export function markSceneReady() {
  if (readyAt === null) readyAt = typeof performance !== 'undefined' ? performance.now() : 0;
}

/** Start the moment the scene is on screen (or after `fallbackMs` regardless). */
export function maybeStartIntro(now: number, mountedAt: number, reducedMotion: boolean, fallbackMs = 3000) {
  if (startedAt !== null) return;
  if (readyAt !== null || now - mountedAt > fallbackMs) startIntro(reducedMotion);
}

export function startIntro(reducedMotion = false) {
  if (startedAt !== null) return;
  startedAt = typeof performance !== 'undefined' ? performance.now() : 0;
  skipped = reducedMotion || (typeof window !== 'undefined' && window.scrollY > 40);
}

function elapsed(now: number) {
  if (skipped) return 1;
  if (startedAt === null) return 0;
  return clamp01((now - startedAt) / INTRO_MS);
}

/** The light: the Sun breaks the limb, the crescent widens (0 → 1). */
export function introLight(now: number = performance.now()): number {
  return soon(elapsed(now), 0, 0.72);
}

/** The camera: holds, then sweeps up and around to the hero shot (0 → 1). */
export function introCamera(now: number = performance.now()): number {
  return soon(elapsed(now), 0.04, 1);
}

/** Kept for callers that only need "how far along" (the light). */
export const introProgress = introLight;

/** The scene is waiting for its opening (the loader is still up). */
export function introPending(): boolean {
  return startedAt === null;
}

export function introRunning(now: number = performance.now()): boolean {
  return startedAt !== null && !skipped && now - startedAt < INTRO_MS;
}
