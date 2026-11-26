import type { Config } from 'tailwindcss';
import { SPACE } from './src/theme/tokens';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        // --- Space semantic palette with dynamic CSS variable support ---
        void: {
          DEFAULT: 'rgb(var(--color-void, 5 6 10) / <alpha-value>)',
          0: 'rgb(var(--color-void-0, 5 6 10) / <alpha-value>)',
          1: 'rgb(var(--color-void-1, 10 14 26) / <alpha-value>)',
          2: 'rgb(var(--color-void-2, 16 24 46) / <alpha-value>)',
        },
        moon: {
          DEFAULT: 'rgb(var(--color-moon, 216 220 227) / <alpha-value>)',
          lo: 'rgb(var(--color-moon-lo, 107 114 128) / <alpha-value>)',
        },
        star: { DEFAULT: SPACE.star, dim: SPACE.starDim },
        rim: {
          DEFAULT: 'rgb(var(--color-rim, 139 111 224) / <alpha-value>)',
          hi: 'rgb(var(--color-rim-hi, 183 155 255) / <alpha-value>)',
        },
        text: {
          DEFAULT: 'rgb(var(--color-text, 238 242 251) / <alpha-value>)',
          dim: 'rgb(var(--color-text-dim, 154 166 189) / <alpha-value>)',
        },
      },
      fontFamily: {
        // Architectural display sans for the Hero, editorial serif for section headings
        grotesk: ['var(--font-grotesk)', 'system-ui', 'sans-serif'],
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
