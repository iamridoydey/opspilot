import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        ops: {
          bg: "#050816",
          panel: "#0b1020",
          card: "#111827",
          border: "#1f2937",
          green: "#36d399",
          cyan: "#22d3ee",
          purple: "#a78bfa",
        },
      },
      boxShadow: {
        glow: "0 0 45px rgba(34, 211, 238, 0.12)",
      },
    },
  },
  plugins: [],
};

export default config;
