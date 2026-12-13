'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { skillGroups } from '@/data/content';
import { Section, SectionHeading } from '@/components/ui/Section';
import { EASE, Stagger, StaggerItem } from '@/components/ui/Motion';

/** Skill names light up one after another, like lamps coming on along a street. */
function SkillNames({ names, dim }: { names: string[]; dim: boolean }) {
  const reduce = useReducedMotion();
  return (
    <>
      {names.map((name, i) => (
        <motion.span
          key={name}
          initial={reduce ? false : { opacity: 0.12 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: '0px 0px -10% 0px' }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.25 + i * 0.06 }}
          className={dim ? 'text-regolith' : 'text-lunar'}
        >
          {name}
          {i < names.length - 1 ? ', ' : ''}
        </motion.span>
      ))}
    </>
  );
}

/** Skills as a spec sheet: category on the left, the skills as plain reading text. */
export default function Skills() {
  return (
    <Section id="skills" labelledBy="skills-heading">
      <div className="max-w-[46rem]">
        <SectionHeading id="skills-heading">Skills</SectionHeading>
        <Stagger as="dl" className="mt-14" stagger={0.06}>
          {skillGroups.map((group) => {
            const learning = group.skills.every((s) => s.learning);
            return (
              <StaggerItem
                key={group.category}
                className="rule-t grid grid-cols-1 gap-2 py-5 sm:grid-cols-[11rem_1fr] sm:gap-8"
              >
                <dt className="text-small text-dust">{group.category}</dt>
                <dd className="text-body">
                  <SkillNames names={group.skills.map((s) => s.name)} dim={learning} />
                </dd>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </Section>
  );
}
