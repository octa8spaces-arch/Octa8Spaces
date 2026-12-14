
/** @type {import('tailwindcss').Config} */

module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html",
  ],

  theme: {
    extend: {
colors: {
  brand: {
    charcoal: "#1B1719",
    gold: "#CB8E35",
    red: "#E6131A",
    offwhite: "#E9E6E1",
  },

  neutral: {
    white: "#F4F3F0",
    muted: "#71696A",
    border: "#E2E9E5",
  },
},

      fontFamily: {
        sans: ["IBM Plex Sans", "sans-serif"],
        heading: ["Archivo", "sans-serif"],
      },
    },
  },

  plugins: [],
};
