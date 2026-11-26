'use client';

import dynamic from 'next/dynamic';
import Background from '@/components/layout/Background';
import CelestialSvgBackdrop from '@/components/ui/CelestialSvgBackdrop';
import MobileSvgBackdrop from '@/components/ui/MobileSvgBackdrop';
import ScrollTracker from '@/components/layout/ScrollTracker';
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
  ssr: false,
});

const CosmicLoader = dynamic(() => import('@/components/layout/Loader'), {
  ssr: false,
});

/**
 * Main page assembly with dynamic 2D Observatory / 3D Cosmic switching.
 */
export default function Home() {
  const { theme, isMobile } = useTheme();

  return (
    <>
      {!isMobile && theme === 'cosmic' ? (
        <>
          <CosmicLoader />
          <Background />
          <SceneCanvas />
        </>
      ) : (
        <>
          <MobileSvgBackdrop />
          {!isMobile && (
            <div className="hidden md:block">
              <CelestialSvgBackdrop mode="dark" />
            </div>
          )}
        </>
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
