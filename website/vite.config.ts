import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { copyFileSync, mkdirSync, existsSync } from "node:fs";
import { resolve } from "node:path";

// GitHub Pages-friendly base: VITE_BASE=/repo-name/ in CI, "/" locally.
const base = process.env.VITE_BASE ?? "/";

export default defineConfig({
  base,
  plugins: [
    react(),
    {
      name: "copy-404",
      closeBundle() {
        const dist = resolve(__dirname, "dist");
        const from = resolve(dist, "index.html");
        const to = resolve(dist, "404.html");
        if (existsSync(from)) {
          copyFileSync(from, to);
          console.log("copied dist/index.html -> dist/404.html");
        }
      },
    },
  ],
  build: {
    outDir: "dist",
    target: "es2022",
    chunkSizeWarningLimit: 1100,
  },
  test: {
    environment: "jsdom",
    globals: true,
    include: ["src/tests/**/*.test.{ts,tsx}"],
    setupFiles: ["./src/tests/setup.ts"],
  },
  server: { port: 5173 },
});
