import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        gisNavy: 'var(--school-primary, #0F2557)',
        gisNavyDark: 'var(--school-primary-dark, #091738)',
        gisGold: 'var(--school-secondary, #FABC03)',
        gisGoldDark: 'var(--school-secondary-dark, #D9A300)',
        gisGoldLight: 'var(--school-secondary-light, #FEF6D8)',
        schoolPrimary: 'var(--school-primary, #0F2557)',
        schoolSecondary: 'var(--school-secondary, #FABC03)',
        schoolOnPrimary: 'var(--school-text-on-primary, #FFFFFF)',
        canvas: 'var(--school-surface, #FBFBFB)',
        card: '#FFFFFF',
        textPrimary: '#0F172A',
        textMuted: '#475569',
        borderSubtle: '#E2E8F0',
        statusPresent: '#16A34A',
        statusPresentBg: '#DCFCE7',
        statusLate: '#D97706',
        statusLateBg: '#FEF3C7',
        statusAbsent: '#DC2626',
        statusAbsentBg: '#FEE2E2',
        statusExcused: '#2563EB',
        statusExcusedBg: '#DBEAFE',
      },
      fontFamily: {
        sans: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
        inter: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
