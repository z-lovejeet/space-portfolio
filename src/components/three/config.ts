export const CONFIG = {
  camera: {
    fov: 35,
    near: 0.1,
    far: 100,
    defaultPosition: [0, 0, 10] as const,
    parallaxFactor: 0.8, // Increased for deeper perspective
    scrollDampSpeed: 0.5,
    parallaxDampSpeed: 0.15, // Slower damping for heavier, cinematic feel
    maxScrollY: -1.5, // subtle scene parallax; the CameraRig now does the cinematic vertical work
  },
  particles: {
    mobileCount: 150,
    desktopCount: 400,
    baseSpeed: 0.1,
    speedVariance: 0.4,
    baseAmplitude: 0.5,
    amplitudeVariance: 1.5,
  },
  stars: {
    mobileCount: 1800,
    desktopCount: 5200,
    size: 36,          // base pixel-size multiplier (scaled by per-star scale + distance)
    radiusMin: 12,     // inner shell radius
    radiusMax: 58,     // outer shell radius (far, dim, low-parallax stars)
    parallax: 0.5,     // mouse parallax strength (weighted by star depth)
    driftAmplitude: 0.18, // zero-g positional drift
  },
  cosmos: {
    asteroidCount: 14,   // drifting low-poly rocks
    nebulaCount: 5,      // soft additive dust clouds
    fieldSpread: 30,     // xy spread of the field
    depthNear: -10,      // nearest cosmic element Z
    depthFar: -34,       // farthest cosmic element Z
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
  moon: {
    radius: 3.2,           // target world radius (normalized from GLB bounds)
    idleRotationSpeed: 0.028, // majestic slow spin (rad/sec)
    surfaceRoughness: 0.95,   // matte lunar regolith
    rimPower: 2.6,            // fresnel falloff for the atmospheric rim
    rimIntensity: 0.85,      // base cool-rim glow strength
    rimIntensityHover: 1.6,  // rim glow when hovered
    hoverScale: 1.03,        // subtle swell on hover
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
