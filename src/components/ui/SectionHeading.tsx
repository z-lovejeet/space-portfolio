'use client';

import Reveal from './Reveal';

type Props = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
};

/** Animated section heading with eyebrow label. */
export default function SectionHeading({ eyebrow, title, subtitle, align = 'center' }: Props) {
  const alignment = align === 'center' ? 'items-center text-center' : 'items-start text-left';
  return (
    <Reveal>
      <div className={`mb-14 flex flex-col ${alignment}`}>
        {eyebrow && (
          <span className="mb-3 font-mono text-xs uppercase tracking-[0.35em] text-rim-hi/80">
            {eyebrow}
          </span>
        )}
        <h2 className="font-serif text-4xl font-semibold text-text sm:text-5xl">{title}</h2>
        {subtitle && <p className="mt-4 max-w-2xl text-text/60">{subtitle}</p>}
        <span className="mt-6 h-px w-24 bg-gradient-to-r from-transparent via-rim to-transparent" />
      </div>
    </Reveal>
  );
}
