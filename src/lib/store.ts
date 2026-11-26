// Lightweight mutable state read inside R3F useFrame at 60fps without React re-renders.

export const globalState = {
  scrollProgress: 0,
  // Live world position of Earth (moves during the Earthrise finale), read by Spacecraft.
  earthPos: { x: -16, y: 7, z: -32 },
};
