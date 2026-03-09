/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      boxShadow: {
        neon: '0 0 25px rgba(34,211,238,0.25)'
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        glow: 'glow 2.5s ease-in-out infinite alternate'
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' }
        },
        glow: {
          '0%': { boxShadow: '0 0 15px rgba(34,211,238,0.18)' },
          '100%': { boxShadow: '0 0 30px rgba(16,185,129,0.24)' }
        }
      }
    }
  },
  plugins: []
}
