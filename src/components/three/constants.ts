import * as THREE from 'three';

// Shared color constants bridging Tailwind palette to WebGL Hex/THREE.Color
export const COLORS = {
  // Lighting Colors
  ambient: '#1e2a4a',       // Dusk blue
  keyLight: '#f5efe6',      // Warm cream
  rimLight: '#e8b25c',      // Gold

  // Material Colors
  glassShell: '#ffffff',    // Pure white for clear transmission without milky tint
  
  // Shader Gradients
  corePrimary: new THREE.Color('#a06bff'), // Violet glow
  coreSecondary: new THREE.Color('#e8b25c'), // Gold glow
  
  particlePrimary: new THREE.Color('#e8b25c'),
  particleSecondary: new THREE.Color('#a06bff'),
};
