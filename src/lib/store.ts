// Lightweight mutable state read inside R3F useFrame at 60fps without React re-renders.

export const globalState = {
  /** Raw page scroll progress, 0..1 (written by ScrollTracker). */
  scrollProgress: 0,
  /** Smoothed beat coordinate, 0..1 — one beat per section (written by CameraRig). */
  beatU: 0,
  /** Live world position of Earth (moves during the Earthrise finale), read by Spacecraft. */
  earthPos: { x: 0, y: -60, z: -90 },
  /** Earth's visibility during the finale, 0..1 (spacecraft fade with it). */
  earthReveal: 0,
  /** Live moon centre and scale (the finale grows and lowers it into a horizon). */
  moonPos: { x: 0, y: 0, z: 0 },
  moonScale: 1,
  /** Star brightness multiplier set by the light story (eclipse reveals stars). */
  starBoost: 1,
};
