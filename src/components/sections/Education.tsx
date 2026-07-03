'use client';

import { useRef } from 'react';
import { educationTimeline } from '@/data/content';
import GlassCard from '@/components/ui/GlassCard';
import { motion, useScroll, useTransform, useMotionValue, useMotionTemplate, useSpring } from 'framer-motion';
import { globalState } from '@/lib/store';

function TimelineNode({ item, index }: { item: any, index: number }) {
  const nodeRef = useRef<HTMLDivElement>(null);
  
  // Track mouse position for dynamic Spotlight lighting
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }
  
  // Track scroll for each specific node to create a 3D enter/exit effect
  const { scrollYProgress } = useScroll({
    target: nodeRef,
    offset: ["start 98%", "center 50%"]
  });

  // Heavy, luxurious spring physics
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 40,
    damping: 20,
    mass: 1.5,
    restDelta: 0.001
  });

  const isEven = index % 2 === 0;

  // Enhanced 3D Transforms using the smoothed scroll
  const opacity = useTransform(smoothScroll, [0, 0.4, 1], [0, 0.5, 1]);
  const scale = useTransform(smoothScroll, [0, 0.5, 1], [0.8, 0.95, 1]);
  const rotateX = useTransform(smoothScroll, [0, 1], [40, 0]);
  const rotateY = useTransform(smoothScroll, [0, 1], [isEven ? 25 : -25, 0]);
  const z = useTransform(smoothScroll, [0, 1], [-200, 0]);
  
  // Stagger overlapping: first item normal, others negative margin to compress length
  const marginClass = index === 0 ? "mt-12" : "md:-mt-24 mt-12";

  return (
    <div ref={nodeRef} className={`relative flex w-full ${marginClass} items-center justify-center ${isEven ? 'md:justify-start' : 'md:justify-end'} group/container`}>
      
      {/* Central Connector Dot (Visible only on md+) */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-black border-2 border-theme-gold/80 z-20 hidden md:block transition-all duration-500 group-hover/container:scale-150 group-hover/container:bg-theme-gold group-hover/container:shadow-[0_0_20px_rgba(255,215,0,0.8)]">
        <div className="absolute inset-0 bg-theme-gold/50 rounded-full animate-ping opacity-50" />
      </div>

      {/* Dynamic Hover Horizontal Connection Line */}
      <div 
        className={`absolute top-1/2 -translate-y-1/2 h-[2px] bg-gradient-to-r from-theme-gold/80 to-transparent z-10 hidden md:block transition-all duration-700 w-0 group-hover/container:w-1/4 ${isEven ? 'left-1/2 -scale-x-100' : 'right-1/2'}`} 
      />
      
      {/* Static Base Connection Line */}
      <div 
        className={`absolute top-1/2 -translate-y-1/2 h-[1px] bg-white/10 z-0 hidden md:block w-1/4 ${isEven ? 'left-1/2 -scale-x-100' : 'right-1/2'}`} 
      />

      {/* The 3D Card Container */}
      <motion.div 
        style={{ opacity, scale, rotateX, rotateY, z, transformPerspective: 1200 }}
        className={`w-full md:w-[45%] z-30 ${isEven ? 'md:pr-12' : 'md:pl-12'} relative`}
      >
        <div 
          onMouseMove={handleMouseMove}
          className="relative p-6 md:p-8 border border-white/10 bg-black/50 transition-all duration-500 shadow-2xl rounded-2xl overflow-hidden hover:shadow-[0_0_40px_-10px_rgba(255,215,0,0.3)] hover:-translate-y-2 group/card glass"
        >
          {/* Spotlight Gradient Fill */}
          <motion.div
            className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition duration-500 group-hover/card:opacity-100 z-0"
            style={{
              background: useMotionTemplate`
                radial-gradient(
                  500px circle at ${mouseX}px ${mouseY}px,
                  rgba(255, 215, 0, 0.08),
                  transparent 80%
                )
              `,
            }}
          />
          
          {/* Spotlight Border Glow */}
          <motion.div
            className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition duration-500 group-hover/card:opacity-100 z-0"
            style={{
              background: useMotionTemplate`
                radial-gradient(
                  300px circle at ${mouseX}px ${mouseY}px,
                  rgba(255, 215, 0, 0.5),
                  transparent 50%
                )
              `,
              WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
              WebkitMaskComposite: "xor",
              maskComposite: "exclude",
              padding: "1px",
            }}
          />

          <div className="relative z-10 flex flex-col space-y-3">
            <div className="font-jetbrains text-[10px] text-theme-gold/80 uppercase tracking-widest flex items-center space-x-2">
              <span className="w-1.5 h-1.5 rounded-full bg-theme-gold animate-pulse" />
              <span>{item.period}</span>
            </div>
            <h4 className="font-fraunces text-theme-white/90 text-2xl font-light tracking-wide group-hover/card:text-theme-gold transition-colors duration-300">
              {item.title}
            </h4>
            <div className="w-8 h-[1px] bg-white/20 my-2 group-hover/card:w-16 group-hover/card:bg-theme-gold/50 transition-all duration-500" />
            <p className="font-inter text-theme-white/60 text-sm leading-relaxed">
              {item.description}
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function Education() {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Track scroll progress of the entire timeline to draw the central line
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start center", "end 80%"]
  });

  const lineHeight = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <motion.section 
      id="education" 
      className="relative w-full min-h-screen py-16 -mt-16 z-10 pointer-events-none overflow-hidden"
      onViewportEnter={() => { globalState.currentSection = 'education'; }}
      viewport={{ amount: 0.2, margin: "-150px" }}
    >
      <div className="container mx-auto px-6 md:px-12 pointer-events-auto">
        
        <div className="mb-32 text-center flex flex-col items-center">
          <h2 className="font-fraunces text-4xl md:text-5xl text-theme-white font-light tracking-wide mb-6">
            Engineering <span className="text-theme-white/50 italic">Journey</span>
          </h2>
          <div className="w-12 h-[1px] bg-theme-gold/50" />
          <p className="mt-8 font-jetbrains text-sm tracking-widest text-theme-white/40 uppercase">
            The Evolution
          </p>
        </div>

        <div ref={containerRef} className="relative max-w-5xl mx-auto w-full pt-12 pb-24">
          
          {/* The Central Animated Road/Line (Visible only on md+) */}
          <div className="absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-[2px] bg-white/5 hidden md:block">
            
            {/* Origin Node (Start) */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-theme-plum border-2 border-theme-gold shadow-[0_0_20px_rgba(255,215,0,0.6)] z-20 flex items-center justify-center">
              <div className="w-1 h-1 rounded-full bg-theme-gold" />
            </div>

            <motion.div 
              style={{ height: lineHeight }}
              className="w-full bg-gradient-to-b from-theme-gold/80 via-theme-gold/40 to-transparent shadow-[0_0_15px_rgba(255,215,0,0.5)] relative" 
            />

            {/* Destination Node (End) */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-8 h-8 rounded-full bg-black border-2 border-theme-gold/50 shadow-[0_0_30px_rgba(255,215,0,0.3)] z-20 flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-theme-gold animate-pulse" />
            </div>

          </div>

          <div className="flex flex-col relative z-10">
            {educationTimeline.map((item, idx) => (
              <TimelineNode key={idx} item={item} index={idx} />
            ))}
          </div>

        </div>
      </div>
    </motion.section>
  );
}
