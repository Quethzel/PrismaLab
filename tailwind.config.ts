import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
      },
      colors: {
        graphite: {
          950: "#171717",
          900: "#202120",
          800: "#2f302e",
          700: "#454741",
          500: "#74776f",
          300: "#c9ccc2",
          200: "#dedfd8",
          100: "#eeeeea",
          50: "#f8f8f5"
        },
        prism: {
          700: "#5b21b6",
          600: "#7c3aed",
          500: "#8b5cf6",
          100: "#ede9fe"
        },
        wood: {
          500: "#c9a06f",
          300: "#dfc299",
          100: "#f3e6d3"
        }
      },
      boxShadow: {
        soft: "0 18px 50px rgba(32, 33, 32, 0.08)",
        inset: "inset 0 1px 0 rgba(255,255,255,0.72)"
      }
    },
  },
  plugins: [],
} satisfies Config;
