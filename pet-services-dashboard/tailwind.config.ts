import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        neutral: {
          50: 'oklch(98% 0.002 264)',
          100: 'oklch(95% 0.004 264)',
          200: 'oklch(90% 0.006 264)',
          300: 'oklch(82% 0.008 264)',
          400: 'oklch(70% 0.008 264)',
          500: 'oklch(58% 0.008 264)',
          600: 'oklch(46% 0.008 264)',
          700: 'oklch(36% 0.006 264)',
          800: 'oklch(26% 0.006 264)',
          900: 'oklch(18% 0.004 264)',
          950: 'oklch(12% 0.003 264)',
        },
        accent: {
          50: 'oklch(97% 0.02 250)',
          100: 'oklch(93% 0.06 250)',
          200: 'oklch(87% 0.10 250)',
          300: 'oklch(78% 0.14 250)',
          400: 'oklch(66% 0.18 250)',
          500: 'oklch(55% 0.20 250)',
          600: 'oklch(47% 0.20 250)',
          700: 'oklch(40% 0.18 250)',
          800: 'oklch(32% 0.14 250)',
          900: 'oklch(24% 0.10 250)',
        },
        success: 'oklch(55% 0.18 145)',
        warning: 'oklch(70% 0.18 80)',
        danger: 'oklch(55% 0.22 25)',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
      },
    },
  },
  plugins: [],
};

export default config;
