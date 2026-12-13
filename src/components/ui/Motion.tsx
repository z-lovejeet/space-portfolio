'use client';

import { Fragment, type ReactNode } from 'react';
import { motion, useReducedMotion, type Variants } from 'framer-motion';

/** The one easing curve the whole site moves on: a long, soft landing. */
export const EASE = [0.16, 1, 0.3, 1] as const;
const VIEWPORT = { once: true, margin: '0px 0px -12% 0px' } as const;

/** Intrinsic tags the reveal helpers can render as (stable motion components). */
type Tag = 'div' | 'ul' | 'ol' | 'li' | 'dl' | 'p' | 'span' | 'article' | 'section' | 'h2' | 'h3';

type RevealWordsProps = {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  id?: string;
  className?: string;
  delay?: number;
  /** Seconds between words */
  stagger?: number;
};

/**
 * Headline reveal: each word rises out of its own mask with a slight tilt, in a
 * quick cascade, as the line scrolls into view. Real spaces stay between the words,
 * so the heading still reads (and copies) as one sentence.
 */
export function RevealWords({ text, as = 'h2', id, className = '', delay = 0, stagger = 0.045 }: RevealWordsProps) {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  const words = text.split(' ');
  const word: Variants = {
    hidden: { y: '115%', rotate: 3, opacity: 0 },
    show: (i: number) => ({
      y: '0%',
      rotate: 0,
      opacity: 1,
      transition: { duration: 1.05, ease: EASE, delay: delay + i * stagger },
    }),
  };
  return (
    <Comp id={id} className={className} initial={reduce ? false : 'hidden'} whileInView="show" viewport={VIEWPORT}>
      {words.map((w, i) => (
        <Fragment key={`${w}-${i}`}>
          <span className="inline-block overflow-hidden pb-[0.14em] -mb-[0.14em] align-bottom">
            <motion.span className="inline-block origin-bottom-left will-change-transform" custom={i} variants={word}>
              {w}
            </motion.span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </Comp>
  );
}

type RevealProps = {
  children: ReactNode;
  as?: Tag;
  className?: string;
  delay?: number;
  y?: number;
  blur?: boolean;
};

/** Block reveal: lift, fade and focus-pull into place when scrolled into view. */
export function Reveal({ children, as = 'div', className, delay = 0, y = 26, blur = true }: RevealProps) {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial={reduce ? false : { opacity: 0, y, filter: blur ? 'blur(8px)' : 'blur(0px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={VIEWPORT}
      transition={{ duration: 1.1, ease: EASE, delay }}
    >
      {children}
    </Comp>
  );
}

const listVariants: Variants = {
  hidden: {},
  show: (stagger: number = 0.08) => ({ transition: { staggerChildren: stagger, delayChildren: 0.05 } }),
};
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 22, filter: 'blur(6px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.95, ease: EASE } },
};

/** A list whose items cascade in, one after another, when the list arrives. */
export function Stagger({
  children,
  as = 'div',
  className,
  stagger = 0.08,
}: {
  children: ReactNode;
  as?: Tag;
  className?: string;
  stagger?: number;
}) {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  return (
    <Comp className={className} variants={listVariants} custom={stagger} initial={reduce ? false : 'hidden'} whileInView="show" viewport={VIEWPORT}>
      {children}
    </Comp>
  );
}

export function StaggerItem({
  children,
  as = 'div',
  className = '',
  float = true,
}: {
  children: ReactNode;
  as?: Tag;
  className?: string;
  /** Drift gently in zero gravity once it has arrived */
  float?: boolean;
}) {
  const Comp = motion[as];
  return (
    <Comp className={float ? `float-y float-item ${className}` : className} variants={itemVariants}>
      {children}
    </Comp>
  );
}
