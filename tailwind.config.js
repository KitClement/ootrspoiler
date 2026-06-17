/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        med: {
          forest: "#4caf50",
          fire: "#e53935",
          water: "#1e88e5",
          shadow: "#7e57c2",
          spirit: "#fb8c00",
          light: "#fdd835",
        },
        stone: "#26a69a",
      },
    },
  },
  plugins: [],
};
