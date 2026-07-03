'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import * as THREE from 'three';
import { globalState } from '@/lib/store';

export default function Lighting() {
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const dirRef = useRef<THREE.DirectionalLight>(null);
  const pointRef = useRef<THREE.PointLight>(null);
  
  const { 
    baseAmbient, warmAmbient, coolAmbient, amberAmbient,
    baseDir, warmDir, coolDir, amberDir,
    basePoint, warmPoint, coolPoint, amberPoint
  } = useMemo(() => ({
    // Ambient (Shadows)
    baseAmbient: new THREE.Color("#1e2a4a"),
    coolAmbient: new THREE.Color("#101a35"),
    warmAmbient: new THREE.Color("#2a1810"),
    amberAmbient: new THREE.Color("#1a0d05"),
    
    // Directional (Key Light)
    baseDir: new THREE.Color("#f5efe6"),
    coolDir: new THREE.Color("#e6f0f5"),
    warmDir: new THREE.Color("#ffd9ad"),
    amberDir: new THREE.Color("#ffb84d"),
    
    // Point Light (Rim/Accent)
    basePoint: new THREE.Color("#e8b25c"),
    coolPoint: new THREE.Color("#5c8ee8"),
    warmPoint: new THREE.Color("#ff5500"),
    amberPoint: new THREE.Color("#cc3300")
  }), []);

  useFrame(() => {
    let targetAmbient = baseAmbient;
    let targetDir = baseDir;
    let targetPoint = basePoint;

    let targetAmbientIntensity = 0.1;
    let targetDirIntensity = 2.5;
    let targetPointIntensity = 3.0;

    // Continuous lighting evolution based on scroll, max 10-15% variance
    const scrollVal = Math.max(0, Math.min(1, globalState.scrollProgress));
    
    // Very subtle shifts
    targetAmbient.lerpColors(baseAmbient, amberAmbient, scrollVal * 0.15);
    targetDir.lerpColors(baseDir, amberDir, scrollVal * 0.15);
    targetPoint.lerpColors(basePoint, amberPoint, scrollVal * 0.15);
    
    targetAmbientIntensity = 0.1 + (scrollVal * 0.05);
    targetDirIntensity = 2.5 - (scrollVal * 0.5);
    targetPointIntensity = 3.0 - (scrollVal * 0.5);

    // Smoothly interpolate all light parameters (Damp for heavier physical lighting transitions)
    if (ambientRef.current) {
      ambientRef.current.color.lerp(targetAmbient, 0.05);
      ambientRef.current.intensity = THREE.MathUtils.lerp(ambientRef.current.intensity, targetAmbientIntensity, 0.05);
    }
    
    if (dirRef.current) {
      dirRef.current.color.lerp(targetDir, 0.05);
      dirRef.current.intensity = THREE.MathUtils.lerp(dirRef.current.intensity, targetDirIntensity, 0.05);
    }
    
    if (pointRef.current) {
      pointRef.current.color.lerp(targetPoint, 0.05);
      pointRef.current.intensity = THREE.MathUtils.lerp(pointRef.current.intensity, targetPointIntensity, 0.05);
    }
  });

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0.1} color="#1e2a4a" />
      <directionalLight ref={dirRef} position={[5, 5, 5]} intensity={2.5} color="#f5efe6" castShadow={false} />
      <pointLight ref={pointRef} position={[-5, -5, -5]} intensity={3} color="#e8b25c" distance={20} />
      <Environment preset="city" />
    </>
  );
}
