import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: "#FAF7F0",
          card: "#FFFFFF",
          border: "#E8E1D3",
          subtle: "#F3EFE4",
        },
        emerald: {
          brand: "#0B4F32",
          deep: "#072A1B",
          card: "#0F3D29",
          accent: "#10B981",
          known: "#059669",
          knownBg: "#ECFDF5",
        },
        gold: {
          DEFAULT: "#C89B2B",
          bright: "#E2C15A",
          honey: "#FEF3C7",
        },
        ink: {
          DEFAULT: "#16241D",
          muted: "#57534E",
          darkText: "#FAF7F0",
          darkMuted: "#A7C4B5",
        },
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        reader: ["var(--font-reader)", "Georgia", "serif"],
      },
      borderRadius: {
        card: "16px",
      },
      boxShadow: {
        academic: "0 6px 24px -6px rgba(11, 79, 50, 0.08), 0 2px 6px -1px rgba(22, 36, 29, 0.04)",
        goldGlow: "0 0 24px -4px rgba(200, 155, 43, 0.28)",
      },
    },
  },
  plugins: [],
};

export default config;
