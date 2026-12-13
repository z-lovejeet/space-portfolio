import { site, social } from '@/data/content';

/** Quiet sign-off. Year comes from the build, so server and client always agree. */
const YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="relative z-10 rule-t bg-black/70 backdrop-blur-sm">
      <div className="page-x flex flex-col gap-4 py-10 text-small text-dust md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <p>
            © {YEAR} {site.name}
          </p>
          {/* Required attribution for the sky photograph (CC BY 4.0) */}
          <p className="text-meta">
            Milky Way photograph:{' '}
            <a href="https://www.eso.org/public/images/eso0932a/" target="_blank" rel="noopener noreferrer" className="link">
              ESO/S. Brunier
            </a>
            ,{' '}
            <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="link">
              CC BY 4.0
            </a>
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          <li>
            <a href={social.github} target="_blank" rel="noopener noreferrer" className="link">
              GitHub
            </a>
          </li>
          <li>
            <a href={social.linkedin} target="_blank" rel="noopener noreferrer" className="link">
              LinkedIn
            </a>
          </li>
          <li>
            <a href={`mailto:${social.email}`} className="link">
              Email
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
