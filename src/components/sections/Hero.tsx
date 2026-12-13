'use client';

import type { CSSProperties } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { site } from '@/data/content';
import { ButtonLink } from '@/components/ui/Button';

const [FIRST, ...REST] = site.name.split(' ');
const LAST = REST.join(' ');

const delay = (s: number) => ({ '--d': `${s}s` }) as CSSProperties;

/**
 * Hero — the title card. On load the name settles out of a soft focus while the
 * light sweeps across it from the right (the side the crescent is lit from); the
 * role, summary, proof line and actions then rise in, one after another. As you
 * scroll away the whole card drifts up and fades, like a title leaving the screen.
 * The opening runs in CSS, so it starts before the page is interactive, and the
 * name is painted from the very first frame.
 */
export default function Hero() {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 900], [0, -140]);
  const opacity = useTransform(scrollY, [0, 620], [1, 0]);
  const scale = useTransform(scrollY, [0, 900], [1, 0.96]);

  return (
    <section
      id="home"
      aria-labelledby="hero-name"
      className="relative flex min-h-[100svh] items-end pb-20 pt-32 md:items-center md:pb-24"
    >
      <motion.div className="page-x" style={reduce ? undefined : { y, opacity, scale, transformOrigin: '0% 50%' }}>
        <div className="float-y max-w-[44rem]" style={{ ['--float-amp' as string]: '-10px', ['--float-dur' as string]: '8s' }}>
          <h1 id="hero-name" className="title-settle font-display text-name font-light text-lunar">
            <span className="sunlit block pb-[0.08em]">{FIRST}</span>
            {/* real space so the heading reads "Lovejeet Singh", not "LovejeetSingh" */}{' '}
            {LAST && (
              <span className="sunlit block pb-[0.08em]" style={{ animationDelay: '0.45s' }}>
                {LAST}
              </span>
            )}
          </h1>

          <p className="enter mt-8 text-lead text-lunar" style={delay(0.15)}>
            {site.shortRole}
          </p>
          <p className="enter mt-3 max-w-[44ch] text-read text-regolith" style={delay(0.25)}>
            Engineering autonomous intelligent systems, resilient architectures, and thoughtful software built
            from first principles.
          </p>

          <p className="enter mt-7 text-small" style={delay(0.35)}>
            <a href="#hackathons" className="group text-regolith transition-colors hover:text-lunar">
              Grand Prize, IncludAI hackathon with Stanford NNEA
              {/* inline (not flex) so the arrow stays with the last word when the line wraps */}
              <ArrowUpRight
                aria-hidden="true"
                className="ml-1.5 inline-block h-4 w-4 align-[-3px] text-dust transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-lunar"
              />
            </a>
          </p>

          <div className="enter mt-10 flex flex-wrap gap-3" style={delay(0.45)}>
            <ButtonLink href="#projects">See my work</ButtonLink>
            <ButtonLink href="#contact" variant="quiet">
              Get in touch
            </ButtonLink>
          </div>
        </div>
      </motion.div>

      {/* Scroll cue: a slow bead of light falling down a hairline */}
      <div
        aria-hidden="true"
        className="enter pointer-events-none absolute bottom-8 left-1/2 hidden h-12 w-px -translate-x-1/2 overflow-hidden bg-line md:block"
        style={delay(0.9)}
      >
        <span className="absolute inset-x-0 top-0 h-4 animate-[cue_2.4s_cubic-bezier(0.65,0,0.35,1)_infinite] bg-gradient-to-b from-transparent via-lunar to-transparent" />
      </div>
    </section>
  );
}
