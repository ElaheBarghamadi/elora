const c = (n) => `rgb(var(--c-${n}) / <alpha-value>)`;
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { ivory: c('ivory'), bone: c('bone'), paper: c('paper'), ink: c('ink'), mute: c('mute'), brown: c('brown'), night: c('night'), clay: c('clay'), line: c('line') },
      fontFamily: { display: 'var(--f-display)', head: 'var(--f-head)', body: 'var(--f-body)', latin: 'var(--f-latin)', serif: 'var(--f-serif)' },
      transitionTimingFunction: { elora: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    },
  },
  plugins: [],
};
