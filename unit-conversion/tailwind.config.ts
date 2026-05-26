import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Muji-inspired warm neutrals.
        paper: "#f3f1ea", // warm off-white — the app canvas
        clay: {
          // Muted terracotta — the single restrained accent.
          DEFAULT: "#9e5a42",
          light: "#c0917f",
        },
      },
    },
  },
  plugins: [],
};

export default config;
