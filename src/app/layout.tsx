import type { Metadata, Viewport } from 'next';
import { Jost, IBM_Plex_Sans } from 'next/font/google';
import './globals.css';
import { site, social } from '@/data/content';
import { SITE_URL } from '@/lib/site-url';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { ThemeProvider } from '@/context/ThemeContext';
import ModeTransitionCurtain from '@/components/ui/ModeTransitionCurtain';
import CosmicCursor from '@/components/ui/CosmicCursor';
import SmoothScroll from '@/components/layout/SmoothScroll';

// Display: Jost, a Futura revival — Futura is the typeface on the plaque Apollo 11
// left on the Moon. Used large and light, it carries the space-age, title-card voice.
const display = Jost({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

// Text: IBM Plex Sans — an engineered grotesk that stays crisp at reading sizes.
const sans = IBM_Plex_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${site.name} — ${site.shortRole}`,
  description: site.metaDescription,
  keywords: [
    'Lovejeet Singh', 'AI Engineer', 'Machine Learning', 'Agentic AI',
    'Java Developer', 'Full Stack Developer', 'Next.js', 'Portfolio',
  ],
  authors: [{ name: site.name, url: SITE_URL }],
  alternates: { canonical: '/' },
  openGraph: {
    title: `${site.name} — ${site.shortRole}`,
    description: site.metaDescription,
    type: 'website',
    url: '/',
    siteName: site.name,
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${site.name} — ${site.shortRole}`,
    description: site.metaDescription,
  },
};

export const viewport: Viewport = {
  themeColor: '#000000',
  colorScheme: 'dark',
};

/** Structured data so search engines can show a proper profile result. */
const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  url: SITE_URL,
  jobTitle: site.shortRole,
  description: site.metaDescription,
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Lovely Professional University' },
  sameAs: [social.github, social.linkedin, social.instagram],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body className="grain relative">
        <script
          type="application/ld+json"
          // Static, build-time data from content.ts — no user input reaches this.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, '\\u003c') }}
        />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[10000] focus:rounded-full focus:bg-lunar focus:px-5 focus:py-2.5 focus:text-sm focus:font-medium focus:text-void"
        >
          Skip to content
        </a>
        <ThemeProvider>
          <SmoothScroll />
          <CosmicCursor />
          <ModeTransitionCurtain />
          <Navbar />
          {children}
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
