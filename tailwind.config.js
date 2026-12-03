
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
    offwhite: "#F1F5F3",
  },

  neutral: {
    white: "#FAFCFB",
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
