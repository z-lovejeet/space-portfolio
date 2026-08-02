'use client';

import { useState } from 'react';
import { motion, useMotionValue, useMotionTemplate } from 'framer-motion';
import { ExternalLink, Github } from 'lucide-react';
import { projects, Project } from '@/data/content';
import Reveal from '@/components/ui/Reveal';
import SectionEyebrow from '@/components/ui/SectionEyebrow';

function AgentPod3D({ project, index }: { project: Project; index: number }) {
  const [isHovered, setIsHovered] = useState(false);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  }

  // Softer organic floating animation for the resting state.
  // NOTE: only transforms are animated in the loop — animating boxShadow every frame
  // forces a full repaint (major scroll jank), so the shadow is now static via CSS.
  const floatingAnimation = {
    y: [0, -10],
    rotateX: [5, 8],
    rotateY: index % 2 === 0 ? [-3, 2] : [3, -2],
    rotateZ: index % 2 === 0 ? [-1, 1] : [1, -1],
    scale: 1,
  };

  const hoverState = {
    y: -15,
    rotateX: 0,
    rotateY: 0,
    rotateZ: 0,
    scale: 1.02,
  };

  return (
    <div 
      style={{ perspective: 1200 }} 
      className="w-full flex items-center justify-center relative z-10"
    >
      <motion.div
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        animate={isHovered ? hoverState : floatingAnimation}
        transition={
          isHovered
            ? { type: "spring", stiffness: 300, damping: 20 }
            : { duration: 3 + index * 0.5, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }
        }
        style={{ transformStyle: "preserve-3d", willChange: "transform" }}
        className="group relative w-full min-h-[200px] rounded-3xl cursor-crosshair shadow-[0px_24px_50px_-12px_rgba(0,0,0,0.55)] transition-shadow duration-500 hover:shadow-[0px_40px_80px_-20px_rgba(0,0,0,0.6)]"
      >
        {/* Transparent Premium Glass Base — opaque instead of backdrop-blur so scrolling
            over the moving 3D canvas doesn't re-blur every frame (kills scroll jank). */}
        <div
          className="absolute inset-0 rounded-3xl overflow-hidden border border-white/5 bg-[#0a0a12]/85 transition-colors duration-500 group-hover:bg-[#0d0d16]/90"
          style={{ transform: "translateZ(0px)" }}
        >
          {/* Subtle Premium Glare */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent pointer-events-none z-10" />

          {/* Mouse-Tracking Spotlight (Inner Glow) */}
          <motion.div 
            className="pointer-events-none absolute inset-0 z-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
            style={{
              background: useMotionTemplate`radial-gradient(600px circle at ${mouseX}px ${mouseY}px, rgba(139,111,224,0.06), transparent 80%)`,
            }}
          />
        </div>

        {/* Mouse-Tracking Metallic Border Spotlight */}
        <motion.div 
          className="pointer-events-none absolute -inset-px rounded-3xl z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
          style={{
            background: useMotionTemplate`radial-gradient(300px circle at ${mouseX}px ${mouseY}px, rgba(139,111,224,0.4), transparent 80%)`,
            WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
            padding: "1px",
            transform: "translateZ(0px)"
          }}
        />

        {/* Holographic Projection (Pushed forward) */}
        <div 
          className="relative p-8 flex flex-col justify-end z-30 pointer-events-none"
          style={{ transform: "translateZ(40px)" }}
        >
          <div className="absolute left-4 top-8 bottom-8 w-[1px] bg-gradient-to-b from-transparent via-rim/30 to-transparent opacity-30 group-hover:opacity-100 transition-opacity duration-700" />

          <div className="ml-4 transition-all duration-500 pointer-events-auto">
            {/* Top Bar: Status badge on left, Live & Repo icon buttons on right */}
            <div className="flex items-center justify-between mb-4 gap-4">
              {project.status ? (
                <div className="font-mono text-[10px] uppercase tracking-widest flex items-center space-x-2 drop-shadow-md text-rim">
                  <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                    project.status.toLowerCase() === 'live' 
                      ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]' 
                      : 'bg-rim shadow-[0_0_8px_rgba(139,111,224,1)]'
                  }`} />
                  <span className={project.status.toLowerCase() === 'live' ? 'text-emerald-400' : 'text-rim'}>
                    {project.status}
                  </span>
                </div>
              ) : <div />}

              {/* Quick Redirect Action Icon Buttons (1-click, textless) */}
              <div className="flex items-center space-x-2 z-40 pointer-events-auto">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Live Demo"
                    aria-label={`Live demo of ${project.name}`}
                    className="flex items-center justify-center w-8 h-8 rounded-xl bg-white/5 border border-white/10 text-white/70 hover:text-white hover:bg-rim/30 hover:border-rim/50 transition-all duration-300 shadow-md group/btn"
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
                    className="flex items-center justify-center w-8 h-8 rounded-xl bg-white/5 border border-white/10 text-text/70 hover:text-white hover:bg-rim/30 hover:border-rim/50 transition-all duration-300 shadow-md group/btn"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Github className="w-4 h-4 transition-transform duration-300 group-hover/btn:scale-110" />
                  </a>
                )}
              </div>
            </div>
            
            <h3 className="font-serif text-2xl md:text-3xl text-text mb-2 font-light drop-shadow-md">
              {project.name}
            </h3>
            
            <p className="font-inter text-text/80 text-sm mb-4 drop-shadow-sm">
              {project.tagline}
            </p>
            
            {/* Expanded Content on Hover */}
            <div className="grid grid-rows-[0fr] group-hover:grid-rows-[1fr] transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]">
              <div className="overflow-hidden opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100">
                <div className="pt-6 mt-2 border-t border-white/20">
                  <p className="font-inter text-white/90 text-sm leading-relaxed mb-6 drop-shadow-sm">
                    {project.overview}
                  </p>
                  
                  <div className="flex flex-wrap gap-2">
                    {project.tech.map((t, i) => (
                      <span key={i} className="font-mono text-[10px] tracking-wider uppercase px-3 py-1.5 bg-rim/10 border border-rim/20 rounded-md text-rim">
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
                key={idx} 
                className={isLastOdd ? "lg:col-span-2 flex justify-center w-full" : "w-full"}
              >
                {/* On desktop, the last odd item takes exactly the width of one column (50% minus half the 4rem gap) */}
                <div className={isLastOdd ? "w-full lg:w-[calc(50%-2rem)]" : "w-full"}>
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
