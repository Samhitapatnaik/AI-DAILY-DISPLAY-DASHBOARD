/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        base: "var(--color-base)",
  surface: "var(--color-surface)",
  surface2: "var(--color-surface2)",
  border: "var(--color-border)",
  ink: "var(--color-ink)",
  muted: "var(--color-muted)",
  faint: "var(--color-faint)",
        accent: {
          blue: "#5B6EF5",
    green: "#22C08C",
    amber: "#F0A93B",
    red: "#EF6A5F",
    pink: "#F0568E",
    purple: "#7C5CFC",
        },
      },
      fontFamily: {
        display: ["var(--font-grotesk)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      borderRadius: {
        card: "10px",
      },
      boxShadow: {
        none: "none",
      },
    },
  },
  plugins: [],
};
