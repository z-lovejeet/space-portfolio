import type { Config } from 'tailwindcss';
import { SPACE } from './src/theme/tokens';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        // --- New space semantic palette (single source of truth) ---
        void: { DEFAULT: SPACE.void0, 0: SPACE.void0, 1: SPACE.void1, 2: SPACE.void2 },
        moon: { DEFAULT: SPACE.moon, lo: SPACE.moonLo },
        star: { DEFAULT: SPACE.star, dim: SPACE.starDim },
        rim: { DEFAULT: SPACE.rim, hi: SPACE.rimHi },
        text: { DEFAULT: SPACE.text, dim: SPACE.textDim },

        // --- Legacy aliases → remapped to space palette ---
        // Kept so existing class names (gold/plum/dusk/violet/cream) keep resolving
        // during the phased migration. Removed in Phase 9.
        plum: { DEFAULT: SPACE.void1, deep: SPACE.void0, light: SPACE.rimHi },
        dusk: { DEFAULT: SPACE.void2, light: SPACE.starDim },
        gold: { DEFAULT: SPACE.rim, soft: SPACE.rimHi },
        violet: { glow: SPACE.rimHi },
        cream: SPACE.text,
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
