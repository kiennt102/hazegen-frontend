/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        void:    '#030304',
        surface: '#0F1115',
        muted:   '#94A3B8',
        border:  '#1E293B',
        bitcoin: '#3B82F6',
        burnt:   '#1D4ED8',
        gold:    '#06B6D4',
      },
      fontFamily: {
        heading: ['Space Grotesk', 'sans-serif'],
        body:    ['Inter', 'sans-serif'],
        mono:    ['JetBrains Mono', 'monospace'],
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-20px)' },
        },
      },
      animation: {
        float:      'float 8s ease-in-out infinite',
        'spin-slow':'spin 10s linear infinite',
        'spin-rev': 'spin 15s linear infinite reverse',
        'bounce-3': 'bounce 3s infinite',
        'bounce-4': 'bounce 4s infinite',
      },
      boxShadow: {
        'glow-sm':  '0 0 20px -5px rgba(29,78,216,0.5)',
        'glow-md':  '0 0 30px -5px rgba(59,130,246,0.6)',
        'glow-lg':  '0 0 50px -10px rgba(59,130,246,0.15)',
        'glow-gold':'0 0 20px rgba(6,182,212,0.3)',
      },
    },
  },
  plugins: [],
}
