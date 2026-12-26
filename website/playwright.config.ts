import { defineConfig, devices } from "@playwright/test";

const BASE = process.env.VITE_BASE ?? "/docker-k8s-academy/";

export default defineConfig({
  testDir: "./e2e",
  timeout: 45_000,
  fullyParallel: false,
  retries: 0,
  use: {
    baseURL: `http://localhost:4173${BASE.replace(/\/$/, "")}`,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "VITE_BASE=/docker-k8s-academy/ npm run preview -- --port 4173 --strictPort",
    port: 4173,
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
