// /** @type {import('tailwindcss').Config} */
// module.exports = {
//   content: [
//     './pages/**/*.{js,jsx}',
//     './components/**/*.{js,jsx}',
//   ],
//   theme: {
//     extend: {
//       colors: {
//         primary: '#1d4ed8',
//         'primary-dark': '#1e3a8a',
//         'primary-light': '#3b82f6',
//         accent: '#f59e0b',
//         'accent-light': '#fef3c7',
//       },
//       fontFamily: {
//         serif: ['Georgia', 'serif'],
//       },
//     },
//   },
//   plugins: [],
// }
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#1d4ed8',
        'primary-dark': '#1e3a8a',
        'primary-light': '#3b82f6',
        accent: '#f59e0b',
      },
      fontFamily: {
        serif: ['Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}