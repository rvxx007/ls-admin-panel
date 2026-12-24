import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#1c1745',
          light: '#2b2468',
          soft: '#eceaf6',
        },
        teal: {
          DEFAULT: '#12858a',
          dark: '#0d6c70',
          soft: '#e2f3f3',
        },
        gold: {
          DEFAULT: '#c49530',
          soft: '#faf2de',
        },
        rose: {
          DEFAULT: '#c2414b',
          soft: '#fbe9ea',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['Poppins', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
