'use client';

import { Github, Linkedin, Instagram, Mail } from 'lucide-react';
import { social, site } from '@/data/content';
import { useTheme } from '@/context/ThemeContext';
import DiscordIcon from '@/components/ui/DiscordIcon';

export default function Footer() {
  const year = new Date().getFullYear();
  const { theme } = useTheme();

  return (
    <footer className="relative z-10 border-t border-rim/10 px-6 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 sm:flex-row">
        <p className="font-display text-2xl text-text">
          {site.name}<span className="text-rim">.</span>
        </p>
        <div className="flex items-center gap-5">
          <a
            href={social.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="rounded-full p-1 text-text/55 transition-colors hover:text-rim-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rim"
          >
            <Github size={19} />
          </a>
          <a
            href={social.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="rounded-full p-1 text-text/55 transition-colors hover:text-rim-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rim"
          >
            <Linkedin size={19} />
          </a>
          <a
            href={social.instagram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="rounded-full p-1 text-text/55 transition-colors hover:text-rim-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rim"
          >
            <Instagram size={19} />
          </a>
          <a
            href={social.discord}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Discord"
            className="rounded-full p-1 text-text/55 transition-colors hover:text-rim-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rim"
          >
            <DiscordIcon className="h-[19px] w-[19px]" />
          </a>
          <a
            href={`mailto:${social.email}`}
            aria-label="Email"
            className="rounded-full p-1 text-text/55 transition-colors hover:text-rim-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rim"
          >
            <Mail size={19} />
          </a>
        </div>
        <p className="font-mono text-xs text-text/45">
          © {year} · {theme === 'cosmic' ? 'Next.js & Three.js' : 'Next.js'}
        </p>
      </div>
    </footer>
  );
}
