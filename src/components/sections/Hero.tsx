'use client';

import { motion } from 'framer-motion';
import { site } from '@/data/content';
import MagneticButton from '@/components/ui/MagneticButton';
import Reveal from '@/components/ui/Reveal';
import { globalState } from '@/lib/store';

export default function Hero() {
  return (
    <motion.section 
      id="home" 
      className="relative z-10 flex min-h-screen w-full flex-col justify-center pointer-events-none overflow-hidden"
      onViewportEnter={() => { globalState.currentSection = 'hero'; }}
      viewport={{ amount: 0.2, margin: "-150px" }}
    >
      {/* 2D to 3D Lighting Bridge - Ambient DOM Glow positioned behind the orb on desktop */}
      {/* (hero-only glow removed — the 3D scene provides a consistent background,
          so there's no colour shift when scrolling to the next section) */}

      <div className="mx-auto flex w-full max-w-7xl flex-col justify-center px-6 md:flex-row md:items-center md:justify-start">
        <div className="flex flex-col items-start text-left md:w-[50%] lg:w-[45%] md:pr-10 lg:pr-20 mt-20 md:mt-0 z-10 relative">
          <Reveal delay={0.2} y={10}>
          <div className="mb-6 flex items-center gap-3">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rim opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-rim"></span>
            </span>
            <p className="font-mono text-xs md:text-sm uppercase tracking-[0.25em] text-rim-hi/85">
              {site.bootLine}
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.3} y={20}>
          <motion.div
            className="group relative inline-block cursor-default"
            style={{ perspective: 1000 }}
            whileHover={{ scale: 1.05, rotateX: 5, rotateY: -5 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          >
            {/* 3D Ambient Glow behind the text on hover — space-violet rim */}
            <motion.div
              className="absolute -inset-4 bg-gradient-to-r from-rim/15 via-rim-hi/10 to-rim/15 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 rounded-full"
            />
            {/* Cinematic display serif; pb-4 + leading-[1.05] to fix descender clipping */}
            <h1 className="relative font-display text-6xl text-gradient sm:text-7xl lg:text-8xl pb-4 leading-[1.05] tracking-[-0.01em] drop-shadow-xl select-none">
              {site.name}
            </h1>
          </motion.div>
        </Reveal>

        <Reveal delay={0.4} y={20}>
          <p className="mt-6 max-w-xl text-lg text-text/70">
            {site.shortRole}
          </p>
        </Reveal>

        {/* Buttons are interactive */}
        <Reveal delay={0.5} y={20}>
          <div className="mt-12 flex flex-wrap items-center gap-4 pointer-events-auto">
            <MagneticButton 
              variant="primary"
              onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })}
            >
              View My Agents
            </MagneticButton>
            <MagneticButton 
              variant="ghost"
              onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Get in Touch
            </MagneticButton>
          </div>
        </Reveal>
      </div>

      {/* Spacer for the orb on the right side on desktop */}
        <div className="hidden h-full md:block md:w-[40%] pointer-events-none" aria-hidden="true" />
      </div>
    </motion.section>
  );
}
