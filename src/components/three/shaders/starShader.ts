import * as THREE from 'three';

/**
 * Star point-cloud shader for the deep-space field.
 *  • depth-attenuated size (near stars larger)
 *  • per-star twinkle (brightness + subtle size pulse)
 *  • zero-g positional drift
 *  • depth-weighted mouse parallax (near stars parallax more than far)
 *  • additive soft-round glow with a bright core
 *  • gentle fade as the scroll journey deepens
 */
export const StarShaderMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uSize: { value: 26 },
    uPixelRatio: { value: 1 },
    uParallax: { value: new THREE.Vector2(0, 0) },
    uScroll: { value: 0 },
    uDrift: { value: 0.18 },
  },
  vertexShader: /* glsl */ `
    uniform float uTime;
    uniform float uSize;
    uniform float uPixelRatio;
    uniform vec2 uParallax;
    uniform float uScroll;
    uniform float uDrift;

    attribute float aScale;    // per-star base size
    attribute vec3  aColor;    // per-star color temperature
    attribute vec2  aTwinkle;  // x = twinkle speed, y = phase offset
    attribute float aDepth;    // 0 (near) .. 1 (far)

    varying vec3  vColor;
    varying float vTwinkle;

    void main() {
      vColor = aColor;

      vec3 p = position;

      // Zero-gravity drift — extremely slow, phase-varied per star
      p.x += sin(uTime * 0.05 + aTwinkle.y) * uDrift;
      p.y += cos(uTime * 0.04 + aTwinkle.y * 1.3) * uDrift;

      // Depth-weighted parallax: near stars (aDepth→0) shift more than far ones
      p.xy += uParallax * (1.0 - aDepth) * 2.0;

      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;

      // Twinkle: soften amplitude so it's a subtle pulse (0.75 to 1.0) instead of a harsh flicker
      float tw = 0.75 + 0.25 * sin(uTime * aTwinkle.x + aTwinkle.y);
      vTwinkle = tw;

      // Size: base * pixelRatio * distance attenuation * subtle twinkle pulse
      float sizePulse = 0.95 + 0.05 * tw;
      gl_PointSize = aScale * uSize * uPixelRatio * (1.0 / -mv.z) * sizePulse;
      // Never let a star fall below ~2.2px, or it shimmers/flickers when it drifts/scrolls
      gl_PointSize = max(gl_PointSize, 2.2 * uPixelRatio);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uScroll;

    varying vec3  vColor;
    varying float vTwinkle;

    void main() {
      vec2 uv = gl_PointCoord - 0.5;
      float d = length(uv);
      if (d > 0.5) discard;

      // Soft round falloff with a bright, tight core
      float soft = smoothstep(0.5, 0.0, d);
      float core = pow(soft, 3.0);
      // Higher contrast: punchier core, tighter/dimmer halo so faint fuzz recedes into
      // the (now darker) void and bright stars read as crisp points.
      float intensity = core * 1.05 + pow(soft, 1.6) * 0.14;

      float alpha = intensity * vTwinkle;

      // Brighter stars read whiter/hotter at the core (more contrast in temperature)
      vec3 col = mix(vColor, vec3(1.0), core * 0.6);
      col *= 1.0 + core * 0.35; // slight HDR overshoot on cores → catches bloom

      gl_FragColor = vec4(col, alpha);
    }
  `,
};
