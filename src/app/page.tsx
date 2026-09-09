'use client';

import dynamic from 'next/dynamic';
import Background from '@/components/layout/Background';
import CelestialSvgBackdrop from '@/components/ui/CelestialSvgBackdrop';
import ScrollTracker from '@/components/layout/ScrollTracker';
import Loader from '@/components/layout/Loader';
import Hero from '@/components/sections/Hero';
import About from '@/components/sections/About';
import Projects from '@/components/sections/Projects';
import Skills from '@/components/sections/Skills';
import Hackathons from '@/components/sections/Hackathons';
import Achievements from '@/components/sections/Achievements';
import Education from '@/components/sections/Education';
import Contact from '@/components/sections/Contact';
import SectionDivider from '@/components/ui/SectionDivider';
import { useTheme } from '@/context/ThemeContext';

const SceneCanvas = dynamic(() => import('@/components/three/SceneCanvas'), { 
  ssr: false 
});

/**
 * Phase 5A Page Shell assembly with dynamic Professional / Cosmic mode switching.
 */
export default function Home() {
  const { theme } = useTheme();

  return (
    <>
      <Loader />
      {theme === 'cosmic' ? (
        <>
          <Background />
          <SceneCanvas />
        </>
      ) : (
        <CelestialSvgBackdrop mode="light" />
      )}
      <ScrollTracker />
      <main className="flex flex-col w-full">
        <Hero />
        <SectionDivider />
        <About />
        <Projects />
        <SectionDivider />
        <Skills />
        <Education />
        <SectionDivider />
        <Hackathons />
        <Achievements />
        <Contact />
      </main>
    </>
  );
}

