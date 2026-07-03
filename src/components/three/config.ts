export const CONFIG = {
  camera: {
    fov: 35,
    near: 0.1,
    far: 100,
    defaultPosition: [0, 0, 10] as const,
    parallaxFactor: 0.8, // Increased for deeper perspective
    scrollDampSpeed: 0.5,
    parallaxDampSpeed: 0.15, // Slower damping for heavier, cinematic feel
    maxScrollY: -5,
  },
  particles: {
    mobileCount: 150,
    desktopCount: 400,
    baseSpeed: 0.1,
    speedVariance: 0.4,
    baseAmplitude: 0.5,
    amplitudeVariance: 1.5,
  },
  orb: {
    radius: 2.2, // Reduced size by ~20% for better composition balance
    shellSegments: 64,
    coreSegments: 32,
    idleRotationY: 0.05,
    idleRotationZ: 0.02,
    bobSpeed: 0.3,
    bobAmplitude: 0.15,
  },
  material: {
    transmission: 0.99, // Almost perfectly transmissive
    roughness: 0.02, // Extremely smooth, less milky
    ior: 1.52, // Glass IOR
    thickness: 0.1, // Thinner shell to reveal core
    specularIntensity: 2.0, // Stronger reflections
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  }
};
