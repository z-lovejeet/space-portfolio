import { about, currentResearch } from '@/data/content';
import { Section } from '@/components/ui/Section';
import { Reveal, RevealWords, Stagger, StaggerItem } from '@/components/ui/Motion';

const [lead, ...rest] = about.paragraphs;

/**
 * About. The first line of the bio *is* the heading — it rises word by word; the
 * story follows paragraph by paragraph, then the facts cascade in.
 */
export default function About() {
  return (
    <Section id="about" labelledBy="about-heading">
      <div className="max-w-[46rem]">
        <RevealWords
          as="h2"
          id="about-heading"
          text={lead}
          stagger={0.028}
          className="font-display text-statement font-light text-lunar"
        />

        <div className="mt-10 space-y-5">
          {rest.map((p, i) => (
            <Reveal key={p} as="p" className="prose-lunar" delay={0.15 + i * 0.1}>
              {p}
            </Reveal>
          ))}
        </div>

        <Stagger as="dl" className="mt-14 grid gap-x-10 sm:grid-cols-2" stagger={0.07}>
          {about.specs.map((spec) => (
            <StaggerItem key={spec.label} className="rule-t py-4">
              <dt className="text-meta text-dust">{spec.label}</dt>
              <dd className="mt-1 flex items-center gap-2 text-body text-lunar">
                {spec.label === 'Status' && (
                  <span aria-hidden="true" className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-earthshine opacity-60 motion-reduce:hidden" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-earthshine" />
                  </span>
                )}
                {spec.value}
              </dd>
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal className="rule-t mt-6 pt-4" delay={0.1}>
          <h3 className="text-meta text-dust">Areas of interest</h3>
          <p className="mt-2 max-w-[60ch] text-body text-regolith">
            {currentResearch.map((r) => r.topic).join(', ')}
          </p>
        </Reveal>
      </div>
    </Section>
  );
}
