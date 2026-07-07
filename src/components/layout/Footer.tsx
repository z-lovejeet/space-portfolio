'use client';

import { Github, Linkedin, Instagram, Mail } from 'lucide-react';
import { social, site } from '@/data/content';

// Custom Discord SVG Icon (same mark as the Contact section)
const DiscordIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 127.14 96.36"
    fill="currentColor"
    className={className}
  >
    <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1,105.25,105.25,0,0,0,32.19-16.14h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.31,60,73.31,53s5-12.74,11.43-12.74S96.2,46,96.12,53,91.08,65.69,84.69,65.69Z" />
  </svg>
);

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
          <a href={social.discord} target="_blank" rel="noopener noreferrer" aria-label="Discord" className="text-text/55 transition-colors hover:text-rim-hi">
            <DiscordIcon className="h-[19px] w-[19px]" />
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
