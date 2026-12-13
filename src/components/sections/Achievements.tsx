import { ArrowUpRight } from 'lucide-react';
import { certifications, honors } from '@/data/content';
import { Section, SectionHeading } from '@/components/ui/Section';
import { Reveal, Stagger, StaggerItem } from '@/components/ui/Motion';

/** Name a link by where it goes, not "View details". */
function linkLabel(url: string) {
  return url.includes('stanford.edu') ? 'Visit the summit page' : 'Open the project';
}

/** Honors (section id "profile" is kept so existing links keep working). */
export default function Achievements() {
  return (
    <Section id="profile" labelledBy="honors-heading">
      <div className="max-w-[52rem]">
        <SectionHeading id="honors-heading">Honors</SectionHeading>

        <Stagger as="ol" className="rule-b mt-14" stagger={0.1}>
          {honors.map((h) => (
            <StaggerItem as="li" key={h.title} className="group/honor rule-t grid gap-x-12 gap-y-3 py-9 md:grid-cols-12">
              <div className="md:col-span-3">
                <p className="text-small text-lunar">{h.date}</p>
                {h.badge && <p className="mt-1 text-meta text-dust">{h.badge}</p>}
              </div>
              <div className="md:col-span-9">
                <h3 className="font-display text-h3 font-normal text-lunar transition-transform duration-700 ease-orbit group-hover/honor:translate-x-1.5">
                  {h.title}
                </h3>
                <p className="mt-2 text-body text-lunar">
                  {h.award}
                  <span className="text-dust">, {h.event}</span>
                </p>
                <p className="prose-lunar mt-3">{h.description}</p>
                {h.link && (
                  <a
                    href={h.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link mt-5 inline-flex items-center gap-1 text-small"
                  >
                    {linkLabel(h.link)}
                    <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                )}
              </div>
            </StaggerItem>
          ))}
        </Stagger>

        <div className="mt-20 grid gap-x-12 md:grid-cols-12">
          <Reveal as="div" className="md:col-span-3">
            <h3 className="font-display text-h3 font-light text-lunar">Certifications</h3>
          </Reveal>
          <Stagger as="ul" className="mt-6 md:col-span-9 md:mt-0" stagger={0.1}>
            {certifications.map((c) => (
              <StaggerItem as="li" key={c.name} className="rule-t py-5 first:border-t-0 first:pt-0">
                <p className="text-body text-lunar">{c.name}</p>
                <p className="mt-1 text-small text-dust">
                  {c.issuer}, {c.year}
                </p>
                {c.description && <p className="mt-2 text-small text-regolith">{c.description}</p>}
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </Section>
  );
}
