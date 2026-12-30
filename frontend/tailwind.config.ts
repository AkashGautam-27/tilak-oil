import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#0F294A",
          container: "#EBF1FF",
        },
        secondary: {
          DEFAULT: "#1D6FE8",
          container: "#D8E2FF",
        },
        accent: {
          DEFAULT: "#C2410C",
          container: "#FFEDE7",
        },
        canvas: "#F4F6F9",
        "outline-variant": "#E2E8F0",
        success: {
          DEFAULT: "#15803D",
          container: "#DCFCE7",
        },
        warning: {
          DEFAULT: "#B45309",
          container: "#FEF3C7",
        },
        danger: {
          DEFAULT: "#BF0715",
          container: "#FFDAD6",
        },
      },
      fontFamily: {
        display: ["var(--font-red-hat-display)", "sans-serif"],
        sans: ["var(--font-lato)", "sans-serif"],
        mono: ["var(--font-red-hat-mono)", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
