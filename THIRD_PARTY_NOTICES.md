# Third-Party Notices

This repository is FOSS-only. All dependencies are distributed under
permissive open-source licenses, listed below. This file accounts for 100% of
the direct dependencies of both applications (`app/` and `website/`), plus
notable transitive packages.

## Application runtime / framework (both apps)

| Package | Version | License (SPDX) | Upstream | Copyright / Attribution |
| --- | --- | --- | --- | --- |
| `react` | 19.x | MIT | https://github.com/facebook/react | Copyright (c) Meta Platforms, Inc. and affiliates |
| `react-dom` | 19.x | MIT | https://github.com/facebook/react | Copyright (c) Meta Platforms, Inc. and affiliates |

## Website (`website/`) direct dependencies

| Package | Version | License (SPDX) | Upstream | Copyright / Attribution |
| --- | --- | --- | --- | --- |
| `react-router-dom` | 7.x | MIT | https://github.com/remix-run/react-router | Copyright (c) Remix Software Inc. |
| `three` | 0.174.x | MIT | https://github.com/mrdoob/three.js | Copyright (c) 2010-2025 three.js authors |
| `@react-three/fiber` | 9.x | MIT | https://github.com/pmndrs/react-three-fiber | Copyright (c) 2021 Paul Henschel and contributors |
| `@react-three/drei` | 10.x | MIT | https://github.com/pmndrs/drei | Copyright (c) 2021 Paul Henschel and contributors |

## Website dev dependencies

| Package | License (SPDX) | Upstream | Copyright / Attribution |
| --- | --- | --- | --- | --- |
| `vite` | 6.x | MIT | https://github.com/vitejs/vite | Copyright (c) 2019-present, Yuxi (Evan) You and Vite contributors |
| `@vitejs/plugin-react` | 4.x | MIT | https://github.com/vitejs/vite-plugin-react | Copyright (c) Vite contributors |
| `typescript` | 5.6.x | Apache-2.0 | https://github.com/microsoft/TypeScript | Copyright (c) Microsoft Corporation |
| `tailwindcss` | 3.4.x | MIT | https://github.com/tailwindlabs/tailwindcss | Copyright (c) Tailwind Labs, Inc. |
| `postcss` | 8.x | MIT | https://github.com/postcss/postcss | Copyright (c) 2012-2024 Andrey Sitnik and PostCSS contributors |
| `autoprefixer` | 10.x | MIT | https://github.com/postcss/autoprefixer | Copyright (c) 2013 Andrey Sitnik and PostCSS contributors |
| `vitest` | 3.x | MIT | https://github.com/vitest-dev/vitest | Copyright (c) 2021-Present Vitest contributors |
| `@testing-library/react` | 16.x | MIT | https://github.com/testing-library/react-testing-library | Copyright (c) Kent C. Dodds and contributors |
| `@testing-library/dom` | 10.x | MIT | https://github.com/testing-library/dom-testing-library | Copyright (c) Kent C. Dodds and contributors |
| `@testing-library/user-event` | 14.x | MIT | https://github.com/testing-library/user-event | Copyright (c)$userEvent contributors |
| `jsdom` | 26.x | MIT | https://github.com/jsdom/jsdom | Copyright (c) 2010-2024 The jsdom AUTHORS |
| `fake-indexeddb` | 6.x | Apache-2.0 | https://github.com/dumbmatter/fakeIndexedDB | Copyright (c) 2014-2025 Jed Schmidt, Duluth Labs LLC |
| `@playwright/test` | 1.57.x | Apache-2.0 | https://github.com/microsoft/playwright | Copyright (c) Microsoft Corporation |
| `@types/react` / `@types/react-dom` / `@types/three` | 19.x / 19.x / 0.174.x | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped | DefinitelyTyped contributors |

## App (`app/`) dev dependencies

| Package | License (SPDX) | Upstream | Copyright / Attribution |
| --- | --- | --- | --- | --- |
| `vite` | 6.x | MIT | https://github.com/vitejs/vite | Copyright (c) 2019-present, Yuxi (Evan) You and Vite contributors |
| `@vitejs/plugin-react` | 4.x | MIT | https://github.com/vitejs/vite-plugin-react | Copyright (c) Vite contributors |
| `typescript` | 5.6.x | Apache-2.0 | https://github.com/microsoft/TypeScript | Copyright (c) Microsoft Corporation |
| `vitest` | 2.x | MIT | https://github.com/vitest-dev/vitest | Copyright (c) 2021-Present Vitest contributors |
| `@testing-library/react` / `@testing-library/dom` | 16.x / 10.x | MIT | https://github.com/testing-library | Kent C. Dodds and contributors |
| `jsdom` | 25.x | MIT | https://github.com/jsdom/jsdom | Copyright (c) 2010-2024 The jsdom AUTHORS |
| `@types/node` | 22.x | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped | DefinitelyTyped contributors |

## Notable transitive dependencies

| Package | License (SPDX) | Note |
| --- | --- | --- |
| `esbuild` | MIT | Bundler/minifier used by Vite (binary distribution) |
| `rollup` | MIT | Production bundler used by Vite |
| `postcss` | MIT | CSS pipeline |
| `@babel/*` | MIT | JSX/TypeScript transform used by @vitejs/plugin-react |
| `solid-devtools`-adjacent `@react-three/*` peers | MIT | drei peer utilities |

## Fonts and media

| Asset | License | Source |
| --- | --- | --- |
| Google Fonts: Archivo, Inter, JetBrains Mono | SIL Open Font License 1.1 | https://fonts.google.com |
| Cover/section photos (slide deck) | Pexels License (free to use) | https://www.pexels.com/license/ - URLs recorded in `website/public/content/attributions.json` |
| All diagrams, cartoons and charts in books/ and website figures | Original work, CC BY-SA 4.0 | Generated by this program's build pipeline (matplotlib) |

## Verification

Run `node scripts/audit/audit-repo.mjs` (from the repository root) - the
"FOSS & License Audit" check fails the build if any direct dependency is
missing from this file or a banned (proprietary) package appears in either
`package.json`.
