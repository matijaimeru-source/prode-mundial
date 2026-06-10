import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        argentina: {
          light: "#74C0FC",
          DEFAULT: "#4DABF7",
          dark: "#339AF0",
        },
        paraguay: {
          light: "#FF8787",
          DEFAULT: "#FA5252",
          dark: "#F03E3E",
        },
        prode: {
          green: "#16a34a",
          "green-dark": "#15803d",
          gold: "#d97706",
          "gold-light": "#fef3c7",
        },
      },
      animation: {
        "fade-in": "fadeIn 0.3s ease-in-out",
        "slide-up": "slideUp 0.3s ease-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { transform: "translateY(10px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
