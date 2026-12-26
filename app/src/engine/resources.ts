// Deterministic resource-quantity parsing and validation (KubeLab engine).
// CPU: "250m" millicores or "1.5" cores. Memory: "128Mi", "1Gi", "512M"...
export type ParsedCpu = { ok: true; millicores: number } | { ok: false; error: string };
export type ParsedMemory = { ok: true; bytes: number } | { ok: false; error: string };

const UNITS: Record<string, number> = {
  Ki: 1024,
  Mi: 1024 ** 2,
  Gi: 1024 ** 3,
  Ti: 1024 ** 4,
  K: 1000,
  M: 1000 ** 2,
  G: 1000 ** 3,
  T: 1000 ** 4,
};

export function parseCpu(value: string): ParsedCpu {
  const v = value.trim();
  if (v === "") return { ok: false, error: "cpu value is empty" };
  if (v.endsWith("m")) {
    const n = Number(v.slice(0, -1));
    if (!Number.isFinite(n) || n <= 0) return { ok: false, error: `invalid cpu millicores: ${value}` };
    return { ok: true, millicores: n };
  }
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) return { ok: false, error: `invalid cpu value: ${value}` };
  return { ok: true, millicores: Math.round(n * 1000) };
}

export function parseMemory(value: string): ParsedMemory {
  const v = value.trim();
  if (v === "") return { ok: false, error: "memory value is empty" };
  const match = v.match(/^([0-9]*\.?[0-9]+)([A-Za-z]+)?$/);
  if (!match) return { ok: false, error: `invalid memory value: ${value}` };
  const n = Number(match[1]);
  const unit = match[2];
  if (!Number.isFinite(n) || n <= 0) return { ok: false, error: `invalid memory value: ${value}` };
  if (!unit) return { ok: true, bytes: n };
  const factor = UNITS[unit];
  if (!factor) return { ok: false, error: `unknown memory unit: ${unit}` };
  return { ok: true, bytes: n * factor };
}

export function humanizeMemory(bytes: number): string {
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(1)}Gi`;
  if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(0)}Mi`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(0)}Ki`;
  return `${bytes}B`;
}

export interface Resources {
  cpuRequest: string;
  cpuLimit: string;
  memRequest: string;
  memLimit: string;
}

export interface ResourceValidation {
  ok: boolean;
  errors: string[];
  warnings: string[];
  parsed: { cpuReq: number; cpuLim: number; memReq: number; memLim: number };
}

/** Validate a resource block the way admission would: parseable, limit >= request. */
export function validateResources(r: Resources): ResourceValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  const cpuReq = parseCpu(r.cpuRequest);
  const cpuLim = parseCpu(r.cpuLimit);
  const memReq = parseMemory(r.memRequest);
  const memLim = parseMemory(r.memLimit);
  for (const p of [cpuReq, cpuLim]) if (!p.ok) errors.push(`cpu: ${p.error}`);
  for (const p of [memReq, memLim]) if (!p.ok) errors.push(`memory: ${p.error}`);
  if (cpuReq.ok && cpuLim.ok && cpuReq.millicores > cpuLim.millicores) {
    errors.push("cpu limit must be greater than or equal to cpu request");
  }
  if (memReq.ok && memLim.ok && memReq.bytes > memLim.bytes) {
    errors.push("memory limit must be greater than or equal to memory request");
  }
  if (cpuReq.ok && cpuLim.ok && cpuLim.millicores > cpuReq.millicores * 5) {
    warnings.push("cpu limit far exceeds request; consider burst behaviour under node pressure");
  }
  if (memReq.ok && memLim.ok && memLim.bytes > memReq.bytes * 2) {
    warnings.push("memory limit more than double the request; sizing near observed peaks is safer");
  }
  return {
    ok: errors.length === 0,
    errors,
    warnings,
    parsed: {
      cpuReq: cpuReq.ok ? cpuReq.millicores : 0,
      cpuLim: cpuLim.ok ? cpuLim.millicores : 0,
      memReq: memReq.ok ? memReq.bytes : 0,
      memLim: memLim.ok ? memLim.bytes : 0,
    },
  };
}
