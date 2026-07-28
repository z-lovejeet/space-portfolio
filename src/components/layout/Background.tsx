'use client';

/**
 * Deep-space nebula backdrop (void -> faint blue) plus soft cool starlight glows.
 * Sits behind all content (z-0). Recolored for the "Lunar Atelier" space theme.
 */
export default function Background() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden" aria-hidden>
      <div
        className="absolute inset-0 animate-gradient-shift"
        style={{
          background:
            'linear-gradient(125deg, #05060a 0%, #070a14 30%, #0a0e1a 55%, #060810 80%, #10182e 100%)',
          backgroundSize: '300% 300%',
        }}
      />
      {/* cool starlight / nebula glows */}
      <div
        className="nebula-orb absolute -top-40 -left-40 h-[40rem] w-[40rem] rounded-full blur-[120px] opacity-30 animate-float"
        style={{ background: 'radial-gradient(circle, rgba(91,141,214,0.45), transparent 70%)' }}
      />
      <div
        className="nebula-orb absolute top-1/3 -right-40 h-[36rem] w-[36rem] rounded-full blur-[130px] opacity-20 animate-float"
        style={{ background: 'radial-gradient(circle, rgba(143,184,255,0.4), transparent 70%)', animationDelay: '2s' }}
      />
      <div
        className="nebula-orb absolute bottom-0 left-1/3 h-[32rem] w-[32rem] rounded-full blur-[120px] opacity-20 animate-float"
        style={{ background: 'radial-gradient(circle, rgba(159,178,212,0.35), transparent 70%)', animationDelay: '4s' }}
      />
      {/* deep vignette for cosmic depth */}
      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(ellipse at center, transparent 35%, rgba(2,3,6,0.75) 100%)' }}
      />
    </div>
  );
}
