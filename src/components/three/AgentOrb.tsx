import { useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { glassShaderInjection, CoreShaderMaterial } from './shaders/orbMaterial';
import { CONFIG } from './config';
import { COLORS } from './constants';
import { easing } from 'maath';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { globalState } from '@/lib/store';

const smoothstep = (min: number, max: number, value: number) => {
  const x = Math.max(0, Math.min(1, (value - min) / (max - min)));
  return x * x * (3 - 2 * x);
};

export default function AgentOrb() {
  const orbGroupRef = useRef<THREE.Group>(null);
  const shellMaterialRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const coreMaterialRef = useRef<THREE.ShaderMaterial>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const prefersReducedMotion = useReducedMotion();
  const { viewport } = useThree();
  
  // Additional refs for fine-grained behavioural control
  const coreMeshRef = useRef<THREE.Mesh>(null);
  
  // Interaction states
  const [hovered, setHovered] = useState(false);
  const [active, setActive] = useState(false);
  
  // A ref to pass time, distortion, and gaze updates to the injected shader
  const uniformsRef = useRef({ 
    uTime: { value: 0 }, 
    uDistortion: { value: 0.05 },
    uMouse: { value: new THREE.Vector2(0, 0) }
  });
  
  // State for behaviour smoothing
  const behaviourState = useRef({
    energyFlowSpeed: 1.0,
    pulseMultiplier: 0.0
  });

  // Cached vectors for memory optimization in useFrame
  const targetScaleVec = useRef(new THREE.Vector3(1, 1, 1));
  const targetCoreScaleVec = useRef(new THREE.Vector3(1, 1, 1));

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    
    // Update shader uniforms (base time)
    uniformsRef.current.uTime.value += delta * behaviourState.current.energyFlowSpeed;
    
    // Determine target states based on interaction
    const targetScale = active ? 0.98 : hovered ? 0.99 : 1.0;
    
    // Core behaviour (Subtle evolution based on environment and interactions)
    let targetCoreScale = 0.7;
    let targetEnergyFlow = 1.0;
    let targetDistortion = 0.03;
    let targetXOffset = 0; // Very subtle offset
    
    const scrollVal = Math.max(0, Math.min(1, globalState.scrollProgress));

    // 1. Environmental Sentience (Continuous, Cumulative Evolution)
    // Awake -> Curious -> Learning -> Understanding -> Confidence -> Mastery -> Peace
    
    // Instead of discrete sections or oscillating sinewaves, we use smoothsteps 
    // to build a one-way cumulative journey.
    const earlyPhase = smoothstep(0.0, 0.3, scrollVal);
    const midPhase = smoothstep(0.3, 0.7, scrollVal);
    const latePhase = smoothstep(0.7, 1.0, scrollVal);

    // Energy accumulates, distortion refines, core compresses
    targetEnergyFlow = 0.8 + (earlyPhase * 0.4) - (midPhase * 0.2) + (latePhase * 0.1); 
    targetDistortion = 0.02 + (earlyPhase * 0.03) - (midPhase * 0.01) - (latePhase * 0.02);
    targetCoreScale = 0.7 + (earlyPhase * 0.05) + (midPhase * 0.05) - (latePhase * 0.08);

    // Contact (End of scroll): Heartbeat and ultimate peace
    if (scrollVal > 0.9) {
       const contactLerp = (scrollVal - 0.9) * 10.0; 
       targetEnergyFlow = THREE.MathUtils.lerp(targetEnergyFlow, 0.5, contactLerp);
       const heartbeat = 0.7 + Math.sin(time * 2.0) * 0.015;
       targetCoreScale = THREE.MathUtils.lerp(targetCoreScale, heartbeat, contactLerp);
    }

    // 2. Direct Interaction Overrides (Restrained)
    if (active) {
      targetCoreScale = 0.75;
      targetEnergyFlow = 1.5;
      targetDistortion = 0.08;
    } else if (hovered) {
      targetCoreScale = 0.72;
      targetEnergyFlow = 1.3;
      targetDistortion = 0.05;
    } else if (globalState.activeMissionHover) {
      targetEnergyFlow = 1.4;
      targetDistortion = 0.02;
      targetXOffset -= 0.5; // Slight lean in
    }

    // Smooth interpolations (organic behaviour, heavy damping)
    behaviourState.current.energyFlowSpeed = THREE.MathUtils.lerp(behaviourState.current.energyFlowSpeed, targetEnergyFlow, 0.02);
    uniformsRef.current.uDistortion.value = THREE.MathUtils.lerp(uniformsRef.current.uDistortion.value, targetDistortion, 0.02);
    
    // Smoothly track mouse for gaze
    uniformsRef.current.uMouse.value.lerp(state.pointer, 0.05);

    if (orbGroupRef.current) {
      // Calculate anchored target position
      const isDesktop = viewport.width > 6;
      const targetX = isDesktop ? viewport.width * 0.25 : 0;
      
      const targetZ = 0; // Don't move deeply into Z
      const targetY = 0; // Anchored vertically

      // Physical spring-like drag
      easing.damp3(
        orbGroupRef.current.position,
        [targetX, targetY, targetZ],
        0.5, // Increased drag for more mass
        delta
      );

      // Keep scale consistent, never massive
      targetScaleVec.current.set(targetScale, targetScale, targetScale);
      easing.damp3(orbGroupRef.current.scale, [targetScale, targetScale, targetScale], 0.3, delta);
      
      if (!prefersReducedMotion) {
        let baseRotY = Math.sin(time * 0.1) * 0.2 + (time * 0.02);
        let baseRotZ = Math.cos(time * 0.15) * 0.1;
        
        if (globalState.activeMissionHover) {
           baseRotY = 0.1; 
           baseRotZ = 0.05;
        }

        easing.dampE(
          orbGroupRef.current.rotation,
          [0, baseRotY, baseRotZ],
          0.5,
          delta
        );
      }
    }
    
    if (coreMeshRef.current) {
      targetCoreScaleVec.current.set(targetCoreScale, targetCoreScale, targetCoreScale);
      coreMeshRef.current.scale.lerp(targetCoreScaleVec.current, 0.05);
    }

    if (coreMaterialRef.current) {
      coreMaterialRef.current.uniforms.uTime.value = uniformsRef.current.uTime.value;
      if (coreMaterialRef.current.uniforms.uMouse) {
        coreMaterialRef.current.uniforms.uMouse.value.copy(uniformsRef.current.uMouse.value);
      }
    }
    
    if (shellMaterialRef.current) {
      // Ensure transmission stays premium and high
      easing.damp(shellMaterialRef.current, 'transmission', CONFIG.material.transmission, 0.2, delta);
    }

    // Orbiting light logic (subtle environmental interaction)
    if (lightRef.current && !prefersReducedMotion) {
      lightRef.current.position.x = Math.sin(time * 0.3) * 4;
      lightRef.current.position.z = Math.cos(time * 0.3) * 4;
      lightRef.current.position.y = Math.sin(time * 0.5) * 2;
    }
  });

  return (
    <group 
      ref={orbGroupRef} 
      onPointerOver={() => {
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        setActive(false);
        document.body.style.cursor = 'auto';
      }}
      onPointerDown={() => setActive(true)}
      onPointerUp={() => setActive(false)}
    >
      {/* Orbiting point light for specular highlights on the glass */}
      <pointLight ref={lightRef} color={COLORS.rimLight} intensity={hovered ? 2.0 : 0.5} distance={10} />

      {/* Outer Glass Shell */}
      <mesh>
        <icosahedronGeometry args={[CONFIG.orb.radius, CONFIG.orb.shellSegments]} />
        <meshPhysicalMaterial 
          ref={shellMaterialRef}
          color={COLORS.glassShell}
          transmission={CONFIG.material.transmission} // fully transmissive glass
          opacity={1}
          metalness={0}
          roughness={CONFIG.material.roughness}
          ior={CONFIG.material.ior}
          thickness={CONFIG.material.thickness}
          specularIntensity={CONFIG.material.specularIntensity}
          clearcoat={CONFIG.material.clearcoat}
          clearcoatRoughness={CONFIG.material.clearcoatRoughness}
          onBeforeCompile={(shader) => {
            // Keep reference to injected uniforms to update them in useFrame
            const updatedShader = glassShaderInjection(shader, uniformsRef);
            // Link the uniform object so we can mutate it
            updatedShader.uniforms.uTime = uniformsRef.current.uTime;
            updatedShader.uniforms.uDistortion = uniformsRef.current.uDistortion;
            updatedShader.uniforms.uMouse = uniformsRef.current.uMouse;
          }}
        />
      </mesh>

      {/* Inner Glowing Core */}
      <mesh ref={coreMeshRef} scale={0.7}>
        <icosahedronGeometry args={[CONFIG.orb.radius, CONFIG.orb.coreSegments]} />
        <shaderMaterial 
          ref={coreMaterialRef}
          args={[CoreShaderMaterial]}
          transparent={true}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
