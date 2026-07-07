'use client';

import Reveal from './Reveal';
import SectionEyebrow from './SectionEyebrow';

type Props = {
  /** Story-spine chapter, e.g. index="001" label="ORIGIN" */
  index?: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
};

/** Animated section heading with a space-themed eyebrow label. */
export default function SectionHeading({ index, eyebrow, title, subtitle, align = 'center' }: Props) {
  const alignment = align === 'center' ? 'items-center text-center' : 'items-start text-left';
  return (
    <Reveal>
      <div className={`mb-14 flex flex-col ${alignment}`}>
        {index && eyebrow && <SectionEyebrow index={index} label={eyebrow} align={align} />}
        <h2 className="font-serif text-4xl font-semibold text-text sm:text-5xl">{title}</h2>
        {subtitle && <p className="mt-4 max-w-2xl text-text/60">{subtitle}</p>}
        <span className="mt-6 h-px w-24 bg-gradient-to-r from-transparent via-rim to-transparent" />
      </div>
    </Reveal>
  );
}
