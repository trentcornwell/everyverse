import type { Config } from "tailwindcss";

// Colors are CSS variables (see app/globals.css) so the dark-mode
// toggle can re-theme the whole site by flipping one class.
const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "rgb(var(--color-ink) / <alpha-value>)",
          muted: "rgb(var(--color-ink-muted) / <alpha-value>)",
          faint: "rgb(var(--color-ink-faint) / <alpha-value>)",
        },
        canvas: {
          DEFAULT: "rgb(var(--color-canvas) / <alpha-value>)",
          panel: "rgb(var(--color-canvas-panel) / <alpha-value>)",
          elevated: "rgb(var(--color-canvas-elevated) / <alpha-value>)",
          border: "rgb(var(--color-canvas-border) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "rgb(var(--color-accent) / <alpha-value>)",
          hover: "rgb(var(--color-accent-hover) / <alpha-value>)",
          soft: "rgb(var(--color-accent) / 0.1)",
        },
        gold: {
          DEFAULT: "rgb(var(--color-gold) / <alpha-value>)",
          hover: "rgb(var(--color-gold-hover) / <alpha-value>)",
          soft: "rgb(var(--color-gold) / 0.12)",
        },
      },
      fontFamily: {
        serif: ["var(--font-merriweather)", "Georgia", "Times New Roman", "serif"],
        display: ["var(--font-oswald)", "Impact", "Arial Narrow", "sans-serif"],
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};

export default config;
