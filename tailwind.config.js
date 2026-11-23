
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
          offwhite: "#F7F6F3",
        },

        neutral: {
          white: "#FFFFFF",
          muted: "#71696A",
          border: "#E8E1DA",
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
