'use client';

import { useRef, useEffect } from 'react';
import { skillGroups } from '@/data/content';
import SectionEyebrow from '@/components/ui/SectionEyebrow';
import { gsap } from '@/lib/gsap-config';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export default function Skills() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.set('[data-skill-group]', { opacity: 0, y: 50 });
      gsap.set('[data-skill-pill]', { opacity: 0, y: 20, scale: 0.9 });

      gsap.to('[data-skill-group]', {
        scrollTrigger: {
          trigger: '[data-skills-grid]',
          start: 'top 85%',
        },
        opacity: 1,
        y: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power4.out',
      });

      const groups = gsap.utils.toArray<HTMLElement>('[data-skill-group]');
      groups.forEach((group) => {
        const pills = group.querySelectorAll('[data-skill-pill]');
        gsap.to(pills, {
          scrollTrigger: {
            trigger: group,
            start: 'top 85%',
          },
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.5,
          stagger: { each: 0.03, from: 'random' },
          ease: 'back.out(1.4)',
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="skills"
      className="perf-section relative w-full min-h-screen py-16 -mt-16 z-10 pointer-events-none overflow-hidden"
    >
      <div className="container mx-auto px-6 md:px-12 pointer-events-auto relative z-10">
        <div className="mb-24 text-right flex flex-col items-end">
          <SectionEyebrow index="003" label="Capabilities" align="right" />
          <h2 className="font-serif text-4xl md:text-5xl text-text font-light tracking-wide mb-6">
            Engineering <span className="text-text/50 italic">Capabilities</span>
          </h2>
          <div className="w-12 h-[1px] bg-rim/50" />
        </div>

        {/* Constellation Grid — GSAP animates outer container; CSS float sits on inner wrapper to avoid transform collision */}
        <div
          data-skills-grid
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-16 relative items-start"
        >
          {skillGroups.map((group, idx) => {
            const delay = idx * 0.2;
            const duration = 5 + (idx % 3);
            const floatClass = prefersReducedMotion
              ? ''
              : idx % 2 === 0
              ? 'animate-float-up'
              : 'animate-float-down';

            return (
              <div key={group.category} data-skill-group>
                <div
                  className={`flex flex-col space-y-6 ${floatClass}`}
                  style={
                    prefersReducedMotion
                      ? undefined
                      : {
                          animationDuration: `${duration}s`,
                          animationDelay: `${delay}s`,
                        }
                  }
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-1 h-1 rounded-full bg-rim/50" />
                    <h3 className="font-mono text-sm tracking-widest text-text/90 uppercase">
                      {group.category}
                    </h3>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {group.skills.map((skill, sIdx) => (
                      <div
                        key={sIdx}
                        data-skill-pill
                        className={`px-4 py-2 text-sm font-inter transition-colors duration-300 rounded-xl border ${
                          skill.learning
                            ? 'border-rim/40 text-rim bg-black/90 hover:bg-black hover:border-rim/80'
                            : 'border-white/20 text-text bg-black/80 hover:bg-black hover:border-white/50'
                        }`}
                      >
                        {skill.name}
                        {skill.learning && (
                          <span className="ml-2 text-[10px] uppercase tracking-wider opacity-70">
                            Learning
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
