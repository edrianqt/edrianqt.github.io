# Performance audit

Measured 3 December 2026 with Lighthouse 12 (simulated throttling) against the production build, served locally by `scripts/serve.mjs` (same paths as GitHub Pages). **The test machine has no GPU**: Chrome rendered WebGL with SwiftShader, a CPU software rasterizer, so every WebGL frame is counted as main-thread work. Real devices render on the GPU, so Total Blocking Time on the home page will be lower in the field. This was **not** measured on physical devices.

## Results (final build)

| Route | Device preset | Perf | A11y | Best practices | SEO | FCP | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/v3/` | mobile | 53 | 100 | 100 | 100 | 2.6 s | 3.2 s | 0 | 2,840 ms |
| `/v3/` | desktop | 70 | 100 | 100 | 100 | 0.6 s | 0.8 s | 0 | 700 ms |
| `/v3/work/siargaohotels/` | mobile | 86 | 100 | 100 | 100 | 2.5 s | 3.7 s | 0 | 40 ms |
| `/v3/work/siargaohotels/` | desktop | 99 | 100 | 100 | 100 | 0.6 s | 0.8 s | 0 | 0 ms |
| `/v3/playground/` | mobile | 83 | 100 | 100 | 100 | 2.5 s | 3.1 s | 0 | 330 ms |
| `/v3/playground/` | desktop | 100 | 100 | 100 | 100 | 0.5 s | 0.6 s | 0 | 10 ms |

Targets from the brief: accessibility ≥ 95 ✅, SEO ≥ 95 ✅, CLS ≤ 0.1 ✅, desktop LCP ≤ 2.5 s ✅. **Not met:** home-page performance ≥ 90 and mobile LCP ≤ 2.5 s under Lighthouse's slow-4G simulation (3.2 s). INP was not measured (needs field data).

## What was changed because of these measurements

| Finding | Before | Fix | After |
| --- | --- | --- | --- |
| three.js (921 kB) was `modulepreload`ed on every page by manual chunking | mobile FCP 7.3 s | removed manual chunks; three loads only with the 3D stage | mobile FCP 2.6 s |
| 3D initialised during first paint | LCP render delay 6.9 s | stage starts after `load` + `requestIdleCallback` | mobile LCP 3.2 s |
| Case studies loaded the home 3D stage | case-study mobile TBT 1.4 s | stage only mounts once the home route has been shown | 40 ms |
| Layout shift on phones | CLS 0.33 | hero clock placeholder had a different length than the real time and re-wrapped the line; fonts switched to `font-display: optional` + preload | CLS 0 |
| Hidden headings during reveals failed `heading-order` | a11y 95 | reveals animate opacity only (no `visibility: hidden`) | a11y 100 |
| Constellation tap targets overlapped | `target-size` failing | flatter depth, wider rows | passing |

## Budgets in force

| Asset | Size (min / gzip) | Loaded |
| --- | --- | --- |
| HTML per route | 13–60 kB | first |
| App JS (`index-*.js`, React + app) | 292 / 92 kB | first, deferred module |
| CSS | 29 kB | first |
| Fonts (3 latin variable WOFF2) | 111 kB total | preloaded, optional |
| three.js + R3F | 921 / 244 kB | after idle, home only |
| Stage scene code | 18 / 7 kB | with three |
| GSAP + ScrollTrigger | 113 / 45 kB | after hydration, home only |
| Playground experiments | 9 / 4 kB | playground only |
| Project textures | 1024 px WebP, 20–70 kB each | when the camera is within two frames |

Accepted exception: three.js is above the 500 kB warning. It is lazy and does not block first paint; replacing it would mean dropping the WebGL work the site exists to show.

## Rendering budget per tier (see `src/three/performance/quality.ts`)

Draw calls on the home scene stay well under 100: core heart (1), plates (1 instanced), rings (3–4 + 1 instanced ticks), network (1 line buffer + 1 instanced), dust (1), 6 gallery frames × 4 meshes, stack 8 × 2 + 1 instanced. Triangles: under 120k at `ultra`, under 40k at `low`.

## Not yet measured

Frame times on real phones; GPU memory; INP in the field. See BROWSER_COMPATIBILITY.md for the manual procedure.
