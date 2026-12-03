# V4 interaction refinement

## Comparative findings

V2 gives the homepage a clear sequence. Its photo-sampled point cloud introduces the developer, changes shape as the visitor scrolls, and reacts to the pointer. Big Shoulders Display, the two opposing marquee rows and the draggable ring make the projects the next focus. V2 uses one page with imperative WebGL and in-page project overlays.

V3 uses a typed project inventory, a shared React Three Fiber renderer, graphics tiers and individual prerendered case-study pages. Its first WebGL subject is a procedural Engineering Core, and its immersive gallery is tied to scroll position.

The previous V4 put the Engineering Core first and made the project index the default. Its CSS ring could drag or swipe, but the cards could neither select projects nor open case studies. Its marquee had one row. The floating desktop project preview already existed.

## Design and implementation

- The original portrait leads the hero. Two interleaved data attributes supply photo locations and colors to a GLSL points material. The shader controls pointer displacement and a portrait-to-orbit transition before the camera reveals the core. The HTML photo stays visible until the points draw and returns after context loss. Changes in graphics quality adjust the draw range without resampling the portrait.
- Big Shoulders is self-hosted. The two visual name lines animate letter by letter and carry the full accessible name. The skills marquee follows the hero and supports pause, reduced motion and off-screen suspension.
- The CSS carousel is the default. Drag, swipe and inertia advance it. Selecting a visible inactive card rotates it to the front. Selecting the active card opens its case study. The project index and optional spatial view use the same feature data, preserve project URLs, and keep working with Classic mode and browser history.
- The homepage order is hero, skills, work and clients, services, biography and journey, systems, capabilities, Playground and contact. The camera still builds its timeline from actual section offsets. Project pages, graphics controls, context recovery, SEO, static routes, contact and résumé use the existing V4 implementation.

## Modified areas

The portrait is in src/three/core/ParticlePortrait.tsx and is mounted by src/three/Stage.tsx. Camera and context hooks are in src/three/cameras/CameraRig.tsx and src/three/ContextGuard.tsx. Section order and interactions are in src/app/App.tsx, src/sections and src/data/site.ts. Typography, responsive layout, the marquee and gallery styles are in src/styles. Browser regressions are in e2e/site.spec.ts.

## Release

Open a pull request from feat/v4-v2-interactivity into v4-source. After review, build the merged revision with Node 24 and copy dist into v4/ on the current Pages branch. Review the deployment diff and publish the generated V4 changes with a normal push. Confirm the public homepage, a nested case study and the new asset hashes after Pages finishes. See DEPLOYMENT_GUIDE.md for the release process.

## Known limits

The project cards link directly to dedicated case studies. The floating index preview is available for desktop hover and focus. The touch experience uses inline project thumbnails. Safari, Firefox, Edge, physical mobile devices and embedded Facebook, Messenger and Instagram browsers require separate verification.

## Measurements and screenshots

Local static HTTP, headless desktop Chrome on Windows, 1440 × 950 with reduced motion. Three fresh contexts per version. Another test run shared the machine, so timings are diagnostic only. First-contentful-paint observations were incomplete, so the table uses DOMContentLoaded.

| Version | DOMContentLoaded samples (ms) | Median (ms) |
| --- | --- | ---: |
| V2 | 7377, 2461, 3235 | 3235 |
| V3 | 2968, 1083, 1696 | 1696 |
| V4 before refinement | 497, 1087, 3655 | 1087 |
| V4 refinement, before final visual fixes | 3874, 2987, 519 | 2987 |

The refined sample was slower in this run. These measurements do not establish the cause or predict field performance. The table below compares the final production builds with the same gzip implementation and excludes fonts, images and the shared Three.js chunk.

| Resource | Before | Refined |
| --- | ---: | ---: |
| Main JS | 100,873 B | 101,425 B |
| Main CSS | 7,377 B | 8,218 B |
| Lazy Stage JS | 6,788 B | 8,028 B |

The separate portrait payloads are a 46,342 B JPEG fallback and a 22,002 B WebP particle sample. The new Latin display font is about 37 kB. Lighthouse and physical-device performance remain unmeasured.

[Desktop V2](docs/refinement/v2-desktop.jpg) · [Mobile V2](docs/refinement/v2-mobile.jpg) · [Desktop V4](docs/refinement/v4-refined-desktop.jpg) · [Mobile V4](docs/refinement/v4-refined-mobile.jpg) · [Desktop carousel](docs/refinement/gallery-desktop.jpg) · [Mobile carousel](docs/refinement/gallery-mobile.jpg)

## Validation

Typecheck, lint, 33 unit tests and the production build passed. The Chrome suite passed all 43 cases on the first complete interaction build. A focused Chrome pass covers the final carousel and portrait visual fixes. Mobile checks use Chrome touch and viewport emulation.
