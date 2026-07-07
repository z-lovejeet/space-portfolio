/**
 * Scene tuning constants. Trimmed in Phase 9 to only what's actually consumed —
 * the dead `camera` / `particles` / `stars` / `cosmos` / `orb` / `material` blocks
 * (all 0 usages, left over from the pre-redesign orb scene) were removed. Live
 * per-component tuning now lives in each component; only the moon reads from here.
 */
export const CONFIG = {
  moon: {
    radius: 3.2,              // target world radius (normalized from GLB bounds)
    idleRotationSpeed: 0.028, // majestic slow spin (rad/sec)
    surfaceRoughness: 0.95,   // matte lunar regolith
    rimPower: 2.6,            // fresnel falloff for the atmospheric rim
    rimIntensity: 0.85,       // base cool-rim glow strength
    rimIntensityHover: 1.6,   // rim glow when hovered
    hoverScale: 1.03,         // subtle swell on hover
  },
};
