'use client';

import { SPACE } from '@/theme/tokens';

/**
 * Deep-space lighting rig: low ambient, cool starlight directional fill,
 * and subtle back rim accent.
 */
export default function Lighting() {
  return (
    <>
      <ambientLight intensity={0.12} color={SPACE.void2} />
      <directionalLight position={[4, 5, 6]} intensity={1.1} color={SPACE.star} />
      <pointLight position={[-6, -3, -5]} intensity={1.6} color={SPACE.rim} distance={26} />
    </>
  );
}
