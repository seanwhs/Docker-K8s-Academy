# From Container to Cluster — Docker & Kubernetes Mastery Program

A complete, FOSS educational ecosystem for Docker and Kubernetes: a full-length
book, a companion workbook with labs and answer keys, a multi-part tutorial
series, a trainer/student training kit, a reference application (KubeLab), a
React 19 + TypeScript learning portal with a 3D cluster game, and a runnable
audit harness with CI to GitHub Pages.

**Author:** Sean Wong — Enterprise Architect, AI-Native Full-Stack Developer,
and ACTA-certified Technical Trainer based in Singapore.

- **Code license:** MIT (see [LICENSE](LICENSE))
- **Text & figures license:** CC BY-SA 4.0 (books, guides, slides, diagrams)
- **Edition:** Draft Edition (complete content, pre-release review)
- **Stack:** TypeScript 5.x on Node.js 22 LTS · React 19 · Vite 6 ·
  Tailwind CSS 3.4 · React Router 7 · React Three Fiber 9 / drei 10 ·
  Vitest · Playwright · GitHub Actions

## Repository layout

```text
docker-k8s-academy/
├── README.md                     ← you are here
├── LICENSE                       ← MIT (code) + CC BY-SA 4.0 note (docs)
├── THIRD_PARTY_NOTICES.md        ← SPDX, upstream, attribution per dependency
├── .github/workflows/deploy-pages.yml
├── scripts/audit/audit-repo.mjs  ← runnable FOSS/hygiene/TS/test/build audits
├── app/                          ← KubeLab: deterministic rollout simulator
│   └── (React 19 + TS, Vitest unit/integration tests, relative-base bundle)
├── books/
│   ├── main-book.docx|pdf        ← 14 chapters, 25,000+ words, figures, Appendix A–E
│   └── companion-workbook.docx|pdf ← 16 labs, worksheets, challenges, answer keys
├── training/
│   ├── slide-deck.pptx|pdf       ← 26 slides with full speaker notes + lab cues
│   ├── trainer-guide.docx|pdf    ← timetable, run sheets, demos, misconceptions
│   └── student-guide.docx|pdf    ← prep checklist, summaries, glossary, plan
├── tutorials/
│   ├── part-00-introduction.md … part-14-capstone.md (15 parts)
├── samples/                      ← Begin/End lab artefacts (hello-api, compose, manifests)
└── website/                      ← the learning portal (see website/README.md)
    └── public/app/               ← embedded KubeLab bundle (relative base)
```

## Quick start

```bash
# reference app (KubeLab) - deterministic rollout simulator
cd app && npm ci && npm test && npm run build

# learning portal
cd website && npm ci && npm test && npm run build

# audits (FOSS licenses, hygiene, TypeScript, tests, bundle budget)
node scripts/audit/audit-repo.mjs

# e2e smoke (Playwright; builds must exist first)
cd website && npx playwright test
```

## Deploying to GitHub Pages

The CI workflow (`.github/workflows/deploy-pages.yml`) runs the audit harness
and both test suites, builds `app/` into `website/public/app/`, builds the
portal with `VITE_BASE: /${{ github.event.repository.name }}/`, copies
`dist/index.html` to `dist/404.html`, and deploys to GitHub Pages. Locally,
verify the same base-path behaviour with:

```bash
cd website && VITE_BASE=/RepoName/ npm run build && npx serve dist -s
```

## Curriculum map

| Program module | Book | Workbook lab | Tutorial |
| --- | --- | --- | --- |
| Toolchain & first container | Ch 1 | Lab 1 | part-01 |
| Images, layers, caching | Ch 2 | Lab 2 | part-02 |
| Running containers well | Ch 3 | Lab 3 | part-03 |
| Networks & Compose | Ch 4 | Lab 4 | part-04 |
| Cluster & manifests | Ch 5–6 | Labs 5–6 | part-05/06 |
| Pods & probes | Ch 7 | Lab 7 | part-07 |
| Deployments & rollouts | Ch 8 | Lab 8 | part-08 |
| Services, Ingress, config | Ch 9–10 | Labs 9–10 | part-09/10 |
| Storage & StatefulSets | Ch 11 | Lab 11 | part-11 |
| Governance (RBAC, policy) | Ch 12 | Lab 12 | part-12 |
| Observability | Ch 13 | Lab 13 | part-13 |
| Capstone (GitOps, canary, readiness) | Ch 14 | Labs 14–16 | part-14 |

## Grounding and honesty

This program was grounded in the author's uploaded reference corpus (four
professional Docker/Kubernetes course repositories, six published Kubernetes
books used as a topical reading list, and a scraped sample training site
inspected for layout ideas only). All written material is original; scraper
artifacts were stripped and never shipped. Charts marked *illustrative sample
data* / *illustrative modeling parameters* use generated numbers for teaching
shape — never presented as measurements from a real cluster.
