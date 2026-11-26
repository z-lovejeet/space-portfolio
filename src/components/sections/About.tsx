'use client';

import { useState } from 'react';
import { motion, useMotionValue, useMotionTemplate, useReducedMotion } from 'framer-motion';
import { about } from '@/data/content';
import Reveal from '@/components/ui/Reveal';
import SectionEyebrow from '@/components/ui/SectionEyebrow';

function HoverWord({ children, reduce }: { children: string; reduce: boolean | null }) {
  return (
    <motion.span
      whileHover={
        reduce
          ? undefined
          : {
              y: -2,
              color: '#8b6fe0',
              textShadow: '0px 5px 15px rgba(139,111,224,0.4)',
            }
      }
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      className="inline-block mr-[0.25em] transition-colors duration-300"
    >
      {children}
    </motion.span>
  );
}

function ScrollLog({ children, reduce }: { children: string; reduce: boolean | null }) {
  const words = children.split(' ');

  return (
    <p className="font-inter text-text/90 text-lg leading-relaxed relative pl-6 border-l border-rim/20 flex flex-wrap">
      <span className="absolute -left-[5px] top-2 w-2 h-2 rounded-full bg-rim/50 shadow-[0_0_8px_rgba(139,111,224,0.5)]" />
      {words.map((word, i) => (
        <HoverWord key={i} reduce={reduce}>
          {word}
        </HoverWord>
      ))}
    </p>
  );
}

function SpecsCard3D({ reduce }: { reduce: boolean | null }) {
  const [isHovered, setIsHovered] = useState(false);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  }

  // Only animate compositor transforms in idle loop (never boxShadow — kills frame paint spikes)
  const floatingAnimation = reduce
    ? { y: 0, rotateX: 0, rotateY: 0, scale: 1 }
    : {
        y: [0, -12, 0],
        rotateX: [3, 6, 3],
        rotateY: [-2, 2, -2],
        scale: 1,
      };

  const hoverState = reduce
    ? { scale: 1.01 }
    : {
        y: -10,
        rotateX: 0,
        rotateY: 0,
        scale: 1.02,
      };

  return (
    <div style={{ perspective: 1200 }} className="w-full mt-16 relative z-10">
      <motion.div
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        animate={isHovered ? hoverState : floatingAnimation}
        transition={
          isHovered
            ? { type: 'spring', stiffness: 300, damping: 20 }
            : reduce
            ? { duration: 0.2 }
            : { duration: 5, repeat: Infinity, ease: 'easeInOut' }
        }
        style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
        className="group relative w-full rounded-2xl shadow-[0_24px_50px_-15px_rgba(0,0,0,0.6)] transition-shadow duration-500 hover:shadow-[0_32px_70px_-15px_rgba(139,111,224,0.2)]"
      >
        {/* Crisp opaque glass container (avoids continuous WebGL re-blur overhead on scroll) */}
        <div
          className="absolute inset-0 rounded-2xl overflow-hidden border border-white/10 bg-[#0a0a12]/90 transition-colors duration-500 group-hover:bg-[#0d0d16]/95"
          style={{ transform: 'translateZ(0px)' }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent pointer-events-none z-10" />

          <motion.div
            className="pointer-events-none absolute inset-0 z-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
            style={{
              background: useMotionTemplate`radial-gradient(500px circle at ${mouseX}px ${mouseY}px, rgba(139,111,224,0.08), transparent 80%)`,
            }}
          />
        </div>

        {/* Mouse-Tracking Metallic Border Spotlight */}
        <motion.div
          className="pointer-events-none absolute -inset-px rounded-2xl z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
          style={{
            background: useMotionTemplate`radial-gradient(250px circle at ${mouseX}px ${mouseY}px, rgba(139,111,224,0.5), transparent 80%)`,
            WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            WebkitMaskComposite: 'xor',
            maskComposite: 'exclude',
            padding: '1px',
            transform: 'translateZ(0px)',
          }}
        />

        {/* Card Content */}
        <div className="relative p-8 z-30 pointer-events-auto" style={{ transform: 'translateZ(30px)' }}>
          <div className="flex items-center justify-between mb-8 border-b border-rim/20 pb-4">
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 rounded-full bg-rim shadow-[0_0_8px_rgba(139,111,224,0.8)]" />
              <div className="font-mono text-xs tracking-widest text-rim/80 uppercase">
                SYS_SPECS
              </div>
            </div>
            <div className="font-mono text-[10px] text-text/40 uppercase">
              Status: ONLINE
            </div>
          </div>

          <ul className="space-y-4 font-mono text-sm">
            {about.specs.map((spec, i) => (
              <li
                key={i}
                className="flex flex-col sm:flex-row sm:justify-between border-b border-white/5 pb-3 transition-colors group-hover:border-white/10"
              >
                <span className="text-text/50 mb-1 sm:mb-0 uppercase text-xs tracking-wider">
                  {spec.label}
                </span>
                <span className="text-text/90 text-left sm:text-right drop-shadow-sm">
                  {spec.value}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
    </div>
  );
}

export default function About() {
  const reduce = useReducedMotion();

  return (
    <section
      id="about"
      className="perf-section relative w-full min-h-screen flex items-center py-12 -mt-24 z-10 pointer-events-none"
    >
      <div className="container mx-auto px-6 md:px-12 pointer-events-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-20 pb-20 items-center">
          {/* Left Column: Narrative */}
          <div className="lg:col-span-6 flex flex-col">
            <SectionEyebrow index="001" label="Origin" align="left" />
            <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl text-text font-light tracking-wide mb-12 drop-shadow-lg">
              Intelligence <br />
              <span className="text-rim/80 italic">Architecture</span>
            </h2>

            <motion.div
              animate={reduce ? undefined : { y: [0, -10, 0] }}
              transition={reduce ? undefined : { repeat: Infinity, duration: 8, ease: 'easeInOut' }}
              className="space-y-10"
            >
              {about.paragraphs.map((p, i) => (
                <Reveal key={i} delay={i * 0.12}>
                  <ScrollLog reduce={reduce}>{p}</ScrollLog>
                </Reveal>
              ))}
            </motion.div>
          </div>

          {/* Right Column: SYS_SPECS Card */}
          <div className="lg:col-span-5 lg:col-start-8">
            <SpecsCard3D reduce={reduce} />
          </div>
        </div>
      </div>
    </section>
  );
}
