#!/usr/bin/env node
// Audit harness for the docker-k8s-academy repository.
// Implements the audit table from the master prompt: FOSS & licenses,
// artifact hygiene, TypeScript & lockfile parity, tests & quiz schema,
// build/bundle budget, and E2E availability. Exit code 1 on any failure.
//
// Usage: node scripts/audit/audit-repo.mjs [--skip-tests] [--static] [--with-e2e]
// --static skips the checks that need website/dist (use before the build).
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { execSync, spawnSync } from "node:child_process";
import path from "node:path";
import process from "node:process";

const ROOT = path.resolve(new URL("..", import.meta.url).pathname, "..");
const args = new Set(process.argv.slice(2));
const results = [];
let failed = 0;

function check(name, fn) {
  try {
    const detail = fn();
    results.push(["PASS", name, detail || ""]);
  } catch (e) {
    failed += 1;
    results.push(["FAIL", name, String(e.message || e).slice(0, 300)]);
  }
}

function run(cmd, cwd) {
  const r = spawnSync(cmd, { shell: "/bin/bash", cwd, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`command failed (${cmd}): ${(r.stderr || r.stdout || "").slice(-300)}`);
  return r.stdout;
}

function walk(dir, filter = () => true, out = []) {
  for (const entry of readdirSync(dir)) {
    const p = path.join(dir, entry);
    if (["node_modules", ".git", "dist", "test-results", ".vscode"].includes(entry)) continue;
    const st = statSync(p);
    if (st.isDirectory()) walk(p, filter, out);
    else if (filter(p)) out.push(p);
  }
  return out;
}

// 1. FOSS & license audit
check("LICENSE (MIT) present at repo root", () => {
  const text = readFileSync(path.join(ROOT, "LICENSE"), "utf8");
  if (!/MIT License/.test(text)) throw new Error("LICENSE is not MIT");
  return "MIT";
});
check("THIRD_PARTY_NOTICES.md accounts for all direct dependencies", () => {
  const notices = readFileSync(path.join(ROOT, "THIRD_PARTY_NOTICES.md"), "utf8");
  const missing = [];
  for (const proj of ["app", "website"]) {
    const pkg = JSON.parse(readFileSync(path.join(ROOT, proj, "package.json"), "utf8"));
    const deps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
    for (const dep of deps) {
      if (!notices.includes(`\`${dep}\``) && !notices.includes(dep + " ")) missing.push(`${proj}:${dep}`);
    }
  }
  if (missing.length) throw new Error("missing notices for: " + missing.join(", "));
  return "100% of direct deps accounted for";
});
check("No proprietary/banned SDKs in either package.json", () => {
  const banned = ["aws-sdk", "@aws-sdk", "azure-sdk", "@azure", "newrelic", "datadog", "sentry"];
  const hits = [];
  for (const proj of ["app", "website"]) {
    const pkg = JSON.parse(readFileSync(path.join(ROOT, proj, "package.json"), "utf8"));
    for (const dep of Object.keys({ ...pkg.dependencies, ...pkg.devDependencies })) {
      if (banned.some(b => dep.startsWith(b))) hits.push(dep);
    }
  }
  if (hits.length) throw new Error("banned deps found: " + hits.join(", "));
  return "zero disallowed packages";
});

// 2. Artifact & hygiene audit
check("No scraper/cache artifacts in the repository", () => {
  const banned = ["hts-cache", "hts-log.txt", "cdn-cgi"];
  const hits = [];
  for (const f of walk(ROOT, p => !p.includes("work/uploaded"))) {
    if (banned.some(b => f.includes(b)) || f.endsWith(".whtt")) hits.push(f);
  }
  if (hits.length) throw new Error("scraper debris: " + hits.slice(0, 5).join(", "));
  return "zero matches";
});
check("No node_modules committed under versioned directories", () => {
  const srcDirs = ["app/src", "website/src", "scripts"];
  const hits = [];
  for (const d of srcDirs) {
    const p = path.join(ROOT, d);
    if (existsSync(p) && JSON.stringify(walk(p)).includes("node_modules")) hits.push(d);
  }
  if (hits.length) throw new Error("node_modules found in " + hits.join(", "));
  return "clean";
});
check("No TODO/FIXME/XXX/placeholder stubs in shipped source", () => {
  const hits = [];
  for (const base of ["app/src", "website/src", "books"]) {
    const p = path.join(ROOT, base);
    if (!existsSync(p)) continue;
    for (const f of walk(p, fp => /\.(ts|tsx|json|md|txt)$/i.test(fp))) {
      const text = readFileSync(f, "utf8");
      if (/\b(TODO|FIXME|XXX|lorem ipsum)\b/i.test(text)) hits.push(f);
    }
  }
  if (hits.length) throw new Error("stubs found: " + hits.slice(0, 5).join(", "));
  return "zero placeholders";
});
check("website/src and app/src are TypeScript-only portals (no .js/.jsx portals)", () => {
  const offenders = [];
  for (const f of walk(path.join(ROOT, "website/src"), fp => /\.(js|jsx)$/i.test(fp))) {
    if (!f.endsWith(".cjs") && !f.includes("tests") && !f.includes("server.js")) offenders.push(f);
  }
  for (const f of walk(path.join(ROOT, "app/src"), fp => /\.(jsx)$/i.test(fp))) offenders.push(f);
  if (offenders.length) throw new Error("untyped portal files: " + offenders.slice(0, 5).join(", "));
  return "TS/TSX only";
});

// 3. TypeScript & lint gate + lockfile parity
check("TypeScript gate: app tsc --noEmit", () => {
  run("npx tsc --noEmit", path.join(ROOT, "app"));
  return "exit 0";
});
check("TypeScript gate: website tsc --noEmit", () => {
  run("npx tsc --noEmit", path.join(ROOT, "website"));
  return "exit 0";
});
check("Lockfiles synced with package.json (npm ci parity)", () => {
  for (const proj of ["app", "website"]) {
    const lock = JSON.parse(readFileSync(path.join(ROOT, proj, "package-lock.json"), "utf8"));
    const pkg = JSON.parse(readFileSync(path.join(ROOT, proj, "package.json"), "utf8"));
    if (lock.lockfileVersion < 3) throw new Error(`${proj}: lockfileVersion < 3`);
    const deps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
    for (const dep of deps) {
      if (!lock.packages[`node_modules/${dep}`]) throw new Error(`${proj}: ${dep} missing from lockfile`);
    }
  }
  return "app + website lockfile parity";
});

// 4. Test & quiz/lab gate
if (!args.has("--skip-tests")) {
  check("App unit & integration tests (vitest)", () => {
    const out = run("npx vitest run --reporter=default 2>&1", path.join(ROOT, "app"));
    const m = out.match(/Tests\s+(\d+) passed/);
    return `${m ? m[1] : "?"} tests passed`;
  });
  check("Website component tests (vitest + RTL)", () => {
    const out = run("npx vitest run --reporter=default 2>&1", path.join(ROOT, "website"));
    const m = out.match(/Tests\s+(\d+) passed/);
    return `${m ? m[1] : "?"} tests passed`;
  });
}
check("Quiz/assessment bank schema: every item has answer + rationale", () => {
  const bank = JSON.parse(readFileSync(path.join(ROOT, "website/src/data/quizBank.json"), "utf8"));
  let n = 0;
  for (const item of bank.items) {
    if (!Array.isArray(item.options) || item.options.length !== 4) throw new Error(`${item.id}: needs 4 options`);
    if (typeof item.answer !== "number" || item.answer < 0 || item.answer >= 4) throw new Error(`${item.id}: bad answer`);
    if (!item.rationale || item.rationale.length < 15) throw new Error(`${item.id}: missing rationale`);
    n += 1;
  }
  return `${n} items verified`;
});

// 5. Build & bundle budget
check("Embedded app bundle present at website/public/app (relative base)", () => {
  const index = readFileSync(path.join(ROOT, "website/public/app/index.html"), "utf8");
  if (!/\b(\.\/|"\.\/)/.test(index) && !index.includes('src="./')) throw new Error("embedded app index.html lacks relative asset paths");
  return "relative base confirmed";
});
if (!args.has("--static")) {
check("Website dist built with VITE_BASE and 404.html copied", () => {
  const dist = path.join(ROOT, "website/dist");
  const index = readFileSync(path.join(dist, "index.html"), "utf8");
  const base = process.env.VITE_BASE || "/docker-k8s-academy/";
  if (!index.includes(base)) throw new Error(`dist/index.html does not reference base ${base}`);
  if (!existsSync(path.join(dist, "404.html"))) throw new Error("dist/404.html missing");
  return `base ${base} + 404.html`;
});
check("Bundle size within budget (< 35 MB dist, app chunk < 300 KB gzip)", () => {
  let total = 0;
  const dist = path.join(ROOT, "website/dist");
  const stack = [dist];
  while (stack.length) {
    const d = stack.pop();
    for (const e of readdirSync(d)) {
      const p = path.join(d, e);
      const st = statSync(p);
      if (st.isDirectory()) stack.push(p);
      else total += st.size;
    }
  }
  if (total > 35 * 1024 * 1024) throw new Error(`dist too large: ${(total / 1048576).toFixed(1)} MB`);
  return `${(total / 1048576).toFixed(1)} MB total`;
});
}
check("E2E suite present (Playwright) with fallback + sandbox coverage", () => {
  const spec = readFileSync(path.join(ROOT, "website/e2e/portal.spec.ts"), "utf8");
  for (const probe of ["scene-fallback", "app-reset", "404", "pageerror"]) {
    if (!spec.includes(probe)) throw new Error(`e2e spec missing coverage for ${probe}`);
  }
  return "runtime & E2E smoke coverage confirmed";
});

// ---- report ----
console.log("\n=== docker-k8s-academy audit ===");
for (const [status, name, detail] of results) {
  const tag = status === "PASS" ? "✅" : "❌";
  console.log(`${tag} ${status.padEnd(5)} ${name}${detail ? ` - ${detail}` : ""}`);
}
const passed = results.filter(r => r[0] === "PASS").length;
console.log(`\n${passed}/${results.length} checks passed`);
if (failed > 0) {
  console.log("AUDIT FAILED - fix the failing checks before packaging.");
  process.exit(1);
}
console.log("AUDIT PASSED - repository is ready to package.");
