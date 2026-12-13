'use client';

import { useRef, type MouseEvent } from 'react';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { educationTimeline } from '@/data/content';
import { Section, SectionHeading } from '@/components/ui/Section';
import { Reveal } from '@/components/ui/Motion';
import { litPath } from '@/components/ui/PhaseGlyph';

type Item = (typeof educationTimeline)[number];

/** The marker on the spine: a moon one phase fuller at every step (new → full). */
function PhaseMarker({ phase }: { phase: number }) {
  return (
    <svg width="22" height="22" viewBox="-12 -12 24 24" aria-hidden="true" className="overflow-visible">
      <circle r="11.5" fill="rgba(255,240,214,0.14)" className="opacity-0 transition-opacity duration-500 group-hover/step:opacity-100" />
      <circle r="10" fill="#0d0c0a" />
      <path d={litPath(10, phase)} fill="#ECE9E3" />
      <circle r="10" fill="none" stroke="rgba(236,233,227,0.32)" strokeWidth="0.8" />
    </svg>
  );
}

/** One step: a card that swings in from depth off the spine and follows the pointer with light. */
function Step({ item, index, count, reduce }: { item: Item; index: number; count: number; reduce: boolean | null }) {
  const ref = useRef<HTMLLIElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const onMove = ({ currentTarget, clientX, clientY }: MouseEvent<HTMLDivElement>) => {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  };

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 98%', 'center 55%'] });
  const progress = useSpring(scrollYProgress, { stiffness: 40, damping: 20, mass: 1.5, restDelta: 0.001 });
  const even = index % 2 === 0;
  const opacity = useTransform(progress, [0, 0.4, 1], [0, 0.5, 1]);
  const scale = useTransform(progress, [0, 0.5, 1], [0.86, 0.96, 1]);
  const rotateX = useTransform(progress, [0, 1], [32, 0]);
  const rotateY = useTransform(progress, [0, 1], [even ? 24 : -24, 0]);
  const z = useTransform(progress, [0, 1], [-180, 0]);

  // Moonlight, not neon: a soft lunar spotlight and rim that follow the pointer
  const fill = useMotionTemplate`radial-gradient(420px circle at ${mouseX}px ${mouseY}px, rgba(236, 233, 227, 0.07), transparent 75%)`;
  const rim = useMotionTemplate`radial-gradient(260px circle at ${mouseX}px ${mouseY}px, rgba(236, 233, 227, 0.4), transparent 60%)`;

  // New moon at the first step, full moon at the last
  const phase = 180 - (180 * index) / Math.max(1, count - 1);

  return (
    <li ref={ref} className="group/step relative pl-12 md:pl-16">
      {/* Marker on the spine */}
      <div className="absolute left-0 top-7 z-20 transition-transform duration-500 group-hover/step:scale-125 md:top-8">
        <PhaseMarker phase={phase} />
      </div>
      {/* A thread of light reaches from the spine to the card on hover */}
      <div
        aria-hidden="true"
        className="absolute left-[22px] top-[38px] h-px w-0 bg-gradient-to-r from-lunar/60 to-transparent transition-all duration-700 group-hover/step:w-8 md:top-[42px] md:w-0 md:group-hover/step:w-12"
      />

      <motion.div
        style={
          reduce
            ? undefined
            : { opacity, scale, rotateX, rotateY, z, transformPerspective: 1200, transformOrigin: even ? '0% 50%' : '100% 50%' }
        }
      >
        <div
          className="float-y"
          style={{ ['--float-delay' as string]: `${-index * 1.7}s`, ['--float-amp' as string]: even ? '-10px' : '10px' }}
        >
          <div
            onMouseMove={onMove}
            className="group/card relative overflow-hidden rounded-2xl border border-line bg-black/45 p-6 backdrop-blur-md transition-[transform,border-color,box-shadow] duration-500 hover:-translate-y-1 hover:border-lunar/25 hover:shadow-[0_24px_60px_-30px_rgba(255,240,214,0.18)] md:p-7"
          >
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition duration-500 group-hover/card:opacity-100"
              style={{ background: fill }}
            />
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition duration-500 group-hover/card:opacity-100"
              style={{
                background: rim,
                WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                WebkitMaskComposite: 'xor',
                maskComposite: 'exclude',
                padding: '1px',
              }}
            />
            <div className="relative">
              <p className="text-meta text-dust">{item.period}</p>
              <h3 className="mt-2 font-display text-h3 font-normal text-lunar">{item.title}</h3>
              <div
                aria-hidden="true"
                className="my-4 h-px w-8 bg-line transition-all duration-500 group-hover/card:w-16 group-hover/card:bg-lunar/40"
              />
              <p className="text-body text-regolith">{item.description}</p>
            </div>
          </div>
        </div>
      </motion.div>
    </li>
  );
}

/**
 * The engineering journey: a spine that fills with light as you scroll, a moon on it
 * that grows fuller at every step, and each step swinging in from depth off the spine.
 */
export default function Education() {
  const listRef = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 70%', 'end 60%'] });
  const fill = useSpring(scrollYProgress, { stiffness: 60, damping: 24, restDelta: 0.001 });

  return (
    <Section id="education" labelledBy="education-heading">
      <div className="max-w-[46rem]">
        <SectionHeading id="education-heading">Engineering journey</SectionHeading>
        <Reveal as="p" className="prose-lunar mt-5" delay={0.2}>
          From a diploma to applied AI research, one phase at a time.
        </Reveal>

        <div className="relative mt-14">
          {/* The spine, and the light that fills it as you read */}
          <div aria-hidden="true" className="absolute bottom-6 left-[10px] top-9 w-px bg-line">
            <motion.div
              className="h-full w-full origin-top bg-gradient-to-b from-lunar/80 via-lunar/40 to-lunar/0"
              style={{ scaleY: reduce ? 1 : fill }}
            />
          </div>
          <ol ref={listRef} className="relative space-y-8 md:space-y-10">
            {educationTimeline.map((item, i) => (
              <Step key={item.period} item={item} index={i} count={educationTimeline.length} reduce={reduce} />
            ))}
          </ol>
        </div>
      </div>
    </Section>
  );
}
