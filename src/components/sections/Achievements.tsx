'use client';

import { useEffect, useRef } from 'react';
import { currentResearch, certifications, careerObjective, honors } from '@/data/content';
import { globalState } from '@/lib/store';
import SectionEyebrow from '@/components/ui/SectionEyebrow';
import { gsap, ScrollTrigger } from '@/lib/gsap-config';
import { useGSAP } from '@/hooks/useGSAP';

export default function Achievements() {
  const { scope: sectionRef, prefersReducedMotion } = useGSAP();

  useEffect(() => {
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // D) Section heading fade up
      gsap.set('.section-heading', { opacity: 0, y: 30 });
      ScrollTrigger.create({
        trigger: '.section-heading',
        start: 'top 80%',
        animation: gsap.to('.section-heading', {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: 'power3.out'
        })
      });

      // E) Honors & Global Recognitions — Staggered fade up
      const honorsEl = gsap.utils.toArray<HTMLElement>('[data-honor]');
      gsap.set(honorsEl, { opacity: 0, y: 30 });

      ScrollTrigger.create({
        trigger: '.honors-container',
        start: 'top 80%',
        animation: gsap.to(honorsEl, {
          opacity: 1,
          y: 0,
          stagger: 0.12,
          ease: 'power3.out',
          duration: 1.0,
        }),
      });

      // A) Core Directive Quote — Word-by-word scroll reveal
      const words = gsap.utils.toArray<HTMLElement>('[data-word]');
      gsap.set(words, { opacity: 0.15 });

      ScrollTrigger.create({
        trigger: '.core-directive-container',
        start: 'top 75%',
        end: 'bottom 50%',
        scrub: 0.8,
        animation: gsap.to(words, {
          opacity: 1,
          stagger: 0.1,
          ease: 'none',
        }),
      });

      // B) Certifications — Staggered slide-in
      const certs = gsap.utils.toArray<HTMLElement>('[data-cert]');
      gsap.set(certs, { opacity: 0, x: -40 });

      ScrollTrigger.create({
        trigger: '.certs-container',
        start: 'top 80%',
        animation: gsap.to(certs, {
          opacity: 1,
          x: 0,
          stagger: 0.15,
          ease: 'power4.out',
          duration: 1.2
        }),
      });

      // C) Areas of Interest — Sequential line-draw + text
      const interests = gsap.utils.toArray<HTMLElement>('[data-interest]');
      gsap.set(interests, { opacity: 0, x: -20 });
      const dots = gsap.utils.toArray<HTMLElement>('[data-interest-dot]');
      gsap.set(dots, { scale: 0 });

      ScrollTrigger.create({
        trigger: '.interests-container',
        start: 'top 80%',
        animation: gsap.timeline()
          .to(dots, {
            scale: 1,
            stagger: 0.1,
            ease: 'power4.out',
            duration: 0.8
          }, 0)
          .to(interests, {
            opacity: 1,
            x: 0,
            stagger: 0.1,
            ease: 'power4.out',
            duration: 0.8
          }, 0)
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion, sectionRef]);

  return (
    <section 
      id="profile"
      ref={sectionRef}
      className="perf-section relative w-full min-h-screen py-24 md:py-32 bg-transparent z-10 pointer-events-none"
      onMouseEnter={() => { globalState.currentSection = 'profile'; }}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 w-full pointer-events-auto">
        
        {/* Section Title */}
        <div className="section-heading mb-24 md:mb-32 text-center flex flex-col items-center">
          <SectionEyebrow index="006" label="Milestones" align="center" />
          <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl text-text font-light tracking-wide mb-6">
            Professional <span className="text-rim/80 italic">Journey</span>
          </h2>
          <div className="w-12 h-[1px] bg-rim/50" />
        </div>

        {/* Minimal Editorial Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24 w-full items-start mt-12 md:mt-16">
          
          {/* Card 1: Core Directive (Spans full width) */}
          <div className="lg:col-span-12">
            <div 
              className="animate-float-up core-directive-container" 
              style={{ animationDuration: '7s' }}
            >
              <div className="relative text-center flex flex-col items-center">
                <div className="font-mono text-[10px] text-rim/70 uppercase tracking-[0.3em] mb-8 flex items-center justify-center space-x-3">
                   <span className="w-1.5 h-1.5 rounded-full bg-rim animate-pulse" />
                   <span>Core Directive</span>
                </div>
                
                <p className="font-serif text-xl md:text-2xl lg:text-3xl text-text/90 font-light leading-relaxed max-w-4xl mx-auto">
                  {careerObjective.split(' ').map((word, i) => (
                    <span key={i} data-word className="inline-block mr-[0.25em] last:mr-0" dangerouslySetInnerHTML={{ __html: word }} />
                  ))}
                </p>
              </div>
            </div>
          </div>

          {/* Card 2: Key Honors & Global Recognitions (Stanford Summit & Grand Wins) */}
          <div className="lg:col-span-12 mt-6 lg:mt-12 honors-container">
            <div className="relative">
              <div className="font-mono text-[10px] text-rim/70 uppercase tracking-[0.3em] mb-8 flex items-center justify-between border-b border-rim/20 pb-4">
                <div className="flex items-center space-x-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-rim animate-pulse shadow-[0_0_8px_rgba(139,111,224,1)]" />
                  <span>Key Honors &amp; Global Recognitions</span>
                </div>
                <span className="font-mono text-[9px] text-text/40 tracking-widest hidden sm:inline-block">
                  STANFORD SUMMIT · GRAND PRIZE WINS
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                {honors.map((honor, idx) => (
                  <div
                    key={idx}
                    data-honor
                    className="group relative p-6 md:p-8 rounded-2xl border border-white/10 bg-[#08080d]/80 backdrop-blur-xl transition-all duration-500 hover:border-rim/40 hover:bg-[#0c0c14]/90 hover:shadow-[0_20px_50px_-15px_rgba(139,111,224,0.15)] flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-[4px] border border-rim/30 text-rim bg-rim/10 font-mono text-[9px] uppercase tracking-widest">
                          {honor.badge || 'Honor'}
                        </span>
                        <span className="font-mono text-[10px] text-text/40 tracking-widest">
                          {honor.date}
                        </span>
                      </div>

                      <h3 className="font-serif text-xl md:text-2xl text-text font-light mb-2 group-hover:text-rim transition-colors duration-300">
                        {honor.title}
                      </h3>

                      <div className="font-mono text-[11px] text-rim/90 tracking-wide mb-3 flex items-center gap-2">
                        <span>{honor.award}</span>
                        <span className="text-white/20">·</span>
                        <span className="text-text/50">{honor.event}</span>
                      </div>

                      <p className="font-inter text-text/60 text-xs md:text-sm leading-relaxed font-light group-hover:text-text/80 transition-colors duration-300">
                        {honor.description}
                      </p>
                    </div>

                    {honor.link && (
                      <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
                        <span className="font-mono text-[9px] text-text/40 uppercase tracking-widest">Official Channel</span>
                        <a
                          href={honor.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-[10px] text-rim hover:underline flex items-center gap-1.5 transition-colors"
                        >
                          View Details →
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Card 3: Certifications */}
          <div className="lg:col-span-6 lg:col-start-1 mt-12 lg:mt-24 certs-container">
            <div 
              className="animate-float-down"
              style={{ animationDuration: '8s' }}
            >
              <div className="relative">
                <div className="font-mono text-[10px] text-rim/70 uppercase tracking-[0.3em] mb-12 flex items-center space-x-3 border-b border-rim/20 pb-4">
                   <span className="w-1 h-1 bg-rim animate-pulse" />
                   <span>Certifications</span>
                </div>

                <ul className="space-y-10 w-full">
                  {certifications.map((cert, idx) => (
                    <li key={idx} data-cert className="flex flex-col space-y-3 group cursor-default">
                      <span className="font-serif text-text/80 text-xl md:text-2xl font-light transition-colors duration-500 group-hover:text-rim">
                        {cert.name}
                      </span>
                      <div className="flex items-center space-x-4">
                        <span className="font-mono text-[10px] text-text/40 tracking-[0.3em] uppercase">
                          {cert.issuer}
                        </span>
                        <span className="w-6 h-[1px] bg-white/10 group-hover:bg-rim/30 transition-colors duration-500" />
                        <span className="font-mono text-[10px] text-rim/60 tracking-widest">
                          {cert.year}
                        </span>
                      </div>
                      {cert.description && (
                        <p className="font-inter text-text/60 text-sm leading-relaxed pt-1 w-full md:w-11/12 group-hover:text-text/80 transition-colors duration-500">
                          {cert.description}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Card 3: Areas of Interest */}
          <div className="lg:col-span-5 lg:col-start-8 mt-12 lg:mt-24 interests-container">
            <div 
              className="animate-float-up"
              style={{ animationDuration: '6s' }}
            >
              <div className="relative">
                <div className="font-mono text-[10px] text-rim/70 uppercase tracking-[0.3em] mb-12 flex items-center space-x-3 border-b border-rim/20 pb-4">
                   <span className="w-1 h-1 bg-rim animate-pulse" />
                   <span>Areas of Interest</span>
                </div>

                <ul className="flex flex-col space-y-6 pt-2">
                  {currentResearch.map((res, idx) => (
                    <li key={idx} className="flex items-center space-x-6 group">
                      <span data-interest-dot className="w-1.5 h-1.5 rounded-full bg-rim/40 group-hover:bg-rim transition-colors duration-500" />
                      <span data-interest className="font-mono text-xs md:text-sm text-text/70 group-hover:text-text transition-colors duration-500 uppercase tracking-[0.15em] cursor-default">
                        {res.topic}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
