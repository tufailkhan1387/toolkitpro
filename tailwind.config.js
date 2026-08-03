/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        accent: '#6366f1',
        'accent-hover': '#4f46e5',
        'accent-soft': '#eef2ff',
        muted: '#64748b',
      },
      borderRadius: {
        'custom': '12px',
      },
      keyframes: {
        floatShape: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '50%': { transform: 'translateY(-30px) rotate(10deg)' },
        },
        twinkle: {
          '0%, 100%': { opacity: '0.3', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.5)' },
        },
        heroFadeInUp: {
          'from': { opacity: '0', transform: 'translateY(30px)' },
          'to': { opacity: '1', transform: 'translateY(0)' },
        },
        heroFadeInDown: {
          'from': { opacity: '0', transform: 'translateY(-20px)' },
          'to': { opacity: '1', transform: 'translateY(0)' },
        },
        badgePulse: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(251,191,36,0.2), inset 0 0 20px rgba(251,191,36,0.1)' },
          '50%': { boxShadow: '0 0 35px rgba(251,191,36,0.4), inset 0 0 25px rgba(251,191,36,0.2)' },
        },
        floatingCardGlow: {
          '0%, 100%': { boxShadow: '0 20px 60px rgba(14,165,233,0.4), 0 0 40px rgba(56,189,248,0.3)' },
          '50%': { boxShadow: '0 25px 70px rgba(14,165,233,0.5), 0 0 60px rgba(56,189,248,0.4)' },
        },
      },
      animation: {
        floatShape: 'floatShape 8s ease-in-out infinite',
        twinkle: 'twinkle 3s ease-in-out infinite',
        heroFadeInUp: 'heroFadeInUp 0.6s ease-out both',
        heroFadeInDown: 'heroFadeInDown 0.6s ease-out',
        badgePulse: 'badgePulse 3s ease-in-out infinite',
        floatingCardGlow: 'floatingCardGlow 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}

