'use client';

import { useState } from 'react';
import { motion, useMotionValue, useMotionTemplate, useReducedMotion } from 'framer-motion';
import { ExternalLink, Github, ChevronDown } from 'lucide-react';
import { projects, Project } from '@/data/content';
import Reveal from '@/components/ui/Reveal';
import SectionEyebrow from '@/components/ui/SectionEyebrow';

function AgentPod3D({ project, index }: { project: Project; index: number }) {
  const [isHovered, setIsHovered] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const reduce = useReducedMotion();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const isOpen = isHovered || isExpanded;

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  }

  function handlePointerEnter(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType === 'mouse') {
      setIsHovered(true);
    }
  }

  function handlePointerLeave(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType === 'mouse') {
      setIsHovered(false);
    }
  }

  function toggleCard() {
    if (isOpen) {
      setIsExpanded(false);
      setIsHovered(false);
    } else {
      setIsExpanded(true);
    }
  }

  const floatingAnimation = reduce
    ? { y: 0, rotateX: 0, rotateY: 0, rotateZ: 0, scale: 1 }
    : {
        y: [0, -10],
        rotateX: [4, 7],
        rotateY: index % 2 === 0 ? [-3, 2] : [3, -2],
        rotateZ: index % 2 === 0 ? [-1, 1] : [1, -1],
        scale: 1,
      };

  const hoverState = reduce
    ? { scale: 1.01 }
    : {
        y: -12,
        rotateX: 0,
        rotateY: 0,
        rotateZ: 0,
        scale: 1.02,
      };

  return (
    <div style={{ perspective: 1200 }} className="w-full flex items-center justify-center relative z-10">
      <motion.div
        onPointerMove={handlePointerMove}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onClick={toggleCard}
        animate={isOpen ? hoverState : floatingAnimation}
        transition={
          isOpen || reduce
            ? { type: 'spring', stiffness: 300, damping: 22 }
            : { duration: 3 + index * 0.5, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }
        }
        style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
        className={`group relative w-full min-h-[200px] rounded-3xl cursor-pointer transition-shadow duration-500 ${
          isOpen
            ? 'shadow-[0px_40px_80px_-20px_rgba(0,0,0,0.6)]'
            : 'shadow-[0px_24px_50px_-12px_rgba(0,0,0,0.55)]'
        }`}
      >
        {/* Opaque glass base to prevent WebGL continuous re-blurring on scroll */}
        <div
          className={`absolute inset-0 rounded-3xl overflow-hidden border transition-colors duration-500 ${
            isOpen
              ? 'bg-[#0d0d16]/92 border-rim/25'
              : 'border-white/10 bg-[#0a0a12]/88'
          }`}
          style={{ transform: 'translateZ(0px)' }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent pointer-events-none z-10" />

          <motion.div
            className={`pointer-events-none absolute inset-0 z-0 transition-opacity duration-700 ${
              isOpen ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              background: useMotionTemplate`radial-gradient(600px circle at ${mouseX}px ${mouseY}px, rgba(139,111,224,0.06), transparent 80%)`,
            }}
          />
        </div>

        {/* Mouse-Tracking Metallic Border Spotlight */}
        <motion.div
          className={`pointer-events-none absolute -inset-px rounded-3xl z-20 transition-opacity duration-700 ${
            isOpen ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            background: useMotionTemplate`radial-gradient(300px circle at ${mouseX}px ${mouseY}px, rgba(139,111,224,0.4), transparent 80%)`,
            WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            WebkitMaskComposite: 'xor',
            maskComposite: 'exclude',
            padding: '1px',
            transform: 'translateZ(0px)',
          }}
        />

        {/* Card Content */}
        <div
          className="relative p-8 flex flex-col justify-end z-30 pointer-events-none"
          style={{ transform: 'translateZ(40px)' }}
        >
          <div
            className={`absolute left-4 top-8 bottom-8 w-[1px] bg-gradient-to-b from-transparent via-rim/30 to-transparent transition-opacity duration-700 ${
              isOpen ? 'opacity-100' : 'opacity-30'
            }`}
          />

          <div className="ml-4 transition-all duration-500 pointer-events-auto">
            {/* Top Bar: Status badge on left, action buttons & toggle on right */}
            <div className="flex items-center justify-between mb-4 gap-4">
              {project.status ? (
                <div className="font-mono text-[10px] text-rim uppercase tracking-widest flex items-center space-x-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-rim shadow-[0_0_8px_rgba(139,111,224,0.9)]" />
                  <span>{project.status}</span>
                </div>
              ) : (
                <div />
              )}

              <div className="flex items-center space-x-2 z-40 pointer-events-auto">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Live Demo"
                    aria-label={`Live demo of ${project.name}`}
                    className="flex items-center justify-center w-8 h-8 rounded-xl bg-white/5 border border-white/10 text-white/75 hover:text-white hover:bg-rim/30 hover:border-rim/50 transition-all duration-300 shadow-md group/btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rim"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ExternalLink className="w-4 h-4 transition-transform duration-300 group-hover/btn:scale-110" />
                  </a>
                )}
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="GitHub Repository"
                    aria-label={`GitHub repository of ${project.name}`}
                    className="flex items-center justify-center w-8 h-8 rounded-xl bg-white/5 border border-white/10 text-text/75 hover:text-white hover:bg-rim/30 hover:border-rim/50 transition-all duration-300 shadow-md group/btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rim"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Github className="w-4 h-4 transition-transform duration-300 group-hover/btn:scale-110" />
                  </a>
                )}
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-label={`${isOpen ? 'Collapse' : 'Expand'} details for ${project.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleCard();
                    e.currentTarget.blur();
                  }}
                  className="flex items-center justify-center w-9 h-9 rounded-xl bg-white/5 border border-white/10 text-text/70 hover:text-white hover:border-rim/40 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rim"
                >
                  <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${isOpen ? 'rotate-180 text-rim-hi' : ''}`} />
                </button>
              </div>
            </div>

            <h3 className="font-serif text-2xl md:text-3xl text-text mb-2 font-light drop-shadow-md">
              {project.name}
            </h3>

            <p className="font-inter text-text/80 text-sm mb-3 drop-shadow-sm">
              {project.tagline}
            </p>

            {/* Surface highlights directly so recognitions (e.g. Stanford Summit) remain visible */}
            {project.highlights && project.highlights.length > 0 && (
              <div className="mb-3 flex flex-wrap gap-1.5">
                {project.highlights.slice(0, 2).map((h, i) => (
                  <span
                    key={i}
                    className="font-mono text-[10px] tracking-wide px-2.5 py-1 rounded-md bg-rim/10 border border-rim/25 text-rim-hi/90"
                  >
                    {h}
                  </span>
                ))}
              </div>
            )}

            {/* Expanded Content — driven deterministically by mouse hover (mouse pointer only) or click/tap */}
            <div
              className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
              }`}
            >
              <div
                className={`overflow-hidden transition-opacity duration-500 delay-75 ${
                  isOpen ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <div className="pt-5 mt-2 border-t border-white/15">
                  <p className="font-inter text-white/85 text-sm leading-relaxed mb-4">
                    {project.overview}
                  </p>

                  {project.features && project.features.length > 0 && (
                    <ul className="space-y-1.5 mb-5">
                      {project.features.slice(0, 4).map((feat, i) => (
                        <li key={i} className="font-inter text-xs text-text/70 leading-relaxed flex items-start gap-2">
                          <span className="mt-1.5 w-1 h-1 rounded-full bg-rim/70 shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {project.tech.map((t, i) => (
                      <span
                        key={i}
                        className="font-mono text-[10px] tracking-wider uppercase px-2.5 py-1 bg-rim/10 border border-rim/20 rounded-md text-rim"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function Projects() {
  return (
    <section id="projects" className="perf-section relative w-full min-h-screen py-16 -mt-16 z-10 pointer-events-none">
      <div className="container mx-auto px-6 md:px-12 pointer-events-auto">
        <Reveal delay={0.1}>
          <div className="mb-24 text-center flex flex-col items-center">
            <SectionEyebrow index="002" label="The Work" align="center" />
            <h2 className="font-serif text-5xl md:text-6xl text-text font-light tracking-wide mb-6 drop-shadow-lg">
              Agent <span className="text-rim/80 italic">Pods</span>
            </h2>
            <div className="w-24 h-[1px] bg-gradient-to-r from-transparent via-rim to-transparent opacity-50" />
            <p className="mt-6 font-mono text-sm tracking-widest text-rim/60 uppercase">
              Production AI Systems Online
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 pt-10 items-start">
          {projects.map((proj, idx) => {
            const isLastOdd = idx === projects.length - 1 && projects.length % 2 !== 0;
            return (
              <div
                key={proj.name}
                className={isLastOdd ? 'lg:col-span-2 flex justify-center w-full' : 'w-full'}
              >
                <div className={isLastOdd ? 'w-full lg:w-[calc(50%-2rem)]' : 'w-full'}>
                  <Reveal delay={0.1 * (idx % 2)}>
                    <AgentPod3D project={proj} index={idx} />
                  </Reveal>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
