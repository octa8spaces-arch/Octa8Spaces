/** @type {import('tailwindcss').Config} */

module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  theme: {
    extend: {
      colors: {
        // Redirect Tailwind’s common white utility to the editable neutral-white colour.
        white: "rgb(var(--neutral-white) / <alpha-value>)",
        brand: {
          charcoal: "rgb(var(--brand-charcoal) / <alpha-value>)",
          gold: "rgb(var(--brand-gold) / <alpha-value>)",
          red: "rgb(var(--brand-red) / <alpha-value>)",
          offwhite: "rgb(var(--brand-offwhite) / <alpha-value>)",
        },
        neutral: {
          white: "rgb(var(--neutral-white) / <alpha-value>)",
          muted: "rgb(var(--neutral-muted) / <alpha-value>)",
          border: "rgb(var(--neutral-border) / <alpha-value>)",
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
