/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        nova: {
          bg: '#06070a',
          surface: '#0d0f15',
          card: '#12151e',
          border: 'rgba(255, 255, 255, 0.08)',
          violet: '#7c3aed',
          electric: '#8b5cf6',
          blue: '#3b82f6',
          cyan: '#06b6d4',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'nova-gradient': 'linear-gradient(135deg, #7c3aed 0%, #3b82f6 100%)',
        'nova-glow': 'radial-gradient(circle at 50% 0%, rgba(124, 58, 237, 0.25), transparent 65%)',
      },
      boxShadow: {
        'nova-glow': '0 0 35px -8px rgba(124, 58, 237, 0.45)',
        'nova-card': '0 10px 30px -10px rgba(0, 0, 0, 0.6)',
      },
    },
  },
  plugins: [],
};
