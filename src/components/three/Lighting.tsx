'use client';

/**
 * Global fill only. The Sun (see Sun.tsx) is the single key light for the scene, and
 * earthshine fills the night side — a fixed front light here would erase the phases.
 * A whisper of cool ambient keeps the darkest shapes from crushing to pure black.
 */
export default function Lighting() {
  return <ambientLight intensity={0.012} color="#b4bccb" />;
}
