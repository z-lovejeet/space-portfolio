'use client';

import { motion } from 'framer-motion';

type Props = {
  /** Two-digit chapter index, e.g. "001" */
  index: string;
  /** Short uppercase label, e.g. "ORIGIN" */
  label: string;
  align?: 'left' | 'center' | 'right';
  className?: string;
};

/**
 * Space-themed section eyebrow — a subtle mono "chapter marker" from the story spine,
 * e.g. `// 001 — ORIGIN`. A short line draws in beside it. Premium, not cheesy sci-fi.
 * Purely presentational; reduced-motion falls back to a static reveal via Framer.
 */
export default function SectionEyebrow({ index, label, align = 'center', className = '' }: Props) {
  const justify =
    align === 'center' ? 'justify-center' : align === 'right' ? 'justify-end' : 'justify-start';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className={`mb-5 flex items-center gap-3 ${justify} ${className}`}
    >
      {align !== 'left' && (
        <motion.span
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="h-px w-8 origin-right bg-gradient-to-l from-rim/60 to-transparent sm:w-12"
        />
      )}
      <span className="font-mono text-[11px] uppercase tracking-[0.35em] text-rim-hi/70 whitespace-nowrap">
        <span className="text-rim/50">{`// ${index}`}</span>
        <span className="mx-1.5 text-rim/40">—</span>
        {label}
      </span>
      {align !== 'right' && (
        <motion.span
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="h-px w-8 origin-left bg-gradient-to-r from-rim/60 to-transparent sm:w-12"
        />
      )}
    </motion.div>
  );
}
