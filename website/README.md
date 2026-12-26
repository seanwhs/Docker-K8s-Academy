# Learning Portal — website/

React 19 + Vite 6 + TypeScript + Tailwind CSS 3.4 + React Router 7 +
React Three Fiber 9 (`@react-three/drei`) portal for the From Container to
Cluster program. **No plain HTML/JS pages, no jQuery, no untyped `.js/.jsx`
portal code** — everything under `src/` is TypeScript.

## Routes

| Route | Page | Contents |
| --- | --- | --- |
| `/` | Home | Program overview, author bio, feature cards |
| `/reader` | Reader | Full book (14 chapters), tutorials, student guide with search, source tabs, per-chapter rigor toggles (Applied / Analytical / Deep-Dive), syntax highlighting |
| `/downloads` | Downloads | Direct links to all books, workbook, guides, and the slide deck |
| `/live-demo` | Live Demo | KubeLab embedded from `public/app/` in a sandboxed iframe with **Reset / Sandbox State**, **View Source / Open Tutorial Step**, **Full-Screen toggle**, and an offline banner ("Running in client-side sandbox mode") |
| `/game` | 3D Cluster | `Cluster Command` — R3F scene, lazy-loaded per route, WebGL context-loss recovery with an explicit 2D fallback (never an infinite spinner) |
| `/library` | Library | Drag-and-drop content uploader: MIME/size validation, IndexedDB persistence, JSON manifest export/import, safe removal |
| `/mastery` | Mastery | localStorage tracker (visited routes, 16 labs, quiz scores), quizzes with scoring + explanations, exam mode, print-styled worksheet, JSON/CSV problem bank export, JSON/CSV export & import |
| `/about` | About | Author, licenses, attributions, accessibility notes |

## Testing

```bash
npm ci
npm test                 # Vitest + React Testing Library (23 tests)
npm run build            # tsc --noEmit + vite build
npx playwright test      # E2E smoke (14 tests) - builds dist first, serves via preview
npm run audit:repo       # repository-wide audit harness
```

## GitHub Pages

The build honours the deployment base path:

```ts
const base = process.env.VITE_BASE ?? "/";
```

and copies `dist/index.html` → `dist/404.html` for SPA fallback on GitHub
Pages. The router uses `basename={import.meta.env.BASE_URL}`.

Local verification of the Pages behaviour:

```bash
VITE_BASE=/RepoName/ npm run build && npx serve dist -s
# then visit http://localhost:3000/RepoName/ and a deep route such as /RepoName/reader
```

## Embedded application

`app/` (KubeLab) builds with a **relative base** (`./`) into
`website/public/app/` and runs inside a sandboxed iframe on `/live-demo`.
Rebuild it after changes:

```bash
cd ../app && npm run build && rm -rf ../website/public/app && mkdir -p ../website/public/app && cp -r dist/* ../website/public/app/
```

## Content pipeline

`scripts/build-website-content.mjs` (repo root scripts folder) generates
`src/data/book.json`, `tutorials.json`, `guide.json` from the curriculum
sources and copies figures into `public/content/figures/`. Downloads are
copied into `public/content/downloads/`. The quiz problem bank lives at
`src/data/quizBank.json` (30 items, every item with answer + rationale —
schema-checked by the audit).
