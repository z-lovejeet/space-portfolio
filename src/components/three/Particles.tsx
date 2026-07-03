'use client';

import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ParticleShaderMaterial } from './shaders/particleShader';
import { CONFIG } from './config';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { globalState } from '@/lib/store';

export default function Particles() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const prefersReducedMotion = useReducedMotion();
  
  // Responsive particle count
  const count = typeof window !== 'undefined' && window.innerWidth < 768 
    ? CONFIG.particles.mobileCount 
    : CONFIG.particles.desktopCount;

  // Generate random data for instances
  const { dummy, randomParams } = useMemo(() => {
    const dummy = new THREE.Object3D();
    const randomParams = new Float32Array(count * 3); // speed, amplitude, offset

    for (let i = 0; i < count; i++) {
      // Speed, amplitude, offset
      randomParams[i * 3 + 0] = CONFIG.particles.baseSpeed + Math.random() * CONFIG.particles.speedVariance;
      randomParams[i * 3 + 1] = CONFIG.particles.baseAmplitude + Math.random() * CONFIG.particles.amplitudeVariance;
      randomParams[i * 3 + 2] = Math.random() * Math.PI * 2;
    }

    return { dummy, randomParams };
  }, [count]);

  useEffect(() => {
    if (meshRef.current) {
      for (let i = 0; i < count; i++) {
        // Distribute in a large cylinder/sphere around the orb
        const radius = 3 + Math.random() * 15;
        const theta = Math.random() * Math.PI * 2;
        const y = (Math.random() - 0.5) * 20;

        dummy.position.set(
          Math.cos(theta) * radius,
          y,
          Math.sin(theta) * radius
        );
        
        // Random scale
        const scale = 0.5 + Math.random() * 1.5;
        dummy.scale.set(scale, scale, scale);
        
        dummy.updateMatrix();
        meshRef.current.setMatrixAt(i, dummy.matrix);
      }
      meshRef.current.instanceMatrix.needsUpdate = true;
      
      // Assign custom attribute
      meshRef.current.geometry.setAttribute(
        'aRandomParams',
        new THREE.InstancedBufferAttribute(randomParams, 3)
      );
    }
  }, [count, dummy, randomParams]);

  const timeRef = useRef(0);

  useFrame((state, delta) => {
    if (materialRef.current && !prefersReducedMotion) {
      const scrollVal = Math.max(0, Math.min(1, globalState.scrollProgress));
      const deepScrollProximity = Math.max(0, (scrollVal - 0.6) / 0.4);
      
      // Handle dynamic speed targets based on state continuously
      const baseMultiplier = 1.0 - (scrollVal * 0.7); // Naturally slows down as you scroll deeper
      
      let targetSpeedMultiplier = baseMultiplier;
      if (globalState.activeMissionHover) {
        targetSpeedMultiplier = baseMultiplier * 1.5; // Slight bump, not chaotic
      }
      
      // Smoothly interpolate the speed multiplier
      if (meshRef.current) {
        if (typeof meshRef.current.userData.currentSpeed === 'undefined') {
          meshRef.current.userData.currentSpeed = baseMultiplier;
        }
        meshRef.current.userData.currentSpeed = THREE.MathUtils.lerp(meshRef.current.userData.currentSpeed, targetSpeedMultiplier, 0.05);
        timeRef.current += delta * meshRef.current.userData.currentSpeed;
      } else {
        timeRef.current += delta * baseMultiplier;
      }
      
      materialRef.current.uniforms.uTime.value = timeRef.current;
      if (materialRef.current.uniforms.uScroll) {
        materialRef.current.uniforms.uScroll.value = scrollVal;
      }
    }
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      {/* Plane geometry is highly efficient. The fragment shader makes it circular. */}
      <planeGeometry args={[0.08, 0.08]} />
      <shaderMaterial 
        ref={materialRef}
        args={[ParticleShaderMaterial]}
        transparent={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </instancedMesh>
  );
}
