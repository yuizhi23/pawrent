/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        chocolate: {
          900: '#1A1210',
          800: '#261C19',
          700: '#362824',
          600: '#4D3A35',
          500: '#6B524B',
          400: '#8C6F67',
        },
        ivory: {
          50: '#FCFAF7',
          100: '#F7F4EC',
          200: '#F0EAE0',
          300: '#E4D9CC',
        },
        velvet: {
          rose: '#C27C82',
          deep: '#9E4E54',
          soft: '#E8B4B8',
          blush: '#F3DCD9',
        },
        sand: {
          100: '#F4ECE1',
          200: '#E8DDCE',
          300: '#D9CBBB',
        },
        paper: {
          50: '#FAF8F5',
          100: '#F5EFEB',
          200: '#EFE7E0',
          300: '#E2D5C8',
        },
        cozy: {
          brown: '#56423E',
          caramel: '#C28456',
          peach: '#E8A598',
          linen: '#FBF9F5',
          ivory: '#FFFDF9',
          charcoal: '#2D282A',
        }
      },
      fontFamily: {
        display: ['"DM Serif Display"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        serif: ['"Cormorant Garamond"', '"DM Serif Display"', 'Georgia', 'serif'],
        sans: ['"Manrope"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      boxShadow: {
        'paper': '0 4px 20px -2px rgba(86, 66, 62, 0.08), 0 2px 6px -1px rgba(86, 66, 62, 0.04)',
        'paper-lg': '0 12px 36px -4px rgba(86, 66, 62, 0.12), 0 4px 12px -2px rgba(86, 66, 62, 0.06)',
        'glow-soft': '0 0 25px rgba(232, 165, 152, 0.35)',
      },
      animation: {
        'float-slow': 'float 6s ease-in-out infinite',
        'pulse-gentle': 'gentlePulse 3s ease-in-out infinite',
        'sparkle': 'sparkle 1.8s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        gentlePulse: {
          '0%, 100%': { opacity: '0.9', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.02)' },
        },
        sparkle: {
          '0%, 100%': { opacity: '0.3', transform: 'scale(0.8) rotate(0deg)' },
          '50%': { opacity: '1', transform: 'scale(1.2) rotate(180deg)' },
        }
      }
    },
  },
  plugins: [],
}
