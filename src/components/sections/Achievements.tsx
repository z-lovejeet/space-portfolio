'use client';

import { motion } from 'framer-motion';
import { currentResearch, certifications, careerObjective } from '@/data/content';
import { globalState } from '@/lib/store';
import Reveal from '@/components/ui/Reveal';

export default function Achievements() {
  return (
    <section 
      id="profile"
      className="relative w-full min-h-screen py-24 md:py-32 bg-transparent z-10 pointer-events-none"
      onMouseEnter={() => { globalState.currentSection = 'profile'; }}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 w-full pointer-events-auto">
        
        {/* Section Title */}
        <Reveal delay={0.1}>
          <div className="mb-24 md:mb-32 text-center flex flex-col items-center">
            <h2 className="font-fraunces text-4xl md:text-5xl lg:text-6xl text-theme-white font-light tracking-wide mb-6">
              Professional <span className="text-theme-gold/80 italic">Journey</span>
            </h2>
            <div className="w-12 h-[1px] bg-theme-gold/50" />
          </div>
        </Reveal>

        {/* Minimal Editorial Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24 w-full items-start mt-12 md:mt-16">
          
          {/* Card 1: Core Directive (Spans full width) */}
          <Reveal delay={0.2} className="lg:col-span-12">
            <div 
              className="animate-float-up" 
              style={{ animationDuration: '7s' }}
            >
              <div className="relative text-center flex flex-col items-center">
                <div className="font-jetbrains text-[10px] text-theme-gold/70 uppercase tracking-[0.3em] mb-8 flex items-center justify-center space-x-3">
                   <span className="w-1.5 h-1.5 rounded-full bg-theme-gold animate-pulse" />
                   <span>Core Directive</span>
                </div>
                
                <p className="font-fraunces text-xl md:text-2xl lg:text-3xl text-theme-white/90 font-light leading-relaxed max-w-4xl mx-auto">
                  {careerObjective}
                </p>
              </div>
            </div>
          </Reveal>

          {/* Card 2: Certifications */}
          <Reveal delay={0.4} className="lg:col-span-6 lg:col-start-1 mt-12 lg:mt-24">
            <div 
              className="animate-float-down"
              style={{ animationDuration: '8s' }}
            >
              <div className="relative">
                <div className="font-jetbrains text-[10px] text-theme-gold/70 uppercase tracking-[0.3em] mb-12 flex items-center space-x-3 border-b border-theme-gold/20 pb-4">
                   <span className="w-1 h-1 bg-theme-gold animate-pulse" />
                   <span>Certifications</span>
                </div>

                <ul className="space-y-10 w-full">
                  {certifications.map((cert, idx) => (
                    <li key={idx} className="flex flex-col space-y-3 group cursor-default">
                      <span className="font-fraunces text-theme-white/80 text-xl md:text-2xl font-light transition-colors duration-500 group-hover:text-theme-gold">
                        {cert.name}
                      </span>
                      <div className="flex items-center space-x-4">
                        <span className="font-jetbrains text-[10px] text-theme-white/40 tracking-[0.3em] uppercase">
                          {cert.issuer}
                        </span>
                        <span className="w-6 h-[1px] bg-white/10 group-hover:bg-theme-gold/30 transition-colors duration-500" />
                        <span className="font-jetbrains text-[10px] text-theme-gold/60 tracking-widest">
                          {cert.year}
                        </span>
                      </div>
                      {/* Render description if available */}
                      {cert.description && (
                        <p className="font-inter text-theme-white/60 text-sm leading-relaxed pt-1 w-full md:w-11/12 group-hover:text-theme-white/80 transition-colors duration-500">
                          {cert.description}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>

          {/* Card 3: Areas of Interest */}
          <Reveal delay={0.6} className="lg:col-span-5 lg:col-start-8 mt-12 lg:mt-24">
            <div 
              className="animate-float-up"
              style={{ animationDuration: '6s' }}
            >
              <div className="relative">
                <div className="font-jetbrains text-[10px] text-theme-gold/70 uppercase tracking-[0.3em] mb-12 flex items-center space-x-3 border-b border-theme-gold/20 pb-4">
                   <span className="w-1 h-1 bg-theme-gold animate-pulse" />
                   <span>Areas of Interest</span>
                </div>

                <ul className="flex flex-col space-y-6 pt-2">
                  {currentResearch.map((res, idx) => (
                    <li key={idx} className="flex items-center space-x-6 group">
                      <span className="w-1.5 h-1.5 rounded-full bg-theme-gold/40 group-hover:bg-theme-gold transition-colors duration-500" />
                      <span className="font-jetbrains text-xs md:text-sm text-theme-white/70 group-hover:text-theme-white transition-colors duration-500 uppercase tracking-[0.15em] cursor-default">
                        {res.topic}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>

        </div>
      </div>
    </section>
  );
}
