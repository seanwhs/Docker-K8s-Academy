import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

// Relative base so the built bundle can be embedded from any path
// (website/public/app/ with a sandboxed iframe).
export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    outDir: "dist",
    target: "es2022",
    chunkSizeWarningLimit: 900,
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },
  },
});
