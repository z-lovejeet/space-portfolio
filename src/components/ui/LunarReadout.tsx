'use client';

import { useEffect, useRef, useState } from 'react';
import { useMotionValueEvent } from 'framer-motion';
import { useJourneyU } from '@/hooks/useJourney';
import { createLunarSample, sampleLunar } from '@/lib/journey';
import { litPath } from './PhaseGlyph';

/**
 * A quiet readout of what the sky is doing — "Waxing crescent, 27% lit" — so the
 * changing light reads as intended, not as a rendering glitch. Desktop only.
 * Updates the DOM only when the label or the whole-number percentage changes.
 */
export default function LunarReadout() {
  const u = useJourneyU();
  const sample = useRef(createLunarSample());
  const [view, setView] = useState({ label: 'Waxing crescent', pct: 27, phase: 132, tilt: 24 });

  const update = (value: number) => {
    const s = sampleLunar(value, sample.current);
    const pct = Math.round(s.lit * 100);
    const phase = Math.round(s.phase);
    const tilt = Math.round(s.tilt);
    setView((prev) =>
      prev.label === s.label && prev.pct === pct && prev.phase === phase && prev.tilt === tilt
        ? prev
        : { label: s.label, pct, phase, tilt }
    );
  };

  useMotionValueEvent(u, 'change', update);

  // Step aside when the footer arrives, so it never sits on top of the footer links
  const [footerVisible, setFooterVisible] = useState(false);
  useEffect(() => {
    const footer = document.querySelector('footer');
    if (!footer || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setFooterVisible(entry.isIntersecting));
    io.observe(footer);
    return () => io.disconnect();
  }, []);
  // Sync once on mount (e.g. when the page loads mid-scroll)
  useEffect(() => {
    const id = requestAnimationFrame(() => update(u.get()));
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const detail =
    view.label === 'Total eclipse' ? 'Corona visible' : view.label === 'Earthrise' ? 'Earth above the horizon' : `${view.pct}% lit`;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed bottom-6 right-6 z-20 hidden text-meta text-dust transition-opacity duration-500 md:block ${
        footerVisible ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* The entrance lives on an inner wrapper so it can't override the footer fade */}
      <div className="enter flex items-center gap-3" style={{ ['--d' as string]: '0.9s' }}>
      <svg width="18" height="18" viewBox="-12 -12 24 24">
        <circle r="10" fill="#14130f" />
        <g transform={`rotate(${-view.tilt})`}>
          <path d={litPath(10, view.phase)} fill="#ECE9E3" />
        </g>
        <circle r="10" fill="none" stroke="rgba(236,233,227,0.3)" strokeWidth="0.8" />
      </svg>
      <span>
        <span className="text-regolith">{view.label}</span>, {detail}
      </span>
      </div>
    </div>
  );
}
