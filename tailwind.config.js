const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        page: token('page'),
        panel: token('panel'),
        ink: token('ink'),
        muted: token('muted'),
        field: token('field'),
        'field-border': token('field-border'),
        tray: token('tray'),
        item: token('item'),
        accent: token('accent'),
        'accent-hover': token('accent-hover'),
        danger: token('danger'),
        'danger-text': token('danger-text'),
        'danger-hover': token('danger-hover'),
        'on-solid': token('on-solid'),
      },
    },
  },
  plugins: [],
};
