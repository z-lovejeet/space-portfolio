'use client';

import { useRef, useState } from 'react';
import { motion, useMotionValue, useMotionTemplate, useSpring } from 'framer-motion';
import { about } from '@/data/content';
import { globalState } from '@/lib/store';
import Reveal from '@/components/ui/Reveal';
import SectionEyebrow from '@/components/ui/SectionEyebrow';

// Word Component for Premium Hover
function HoverWord({ children }: { children: string }) {
  return (
    <motion.span 
      whileHover={{ 
        y: -2,
        color: "#8b6fe0", // rim
        textShadow: "0px 5px 15px rgba(139,111,224,0.4)"
      }}
      transition={{ 
        type: "spring", 
        stiffness: 400, 
        damping: 30 
      }}
      className="inline-block mr-[0.25em] transition-colors duration-500"
    >
      {children}
    </motion.span>
  );
}

// Paragraph Component (Scroll logic moved to Reveal)
function ScrollLog({ children }: { children: string }) {
  const words = children.split(" ");

  return (
    <p className="font-inter text-text/90 text-lg leading-relaxed relative pl-6 border-l border-rim/20 flex flex-wrap">
      <span className="absolute -left-[5px] top-2 w-2 h-2 rounded-full bg-rim/50 shadow-[0_0_8px_rgba(139,111,224,0.5)]" />
      {words.map((word, i) => (
        <HoverWord key={i}>
          {word}
        </HoverWord>
      ))}
    </p>
  );
}

// Premium Mouse-Tracking Spotlight Card
function SpecsCard3D() {
  const [isHovered, setIsHovered] = useState(false);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  }

  const floatingAnimation = {
    y: [0, -15, 0],
    rotateX: [3, 7, 3],
    rotateY: [-2, 2, -2],
    boxShadow: [
      "0px 10px 30px -10px rgba(0,0,0,0.3)",
      "0px 30px 50px -10px rgba(0,0,0,0.5)",
      "0px 10px 30px -10px rgba(0,0,0,0.3)",
    ],
  };

  const hoverState = {
    y: -10,
    rotateX: 0,
    rotateY: 0,
    scale: 1.02,
    boxShadow: "0px 30px 60px -15px rgba(0,0,0,0.6)",
  };

  return (
    <div 
      style={{ perspective: 1200 }} 
      className="w-full mt-16 relative z-10"
    >
      <motion.div
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        animate={isHovered ? hoverState : floatingAnimation}
        transition={
          isHovered
            ? { type: "spring", stiffness: 300, damping: 20 }
            : { duration: 5, repeat: Infinity, ease: "easeInOut" }
        }
        style={{ transformStyle: "preserve-3d" }}
        className="group relative w-full rounded-2xl cursor-crosshair"
      >
        {/* Transparent Premium Glass Base */}
        <div 
          className="about-card-surface absolute inset-0 rounded-2xl overflow-hidden border border-white/5 bg-black/40 backdrop-blur-2xl transition-colors duration-500 group-hover:bg-black/60"
          style={{ transform: "translateZ(0px)" }}
        >
          {/* Subtle Premium Glare */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent pointer-events-none z-10" />

          {/* Mouse-Tracking Spotlight (Inner Glow) */}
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
            WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
            padding: "1px",
            transform: "translateZ(0px)"
          }}
        />

        {/* Card Content (Pushed forward) */}
        <div 
          className="relative p-8 z-30 pointer-events-auto"
          style={{ transform: "translateZ(30px)" }}
        >
          {/* Terminal Header */}
          <div className="flex items-center justify-between mb-8 border-b border-rim/20 pb-4">
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 rounded-full bg-rim animate-pulse shadow-[0_0_8px_rgba(139,111,224,0.8)]" />
              <div className="font-mono text-xs tracking-widest text-rim/80 uppercase">
                SYS_SPECS
              </div>
            </div>
            <div className="font-mono text-[10px] text-text/30 uppercase">
              Status: ONLINE
            </div>
          </div>
          
          {/* Specs List */}
          <ul className="space-y-4 font-mono text-sm">
            {about.specs.map((spec, i) => (
              <li key={i} className="flex flex-col sm:flex-row sm:justify-between border-b border-white/5 pb-3 transition-colors group-hover:border-white/10">
                <span className="text-text/50 mb-1 sm:mb-0 uppercase text-xs tracking-wider">{spec.label}</span>
                <span className="text-text/90 text-right drop-shadow-sm">{spec.value}</span>
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
    </div>
  );
}

export default function About() {
  return (
    <motion.section 
      id="about" 
      className="perf-section relative w-full min-h-screen flex items-center py-12 -mt-24 z-10 pointer-events-none"
      onViewportEnter={() => { globalState.currentSection = 'about'; }}
      viewport={{ amount: 0.2, margin: "-150px" }}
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
              animate={{ y: [0, -12, 0] }}
              transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
              className="space-y-10"
            >
              {about.paragraphs.map((p, i) => (
                <Reveal key={i} delay={i * 0.15}>
                  <ScrollLog>
                    {p}
                  </ScrollLog>
                </Reveal>
              ))}
            </motion.div>
          </div>

          {/* Right Column: SYS_SPECS Card */}
          <div className="lg:col-span-5 lg:col-start-8">
            <SpecsCard3D />
          </div>

        </div>

      </div>
    </motion.section>
  );
}
