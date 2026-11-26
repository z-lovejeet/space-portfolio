/**
 * SPACE THEME — single source of truth for the "Lunar Atelier" palette.
 *
 * Deep Space + Moon Silver. Framework-agnostic HEX strings ONLY (no three / no react)
 * so this file can be imported by tailwind.config.ts, globals bridges, DOM components,
 * AND the WebGL layer (via src/components/three/constants.ts, which wraps these in
 * THREE.Color). Do not add heavy imports here — keep it portable.
 *
 * See MASTER_REDESIGN_PLAN.md §0 for the locked reference palette.
 */

export const SPACE = {
  // --- Void / background (deepest → nebula hint) ---
  void0: '#05060a', // page base, deepest space
  void1: '#0a0e1a', // gradient mid
  void2: '#10182e', // subtle nebula hint

  // --- Moon ---
  moon: '#d8dce3',   // silver-white albedo tint
  moonLo: '#6b7280', // shadow / terminator

  // --- Stars ---
  star: '#eaf2ff',    // icy white starlight
  starDim: '#9fb2d4',  // distant blue stars

  // --- Accent / rim glow — refined space violet (primary accent everywhere) ---
  rim: '#8b6fe0',   // balanced violet — primary accent
  rimHi: '#b79bff', // brighter violet for hover / active

  // --- Text ---
  text: '#eef2fb',      // primary text on void
  textDim: '#9aa6bd',   // secondary text (solid form; use /opacity utilities too)
} as const;

export type SpaceToken = keyof typeof SPACE;
