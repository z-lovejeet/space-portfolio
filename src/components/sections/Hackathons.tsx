'use client';

import { useRef, useState, useEffect } from 'react';
import { motion, useMotionTemplate, useMotionValue, useScroll, useTransform, useSpring, useVelocity, MotionValue } from 'framer-motion';
import { hackathons } from '@/data/content';
import { globalState } from '@/lib/store';

function HologramCard({ mission, idx, totalCards, scrollProgress }: { mission: any, idx: number, totalCards: number, scrollProgress: MotionValue<number> }) {
  const [isHovered, setIsHovered] = useState(false);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Tilt variables
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const smoothTiltX = useSpring(tiltX, { stiffness: 150, damping: 25 });
  const smoothTiltY = useSpring(tiltY, { stiffness: 150, damping: 25 });
  const mouseRotateX = useTransform(smoothTiltY, [-1, 1], [6, -6]);
  const mouseRotateY = useTransform(smoothTiltX, [-1, 1], [-6, 6]);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    mouseX.set(x);
    mouseY.set(y);
    tiltX.set((x / rect.width) * 2 - 1);
    tiltY.set((y / rect.height) * 2 - 1);
  }

  function handleMouseLeave() {
    setIsHovered(false);
    globalState.activeMissionHover = false;
    tiltX.set(0);
    tiltY.set(0);
  }

  // --- Z-AXIS TUNNEL MATH ---
  // Confine card flythroughs to the middle 70% of the scroll space
  const SCROLL_START = 0.15;
  const SCROLL_END = 0.85;
  const chunk = (SCROLL_END - SCROLL_START) / totalCards;
  const start = SCROLL_START + (idx * chunk);
  
  const enterStart = start; 
  const enterEnd = start + chunk * 0.25; 
  const exitStart = start + chunk * 0.75; 
  const exitEnd = start + chunk * 1.0; 

  // CONTINUOUS SLOW-MO: Never completely stops. 
  // Flies in from deep space (0.2), slows down to a crawl while reading (0.95 -> 1.05), then blasts past camera (5.0)
  const scale = useTransform(
    scrollProgress,
    [enterStart, enterEnd, exitStart, exitEnd],
    [0.2, 0.95, 1.05, 4.0] 
  );

  // Y-axis drift: cards float up slightly as they approach
  const yOffset = useTransform(
    scrollProgress,
    [enterStart, enterEnd, exitStart, exitEnd],
    ["30%", "0%", "0%", "-30%"]
  );

  // Cinematic 3D banking: card tilts backwards when far away, aligns perfectly to read, then tilts forwards when exiting
  const scrollRotateX = useTransform(
    scrollProgress,
    [enterStart, enterEnd, exitStart, exitEnd],
    [-20, 0, 0, 20]
  );

  const opacity = useTransform(
    scrollProgress,
    [enterStart, enterEnd, exitStart, exitEnd],
    [0, 1, 1, 0]
  );

  const visibility = useTransform(opacity, (v) => v > 0.01 ? "visible" : "hidden");

  // Premium Lighting: The card glows brightest right in the middle of its plateau
  const glowIntensity = useTransform(
    scrollProgress,
    [enterStart, enterEnd, start + chunk * 0.5, exitStart, exitEnd],
    [0, 0.1, 0.25, 0.1, 0]
  );

  return (
    <motion.div
      style={{ 
        position: 'absolute',
        top: '50%',
        left: '50%',
        x: '-50%',
        y: '-50%',
        scale,
        opacity,
        visibility,
        perspective: 2000,
        zIndex: totalCards - idx 
      }}
      className="w-full max-w-4xl"
    >
      {/* Container for Y drift and Scroll Rotation */}
      <motion.div style={{ y: yOffset, rotateX: scrollRotateX, transformStyle: "preserve-3d" }}>
        
        {/* The Actual Card with Mouse Interaction */}
        <motion.div
          onMouseMove={handleMouseMove}
          onMouseEnter={() => {
            setIsHovered(true);
            globalState.activeMissionHover = true;
          }}
          onMouseLeave={handleMouseLeave}
          style={{ 
            rotateX: mouseRotateX, 
            rotateY: mouseRotateY,
            transformStyle: "preserve-3d" 
          }}
          animate={{ 
            scale: isHovered ? 1.01 : 1,
            boxShadow: isHovered 
              ? "0 30px 60px -15px rgba(0,0,0,0.8), inset 0 0 40px rgba(139,111,224,0.15)" 
              : "0 20px 40px -10px rgba(0,0,0,0.6), inset 0 0 10px rgba(139,111,224,0.05)"
          }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          className="hackathon-card-surface group relative w-full rounded-xl cursor-crosshair border border-white/10 bg-[#08080b]/95 overflow-hidden"
        >
          {/* Dynamic Hologram Glow powered by Scroll (Using opacity for hardware acceleration) */}
          <motion.div 
            className="pointer-events-none absolute inset-0 z-0 mix-blend-screen"
            style={{
              opacity: glowIntensity,
              background: "radial-gradient(800px circle at 50% 50%, rgba(139,111,224,1), transparent 70%)",
            }}
          />

          {/* Hover Laser Sweep Effect */}
          <div className="absolute inset-0 pointer-events-none z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 overflow-hidden rounded-xl">
            <motion.div 
              className="absolute top-0 bottom-0 w-[200%] bg-gradient-to-r from-transparent via-rim/10 to-transparent -left-[100%] mix-blend-overlay"
              animate={{ x: isHovered ? ["0%", "150%"] : "0%" }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
            />
          </div>

          {/* Mouse-Tracking Edge Spotlight */}
          <motion.div 
            className="pointer-events-none absolute -inset-px rounded-xl z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            style={{
              background: useMotionTemplate`radial-gradient(300px circle at ${mouseX}px ${mouseY}px, rgba(139,111,224,0.8), transparent 80%)`,
              WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
              WebkitMaskComposite: "xor",
              maskComposite: "exclude",
              padding: "1px",
            }}
          />

          {/* Content */}
          <div 
            className="relative p-6 md:p-8 z-30 pointer-events-auto flex flex-col md:flex-row gap-6 md:gap-10"
            style={{ transform: "translateZ(40px)" }} // Extreme Z-pop
          >
            {/* Left Column */}
            <div className="flex-1 space-y-6">
              <div>
                <div className="font-mono text-[9px] text-rim/90 uppercase tracking-[0.2em] mb-3 flex items-center space-x-2">
                  <span className="w-1 h-1 rounded-full bg-rim animate-pulse shadow-[0_0_10px_rgba(139,111,224,1)]" />
                  <span>{mission.event} · {mission.timeConstraint}</span>
                </div>
                <h3 className="font-serif text-2xl md:text-3xl text-text font-light drop-shadow-lg group-hover:text-rim transition-colors duration-500">
                  {mission.name}
                </h3>
                {mission.winner && (
                  <span className="mt-3 inline-block px-2.5 py-1 text-[9px] font-mono uppercase tracking-widest rounded-[4px] border border-rim/30 text-rim bg-rim/10">
                    {mission.result}
                  </span>
                )}
              </div>

              <div>
                <h4 className="font-mono text-[9px] text-text/40 uppercase tracking-widest mb-2">Problem</h4>
                <p className="font-inter text-text/70 text-[11px] leading-relaxed font-light pr-4">{mission.problem}</p>
              </div>
              
              <div>
                <h4 className="font-mono text-[9px] text-text/40 uppercase tracking-widest mb-2">Outcome</h4>
                <p className="font-inter text-rim/80 text-[11px] leading-relaxed font-light">{mission.outcome}</p>
              </div>
            </div>

            {/* Right Column */}
            <div className="flex-[1.2] space-y-6 md:border-l md:border-white/5 md:pl-8">
              <div>
                <h4 className="font-mono text-[9px] text-text/40 uppercase tracking-widest mb-2">Architecture</h4>
                <p className="font-inter text-text/80 text-[11px] leading-relaxed font-light mb-3">{mission.solution}</p>
                <div className="px-3 py-2 bg-white/[0.03] rounded-md border border-white/5 group-hover:border-rim/20 transition-colors duration-500">
                  <p className="font-mono text-text/60 text-[10px] leading-relaxed font-light">{mission.architecture}</p>
                </div>
              </div>

              <div>
                <h4 className="font-mono text-[9px] text-text/40 uppercase tracking-widest mb-3">Key Decisions</h4>
                <ul className="space-y-2.5">
                  {mission.decisions.map((decision: string, i: number) => (
                    <li key={i} className="flex items-start space-x-2.5 group/item">
                      <div className="mt-1 w-1 h-1 rounded-sm bg-white/20 group-hover/item:bg-rim/60 transition-colors duration-300 flex-shrink-0" />
                      <span className="font-inter text-text/60 group-hover/item:text-text/90 text-[11px] leading-relaxed font-light transition-colors duration-300">{decision}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

export default function Hackathons() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,  
    damping: 30,    
    restDelta: 0.001
  });



  // --- TITLE FLYTHROUGH ---
  // The title starts normal, stays slightly longer to act as an entry portal, then blasts into the camera
  const titleScale = useTransform(smoothProgress, [0, 0.05, 0.15], [1, 1.2, 20]);
  const titleOpacity = useTransform(smoothProgress, [0, 0.05, 0.12], [1, 1, 0]);
  const titleVisibility = useTransform(titleOpacity, (v) => v > 0.01 ? "visible" : "hidden");

  // --- ENDING FLYTHROUGH ---
  // When scrollProgress > 0.85, the ending sequence acts as an exit portal, blasting in from deep space
  const endScale = useTransform(smoothProgress, [0.85, 0.95, 1.0], [0.1, 1, 20]);
  const endOpacity = useTransform(smoothProgress, [0.85, 0.9, 0.95, 1.0], [0, 1, 1, 0]);
  const endVisibility = useTransform(endOpacity, (v) => v > 0.01 ? "visible" : "hidden");

  // --- TUNNEL RINGS ---
  // Ambient structural rings that fly past to give a sense of continuous speed and depth
  const tunnelRings = [0, 0.33, 0.66]; // Staggered delays

  // Pre-calculate hooks for rings to avoid conditional hook calls
  const ring0Progress = useTransform(smoothProgress, (p) => (p + 0) % 1);
  const ring0Scale = useTransform(ring0Progress, [0, 1], [0.1, 15]);
  const ring0Opacity = useTransform(ring0Progress, [0, 0.5, 1], [0, 0.05, 0]);

  const ring1Progress = useTransform(smoothProgress, (p) => (p + 0.33) % 1);
  const ring1Scale = useTransform(ring1Progress, [0, 1], [0.1, 15]);
  const ring1Opacity = useTransform(ring1Progress, [0, 0.5, 1], [0, 0.05, 0]);

  const ring2Progress = useTransform(smoothProgress, (p) => (p + 0.66) % 1);
  const ring2Scale = useTransform(ring2Progress, [0, 1], [0.1, 15]);
  const ring2Opacity = useTransform(ring2Progress, [0, 0.5, 1], [0, 0.05, 0]);

  const ringStyles = [
    { scale: ring0Scale, opacity: ring0Opacity },
    { scale: ring1Scale, opacity: ring1Opacity },
    { scale: ring2Scale, opacity: ring2Opacity },
  ];

  if (isMobile) {
    return (
      <section id="hackathons" ref={containerRef} className="perf-section relative w-full py-20 z-10" onMouseEnter={() => { globalState.currentSection = 'hackathons'; }}>
        <div className="container mx-auto px-6">
          <div className="mb-16 text-center">
             <div className="mb-4 font-mono text-[11px] uppercase tracking-[0.35em] text-rim-hi/70">
              <span className="text-rim/50">// 005</span> <span className="text-rim/40">—</span> Arena
            </div>
            <h2 className="font-serif text-4xl text-text font-light tracking-widest uppercase mb-4 text-center">
              Missions
            </h2>
            <div className="w-16 h-[1px] bg-rim/50 mx-auto" />
          </div>
          <div className="flex flex-col space-y-8">
            {hackathons.map((mission, idx) => (
              <div key={idx} className="hackathon-card-surface group relative w-full rounded-xl border border-white/10 bg-[#08080b]/95 overflow-hidden p-6">
                <div className="mb-6">
                  <div className="font-mono text-[9px] text-rim/90 uppercase tracking-[0.2em] mb-3 flex items-center space-x-2">
                    <span className="w-1 h-1 rounded-full bg-rim" />
                    <span>{mission.event} · {mission.timeConstraint}</span>
                  </div>
                  <h3 className="font-serif text-2xl text-text font-light mb-2">{mission.name}</h3>
                  {mission.winner && (
                    <span className="inline-block px-2.5 py-1 text-[9px] font-mono uppercase tracking-widest rounded-[4px] border border-rim/30 text-rim bg-rim/10">
                      {mission.result}
                    </span>
                  )}
                </div>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-mono text-[9px] text-text/40 uppercase tracking-widest mb-1">Problem</h4>
                    <p className="font-inter text-text/70 text-[11px] leading-relaxed font-light">{mission.problem}</p>
                  </div>
                  <div>
                    <h4 className="font-mono text-[9px] text-text/40 uppercase tracking-widest mb-1">Outcome</h4>
                    <p className="font-inter text-rim/80 text-[11px] leading-relaxed font-light">{mission.outcome}</p>
                  </div>
                  <div className="pt-4 border-t border-white/5">
                    <h4 className="font-mono text-[9px] text-text/40 uppercase tracking-widest mb-1">Architecture</h4>
                    <p className="font-inter text-text/80 text-[11px] leading-relaxed font-light mb-2">{mission.solution}</p>
                    <div className="px-3 py-2 bg-white/[0.03] rounded-md border border-white/5">
                      <p className="font-mono text-text/60 text-[10px] leading-relaxed font-light">{mission.architecture}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section 
      id="hackathons" 
      ref={containerRef}
      className="perf-section relative w-full h-[350vh] z-10" // Extended to 350vh for longer tunnel
      onMouseEnter={() => { globalState.currentSection = 'hackathons'; }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center bg-transparent">
        
        {/* Hardware-Accelerated Wrapper - removed heavy motion blur for scroll performance */}
        <motion.div 
          style={{ perspective: 2000 }} 
          className="absolute inset-0 w-full h-full flex items-center justify-center"
        >
          
          {/* Ambient Warp Rings */}
          {tunnelRings.map((offset, i) => (
            <motion.div
              key={i}
              style={ringStyles[i]}
              className="absolute w-[300px] h-[300px] rounded-full border border-rim/30 pointer-events-none"
            />
          ))}

          {/* Title Flythrough Sequence (Entry Portal) */}
          <motion.div 
            style={{ 
              scale: titleScale, 
              opacity: titleOpacity, 
              visibility: titleVisibility 
            }}
            className="absolute z-50 flex flex-col items-center justify-center pointer-events-none"
          >
            <div className="mb-4 font-mono text-[11px] uppercase tracking-[0.35em] text-rim-hi/70">
              <span className="text-rim/50">// 005</span> <span className="text-rim/40">—</span> Arena
            </div>
            <h2 className="font-serif text-5xl md:text-7xl text-text font-light tracking-widest uppercase mb-4 text-center mix-blend-screen drop-shadow-[0_0_30px_rgba(255,255,255,0.4)]">
              Missions
            </h2>
            <div className="w-24 h-[1px] bg-rim/50" />
            <div className="mt-4 font-mono text-xs text-rim/60 tracking-[0.4em] uppercase">
              Initiate Override
            </div>
          </motion.div>

          {/* The Tunnel Container */}
          <div className="relative w-full h-full mx-auto px-4 pointer-events-none">
            {hackathons.map((mission, idx) => (
              <HologramCard 
                key={idx} 
                mission={mission} 
                idx={idx} 
                totalCards={hackathons.length} 
                scrollProgress={smoothProgress} 
              />
            ))}
          </div>

          {/* Ending Flythrough Sequence (Exit Portal) */}
          <motion.div 
            style={{ 
              scale: endScale, 
              opacity: endOpacity, 
              visibility: endVisibility 
            }}
            className="absolute z-50 flex flex-col items-center justify-center pointer-events-none"
          >
            <h2 className="font-serif text-4xl md:text-6xl text-text font-light tracking-widest uppercase mb-4 text-center mix-blend-screen drop-shadow-[0_0_30px_rgba(255,255,255,0.4)]">
              Missions Complete
            </h2>
            <div className="w-24 h-[1px] bg-rim/50 mx-auto" />
            <div className="mt-4 font-mono text-xs text-rim/60 tracking-[0.4em] uppercase text-center">
              Returning to Base
            </div>
          </motion.div>

        </motion.div>

      </div>
    </section>
  );
}
