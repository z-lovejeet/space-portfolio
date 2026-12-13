import * as THREE from 'three';

/**
 * Live unit vector from the Moon toward the Sun, rewritten every frame by <Sun />.
 * Earth's day/night and cloud shaders hold this exact object as a uniform value,
 * so they follow the light story with no extra wiring.
 */
export const SUN_DIR = new THREE.Vector3(0.62, 0.6, 0.34).normalize();
