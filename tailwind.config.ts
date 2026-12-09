import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        papel: "#F2EFE9",
        superficie: "#E6E0D4",
        carbon: "#1A1917",
        mostaza: "#C08A2E",
        linea: "#D5CEC1",
        tenue: "#6B665C",
      },
      fontFamily: {
        serif: ['Georgia', '"Times New Roman"', "Times", "serif"],
        sans: ['"Helvetica Neue"', "Helvetica", "Arial", "system-ui", "sans-serif"],
        mono: ['ui-monospace', '"SF Mono"', "Menlo", "Consolas", "monospace"],
      },
      borderRadius: {
        none: "0",
      },
    },
  },
  plugins: [],
};

export default config;
