import { useEffect, useRef, useState } from "react";
import { SectionTitle, Button, Card, Badge } from "../components/ui.js";
import { addItem, listItems, removeItem, validateFile, toManifest, parseManifest, manifestCsv, LibraryItem, ManifestEntry } from "../lib/uploader.js";
import { download } from "../lib/tracker.js";

export default function Library() {
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const refresh = () => { listItems().then(setItems).catch(e => setError(String(e))); };
  useEffect(refresh, []);

  const handleFiles = async (files: FileList | File[]) => {
    setError(null);
    setNotice(null);
    for (const file of Array.from(files)) {
      const check = validateFile(file);
      if (!check.ok) {
        setError(`${file.name}: ${check.error}`);
        continue;
      }
      try {
        await addItem(file);
        setNotice(`Added ${file.name} (${check.category}) to the library.`);
      } catch (e) {
        setError(`${file.name}: ${(e as Error).message}`);
      }
    }
    refresh();
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
  };

  const exportManifest = () => {
    const manifest = toManifest(items);
    download("library-manifest.json", JSON.stringify(manifest, null, 2), "application/json");
  };
  const exportCsv = (entries: ManifestEntry[]) => {
    download("library-manifest.csv", manifestCsv(entries), "text/csv");
  };
  const importManifest = (file: File) => {
    file.text().then(text => {
      try {
        const entries = parseManifest(text);
        setNotice(`Manifest validated: ${entries.length} entries. (Entries reference files you previously stored; re-add missing files by dropping them again.)`);
        download("library-manifest-validated.csv", manifestCsv(entries), "text/csv");
      } catch (err) {
        setError((err as Error).message);
      }
    });
  };

  return (
    <div>
      <SectionTitle
        kicker="CONTENT LIBRARY"
        title="Bring your own materials"
        sub="Drag-and-drop or pick files: books, docs, comics, videos, slides, guides, stories. Validated by MIME/extension and size, persisted in IndexedDB, exportable as a JSON manifest."
      />

      <div
        data-testid="dropzone"
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={`mb-4 rounded-2xl border-2 border-dashed p-10 text-center transition-colors ${dragOver ? "border-teal bg-teal/5" : "border-line bg-white"}`}
      >
        <i className="material-icons text-4xl text-teal" aria-hidden>upload_file</i>
        <p className="mt-2 text-sm text-muted">Drop files here, or</p>
        <Button variant="ghost" onClick={() => inputRef.current?.click()} data-testid="library-pick">Choose files</Button>
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          aria-label="File picker"
          onChange={e => e.target.files && handleFiles(e.target.files)}
        />
        <p className="mt-2 text-xs text-muted">Max 25 MB per file · PDF, Markdown, JSON, text, images, MP4, ZIP</p>
      </div>

      {error && <div role="alert" data-testid="library-error" className="mb-3 rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-sm text-red-700">{error}</div>}
      {notice && <div role="status" className="mb-3 rounded-lg border border-teal/40 bg-teal/5 px-4 py-2 text-sm text-teal-deep">{notice}</div>}

      <div className="mb-4 flex flex-wrap gap-2">
        <Button variant="ghost" onClick={exportManifest} data-testid="library-export-json">Export manifest (JSON)</Button>
        <Button variant="ghost" onClick={() => exportCsv(toManifest(items).entries)}>Export list (CSV)</Button>
        <label className="inline-flex cursor-pointer items-center rounded-lg border border-line bg-white px-4 py-2 text-sm text-teal-deep hover:bg-paper">
          Import manifest
          <input type="file" accept="application/json" className="hidden" aria-label="Import manifest"
            onChange={e => e.target.files?.[0] && importManifest(e.target.files[0])} />
        </label>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {items.map(item => (
          <Card key={item.id} className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">{item.name}</p>
              <p className="mt-0.5 text-xs text-muted">
                {(item.size / 1024).toFixed(1)} KB · <Badge tone="grey">{item.category}</Badge> · {new Date(item.addedAt).toLocaleString()}
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <a
                href={URL.createObjectURL(item.data)}
                download={item.name}
                className="rounded-lg border border-line px-3 py-1.5 text-xs text-teal-deep hover:bg-paper"
              >
                Get
              </a>
              <button
                data-testid={`library-remove-${item.id}`}
                onClick={async () => { await removeItem(item.id); refresh(); }}
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs text-red-600 hover:bg-red-100"
              >
                Remove
              </button>
            </div>
          </Card>
        ))}
        {items.length === 0 && (
          <p className="text-sm text-muted">The library is empty - everything is stored locally in your browser (IndexedDB).</p>
        )}
      </div>
    </div>
  );
}
