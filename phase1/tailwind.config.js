/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: Object.fromEntries([50,100,200,300,400,500,600,700,800,900,950].map((shade) => [shade, `rgb(var(--brand-${shade}) / <alpha-value>)`])),
        ink: {
          50: '#f7f8f8',
          100: '#eef0ef',
          200: '#dfe3e1',
          300: '#c6ccc9',
          400: '#98a29d',
          500: '#6b7570',
          600: '#525b57',
          700: '#414844',
          800: '#2e3331',
          900: '#1d211f',
        },
        paper: 'rgb(var(--paper-rgb) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['Inter Variable', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgb(16 24 20 / 0.04), 0 1px 3px 0 rgb(16 24 20 / 0.05)',
        lift: '0 4px 12px -2px rgb(16 24 20 / 0.08), 0 2px 6px -2px rgb(16 24 20 / 0.05)',
        pop: '0 20px 45px -12px rgb(16 24 20 / 0.22)',
      },
      borderRadius: {
        xl2: '0.875rem',
      },
    },
  },
  plugins: [],
}
