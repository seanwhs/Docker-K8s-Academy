import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Mastery from "../pages/Mastery.js";
import { loadRecord, exportJson, importJson, exportCsv } from "../lib/tracker.js";
import { emptyRecord, setLab } from "../lib/tracker.js";
import { MemoryRouter } from "react-router-dom";
import quizBank from "../data/quizBank.json";

function renderMastery() {
  return render(
    <MemoryRouter>
      <Mastery />
    </MemoryRouter>,
  );
}

describe("Mastery tracker", () => {
  it("quiz scoring: correct answers get full score, wrong answers show rationale", async () => {
    const user = userEvent.setup();
    renderMastery();
    // answer all chapter-1 questions correctly
    const items = quizBank.items.filter(i => i.chapter === 1);
    for (const item of items) {
      const radios = screen.getAllByRole("radio", { name: item.options[item.answer] });
      await user.click(radios[0]);
    }
    await user.click(screen.getByTestId("submit-quiz"));
    const scoreLine = screen.getByTestId("quiz-score");
    expect(scoreLine.textContent).toContain(`${items.length}/${items.length}`);
    // rationale visible after submit
    expect(screen.getByTestId(`rationale-${items[0].id}`).textContent!.length).toBeGreaterThan(20);
  });

  it("records the best quiz score and lab completion in localStorage", async () => {
    const user = userEvent.setup();
    renderMastery();
    await user.click(screen.getByTestId("lab-lab-3"));
    expect(loadRecord().labs["lab-3"]).toBe(true);
    const items = quizBank.items.filter(i => i.chapter === 1);
    for (const item of items) {
      await user.click(screen.getAllByRole("radio", { name: item.options[item.answer] })[0]);
    }
    await user.click(screen.getByTestId("submit-quiz"));
    expect(loadRecord().quizScores["chapter-1"]!.score).toBe(items.length);
  });

  it("export/import round-trip restores labs and scores", async () => {
    const user = userEvent.setup();
    renderMastery();
    await user.click(screen.getByTestId("lab-lab-2"));
    const json = exportJson(loadRecord());
    // wipe and reimport
    localStorage.clear();
    expect(loadRecord().labs["lab-2"]).toBeUndefined();
    const restored = importJson(json);
    expect(restored.labs["lab-2"]).toBe(true);
    // CSV contains the lab row
    const csv = exportCsv(restored);
    expect(csv).toContain('lab,"lab-2",1');
  });

  it("rejects invalid import payloads", () => {
    expect(() => importJson("{}")).toThrow(/valid mastery export/);
    expect(() => importJson('{"version": 2}')).toThrow();
  });

  it("reset clears everything", async () => {
    const user = userEvent.setup();
    let record = emptyRecord();
    record = setLab(record, "lab-1", true);
    localStorage.setItem("fcc-mastery-v1", JSON.stringify(record));
    renderMastery();
    await user.click(screen.getByTestId("reset-tracker"));
    expect(Object.keys(loadRecord().labs).length).toBe(0);
  });

  it("problem bank schema: every item has answer in range and a rationale", () => {
    for (const item of quizBank.items) {
      expect(item.answer, item.id).toBeGreaterThanOrEqual(0);
      expect(item.answer, item.id).toBeLessThan(item.options.length);
      expect(item.rationale?.length, item.id).toBeGreaterThan(20);
      expect(item.options.length, item.id).toBe(4);
    }
  });
});
