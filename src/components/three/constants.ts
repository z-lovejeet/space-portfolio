import * as THREE from 'three';
import { SPACE } from '@/theme/tokens';

// Shared color constants bridging the space theme tokens to WebGL Hex/THREE.Color.
// Keys are kept stable so existing 3D components (orb/particles/nodes/lighting)
// recolor without structural changes. Values now source from the space palette.
export const COLORS = {
  // Lighting Colors
  ambient: SPACE.void2,      // deep nebula blue (shadow ambient)
  keyLight: SPACE.star,      // cool icy-white key light (moonlight)
  rimLight: SPACE.rim,       // cool cyan-blue rim / accent

  // Material Colors
  glassShell: SPACE.moon,    // silver-white for clean transmission (moon/glass)

  // Shader Gradients
  corePrimary: new THREE.Color(SPACE.rim),    // cool blue glow
  coreSecondary: new THREE.Color(SPACE.star), // icy white highlight

  particlePrimary: new THREE.Color(SPACE.star),   // starlight
  particleSecondary: new THREE.Color(SPACE.rimHi), // bright blue accent
};
