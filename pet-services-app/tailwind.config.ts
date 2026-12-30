import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { 50: '#e8f6f4', 100: '#cdece9', 500: '#32b3a8', 600: '#2a9a91', 700: '#21807a' },
        coral: { 50: '#fce3dc', 500: '#f27554', 700: '#b84a2e' },
        amber: { 50: '#f9f0da', 500: '#e8a12b', 700: '#b7821c' },
        ink: { DEFAULT: '#1f2d2b', soft: '#66736f', faint: '#98a3a0' },
        canvas: '#f5f8f7',
      },
      boxShadow: { card: '0 6px 20px rgba(31, 45, 43, 0.06)' },
    },
  },
  plugins: [],
};
export default config;
