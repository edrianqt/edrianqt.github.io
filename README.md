# Engineer in Motion: Edrian Nathaniel Sangco

Immersive 3D portfolio of Edrian Nathaniel Sangco, software developer (full-stack and creative frontend), Socorro, Surigao del Norte, Philippines.

**Live:** https://edrianqt.github.io/v3/

React 19 · TypeScript (strict) · Vite 8 · three.js + React Three Fiber · GSAP · Vitest · Playwright

## Run it

```bash
npm ci
npm run dev        # http://localhost:5173/v3/
npm run build      # typecheck, client + SSR build, prerender every route into dist/
node scripts/serve.mjs   # serve dist/ at http://localhost:4173/v3/ like GitHub Pages
npm test           # unit + integration
npm run e2e        # end-to-end (needs `npx playwright install chromium`)
```

## Where to look

| Path | What |
| --- | --- |
| `src/data/` | all personal and project content (typed, verified; see docs/CONTENT_INVENTORY.md) |
| `src/sections/` | the eight home chapters |
| `src/pages/` | case study and playground routes |
| `src/three/` | canvas, Engineering Core, gallery, architecture stack, camera rig, quality manager |
| `src/experiments/` | lazy Playground experiments |
| `src/lib/` | router, scroll reader, head/SEO |
| `scripts/` | prerender and local Pages-like server |
| `docs/` | research, design, architecture, audits, QA, deployment, progress |

Content edits go in `src/data/`; nothing else needs to change.
