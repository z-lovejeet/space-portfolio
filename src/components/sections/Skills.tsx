'use client';

import { skillGroups } from '@/data/content';
import GlassCard from '@/components/ui/GlassCard';

export default function Skills() {
  return (
    <section id="skills" className="relative w-full min-h-screen py-16 -mt-16 z-10 pointer-events-none overflow-hidden">
      
      <div className="container mx-auto px-6 md:px-12 pointer-events-auto relative z-10">
        
        <div className="mb-24 text-right flex flex-col items-end">
          <h2 className="font-fraunces text-4xl md:text-5xl text-theme-white font-light tracking-wide mb-6">
            Engineering <span className="text-theme-white/50 italic">Capabilities</span>
          </h2>
          <div className="w-12 h-[1px] bg-theme-gold/50" />
        </div>

        {/* Constellation Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-16 relative items-start">
          
          {skillGroups.map((group, idx) => {
            // Desynchronize the floating animation for each cluster
            const delay = idx * 0.2;
            const duration = 4 + (idx % 3);
            const floatClass = idx % 2 === 0 ? 'animate-float-up' : 'animate-float-down';

            return (
              <div
                key={idx}
                className={`flex flex-col space-y-6 ${floatClass}`}
                style={{ 
                  willChange: "transform",
                  animationDuration: `${duration}s`,
                  animationDelay: `${delay}s`
                }}
              >
                <div className="flex items-center space-x-4">
                  <div className="w-1 h-1 rounded-full bg-theme-gold/50" />
                  <h3 className="font-jetbrains text-sm tracking-widest text-theme-white/90 uppercase">
                    {group.category}
                  </h3>
                </div>

                <div className="flex flex-wrap gap-3">
                  {group.skills.map((skill, sIdx) => (
                    <div 
                      key={sIdx} 
                      className={`px-4 py-2 text-sm font-inter transition-colors duration-300 rounded-xl border
                        /* REMOVED shadows to fix GPU compositor lag */
                        ${skill.learning 
                          ? 'border-theme-gold/40 text-theme-gold bg-black/90 hover:bg-black hover:border-theme-gold/80' 
                          : 'border-white/20 text-theme-white bg-black/80 hover:bg-black hover:border-white/50'
                        }`}
                    >
                      {skill.name}
                      {skill.learning && (
                        <span className="ml-2 text-[10px] uppercase tracking-wider opacity-70">Learning</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
