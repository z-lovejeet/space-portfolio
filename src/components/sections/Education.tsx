'use client';

import { useRef } from 'react';
import { educationTimeline } from '@/data/content';
import SectionEyebrow from '@/components/ui/SectionEyebrow';
import { motion, useScroll, useTransform, useMotionValue, useMotionTemplate, useSpring, useReducedMotion } from 'framer-motion';

function TimelineNode({ item, index, reduce }: { item: (typeof educationTimeline)[number]; index: number; reduce: boolean | null }) {
  const nodeRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  const { scrollYProgress } = useScroll({
    target: nodeRef,
    offset: ['start 98%', 'center 50%'],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 40,
    damping: 20,
    mass: 1.5,
    restDelta: 0.001,
  });

  const isEven = index % 2 === 0;

  const opacity = useTransform(smoothScroll, [0, 0.4, 1], [0, 0.5, 1]);
  const scale = useTransform(smoothScroll, [0, 0.5, 1], [0.85, 0.96, 1]);
  const rotateX = useTransform(smoothScroll, [0, 1], [35, 0]);
  const rotateY = useTransform(smoothScroll, [0, 1], [isEven ? 22 : -22, 0]);
  const z = useTransform(smoothScroll, [0, 1], [-180, 0]);

  const marginClass = index === 0 ? 'mt-12' : 'md:-mt-24 mt-12';

  return (
    <div
      ref={nodeRef}
      className={`relative flex w-full ${marginClass} items-center justify-center ${
        isEven ? 'md:justify-start' : 'md:justify-end'
      } group/container`}
    >
      {/* Central Connector Dot */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-void-0 border-2 border-rim/80 z-20 hidden md:block transition-all duration-500 group-hover/container:scale-150 group-hover/container:bg-rim group-hover/container:shadow-[0_0_20px_rgba(139,111,224,0.75)]">
        {!reduce && <div className="absolute inset-0 bg-rim/40 rounded-full animate-ping opacity-40" />}
      </div>

      {/* Dynamic Hover Horizontal Connection Line */}
      <div
        className={`absolute top-1/2 -translate-y-1/2 h-[2px] bg-gradient-to-r from-rim/80 to-transparent z-10 hidden md:block transition-all duration-700 w-0 group-hover/container:w-1/4 ${
          isEven ? 'left-1/2 -scale-x-100' : 'right-1/2'
        }`}
      />

      {/* Static Base Connection Line */}
      <div
        className={`absolute top-1/2 -translate-y-1/2 h-[1px] bg-white/10 z-0 hidden md:block w-1/4 ${
          isEven ? 'left-1/2 -scale-x-100' : 'right-1/2'
        }`}
      />

      {/* The 3D Card Container */}
      <motion.div
        style={
          reduce
            ? undefined
            : { opacity, scale, rotateX, rotateY, z, transformPerspective: 1200 }
        }
        className={`w-full md:w-[45%] z-30 ${isEven ? 'md:pr-12' : 'md:pl-12'} relative`}
      >
        <div
          onMouseMove={handleMouseMove}
          className="relative p-6 md:p-8 border border-white/10 bg-[#08080e]/90 transition-all duration-500 shadow-2xl rounded-2xl overflow-hidden hover:border-rim/40 hover:shadow-[0_0_40px_-10px_rgba(139,111,224,0.3)] hover:-translate-y-1.5 group/card"
        >
          {/* Violet Spotlight Gradient Fill */}
          <motion.div
            className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition duration-500 group-hover/card:opacity-100 z-0"
            style={{
              background: useMotionTemplate`
                radial-gradient(
                  500px circle at ${mouseX}px ${mouseY}px,
                  rgba(139, 111, 224, 0.1),
                  transparent 80%
                )
              `,
            }}
          />

          {/* Violet Spotlight Border Glow */}
          <motion.div
            className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition duration-500 group-hover/card:opacity-100 z-0"
            style={{
              background: useMotionTemplate`
                radial-gradient(
                  300px circle at ${mouseX}px ${mouseY}px,
                  rgba(139, 111, 224, 0.55),
                  transparent 55%
                )
              `,
              WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              WebkitMaskComposite: 'xor',
              maskComposite: 'exclude',
              padding: '1px',
            }}
          />

          <div className="relative z-10 flex flex-col space-y-3">
            <div className="font-mono text-[10px] text-rim/80 uppercase tracking-widest flex items-center space-x-2">
              <span className="w-1.5 h-1.5 rounded-full bg-rim" />
              <span>{item.period}</span>
            </div>
            <h4 className="font-serif text-text/90 text-2xl font-light tracking-wide group-hover/card:text-rim transition-colors duration-300">
              {item.title}
            </h4>
            <div className="w-8 h-[1px] bg-white/20 my-2 group-hover/card:w-16 group-hover/card:bg-rim/50 transition-all duration-500" />
            <p className="font-inter text-text/65 text-sm leading-relaxed">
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
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start center', 'end 80%'],
  });

  const lineHeight = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  return (
    <section
      id="education"
      className="perf-section relative w-full min-h-screen py-16 -mt-16 z-10 pointer-events-none overflow-hidden"
    >
      <div className="container mx-auto px-6 md:px-12 pointer-events-auto">
        <div className="mb-32 text-center flex flex-col items-center">
          <SectionEyebrow index="004" label="Trajectory" align="center" />
          <h2 className="font-serif text-4xl md:text-5xl text-text font-light tracking-wide mb-6">
            Engineering <span className="text-text/50 italic">Journey</span>
          </h2>
          <div className="w-12 h-[1px] bg-rim/50" />
          <p className="mt-8 font-mono text-sm tracking-widest text-text/40 uppercase">
            The Evolution
          </p>
        </div>

        <div ref={containerRef} className="relative max-w-5xl mx-auto w-full pt-12 pb-24">
          {/* Central Animated Spine */}
          <div className="absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-[2px] bg-white/5 hidden md:block">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-void-2 border-2 border-rim shadow-[0_0_20px_rgba(139,111,224,0.55)] z-20 flex items-center justify-center">
              <div className="w-1 h-1 rounded-full bg-rim" />
            </div>

            <motion.div
              style={{ height: reduce ? '100%' : lineHeight }}
              className="w-full bg-gradient-to-b from-rim/80 via-rim/40 to-transparent shadow-[0_0_15px_rgba(139,111,224,0.45)] relative"
            />

            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-8 h-8 rounded-full bg-void-0 border-2 border-rim/50 shadow-[0_0_30px_rgba(139,111,224,0.3)] z-20 flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-rim" />
            </div>
          </div>

          <div className="flex flex-col relative z-10">
            {educationTimeline.map((item, idx) => (
              <TimelineNode key={item.period} item={item} index={idx} reduce={reduce} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
