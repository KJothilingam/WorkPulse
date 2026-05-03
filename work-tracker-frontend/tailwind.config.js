/** @type {import('tailwindcss').Config} */
const ds = {
  canvas: '#f8fafc',
  'canvas-dark': '#0f172a',
  surface: '#ffffff',
  'surface-dark': '#1e293b',
  primary: '#4f46e5',
  'primary-hover': '#4338ca',
  'primary-on-dark': '#6366f1',
  office: '#16a34a',
  'office-dark': '#15803d',
  wfh: '#2563eb',
  'wfh-dark': '#1d4ed8',
  leave: '#dc2626',
  'leave-dark': '#b91c1c',
  holiday: '#f1f5f9',
  'holiday-border': '#cbd5e1',
  'holiday-text': '#0f172a',
};

module.exports = {
  content: ['./src/**/*.{html,ts}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ds: ds,
      },
      fontFamily: {
        sans: ['Inter', 'Roboto', 'system-ui', 'sans-serif'],
      },
      transitionDuration: {
        DEFAULT: '200ms',
      },
    },
  },
  plugins: [],
};
