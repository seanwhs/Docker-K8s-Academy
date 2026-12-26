import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Reader from "../pages/Reader.js";
import { MemoryRouter } from "react-router-dom";
import { loadRecord } from "../lib/tracker.js";

function renderReader() {
  return render(
    <MemoryRouter>
      <Reader />
    </MemoryRouter>,
  );
}

describe("Reader", () => {
  it("renders chapter 1 by default with the Four-Question box", () => {
    renderReader();
    expect(screen.getByRole("heading", { level: 2, name: /Chapter 1:/ })).toBeTruthy();
    expect(screen.getByText("The Four-Question Framework")).toBeTruthy();
  });

  it("search filters the chapter list", async () => {
    const user = userEvent.setup();
    renderReader();
    const input = screen.getByTestId("reader-search");
    await user.type(input, "Services");
    const nav = screen.getByRole("navigation", { name: "Chapters" });
    const items = within(nav).getAllByRole("button");
    expect(items.length).toBeGreaterThan(0);
    expect(items.length).toBeLessThan(14);
    expect(items.some(b => b.textContent?.includes("Services"))).toBe(true);
  });

  it("rigor toggle persists per chapter and hides deep-dive blocks in applied mode", async () => {
    const user = userEvent.setup();
    renderReader();
    // chapter 2 carries a Deep-Dive box; applied mode is the default
    const nav = screen.getByRole("navigation", { name: "Chapters" });
    await user.click(within(nav).getByRole("button", { name: /Chapter 2:/ }));
    expect(screen.queryByText("Deep-Dive (formal tier)")).toBeNull();
    await user.click(screen.getByTestId("rigor-deep-dive"));
    expect(screen.getByText("Deep-Dive (formal tier)")).toBeTruthy();
    expect(loadRecord().rigor["2"]).toBe("deep-dive");
    await user.click(screen.getByTestId("rigor-applied"));
    expect(screen.queryByText("Deep-Dive (formal tier)")).toBeNull();
    expect(loadRecord().rigor["2"]).toBe("applied");
  });

  it("switches to the tutorials source and lists all fifteen parts", async () => {
    const user = userEvent.setup();
    renderReader();
    await user.click(screen.getByTestId("source-tutorials"));
    const summaries = screen.getAllByText(/^Part \d+ -/);
    expect(summaries.length).toBeGreaterThanOrEqual(15);
    expect(summaries[0].textContent).toContain("Part 0");
  });
});
