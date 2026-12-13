'use client';

import { useId, useState, useSyncExternalStore } from 'react';
import { ArrowUpRight, Plus } from 'lucide-react';
import { projects, type Project } from '@/data/content';
import { Section, SectionHeading } from '@/components/ui/Section';
import { Reveal, Stagger, StaggerItem } from '@/components/ui/Motion';

// The flagship opens by default on wide screens; phones get a short, scannable list.
const WIDE = '(min-width: 768px)';
const subscribeWide = (cb: () => void) => {
  const mq = window.matchMedia(WIDE);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};

/** Details rise in one group after another once a row opens. */
const rise = (open: boolean, step: number) =>
  `transition-[opacity,transform] duration-700 ease-orbit ${
    open ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
  } ${open ? ['delay-100', 'delay-200', 'delay-300', 'delay-500'][step] : 'delay-0'}`;

function ProjectRow({ project, defaultOpen }: { project: Project; defaultOpen: boolean }) {
  const wide = useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => false);
  const [choice, setChoice] = useState<boolean | null>(null);
  const open = choice ?? (defaultOpen && wide);
  const id = useId();
  const buttonId = `${id}-button`;
  const panelId = `${id}-panel`;
  const taglineId = `${id}-tagline`;

  return (
    <StaggerItem as="li" className="group/row relative rule-t">
      {/* A line of light draws across the row on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-px h-px origin-left scale-x-0 bg-gradient-to-r from-transparent via-lunar/80 to-transparent transition-transform duration-700 ease-orbit group-hover/row:scale-x-100"
      />
      <h3>
        <button
          id={buttonId}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={project.name}
          aria-describedby={taglineId}
          onClick={() => setChoice(!open)}
          className="grid w-full grid-cols-[1fr_auto] items-start gap-6 py-7 text-left md:py-8"
        >
          <span className="transition-transform duration-700 ease-orbit group-hover/row:translate-x-2">
            <span className="block font-display text-h3 font-normal text-lunar transition-colors duration-500 group-hover/row:text-white">
              {project.name}
            </span>
            <span id={taglineId} className="mt-2 block max-w-[62ch] text-body text-regolith">
              {project.tagline}
            </span>
          </span>
          <span className="flex items-center gap-5 pt-2">
            {project.status && <span className="hidden text-meta text-dust sm:inline">{project.status}</span>}
            <span className="grid h-9 w-9 place-items-center rounded-full border border-line transition-colors duration-500 group-hover/row:border-regolith">
              <Plus
                aria-hidden="true"
                className={`h-4 w-4 text-regolith transition-transform duration-700 ease-orbit group-hover/row:text-lunar ${
                  open ? 'rotate-[135deg]' : ''
                }`}
              />
            </span>
          </span>
        </button>
      </h3>

      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        inert={!open}
        className={`grid transition-[grid-template-rows] duration-700 ease-orbit ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
      >
        <div className="overflow-hidden">
          <div className="grid gap-x-12 gap-y-10 pb-12 md:grid-cols-12">
            <div className="md:col-span-7">
              <p className={`prose-lunar ${rise(open, 0)}`}>{project.overview}</p>
              <ul className={`mt-7 space-y-3 ${rise(open, 1)}`}>
                {project.features.map((f) => (
                  <li key={f} className="grid grid-cols-[1rem_1fr] text-body text-regolith">
                    <span aria-hidden="true" className="mt-[0.7em] h-px w-2 bg-dust" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-8 md:col-span-5">
              {project.highlights && project.highlights.length > 0 && (
                <div className={rise(open, 1)}>
                  <h4 className="text-meta text-dust">Highlights</h4>
                  <ul className="mt-3 space-y-3">
                    {project.highlights.map((h) => (
                      <li key={h} className="text-body text-lunar">
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className={rise(open, 2)}>
                <h4 className="text-meta text-dust">Built with</h4>
                <p className="mt-3 text-small text-regolith">{project.tech.join(', ')}</p>
              </div>
              {(project.liveUrl || project.repoUrl) && (
                <div className={`flex flex-wrap gap-x-7 gap-y-3 text-small ${rise(open, 3)}`}>
                  {project.liveUrl && (
                    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="link inline-flex items-center gap-1">
                      Open live demo
                      <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  )}
                  {project.repoUrl && (
                    <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="link inline-flex items-center gap-1">
                      View source on GitHub
                      <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </StaggerItem>
  );
}

/**
 * Projects as an index, not a wall of floating cards: every row scans in a glance,
 * the rows cascade in as the list arrives, and opening one shows everything.
 */
export default function Projects() {
  return (
    <Section id="projects" labelledBy="projects-heading">
      <div className="max-w-[50rem]">
        <SectionHeading id="projects-heading">Projects</SectionHeading>
        <Reveal as="p" className="prose-lunar mt-5" delay={0.2}>
          Select a project to see how it works, what it’s built with and where to try it.
        </Reveal>
        <Stagger as="ul" className="rule-b mt-14" stagger={0.09}>
          {projects.map((p, i) => (
            <ProjectRow key={p.name} project={p} defaultOpen={i === 0} />
          ))}
        </Stagger>
      </div>
    </Section>
  );
}
