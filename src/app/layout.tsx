import type { Metadata, Viewport } from 'next';
import { Fraunces, Inter, JetBrains_Mono, Instrument_Serif } from 'next/font/google';
import './globals.css';
import { site } from '@/data/content';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { ThemeProvider } from '@/context/ThemeContext';
import ModeTransitionCurtain from '@/components/ui/ModeTransitionCurtain';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
  weight: ['400', '500', '600', '700', '900'],
});
// Cinematic high-contrast display serif — drives the hero name, logo & headings.
// Instrument Serif ships a single 400 weight (regular + italic); its dramatic
// thin/thick contrast carries the "movie-title" feel without needing bold weights.
const instrument = Instrument_Serif({
  subsets: ['latin'],
  variable: '--font-instrument',
  display: 'swap',
  weight: '400',
});
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL('https://lovejeet.dev'),
  title: `${site.name} — ${site.shortRole}`,
  description: site.metaDescription,
  keywords: [
    'Lovejeet Singh', 'AI Engineer', 'Machine Learning', 'Agentic AI',
    'Java Developer', 'Full Stack Developer', 'Next.js', 'Portfolio',
  ],
  authors: [{ name: site.name }],
  openGraph: {
    title: `${site.name} — ${site.shortRole}`,
    description: site.metaDescription,
    type: 'website',
    siteName: site.name,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${site.name} — ${site.shortRole}`,
    description: site.metaDescription,
  },
};

export const viewport: Viewport = {
  themeColor: '#05060a',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${instrument.variable} ${inter.variable} ${jetbrains.variable}`}>
      <body className="noise relative">
        <ThemeProvider>
          <ModeTransitionCurtain />
          <Navbar />
          {children}
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
