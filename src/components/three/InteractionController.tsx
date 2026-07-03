'use client';

import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { easing } from 'maath';
import { CONFIG } from './config';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export default function InteractionController() {
  const { camera } = useThree();
  const scrollYProgress = useRef(0);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const handleScroll = () => {
      // Calculate scroll progress (0 to 1)
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        scrollYProgress.current = window.scrollY / totalScroll;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    // Initial call
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useFrame((state, delta) => {
    if (!prefersReducedMotion) {
      // Move camera down slightly as user scrolls down
      // This creates a subtle parallax against the DOM layer
      const targetY = scrollYProgress.current * CONFIG.camera.maxScrollY;
      
      easing.damp3(
        state.scene.position,
        [0, targetY, 0],
        CONFIG.camera.scrollDampSpeed,
        delta
      );
    }
  });

  return null;
}
