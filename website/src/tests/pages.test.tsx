import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Home from "../pages/Home.js";
import Downloads from "../pages/Downloads.js";
import LiveDemo from "../pages/LiveDemo.js";
import NotFound from "../pages/NotFound.js";
import About from "../pages/About.js";
import { MemoryRouter } from "react-router-dom";

describe("Portal pages smoke", () => {
  it("home renders features and author bio", () => {
    render(<MemoryRouter><Home /></MemoryRouter>);
    expect(screen.getByText("Six ways to learn it")).toBeTruthy();
    expect(screen.getByText(/Enterprise Architect, AI-Native Full-Stack Developer/)).toBeTruthy();
  });
  it("downloads lists the six artefact groups and files", () => {
    render(<MemoryRouter><Downloads /></MemoryRouter>);
    expect(screen.getAllByRole("link", { name: "Download" }).length).toBe(10);
  });
  it("live demo renders the sandboxed iframe with controls", () => {
    render(<MemoryRouter><LiveDemo /></MemoryRouter>);
    expect(screen.getByTestId("app-frame")).toBeTruthy();
    expect(screen.getByTestId("app-reset").textContent).toContain("Reset / Sandbox State");
    expect(screen.getByTestId("app-fullscreen").textContent).toContain("Full-screen toggle");
  });
  it("about page carries license notice", () => {
    render(<MemoryRouter><About /></MemoryRouter>);
    expect(screen.getByText("MIT")).toBeTruthy();
    expect(screen.getByText(/CC BY-SA 4.0/)).toBeTruthy();
  });
  it("404 page renders the fallback card", () => {
    render(<MemoryRouter><NotFound /></MemoryRouter>);
    expect(screen.getByText("404")).toBeTruthy();
  });
});
