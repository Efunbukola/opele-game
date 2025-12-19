/** @type {import('tailwindcss').Config} */

const defaultTheme = require('tailwindcss/defaultTheme')


module.exports = {
  content: [
    "./src/**/*.{html,ts}",
    "./node_modules/flowbite/**/*.js" // add this line
  ],
  theme: {
    extend: {
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'dashboard': "url('/assets/images/dashboard_background.png')",
      },
      fontFamily: {
          'sans': ['Rubik', ...defaultTheme.fontFamily.sans]
        }
    }
  },
  plugins: [
    require('flowbite/plugin')
  ],
}