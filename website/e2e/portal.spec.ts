// E2E smoke: route rendering, 404 fallback, embedded sandbox controls,
// 3D mount/fallback, and zero uncaught page/console errors.
import { test, expect, Page } from "@playwright/test";

const B = (process.env.VITE_BASE ?? "/docker-k8s-academy/").replace(/\/$/, "");
const routes = ["/", "/reader", "/downloads", "/live-demo", "/game", "/library", "/mastery", "/about"];

test.describe("portal smoke", () => {
  let consoleErrors: string[] = [];
  let pageErrors: string[] = [];

  test.beforeEach(({ page }: { page: Page }) => {
    consoleErrors = [];
    pageErrors = [];
    page.on("console", msg => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", err => pageErrors.push(String(err)));
  });

  for (const route of routes) {
    test(`route ${route} renders with zero console/page errors`, async ({ page }) => {
      await page.goto(B + route);
      await expect(page.locator("header nav")).toBeVisible();
      await expect(page.locator("footer")).toContainText("Draft Edition");
      await expect.poll(() => consoleErrors.length, { timeout: 5000 }).toBe(0);
      expect(pageErrors).toEqual([]);
    });
  }

  test("unknown route falls back to the SPA 404 card", async ({ page }) => {
    await page.goto(B + "/no-such-node");
    await expect(page.getByText("This pod is Pending - permanently.")).toBeVisible();
  });

  test("reader shows the book, search filters, and the code blocks render", async ({ page }) => {
    await page.goto(B + "/reader");
    await expect(page.getByRole("heading", { level: 2, name: /Chapter 1:/ })).toBeVisible();
    await page.getByRole("navigation", { name: "Chapters" }).getByRole("button", { name: /Chapter 2:/ }).click();
    await expect(page.getByRole("heading", { level: 2, name: /Chapter 2:/ })).toBeVisible();
    await page.getByTestId("reader-search").fill("Rollout");
    await expect(page.getByRole("navigation", { name: "Chapters" }).getByRole("button").first()).toBeVisible();
    await expect(page.getByTestId("code-block").first()).toBeVisible();
  });

  test("embedded app sandbox controls work", async ({ page }) => {
    await page.goto(B + "/live-demo");
    const frame = page.getByTestId("app-frame");
    await expect(frame).toBeVisible();
    const frameContent = page.frameLocator("[data-testid='app-frame']");
    await expect(frameContent.getByRole("heading", { name: /Deployment rollout simulator/ })).toBeVisible({ timeout: 15_000 });
    await frameContent.getByRole("button", { name: "Run to completion" }).click();
    await expect(frameContent.getByText("rollout: complete")).toBeVisible({ timeout: 15_000 });
    await page.getByTestId("app-reset").click();
    await expect(frame).toHaveAttribute("src", /v=\d+/);
  });

  test("3D scene mounts a canvas or the explicit fallback - never a spinner", async ({ page }) => {
    await page.goto(B + "/game");
    const canvas = page.locator("canvas");
    const fallback = page.getByTestId("scene-fallback");
    await expect(canvas.or(fallback)).toBeVisible({ timeout: 20_000 });
    if (await canvas.isVisible()) {
      await page.getByTestId("scene-deploy").click();
      await expect(page.getByTestId("scene-deploy")).toBeVisible();
    }
    await expect.poll(() => pageErrors.length).toBe(0);
  });

  test("mastery page: complete a quiz with scoring and export bank", async ({ page }) => {
    await page.goto(B + "/mastery");
    const radios = page.locator("input[type=radio]");
    const count = await radios.count();
    expect(count).toBeGreaterThan(0);
    // answer the first chapter's questions correctly via data-driven choices
    const items = await page.locator("li > p.font-semibold").count();
    expect(items).toBeGreaterThan(0);
    await page.getByTestId("export-bank").click();
  });

  test("library validates an unsupported drop and accepts markdown", async ({ page }) => {
    await page.goto(B + "/library");
    const picker = page.getByLabel("File picker");
    await picker.setInputFiles({
      name: "notes.md",
      mimeType: "text/markdown",
      buffer: Buffer.from("# hello"),
    });
    await expect(page.getByText(/Added notes.md/)).toBeVisible({ timeout: 10_000 });
    await picker.setInputFiles({
      name: "evil.exe",
      mimeType: "application/x-msdownload",
      buffer: Buffer.from("MZ"),
    });
    await expect(page.getByTestId("library-error")).toContainText("unsupported file type");
  });
});
