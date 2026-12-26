// Mastery tracker: localStorage-backed learning record with export/import.
export interface MasteryRecord {
  version: 1;
  visited: Record<string, string>; // route -> ISO timestamp
  labs: Record<string, boolean>; // labId (e.g. "lab-1") -> completed
  checkpoints: Record<string, boolean>; // chapter checkpoint answered
  quizScores: Record<string, { score: number; total: number; at: string }>;
  rigor: Record<string, "applied" | "analytical" | "deep-dive">; // per chapter
  updatedAt: string;
}

const KEY = "fcc-mastery-v1";

export function emptyRecord(): MasteryRecord {
  return {
    version: 1,
    visited: {},
    labs: {},
    checkpoints: {},
    quizScores: {},
    rigor: {},
    updatedAt: new Date().toISOString(),
  };
}

export function loadRecord(): MasteryRecord {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyRecord();
    const parsed = JSON.parse(raw) as MasteryRecord;
    if (parsed.version !== 1) return emptyRecord();
    return { ...emptyRecord(), ...parsed };
  } catch {
    return emptyRecord();
  }
}

export function saveRecord(record: MasteryRecord): MasteryRecord {
  const next = { ...record, updatedAt: new Date().toISOString() };
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export function markVisited(record: MasteryRecord, route: string): MasteryRecord {
  if (record.visited[route]) return record;
  return saveRecord({ ...record, visited: { ...record.visited, [route]: new Date().toISOString() } });
}

export function setLab(record: MasteryRecord, labId: string, done: boolean): MasteryRecord {
  return saveRecord({ ...record, labs: { ...record.labs, [labId]: done } });
}

export function setCheckpoint(record: MasteryRecord, id: string, done: boolean): MasteryRecord {
  return saveRecord({ ...record, checkpoints: { ...record.checkpoints, [id]: done } });
}

export function setRigor(record: MasteryRecord, chapter: string, level: MasteryRecord["rigor"][string]): MasteryRecord {
  return saveRecord({ ...record, rigor: { ...record.rigor, [chapter]: level } });
}

export function setQuizScore(record: MasteryRecord, quizId: string, score: number, total: number): MasteryRecord {
  const prev = record.quizScores[quizId];
  if (prev && prev.score >= score) return record;
  return saveRecord({
    ...record,
    quizScores: { ...record.quizScores, [quizId]: { score, total, at: new Date().toISOString() } },
  });
}

export function resetRecord(): MasteryRecord {
  const fresh = emptyRecord();
  localStorage.removeItem(KEY);
  return fresh;
}

export function exportJson(record: MasteryRecord): string {
  return JSON.stringify(record, null, 2);
}

export function exportCsv(record: MasteryRecord): string {
  const rows: string[] = ["kind,key,value,timestamp"];
  for (const [k, v] of Object.entries(record.visited)) rows.push(`visited,"${k}",1,${v}`);
  for (const [k, v] of Object.entries(record.labs)) rows.push(`lab,"${k}",${v ? 1 : 0},${record.updatedAt}`);
  for (const [k, v] of Object.entries(record.checkpoints)) rows.push(`checkpoint,"${k}",${v ? 1 : 0},${record.updatedAt}`);
  for (const [k, v] of Object.entries(record.quizScores)) rows.push(`quiz,"${k}",${v.score}/${v.total},${v.at}`);
  for (const [k, v] of Object.entries(record.rigor)) rows.push(`rigor,"${k}",${v},${record.updatedAt}`);
  return rows.join("\n");
}

export function importJson(text: string): MasteryRecord {
  const parsed = JSON.parse(text) as MasteryRecord;
  if (parsed.version !== 1 || typeof parsed !== "object" || !parsed.visited) {
    throw new Error("not a valid mastery export (version 1 expected)");
  }
  return saveRecord({ ...emptyRecord(), ...parsed, updatedAt: new Date().toISOString() });
}

export function download(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
