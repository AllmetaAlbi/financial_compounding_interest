import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0b1728',
        panel: '#f5f7fb',
        electric: '#2364f5',
        mint: '#15a588'
      },
      boxShadow: {
        soft: '0 16px 42px -22px rgba(15, 23, 42, 0.18)'
      }
    }
  },
  plugins: []
} satisfies Config;
