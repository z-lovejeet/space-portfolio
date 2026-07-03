'use client';

import { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { COLORS } from './constants';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { globalState } from '@/lib/store';
import { easing } from 'maath';

const NODE_COUNT = 12;

export default function EnvironmentNodes() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const materialRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const { viewport } = useThree();

  // Create deterministic random positions
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < NODE_COUNT; i++) {
      // Push them wider and deeper into the background
      const x = (Math.random() - 0.5) * 20;
      const y = (Math.random() - 0.5) * 15;
      const z = -5 - Math.random() * 20; // Deeper Z axis (-5 to -25)
      
      const factor = 0.2 + Math.random() * 0.8;
      const speed = 0.05 + Math.random() * 0.05;
      const xFactor = -0.5 + Math.random();
      const yFactor = -0.5 + Math.random();
      const zFactor = -0.5 + Math.random();
      
      // Slightly larger scales for intentional architectural feel
      const scale = 0.5 + Math.random() * 1.5;

      temp.push({ t: Math.random() * 100, factor, speed, xFactor, yFactor, zFactor, x, y, z, scale });
    }
    return temp;
  }, []);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    
    // Very slow, elegant drifting
    particles.forEach((particle, i) => {
      let { t, factor, speed, xFactor, yFactor, zFactor, x, y, z, scale } = particle;
      
      t = particle.t += speed * 0.1; // Extremely slow motion
      const a = Math.cos(t) + Math.sin(t * 1) / 10;
      const b = Math.sin(t) + Math.cos(t * 2) / 10;
      const s = Math.cos(t);

      dummy.position.set(
        x + a * xFactor,
        y + b * yFactor,
        z + s * zFactor
      );
      
      dummy.scale.set(scale, scale, scale);
      
      // Slow elegant rotation
      dummy.rotation.x = s * 0.5;
      dummy.rotation.y = a * 0.5;
      dummy.rotation.z = b * 0.5;

      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
    
    // World continuity evolution
    const scrollVal = Math.max(0, Math.min(1, globalState.scrollProgress));
    const deepScrollProximity = Math.max(0, (scrollVal - 0.6) / 0.4);
    
    // Push the whole system deeper into the fog
    const targetZ = -(deepScrollProximity * 20);
    easing.damp(meshRef.current.position, 'z', targetZ, 0.5, delta);
    
    // Softly fade them out as they enter atmospheric depths
    if (materialRef.current) {
      const targetOpacity = 0.6 - (deepScrollProximity * 0.4);
      easing.damp(materialRef.current, 'opacity', Math.max(0.01, targetOpacity), 0.5, delta);
    }
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, NODE_COUNT]} frustumCulled={false}>
      {/* Elegant, thin floating glass panels instead of sci-fi asteroids */}
      <planeGeometry args={[2, 3]} />
      <meshPhysicalMaterial
        ref={materialRef}
        color={COLORS.glassShell}
        transmission={0.95}
        opacity={0.6} // softer presence
        metalness={0.1}
        roughness={0.05}
        ior={1.4}
        thickness={0.5}
        side={THREE.DoubleSide}
        transparent={true}
      />
    </instancedMesh>
  );
}
