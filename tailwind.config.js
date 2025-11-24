/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,jsx}",
    "./src/components/**/*.{js,jsx}",
    "./src/context/**/*.{js,jsx}",
    "./src/lib/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        "pepe-background": "#f6f8fb",
        "pepe-surface": "#0b1220",
        "pepe-surface-muted": "#1a2235",
        "pepe-accent": "#1d4ed8",
        "pepe-accent-soft": "#3b82f6",
        "pepe-text": "#e2e8f0",
        "pepe-text-muted": "#94a3b8",
        "pepe-border": "#1f2937",
      },
      boxShadow: {
        card: "0 10px 30px rgba(5, 8, 20, 0.45)",
      },
    },
  },
  plugins: [],
};

