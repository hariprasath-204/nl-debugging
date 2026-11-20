import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        ww: {
          void: "#06070a",
          surface: "#0c0e15",
          elevated: "#131722",
          card: "rgba(15, 18, 28, 0.78)",
          "card-hover": "rgba(22, 27, 42, 0.92)",
          gold: "#c5a059",
          "gold-bright": "#e7ca7a",
          "gold-light": "#fff2cc",
          "gold-dark": "#785e2b",
          "gold-border": "rgba(197, 160, 89, 0.28)",
          "gold-glow": "rgba(231, 202, 122, 0.35)",
        },
        houses: {
          gryffindor: {
            red: "#740001",
            gold: "#d3a625",
          },
          slytherin: {
            green: "#1a472a",
            silver: "#aaaaaa",
          },
          ravenclaw: {
            blue: "#0e1a40",
            bronze: "#946b2d",
          },
          hufflepuff: {
            yellow: "#ecb939",
            black: "#372e29",
          },
        },
        navy: {
          800: "#131722",
          850: "#0f121c",
          900: "#0c0e15",
          950: "#06070a",
        },
        brand: {
          50: "#fff8e6",
          100: "#fff2cc",
          200: "#fae8b4",
          300: "#e7ca7a",
          400: "#d3a625",
          500: "#c5a059",
          600: "#9e7832",
          700: "#785e2b",
          800: "#3d3118",
          900: "#06070a",
        },
      },
      fontFamily: {
        cinzel: ["Cinzel", "Georgia", "serif"],
        "cinzel-decorative": ["Cinzel Decorative", "Cinzel", "Georgia", "serif"],
        playfair: ["Playfair Display", "Georgia", "serif"],
        medieval: ["UnifrakturMaguntia", "Cinzel Decorative", "cursive"],
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["var(--font-geist-mono)", "Fira Code", "Courier New", "monospace"],
      },
      boxShadow: {
        "gold-sm": "0 0 15px rgba(197, 160, 89, 0.2)",
        "gold-md": "0 4px 25px rgba(197, 160, 89, 0.35)",
        "gold-lg": "0 8px 30px rgba(231, 202, 122, 0.55)",
      },
      animation: {
        "mist-drift": "mistDrift 20s ease-in-out infinite",
        "owl-scroll": "owl-scroll 40s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
