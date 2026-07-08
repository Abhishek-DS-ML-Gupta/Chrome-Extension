import type { Config } from 'tailwindcss';

export default {
  content: [
    './src/**/*.{js,ts,jsx,tsx}',
    './index.html',
  ],
  theme: {
    extend: {
      colors: {
        background: '#09090B',
        card: '#18181B',
        primary: '#2563EB',
        secondary: '#7C3AED',
      },
      borderRadius: {
        DEFAULT: '16px',
        lg: '16px',
        md: '12px',
        sm: '8px',
      },
      backdropBlur: {
        glass: '10px',
      },
    },
  },
  plugins: [],
} satisfies Config;
