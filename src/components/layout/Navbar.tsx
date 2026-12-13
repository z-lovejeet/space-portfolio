'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { navLinks, site } from '@/data/content';
import { useActiveSection } from '@/lib/hooks';
import { useTheme, type PortfolioTheme } from '@/context/ThemeContext';

const LINKS = navLinks.filter((l) => l.id !== 'home');

function ModeSwitch({ theme, onChange }: { theme: PortfolioTheme; onChange: (m: PortfolioTheme) => void }) {
  const options: { mode: PortfolioTheme; label: string; title: string }[] = [
    { mode: 'professional', label: '2D', title: '2D mode: lightweight, works everywhere' },
    { mode: 'cosmic', label: '3D', title: '3D mode: real-time WebGL scene' },
  ];
  return (
    <div role="group" aria-label="Display mode" className="flex items-center rounded-full border border-line p-0.5">
      {options.map((o) => (
        <button
          key={o.mode}
          type="button"
          title={o.title}
          aria-pressed={theme === o.mode}
          onClick={() => onChange(o.mode)}
          className={`rounded-full px-3 py-1 text-meta font-medium transition-colors ${
            theme === o.mode ? 'bg-lunar text-void' : 'text-dust hover:text-lunar'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const active = useActiveSection(navLinks.map((l) => l.id));
  const headerRef = useRef<HTMLElement>(null);
  const { theme, isMobile, switchTheme } = useTheme();

  // A backdrop appears only once the page has moved, so the hero stays clean
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setScrolled(window.scrollY > 24));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Close the menu on Escape or a click outside it
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  // SmoothScroll glides to the section and syncs the hash; links only close the menu
  const go = (id: string) => () => {
    void id;
    setOpen(false);
  };

  return (
    <header
      ref={headerRef}
      style={{ ['--d' as string]: '0.1s' }}
      className={`enter-down fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        scrolled || open ? 'rule-b bg-black/60 backdrop-blur-md' : 'border-b border-transparent'
      }`}
    >
      <nav aria-label="Primary" className="page-x flex h-16 items-center justify-between gap-6">
        <a href="#home" onClick={go('home')} className="flex shrink-0 items-center gap-3">
          <span className="relative h-7 w-7 overflow-hidden rounded-full ring-1 ring-line">
            <Image src="/pfp/pfp.png" alt="" fill sizes="28px" className="object-cover" />
          </span>
          <span className="font-display text-[1.05rem] font-normal tracking-[-0.01em] text-lunar">{site.name}</span>
        </a>

        <ul className="hidden items-center gap-7 lg:flex">
          {LINKS.map((l) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                onClick={go(l.id)}
                aria-current={active === l.id ? 'location' : undefined}
                className={`relative text-small transition-colors after:absolute after:-bottom-1.5 after:left-0 after:h-px after:bg-lunar after:transition-all after:duration-500 ${
                  active === l.id ? 'text-lunar after:w-full' : 'text-dust after:w-0 hover:text-lunar'
                }`}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden shrink-0 items-center gap-5 lg:flex">
          {!isMobile && <ModeSwitch theme={theme} onChange={switchTheme} />}
          {site.resumeUrl && (
            <a href={site.resumeUrl} target="_blank" rel="noopener noreferrer" className="link text-small">
              Résumé
            </a>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="rounded-md p-1.5 text-lunar lg:hidden"
        >
          {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="page-x pb-8 lg:hidden"
          >
            <ul className="rule-t pt-4">
              {LINKS.map((l) => (
                <li key={l.id}>
                  <a
                    href={`#${l.id}`}
                    onClick={go(l.id)}
                    aria-current={active === l.id ? 'location' : undefined}
                    className={`block py-2.5 font-display text-[1.6rem] font-light ${
                      active === l.id ? 'text-lunar' : 'text-regolith'
                    }`}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex items-center justify-between gap-4">
              {!isMobile ? <ModeSwitch theme={theme} onChange={(m) => { switchTheme(m); setOpen(false); }} /> : <span />}
              {site.resumeUrl ? (
                <a href={site.resumeUrl} target="_blank" rel="noopener noreferrer" className="link text-small">
                  Résumé (PDF)
                </a>
              ) : (
                <span />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
