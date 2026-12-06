/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        focus: {
          50: '#f3f7f5',
          100: '#e2ece8',
          200: '#c5d9d1',
          300: '#9cbdb0',
          400: '#6f9b8c',
          500: '#58857b',
          600: '#436860',
          700: '#38554f',
          800: '#2f4641',
          900: '#2a3b37',
        },
        fuel: {
          50: '#fffbf0',
          100: '#fef3d2',
          200: '#fde2a3',
          300: '#fcc76a',
          400: '#faab32',
          500: '#f48e1b',
          600: '#d77110',
          700: '#b35411',
          800: '#914214',
          900: '#773715',
        },
        cozy: {
          50: '#fbfaf7',
          100: '#f3ede0',
          200: '#e5dbca',
          300: '#d0bfab',
          400: '#b49e87',
          500: '#9e856c',
        },
      },
      fontFamily: {
        sans: ['Outfit', 'Poppins', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
