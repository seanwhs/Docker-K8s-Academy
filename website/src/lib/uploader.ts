// Content uploader: IndexedDB persistence with MIME/size validation,
// manifest export/import, and safe removal. Raw IndexedDB, no dependencies.
export const MAX_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB
export const ALLOWED_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "application/json": "json",
  "text/markdown": "markdown",
  "text/plain": "text",
  "image/png": "image",
  "image/jpeg": "image",
  "image/webp": "image",
  "video/mp4": "video",
  "application/zip": "archive",
  "application/octet-stream": "binary",
};

export interface LibraryItem {
  id: string;
  name: string;
  type: string; // MIME
  category: string;
  size: number;
  addedAt: string;
  data: Blob;
}

export interface ManifestEntry {
  id: string;
  name: string;
  type: string;
  category: string;
  size: number;
  addedAt: string;
}

export interface ValidationResult {
  ok: boolean;
  error?: string;
  category?: string;
}

export function validateFile(file: File): ValidationResult {
  if (file.size > MAX_SIZE_BYTES) {
    return { ok: false, error: `file exceeds the ${MAX_SIZE_BYTES / 1024 / 1024} MB limit` };
  }
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  let category = ALLOWED_TYPES[file.type];
  if (!category) {
    // fall back to extension for browsers that send empty MIME
    const extMap: Record<string, string> = {
      pdf: "pdf", md: "markdown", markdown: "markdown", json: "json",
      txt: "text", png: "image", jpg: "image", jpeg: "image", webp: "image",
      mp4: "video", zip: "archive",
    };
    category = extMap[ext];
  }
  if (!category) {
    return { ok: false, error: `unsupported file type: ${file.type || ext || "unknown"}` };
  }
  return { ok: true, category };
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("fcc-library", 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("items")) {
        db.createObjectStore("items", { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB open failed"));
  });
}

function tx(db: IDBDatabase, mode: IDBTransactionMode) {
  return db.transaction("items", mode).objectStore("items");
}

export async function addItem(file: File): Promise<LibraryItem> {
  const check = validateFile(file);
  if (!check.ok) throw new Error(check.error);
  const item: LibraryItem = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: file.name,
    type: file.type || "application/octet-stream",
    category: check.category!,
    size: file.size,
    addedAt: new Date().toISOString(),
    data: file,
  };
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const r = tx(db, "readwrite").add(item);
    r.onsuccess = () => resolve();
    r.onerror = () => reject(r.error ?? new Error("add failed"));
  });
  db.close();
  return item;
}

export async function listItems(): Promise<LibraryItem[]> {
  const db = await openDb();
  const items = await new Promise<LibraryItem[]>((resolve, reject) => {
    const r = tx(db, "readonly").getAll();
    r.onsuccess = () => resolve(r.result as LibraryItem[]);
    r.onerror = () => reject(r.error ?? new Error("list failed"));
  });
  db.close();
  return items.sort((a, b) => b.addedAt.localeCompare(a.addedAt));
}

export async function removeItem(id: string): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const r = tx(db, "readwrite").delete(id);
    r.onsuccess = () => resolve();
    r.onerror = () => reject(r.error ?? new Error("remove failed"));
  });
  db.close();
}

export function toManifest(items: LibraryItem[]): { version: 1; exportedAt: string; entries: ManifestEntry[] } {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    entries: items.map(({ id, name, type, category, size, addedAt }) => ({
      id, name, type, category, size, addedAt,
    })),
  };
}

export function parseManifest(text: string): ManifestEntry[] {
  const parsed = JSON.parse(text) as { version?: number; entries?: ManifestEntry[] };
  if (parsed.version !== 1 || !Array.isArray(parsed.entries)) {
    throw new Error("not a valid library manifest (version 1 with entries expected)");
  }
  for (const e of parsed.entries) {
    if (typeof e.name !== "string" || typeof e.size !== "number") {
      throw new Error("manifest entry missing name or size");
    }
  }
  return parsed.entries;
}

export function manifestCsv(entries: ManifestEntry[]): string {
  const rows = ["name,type,category,size,addedAt"];
  for (const e of entries) {
    rows.push(`"${e.name}",${e.type},${e.category},${e.size},${e.addedAt}`);
  }
  return rows.join("\n");
}
