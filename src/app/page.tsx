import dynamic from 'next/dynamic';
import Background from '@/components/layout/Background';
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

const SceneCanvas = dynamic(() => import('@/components/three/SceneCanvas'), { 
  ssr: false 
});

/**
 * Phase 5A Page Shell assembly.
 */
export default function Home() {
  return (
    <>
      <Loader />
      <Background />
      <ScrollTracker />
      <SceneCanvas />
      <main className="flex flex-col w-full">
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
