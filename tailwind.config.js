/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",       // App directory
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",     // Pages directory
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}" // Components
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
