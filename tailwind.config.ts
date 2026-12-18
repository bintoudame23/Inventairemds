import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1c2a2e",
        paper: "#f5f6f3",
        forest: { DEFAULT: "#1d5a43", dark: "#153f30", soft: "#e3eee8" },
        ochre: "#b8892b",
        line: "#d9dcd5",
      },
      fontFamily: { sans: ["var(--font-public)", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
};
export default config;
