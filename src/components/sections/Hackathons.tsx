'use client';

import { useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from 'framer-motion';
import { hackathons, type Hackathon } from '@/data/content';
import { Section, SectionHeading } from '@/components/ui/Section';
import { Reveal, Stagger, StaggerItem } from '@/components/ui/Motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { scrollToTarget } from '@/lib/scroll';

const INTRO = 'Four builds under a deadline, from six hours to a week.';
const EASE = [0.16, 1, 0.3, 1] as const;

// Pin only where a whole card fits on screen; everywhere else, a plain list.
const PIN_QUERY = '(min-width: 1024px) and (min-height: 760px)';
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(PIN_QUERY);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};
const usePinnable = () =>
  useSyncExternalStore(subscribe, () => window.matchMedia(PIN_QUERY).matches, () => false);

function Fact({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? 'sm:col-span-2' : undefined}>
      <h4 className="text-meta text-dust">{label}</h4>
      <div className="mt-1.5 text-small text-regolith">{children}</div>
    </div>
  );
}

function Mission({ mission, headingLevel = 3 }: { mission: Hackathon; headingLevel?: 3 | 4 }) {
  const Title = headingLevel === 3 ? 'h3' : 'h4';
  return (
    <>
      <p className="text-meta text-dust">{mission.event}</p>
      <Title className="mt-1 font-display text-h3 font-normal text-lunar">{mission.name}</Title>
      <p className="mt-2 text-small">
        <span className={mission.winner ? 'text-accent' : 'text-lunar'}>{mission.result}.</span>{' '}
        <span className="text-dust">
          {mission.timeConstraint}, {mission.teamSize.toLowerCase()}.
        </span>
      </p>
      <div className="mt-6 grid gap-x-10 gap-y-5 sm:grid-cols-2">
        <Fact label="Problem">{mission.problem}</Fact>
        <Fact label="Solution">{mission.solution}</Fact>
        <Fact label="Architecture">{mission.architecture}</Fact>
        <Fact label="Outcome">{mission.outcome}</Fact>
        <Fact label="Key decisions" wide>
          <ul className="space-y-1.5">
            {mission.decisions.map((d) => (
              <li key={d} className="grid grid-cols-[1rem_1fr]">
                <span aria-hidden="true" className="mt-[0.7em] h-px w-2 bg-dust" />
                <span>{d}</span>
              </li>
            ))}
          </ul>
        </Fact>
        <Fact label="Lesson" wide>
          {mission.lessons}
        </Fact>
      </div>
    </>
  );
}

/** Small screens, short screens and reduced motion: everything in one calm list. */
function HackathonList() {
  return (
    <Section id="hackathons" labelledBy="hackathons-heading">
      <div className="max-w-[46rem]">
        <SectionHeading id="hackathons-heading">Hackathons</SectionHeading>
        <Reveal as="p" className="prose-lunar mt-5" delay={0.2}>
          {INTRO}
        </Reveal>
        <Stagger as="ol" className="mt-14" stagger={0.1}>
          {hackathons.map((m) => (
            <StaggerItem as="li" key={m.name} className="rule-t py-10">
              <Mission mission={m} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </Section>
  );
}

/**
 * Large screens: the section pins while the four builds pass one at a time on the
 * left, and the eclipse plays out on the right (3D or 2D). Screen readers get the
 * full list; the animated stage is presentational.
 */
function HackathonStage() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 26, restDelta: 0.001 });
  const [active, setActive] = useState(0);
  const n = hackathons.length;

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const next = Math.min(n - 1, Math.max(0, Math.floor(p * n * 0.9999)));
    setActive((prev) => (prev === next ? prev : next));
  });

  const jumpTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    scrollToTarget(top + span * ((i + 0.5) / n), { duration: 1.1 });
  };

  return (
    <section
      id="hackathons"
      ref={ref}
      aria-labelledby="hackathons-heading"
      className="relative"
      style={{ height: `${n * 90 + 100}vh` }}
    >
      <div className="sticky top-0 flex h-[100svh] items-center">
        <div className="page-x">
          <div className="max-w-[44rem]">
            <SectionHeading id="hackathons-heading">Hackathons</SectionHeading>
            <p className="prose-lunar mt-4">{INTRO}</p>

            <nav aria-label="Hackathon builds" className="mt-8">
              <ol className="flex flex-wrap gap-x-6 gap-y-2 text-small">
                {hackathons.map((m, i) => (
                  <li key={m.name}>
                    <button
                      type="button"
                      onClick={() => jumpTo(i)}
                      aria-current={i === active ? 'step' : undefined}
                      className={`border-b pb-1 transition-colors ${
                        i === active ? 'border-lunar text-lunar' : 'border-transparent text-dust hover:text-regolith'
                      }`}
                    >
                      {m.event.split(' (')[0]}
                    </button>
                  </li>
                ))}
              </ol>
            </nav>

            {/* Progress through the four builds, filled by scroll */}
            <div aria-hidden="true" className="mt-4 h-px w-full max-w-[26rem] bg-line">
              <motion.div className="h-px origin-left bg-lunar" style={{ scaleX: progress }} />
            </div>

            <div aria-hidden="true" className="float-y relative mt-8 min-h-[29rem]" style={{ ['--float-amp' as string]: '-10px' }}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.article
                  key={active}
                  // A wipe from the left, like a film cut, with a slight drift
                  initial={{ clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.4, x: 18 }}
                  animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, x: 0 }}
                  exit={{ clipPath: 'inset(0% 0% 0% 100%)', opacity: 0.4, x: -18 }}
                  transition={{ duration: 0.6, ease: EASE }}
                >
                  <Mission mission={hackathons[active]} headingLevel={4} />
                </motion.article>
              </AnimatePresence>
            </div>

            {/* The complete list for assistive tech, independent of scroll position */}
            <ol className="sr-only">
              {hackathons.map((m) => (
                <li key={m.name}>
                  <Mission mission={m} />
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Hackathons() {
  const pinnable = usePinnable();
  const reduce = useReducedMotion();
  return pinnable && !reduce ? <HackathonStage /> : <HackathonList />;
}
