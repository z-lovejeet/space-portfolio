'use client';

import dynamic from 'next/dynamic';
import ScrollTracker from '@/components/layout/ScrollTracker';
import SpaceBackdrop2D from '@/components/backdrop/SpaceBackdrop2D';
import ReadingScrim from '@/components/backdrop/ReadingScrim';
import LunarReadout from '@/components/ui/LunarReadout';
import Hero from '@/components/sections/Hero';
import About from '@/components/sections/About';
import Projects from '@/components/sections/Projects';
import Skills from '@/components/sections/Skills';
import Hackathons from '@/components/sections/Hackathons';
import Achievements from '@/components/sections/Achievements';
import Education from '@/components/sections/Education';
import Contact from '@/components/sections/Contact';
import { useTheme } from '@/context/ThemeContext';

const SceneCanvas = dynamic(() => import('@/components/three/SceneCanvas'), { ssr: false });
const CosmicLoader = dynamic(() => import('@/components/layout/Loader'), { ssr: false });

/**
 * One page, two ways to see it: the 3D mode flies a lunar journey through a real
 * photographed sky; the 2D mode (default, and always on phones) is a light SVG sky
 * around a real Milky Way photograph — interactive, with no WebGL or 3D models.
 */
export default function Home() {
  const { theme, isMobile } = useTheme();
  const cosmic = !isMobile && theme === 'cosmic';

  return (
    <>
      {cosmic ? (
        <>
          <CosmicLoader />
          <SceneCanvas />
        </>
      ) : (
        <SpaceBackdrop2D />
      )}
      <ReadingScrim />
      <ScrollTracker />
      {cosmic && <LunarReadout />}
      <main id="main" tabIndex={-1} className="relative z-10 flex w-full flex-col outline-none">
        <Hero />
        <About />
        <Projects />
        <Skills />
        <Education />
        <Hackathons />
        <Achievements />
        <Contact />
      </main>
    </>
  );
}
