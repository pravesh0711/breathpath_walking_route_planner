/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#ff6b35",
        "primary-container": "#ff6b35",
        "primary-dark": "#e0531c",
        "primary-light": "#ff8c42",
        secondary: "#006b5f",
        "secondary-teal": "#00a896",
        tertiary: "#ffb347",
        surface: "#f8f9fc",
        "surface-dim": "#f0f2f5",
        "on-surface": "#1e2532",
        "on-surface-variant": "#5f697a",
        "brand-orange": "#ff6b35",
        "brand-emerald": "#10b981",
        "brand-cyan": "#0ea5e9"
      },
      fontFamily: {
        sans: ["'Plus Jakarta Sans'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        card: "0 10px 30px -5px rgba(255, 107, 53, 0.08), 0 4px 18px 0 rgba(0, 0, 0, 0.04)",
        float: "0 8px 24px -2px rgba(30, 37, 50, 0.08), 0 3px 8px -1px rgba(0, 0, 0, 0.04)",
        "orange-btn": "0 6px 18px -2px rgba(255, 107, 53, 0.45)",
        nav: "0 -6px 25px rgba(0, 0, 0, 0.05)"
      },
      borderRadius: {
        '2xl': '1.25rem',
        '3xl': '1.75rem',
        '4xl': '2.25rem',
      }
    },
  },
  plugins: [],
}
