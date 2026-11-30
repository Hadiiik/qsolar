import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // ← إعداداتك الأصلية (محفوظة)
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },

      // ← إضافات QSolar
      colors: {
  qsolar: {
    orange: "#FF8A00",
    bg: "#0E0E10",
    surface: "#18181B",
    "surface-2": "#1C1C1E",
    muted: "#8E8E93",
    text: "#FAFAFA",
    "text-secondary": "#A1A1AA",
    border: "rgba(255,255,255,0.08)",
    "border-strong": "rgba(255,255,255,0.15)",
    green: "#22C55E",
    red: "#EF4444",
    yellow: "#F59E0B",
  },
},
      transitionTimingFunction: {
        ios: "cubic-bezier(0.2, 0, 0, 1)",
      },
      height: {
        nav: "var(--nav-height)",
      },
      fontFamily: {
        arabic: ["var(--font-plex-arabic)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;