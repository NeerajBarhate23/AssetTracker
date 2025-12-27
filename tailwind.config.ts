import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#e8f1ff",
          100: "#c8dcff",
          200: "#9fc0ff",
          300: "#6f9dff",
          400: "#3f72f6",
          500: "#2857d8",
          600: "#1d45ad",
          700: "#163782",
          800: "#122d68",
          900: "#102855",
        },
        accent: {
          100: "#fef3c7",
          200: "#fde68a",
          300: "#fcd34d",
          400: "#fbbf24",
          500: "#f59e0b",
        },
        success: "#2f9e44",
        warning: "#f59e0b",
        danger: "#e11d48",
        slate: {
          25: "#f8fafc",
        },
      },
      fontFamily: {
        display: ["'DM Sans'", "system-ui", "sans-serif"],
        body: ["'Inter'", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
