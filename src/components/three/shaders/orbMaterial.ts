import * as THREE from 'three';

// --- Outer Glass Shell Shader Injection ---
// Injected into MeshPhysicalMaterial's onBeforeCompile
// Adds subtle vertex displacement (wobble) to make it feel organic.

export const glassShaderInjection = (shader: any, timeRef: React.MutableRefObject<{ uTime: { value: number }, uDistortion: { value: number } }>) => {
  // Inject time and distortion uniforms
  shader.uniforms.uTime = { value: 0 };
  shader.uniforms.uDistortion = { value: 0.05 };
  shader.uniforms.uMouse = { value: new THREE.Vector2(0, 0) };
  
  // Update uniform in the render loop by passing a reference to shader.uniforms to the component
  // Or we just update the timeRef and read it here (dirty but works if we patch it)
  // Actually, standard way is to modify shader.uniforms and return it to component to update.
  
  shader.vertexShader = shader.vertexShader.replace(
    '#include <common>',
    `
    #include <common>
    uniform float uTime;
    uniform float uDistortion;
    uniform vec2 uMouse;
    
    // Simple 3D noise function
    vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
    vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
    float snoise(vec3 v) {
      const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
      const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);
      vec3 i  = floor(v + dot(v, C.yyy) );
      vec3 x0 = v - i + dot(i, C.xxx) ;
      vec3 g = step(x0.yzx, x0.xyz);
      vec3 l = 1.0 - g;
      vec3 i1 = min( g.xyz, l.zxy );
      vec3 i2 = max( g.xyz, l.zxy );
      vec3 x1 = x0 - i1 + C.xxx;
      vec3 x2 = x0 - i2 + C.yyy;
      vec3 x3 = x0 - D.yyy;
      i = mod289(i);
      vec4 p = permute( permute( permute(
                i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
              + i.y + vec4(0.0, i1.y, i2.y, 1.0 ))
              + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));
      float n_ = 0.142857142857;
      vec3  ns = n_ * D.wyz - D.xzx;
      vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
      vec4 x_ = floor(j * ns.z);
      vec4 y_ = floor(j - 7.0 * x_ );
      vec4 x = x_ *ns.x + ns.yyyy;
      vec4 y = y_ *ns.x + ns.yyyy;
      vec4 h = 1.0 - abs(x) - abs(y);
      vec4 b0 = vec4( x.xy, y.xy );
      vec4 b1 = vec4( x.zw, y.zw );
      vec4 s0 = floor(b0)*2.0 + 1.0;
      vec4 s1 = floor(b1)*2.0 + 1.0;
      vec4 sh = -step(h, vec4(0.0));
      vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
      vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;
      vec3 p0 = vec3(a0.xy,h.x);
      vec3 p1 = vec3(a0.zw,h.y);
      vec3 p2 = vec3(a1.xy,h.z);
      vec3 p3 = vec3(a1.zw,h.w);
      vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
      p0 *= norm.x;
      p1 *= norm.y;
      p2 *= norm.z;
      p3 *= norm.w;
      vec4 m = max(0.5 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
      m = m * m;
      return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3) ) );
    }
    `
  );

  shader.vertexShader = shader.vertexShader.replace(
    '#include <begin_vertex>',
    `
    #include <begin_vertex>
    
    // Add subtle displacement controlled by uDistortion and gaze
    float noise = snoise(vec3(position.xy * 2.0, position.z * 2.0 + uTime * 0.5));
    
    // Simulate gaze by increasing distortion on the side facing the mouse
    float gazeBias = max(0.0, dot(normalize(normal.xy), normalize(uMouse + vec2(0.001))));
    float gazeIntensity = 1.0 + (gazeBias * length(uMouse) * 2.0);
    
    transformed += normal * noise * uDistortion * gazeIntensity;
    `
  );
  
  return shader;
};

// --- Inner Core Shader Material ---
// A custom ShaderMaterial that generates a swirling energy core.

