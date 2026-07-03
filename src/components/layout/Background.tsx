'use client';

/**
 * Animated warm-futurist gradient background (plum -> dusk -> gold hint)
 * plus soft floating color blobs. Sits behind all content (z-0).
 */
export default function Background() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden" aria-hidden>
      <div
        className="absolute inset-0 animate-gradient-shift"
        style={{
          background:
            'linear-gradient(125deg, #2a1535 0%, #311a40 25%, #1e2a4a 55%, #2a1535 80%, #3b1f4a 100%)',
          backgroundSize: '300% 300%',
        }}
      />
      {/* glowing blobs */}
      <div
        className="absolute -top-40 -left-40 h-[40rem] w-[40rem] rounded-full blur-[120px] opacity-40 animate-float"
        style={{ background: 'radial-gradient(circle, rgba(160,107,255,0.55), transparent 70%)' }}
      />
      <div
        className="absolute top-1/3 -right-40 h-[36rem] w-[36rem] rounded-full blur-[120px] opacity-30 animate-float"
        style={{ background: 'radial-gradient(circle, rgba(232,178,92,0.5), transparent 70%)', animationDelay: '2s' }}
      />
      <div
        className="absolute bottom-0 left-1/3 h-[32rem] w-[32rem] rounded-full blur-[120px] opacity-25 animate-float"
        style={{ background: 'radial-gradient(circle, rgba(58,77,128,0.6), transparent 70%)', animationDelay: '4s' }}
      />
      {/* subtle vignette for depth */}
      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(ellipse at center, transparent 40%, rgba(15,8,22,0.6) 100%)' }}
      />
    </div>
  );
}
