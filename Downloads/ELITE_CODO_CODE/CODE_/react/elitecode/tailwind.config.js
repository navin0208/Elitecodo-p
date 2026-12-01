/** @type {import('tailwindcss').Config} */
// UI v2: Tailwind's blue/indigo/purple and gray scales point at the EliteCodo theme
// tokens (src/ec-tokens.css), so the portal follows the theme chosen in the main app.
const accent = {
  50: 'var(--ec-accent-soft)',
  100: 'var(--ec-accent-soft)',
  200: 'var(--ec-accent-soft-2)',
  300: 'var(--ec-accent-soft-2)',
  400: 'var(--ec-accent)',
  500: 'var(--ec-accent)',
  600: 'var(--ec-accent)',
  700: 'var(--ec-accent-hover)',
  800: 'var(--ec-accent-hover)',
  900: 'var(--ec-accent-ink)',
  950: 'var(--ec-accent-ink)',
};
const neutral = {
  50: 'var(--ec-surface-2)',
  100: 'var(--ec-surface-3)',
  200: 'var(--ec-border)',
  300: 'var(--ec-border-strong)',
  400: 'var(--ec-text-3)',
  500: 'var(--ec-text-3)',
  600: 'var(--ec-text-2)',
  700: 'var(--ec-text-2)',
  800: 'var(--ec-text)',
  900: 'var(--ec-text)',
  950: 'var(--ec-text)',
};

module.exports = {
  mode: 'jit',
  content: ['./src/**/*.{js,jsx,ts,tsx,html,css}'],
  theme: {
    extend: {
      colors: { indigo: accent, blue: accent, purple: accent, violet: accent, pink: accent, gray: neutral, slate: neutral },
      fontFamily: { sans: ['var(--ec-font)'] },
      borderRadius: { lg: 'var(--ec-radius)', xl: 'var(--ec-radius-lg)', '2xl': 'var(--ec-radius-xl)' },
    },
  },
  plugins: [],
};
