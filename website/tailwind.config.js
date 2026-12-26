/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F7F5F0",
        surface: "#FFFFFF",
        ink: "#1F2937",
        muted: "#5B6470",
        line: "#E3DED4",
        teal: { DEFAULT: "#15857A", deep: "#0E5F58" },
        flame: { DEFAULT: "#FF6A3B", soft: "#FFF0EA" },
      },
      fontFamily: {
        heading: ["Archivo", "system-ui", "sans-serif"],
        body: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
