import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./data/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        space: {
          950: "#050510",
          900: "#070b1d",
          800: "#0a1230",
          700: "#101a3f",
        },
        brand: {
          DEFAULT: "#2f6df6",
          light: "#4f9bff",
        },
      },
      fontFamily: {
        sans: [
          "Inter Variable",
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
      },
      keyframes: {
        blink: {
          "0%, 49%": { opacity: "1" },
          "50%, 100%": { opacity: "0" },
        },
        sway: {
          "0%, 100%": { transform: "rotate(-1.6deg)" },
          "50%": { transform: "rotate(1.6deg)" },
        },
      },
      animation: {
        blink: "blink 1s steps(1) infinite",
        sway: "sway 5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
