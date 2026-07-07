import type { Config } from 'tailwindcss';
import { SPACE } from './src/theme/tokens';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        // --- Space semantic palette (single source of truth) ---
        // Legacy aliases (plum/dusk/gold/violet/cream) were removed in Phase 9 once all
        // usages had been migrated to these semantic keys.
        void: { DEFAULT: SPACE.void0, 0: SPACE.void0, 1: SPACE.void1, 2: SPACE.void2 },
        moon: { DEFAULT: SPACE.moon, lo: SPACE.moonLo },
        star: { DEFAULT: SPACE.star, dim: SPACE.starDim },
        rim: { DEFAULT: SPACE.rim, hi: SPACE.rimHi },
        text: { DEFAULT: SPACE.text, dim: SPACE.textDim },
      },
      fontFamily: {
        // Cinematic display serif for hero name / logo / headings
        display: ['var(--font-instrument)', 'Georgia', 'serif'],
        serif: ['var(--font-fraunces)', 'Georgia', 'serif'],
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-jetbrains)', 'monospace'],
      },
      keyframes: {
        'gradient-shift': { '0%, 100%': { backgroundPosition: '0% 50%' }, '50%': { backgroundPosition: '100% 50%' } },
        float: { '0%, 100%': { transform: 'translateY(0px)' }, '50%': { transform: 'translateY(-12px)' } },
        'fade-in': { from: { opacity: '0', transform: 'translateY(20px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
      },
      animation: {
        'gradient-shift': 'gradient-shift 18s ease infinite',
        float: 'float 6s ease-in-out infinite',
        'fade-in': 'fade-in 0.8s ease forwards',
        shimmer: 'shimmer 3s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;
