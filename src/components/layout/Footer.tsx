'use client';

import { Github, Linkedin, Instagram, Mail } from 'lucide-react';
import { social, site } from '@/data/content';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative z-10 border-t border-rim/10 px-6 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 sm:flex-row">
        <p className="font-display text-2xl text-text">
          Lovejeet Singh<span className="text-rim">.</span>
        </p>
        <div className="flex items-center gap-5">
          <a href={social.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="text-text/55 transition-colors hover:text-rim-hi">
            <Github size={19} />
          </a>
          <a href={social.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="text-text/55 transition-colors hover:text-rim-hi">
            <Linkedin size={19} />
          </a>
          <a href={social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="text-text/55 transition-colors hover:text-rim-hi">
            <Instagram size={19} />
          </a>
          <a href={`mailto:${social.email}`} aria-label="Email" className="text-text/55 transition-colors hover:text-rim-hi">
            <Mail size={19} />
          </a>
        </div>
        <p className="font-mono text-xs text-text/40">
          © {year} · Built with Next.js & Three.js
        </p>
      </div>
    </footer>
  );
}
