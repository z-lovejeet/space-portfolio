import * as THREE from 'three';

// Custom shader material for instanced particles
// Fades out particles based on distance from center to avoid hard clipping
export const ParticleShaderMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uScroll: { value: 0 }, // 0 to 1 for fading and intention blending
    uColor1: { value: new THREE.Color('#e8b25c') }, // Gold
    uColor2: { value: new THREE.Color('#a06bff') }, // Violet
  },
  vertexShader: `
    uniform float uTime;
    uniform float uScroll;
    
    // Instanced attributes
    attribute vec3 aRandomParams; // speed, amplitude, offset
    
    varying vec2 vUv;
    varying float vDistance;
    varying float vMixFactor;

    void main() {
      vUv = uv;
      
      vec3 pos = position;
      float speed = aRandomParams.x;
      float amplitude = aRandomParams.y;
      float offset = aRandomParams.z;
      
      // Intent 1: Random exploration (Hero)
      vec3 noisePos = vec3(
        cos(uTime * speed * 0.8 + offset) * amplitude * 0.5,
        sin(uTime * speed + offset) * amplitude,
        sin(uTime * speed * 0.5 + offset) * amplitude * 0.5
      );
      
      // Intent 2: Flowing streams (Middle)
      vec3 flowPos = vec3(
        mod(-uTime * speed * 2.0 + offset * 5.0 + 10.0, 20.0) - 10.0,
        sin(uTime * speed * 1.5 + offset) * (amplitude * 0.2),
        0.0
      );
      
      // Intent 3: Slow majestic spiral (Contact)
      float spiralRadius = 2.0 + amplitude;
      vec3 spiralPos = vec3(
        cos(uTime * speed * 0.3 + offset) * spiralRadius,
        mod(uTime * speed * 0.5 + offset * 5.0 + 10.0, 20.0) - 10.0,
        sin(uTime * speed * 0.3 + offset) * spiralRadius
      );

      // Smoothly blend intentions based on scroll
      vec3 finalOffset = noisePos;
      if (uScroll < 0.5) {
         finalOffset = mix(noisePos, flowPos, smoothstep(0.0, 0.5, uScroll));
      } else {
         finalOffset = mix(flowPos, spiralPos, smoothstep(0.5, 1.0, uScroll));
      }
      
      pos += finalOffset;
      
      vec4 mvPosition = instanceMatrix * vec4(pos, 1.0);
      mvPosition = modelViewMatrix * mvPosition;
      
      // Calculate distance for fading
      vDistance = length(mvPosition.xyz);
      
      // Determine color mix
      vMixFactor = fract(offset * 13.37); // Pseudo-random 0-1
      
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  fragmentShader: `
    uniform vec3 uColor1;
    uniform vec3 uColor2;
    uniform float uScroll;
    
    varying vec2 vUv;
    varying float vDistance;
    varying float vMixFactor;

    void main() {
      // Circle shape
      float distToCenter = length(vUv - 0.5);
      if (distToCenter > 0.5) discard;
      
      // Soft edge
      float alpha = smoothstep(0.5, 0.2, distToCenter);
      
      // Fade out in distance (e.g., past Z=15)
      float distanceFade = 1.0 - smoothstep(10.0, 25.0, vDistance);
      
      // Mix colors
      vec3 finalColor = mix(uColor1, uColor2, vMixFactor);
      
      // uScroll fades particles naturally as we reach the Contact section
      float scrollFade = 1.0 - (uScroll * 0.85); 
      
      gl_FragColor = vec4(finalColor, alpha * distanceFade * scrollFade * 0.6);
    }
  `
};
