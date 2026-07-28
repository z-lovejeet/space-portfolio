'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, FileDown } from 'lucide-react';
import { navLinks, site } from '@/data/content';
import { useActiveSection } from '@/lib/hooks';
import { gsap, ScrollTrigger } from '@/lib/gsap-config';

import Image from 'next/image';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const active = useActiveSection(navLinks.map((l) => l.id));
  const progressRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  // GSAP scroll progress bars for each section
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

    return () => {
      triggers.forEach((t) => t.kill());
    };
  }, []);

  const go = (id: string) => {
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
      className="fixed inset-x-0 top-4 z-50 flex justify-center px-4"
    >
      <nav className="glass flex w-full max-w-4xl items-center justify-between rounded-full px-5 py-2.5">
        <button 
          onClick={() => go('home')} 
          className="relative h-9 w-9 overflow-hidden rounded-full ring-2 ring-rim/40 transition-all hover:ring-rim"
          aria-label="Home"
        >
          <Image 
            src="/pfp/pfp.png" 
            alt="Profile" 
            fill 
            className="object-cover"
          />
        </button>

        {/* desktop */}
        <ul className="hidden items-center gap-1 md:flex">
          {navLinks.map((l) => (
            <li key={l.id}>
              <button
                onClick={() => go(l.id)}
                className={`relative rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                  active === l.id ? 'text-void' : 'text-text/65 hover:text-text'
                }`}
              >
                {active === l.id && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-rim"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
                {l.label}
                {/* Scroll progress bar */}
                <div
                  ref={(el) => {
                    if (el) progressRefs.current.set(l.id, el);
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

        <a
          href={site.resumeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden items-center gap-1.5 rounded-full border border-rim/40 px-4 py-1.5 text-sm text-rim-hi transition-colors hover:bg-rim hover:text-void md:inline-flex"
        >
          <FileDown size={15} /> CV
        </a>

        {/* mobile toggle */}
        <button onClick={() => setOpen((o) => !o)} className="text-text md:hidden" aria-label="Menu">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {/* mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass absolute top-20 w-[92%] max-w-sm rounded-2xl p-4 md:hidden"
          >
            <ul className="flex flex-col gap-1">
              {navLinks.map((l) => (
                <li key={l.id}>
                  <button
                    onClick={() => go(l.id)}
                    className={`w-full rounded-lg px-4 py-2.5 text-left text-sm ${
                      active === l.id ? 'bg-rim/15 text-rim-hi' : 'text-text/80 hover:bg-white/5'
                    }`}
                  >
                    {l.label}
                  </button>
                </li>
              ))}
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
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
