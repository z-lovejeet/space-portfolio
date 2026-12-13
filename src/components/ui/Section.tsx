import type { ReactNode } from 'react';
import { RevealWords } from './Motion';

type SectionProps = {
  id: string;
  /** Id of the heading that names this section (for aria-labelledby). */
  labelledBy: string;
  children: ReactNode;
  className?: string;
};

/** Every section shares the same rhythm: generous vertical space, one page width. */
export function Section({ id, labelledBy, children, className = '' }: SectionProps) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={`relative py-28 md:py-40 ${className}`}>
      <div className="page-x">{children}</div>
    </section>
  );
}

type HeadingProps = { id: string; children: string; className?: string };

/** Section title: large, light Jost, rising word by word as it scrolls into view. */
export function SectionHeading({ id, children, className = '' }: HeadingProps) {
  return (
    <RevealWords as="h2" id={id} text={children} className={`float-y float-soft font-display text-h2 font-light text-lunar ${className}`} />
  );
}