export const CoreShaderMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uColor1: { value: new THREE.Color('#a06bff') }, // Violet
    uColor2: { value: new THREE.Color('#e8b25c') }, // Gold
  },
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vPosition;
    varying vec3 vNormal;
    void main() {
      vUv = uv;
      vPosition = position;
      vNormal = normalize(normalMatrix * normal);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform vec2 uMouse;
    uniform vec3 uColor1;
    uniform vec3 uColor2;
    
    varying vec2 vUv;
    varying vec3 vPosition;
    varying vec3 vNormal;

    // Simplex 3D Noise 
    vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
    vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
    float snoise(vec3 v) {
      const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
      const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);
      vec3 i  = floor(v + dot(v, C.yyy) );
      vec3 x0 = v - i + dot(i, C.xxx) ;
      vec3 g = step(x0.yzx, x0.xyz);
      vec3 l = 1.0 - g;
      vec3 i1 = min( g.xyz, l.zxy );
      vec3 i2 = max( g.xyz, l.zxy );
      vec3 x1 = x0 - i1 + C.xxx;
      vec3 x2 = x0 - i2 + C.yyy;
      vec3 x3 = x0 - D.yyy;
      i = mod289(i);
      vec4 p = permute( permute( permute(
                i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
              + i.y + vec4(0.0, i1.y, i2.y, 1.0 ))
              + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));
      float n_ = 0.142857142857;
      vec3  ns = n_ * D.wyz - D.xzx;
      vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
      vec4 x_ = floor(j * ns.z);
      vec4 y_ = floor(j - 7.0 * x_ );
      vec4 x = x_ *ns.x + ns.yyyy;
      vec4 y = y_ *ns.x + ns.yyyy;
      vec4 h = 1.0 - abs(x) - abs(y);
      vec4 b0 = vec4( x.xy, y.xy );
      vec4 b1 = vec4( x.zw, y.zw );
      vec4 s0 = floor(b0)*2.0 + 1.0;
      vec4 s1 = floor(b1)*2.0 + 1.0;
      vec4 sh = -step(h, vec4(0.0));
      vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
      vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;
      vec3 p0 = vec3(a0.xy,h.x);
      vec3 p1 = vec3(a0.zw,h.y);
      vec3 p2 = vec3(a1.xy,h.z);
      vec3 p3 = vec3(a1.zw,h.w);
      vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
      p0 *= norm.x;
      p1 *= norm.y;
      p2 *= norm.z;
      p3 *= norm.w;
      vec4 m = max(0.5 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
      m = m * m;
      return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3) ) );
    }

    void main() {
      // Create mysterious procedural energy pattern
      float distance = length(vPosition);
      
      // Multi-octave noise for detailed energy clouds
      float noise1 = snoise(vPosition * 2.5 + vec3(uTime * 0.4, uTime * 0.2, 0.0));
      float noise2 = snoise(vPosition * 5.0 - vec3(0.0, uTime * 0.5, uTime * 0.3));
      float combinedNoise = (noise1 * 0.6 + noise2 * 0.4);
      
      // Mix colors based on procedural noise
      float mixFactor = smoothstep(-0.5, 0.5, combinedNoise);
      vec3 finalColor = mix(uColor1, uColor2, mixFactor);
      
      // Calculate a soft Fresnel glow based on normal (facing camera)
      // Since it's a core, we want it denser at the center, softer at edges, 
      // but the noise gives it structure.
      float fresnel = dot(vNormal, vec3(0.0, 0.0, 1.0));
      fresnel = max(0.0, fresnel);
      
      // Add intense energy hotspots where noise peaks
      float hotspot = smoothstep(0.3, 0.8, combinedNoise);
      finalColor += uColor2 * hotspot * 0.5; // Bright gold flashes
      
      // The Gaze: Concentrate plasma towards the mouse
      vec2 dirToMouse = normalize(uMouse + vec2(0.001));
      float gazeFocus = max(0.0, dot(normalize(vNormal.xy), dirToMouse));
      float gazeEnergy = smoothstep(0.7, 1.0, gazeFocus) * length(uMouse) * 1.5;
      finalColor += mix(uColor1, uColor2, gazeEnergy) * gazeEnergy;
      
      // Fade out towards the absolute edges
      float edgeAlpha = 1.0 - smoothstep(0.6, 1.0, distance);
      
      // Base transparency is modulated by the noise to make it look like a cloud/plasma
      float noiseAlpha = smoothstep(-0.4, 0.8, combinedNoise) * 0.8 + 0.2;
      
      gl_FragColor = vec4(finalColor, edgeAlpha * noiseAlpha);
    }
  `
};
