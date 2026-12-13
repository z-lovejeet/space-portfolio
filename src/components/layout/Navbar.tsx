'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, FileDown, Sparkles, Orbit } from 'lucide-react';
import { navLinks, site } from '@/data/content';
import { useActiveSection } from '@/lib/hooks';
import { ScrollTrigger } from '@/lib/gsap-config';
import { useTheme } from '@/context/ThemeContext';
import Image from 'next/image';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const active = useActiveSection(navLinks.map((l) => l.id));
  const progressRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const headerRef = useRef<HTMLElement>(null);
  const { theme, switchTheme, toggleTheme } = useTheme();

  // GSAP scroll progress bars for each section (re-syncs if mode changes DOM cadence)
  useEffect(() => {
    const triggers: ScrollTrigger[] = [];

    navLinks.forEach((link) => {
      const section = document.getElementById(link.id);
      const bar = progressRefs.current.get(link.id);
      if (!section || !bar) return;

      const trigger = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: 'bottom top',
        onUpdate: (self) => {
          bar.style.transform = `scaleX(${self.progress})`;
        },
      });
      triggers.push(trigger);
    });

    const timer = setTimeout(() => ScrollTrigger.refresh(), 100);

    return () => {
      clearTimeout(timer);
      triggers.forEach((t) => t.kill());
    };
  }, [theme]);

  // Close mobile/tablet drawer on Escape or outside click
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <motion.header
      ref={headerRef}
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
      className="fixed inset-x-0 top-4 z-50 flex justify-center px-3 sm:px-6"
    >
      <nav
        aria-label="Primary navigation"
        className="glass hairline flex w-full max-w-5xl items-center justify-between rounded-full px-4 sm:px-6 py-2 shadow-2xl"
      >
        {/* Brand Avatar */}
        <button
          onClick={() => go('home')}
          className="relative h-8 w-8 sm:h-9 sm:w-9 shrink-0 overflow-hidden rounded-full ring-2 ring-rim/40 transition-all hover:ring-rim focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rim-hi"
          aria-label="Back to top"
        >
          <Image
            src="/pfp/pfp.png"
            alt="Lovejeet Singh"
            fill
            sizes="36px"
            className="object-cover"
          />
        </button>

        {/* Desktop Nav Links */}
        <ul className="hidden items-center gap-0.5 lg:gap-1 xl:gap-2 lg:flex">
          {navLinks.map((l) => (
            <li key={l.id} className="shrink-0">
              <button
                onClick={() => go(l.id)}
                className={`relative rounded-full px-2.5 py-1 text-xs lg:px-3.5 lg:py-1.5 lg:text-sm font-sans whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rim ${
                  active === l.id ? 'text-void font-medium' : 'text-text/65 hover:text-text'
                }`}
              >
                {active === l.id && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-rim shadow-[0_0_15px_rgba(139,111,224,0.4)]"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
                {l.label}
                <div
                  ref={(el) => {
                    if (el) progressRefs.current.set(l.id, el);
                    else progressRefs.current.delete(l.id);
                  }}
                  className={`absolute -bottom-1 left-1/2 -translate-x-1/2 h-[2px] w-3/4 origin-left rounded-full transition-opacity duration-300 ${
                    active === l.id ? 'bg-void/60 opacity-100' : 'bg-rim/40 opacity-0'
                  }`}
                  style={{ transform: 'scaleX(0)' }}
                />
              </button>
            </li>
          ))}
        </ul>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-2.5 lg:flex shrink-0">
          <div className="flex items-center p-0.5 rounded-full border border-rim/30 bg-void/50 backdrop-blur-md">
            <button
              onClick={() => switchTheme('professional')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono transition-all duration-300 ${
                theme === 'professional'
                  ? 'bg-rim text-void font-semibold shadow-[0_0_12px_rgba(139,111,224,0.6)]'
                  : 'text-text/60 hover:text-text'
              }`}
              title="2D Vector Observatory (Fast / Zero-GPU)"
              aria-pressed={theme === 'professional'}
            >
              <Sparkles size={13} />
              <span>2D</span>
            </button>
            <button
              onClick={() => switchTheme('cosmic')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono transition-all duration-300 ${
                theme === 'cosmic'
                  ? 'bg-rim text-void font-semibold shadow-[0_0_12px_rgba(139,111,224,0.6)]'
                  : 'text-text/60 hover:text-text'
              }`}
              title="3D WebGL Spacecraft & Celestial Bodies"
              aria-pressed={theme === 'cosmic'}
            >
              <Orbit size={13} />
              <span>3D</span>
            </button>
          </div>

          {site.resumeUrl && (
            <a
              href={site.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-full border border-rim/40 px-3.5 py-1 text-xs lg:text-sm text-rim-hi transition-colors hover:bg-rim hover:text-void shrink-0"
            >
              <FileDown size={14} /> CV
            </a>
          )}
        </div>

        {/* Mobile / Tablet actions (3D toggle hidden on phones <768px, available tablet+) */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            onClick={toggleTheme}
            className="hidden md:flex items-center gap-1 px-2.5 py-1 rounded-full border border-rim/40 text-rim text-xs font-mono hover:bg-rim/10 transition-colors"
            aria-label={`Switch to ${theme === 'professional' ? '3D Cosmic' : '2D Vector'} Mode`}
            title={`Switch to ${theme === 'professional' ? '3D Cosmic' : '2D Vector'} Mode`}
          >
            {theme === 'professional' ? <Sparkles size={13} /> : <Orbit size={13} />}
            <span className="text-[10px] uppercase tracking-wider font-semibold">
              {theme === 'professional' ? '2D' : '3D'}
            </span>
          </button>

          <button
            onClick={() => setOpen((o) => !o)}
            className="p-1 text-text/80 hover:text-text transition-colors"
            aria-label="Menu"
            aria-expanded={open}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* Mobile & Tablet dropdown menu (matches lg:hidden hamburger visibility) */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass absolute top-20 right-3 sm:right-6 w-[92%] max-w-sm rounded-2xl p-4 lg:hidden"
          >
            <ul className="flex flex-col gap-1">
              {navLinks.map((l) => (
                <li key={l.id}>
                  <button
                    onClick={() => go(l.id)}
                    className={`w-full rounded-lg px-4 py-2.5 text-left text-sm transition-colors ${
                      active === l.id ? 'bg-rim/15 text-rim-hi font-medium' : 'text-text/80 hover:bg-white/5'
                    }`}
                  >
                    {l.label}
                  </button>
                </li>
              ))}
              <li className="hidden md:block">
                <div className="my-2 pt-2 border-t border-rim/15 flex items-center justify-between px-2">
                  <span className="font-mono text-[11px] text-text/60 uppercase tracking-wider">Mode</span>
                  <div className="flex items-center p-0.5 rounded-full border border-rim/30 bg-void/50">
                    <button
                      onClick={() => { switchTheme('professional'); setOpen(false); }}
                      className={`px-3 py-1 rounded-full text-xs font-mono transition-colors ${
                        theme === 'professional' ? 'bg-rim text-void font-semibold' : 'text-text/60'
                      }`}
                    >
                      2D Vector
                    </button>
                    <button
                      onClick={() => { switchTheme('cosmic'); setOpen(false); }}
                      className={`px-3 py-1 rounded-full text-xs font-mono transition-colors ${
                        theme === 'cosmic' ? 'bg-rim text-void font-semibold' : 'text-text/60'
                      }`}
                    >
                      Cosmic 3D
                    </button>
                  </div>
                </div>
              </li>
              {site.resumeUrl && (
                <li>
                  <a
                    href={site.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 flex items-center gap-2 rounded-lg bg-rim px-4 py-2.5 text-sm font-medium text-void"
                  >
                    <FileDown size={15} /> Download CV
                  </a>
                </li>
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
