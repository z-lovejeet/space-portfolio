import type { Config } from 'tailwindcss';

/**
 * "Lunar light" tokens. Colours come from the subject: the black of space, the warm
 * white of sunlit regolith, its greys, the blue of earthshine and the warm sun.
 * Violet survives only as the interactive accent (links, focus, active states).
 */
const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        void: '#000000',          // space — page background
        lunar: '#ECE9E3',         // sunlit regolith white — primary text (17.4:1)
        regolith: '#B4AFA6',      // secondary text (9.6:1)
        dust: '#8C8880',          // tertiary text, smallest meta (5.9:1)
        line: 'rgba(236, 233, 227, 0.14)', // hairlines and dividers
        accent: '#B7A2FF',        // links, focus, active (8.3:1)
        earthshine: '#8EB6FF',    // live / status
        sunlight: '#FFE6BD',      // highlights in the art, never UI chrome
        rim: { DEFAULT: '#8B6FE0', hi: '#B79BFF' }, // the orbital cursor's violet rim
      },
      fontFamily: {
        display: ['var(--font-display)', 'Futura', 'Avenir Next', 'system-ui', 'sans-serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        // Perfect-fourth scale (1.333) from a 16px base
        meta: ['0.8125rem', { lineHeight: '1.45' }],      // 13px — smallest readable meta
        small: ['0.875rem', { lineHeight: '1.55' }],      // 14px
        body: ['1rem', { lineHeight: '1.65' }],           // 16px
        read: ['1.0625rem', { lineHeight: '1.7' }],       // 17px — long-form paragraphs
        lead: ['1.333rem', { lineHeight: '1.5' }],        // 21px
        h3: ['1.777rem', { lineHeight: '1.2', letterSpacing: '-0.01em' }],   // 28px
        h2: ['clamp(2.25rem, 4.6vw, 3.75rem)', { lineHeight: '1.04', letterSpacing: '-0.02em' }],
        statement: ['clamp(1.75rem, 3.2vw, 2.6rem)', { lineHeight: '1.18', letterSpacing: '-0.012em' }],
        name: ['clamp(4.1rem, 9.5vw, 8.4rem)', { lineHeight: '0.94', letterSpacing: '-0.035em' }],
      },
      maxWidth: {
        page: '1240px',
      },
      transitionTimingFunction: {
        orbit: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
