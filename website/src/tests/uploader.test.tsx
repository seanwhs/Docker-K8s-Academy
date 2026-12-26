import { describe, it, expect } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Library from "../pages/Library.js";
import { MemoryRouter } from "react-router-dom";
import { listItems, validateFile, toManifest, parseManifest } from "../lib/uploader.js";

function renderLibrary() {
  return render(
    <MemoryRouter>
      <Library />
    </MemoryRouter>,
  );
}

function makeFile(name: string, type: string, sizeBytes: number): File {
  const blob = new Blob([new Uint8Array(sizeBytes)], { type });
  return new File([blob], name, { type });
}

describe("Uploader validation", () => {
  it("accepts supported types and reports the category", () => {
    expect(validateFile(makeFile("notes.md", "text/markdown", 100)).category).toBe("markdown");
    expect(validateFile(makeFile("doc.pdf", "application/pdf", 100)).category).toBe("pdf");
    expect(validateFile(makeFile("clip.mp4", "video/mp4", 100)).category).toBe("video");
  });
  it("rejects unsupported types", () => {
    const result = validateFile(makeFile("virus.exe", "application/x-msdownload", 100));
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/unsupported file type/);
  });
  it("rejects files over the size limit", () => {
    const result = validateFile(makeFile("huge.pdf", "application/pdf", 26 * 1024 * 1024));
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/exceeds the 25 MB limit/);
  });
  it("falls back to extension when MIME is empty", () => {
    const f = makeFile("guide.md", "", 10);
    expect(validateFile(f).category).toBe("markdown");
  });
});

describe("Uploader IndexedDB round-trip", () => {
  it("adds, lists, and removes an item", async () => {
    const user = userEvent.setup();
    renderLibrary();
    const small = makeFile("chapter-notes.md", "text/markdown", 42);
    const input = screen.getByLabelText("File picker");
    await user.upload(input, small);
    await waitFor(() => expect(screen.getByText(/Added chapter-notes.md/)).toBeTruthy());
    const listed = await listItems();
    expect(listed.map(i => i.name)).toContain("chapter-notes.md");
    const removeBtn = (await screen.findAllByTestId(/library-remove-/))[0];
    await user.click(removeBtn);
    await waitFor(async () => expect((await listItems()).length).toBe(0));
  });

  it("shows a validation error in the UI for unsupported files", async () => {
    const user = userEvent.setup();
    renderLibrary();
    const input = screen.getByLabelText("File picker");
    await user.upload(input, makeFile("bad.exe", "application/x-msdownload", 10));
    await waitFor(() => expect(screen.getByTestId("library-error").textContent).toMatch(/unsupported file type/));
  });
});

describe("Manifest export/import", () => {
  it("round-trips entries through JSON", () => {
    const item = {
      id: "x1", name: "a.pdf", type: "application/pdf", category: "pdf", size: 10,
      addedAt: "2026-01-01T00:00:00.000Z", data: new Blob(),
    };
    const manifest = toManifest([item]);
    const parsed = parseManifest(JSON.stringify(manifest));
    expect(parsed[0].name).toBe("a.pdf");
  });
  it("rejects malformed manifests", () => {
    expect(() => parseManifest('{"entries": []}')).toThrow(/valid library manifest/);
    expect(() => parseManifest('{"version": 1, "entries": [{"name": "x"}]}')).toThrow(/missing name or size/);
  });
});
