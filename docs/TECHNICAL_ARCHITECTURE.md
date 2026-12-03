# Technical architecture

## Stack (as installed, see package-lock.json)

| Concern | Choice | Why |
| --- | --- | --- |
| Build | Vite 8, TypeScript (strict) | fast builds, ESM, first-class SSR build for prerendering |
| UI | React 19 | component model; hydration of prerendered HTML |
| 3D | three 0.187 + @react-three/fiber 9 | one declarative scene graph, shared renderer |
| Motion | GSAP 3 + ScrollTrigger (DOM only) | text/image reveals; never touches the 3D scene or the scroll position |
| Styling | Plain CSS with custom properties | one token file and a few hundred lines of CSS do not justify Tailwind's build step; documented deviation from the brief |
| Fonts | Fontsource variable WOFF2 (OFL), latin subset, own `@font-face` with `font-display: optional` + preload | self-hosted, no third-party request, no layout shift |
| Tests | Vitest + Testing Library (unit), Playwright (e2e), ESLint, Prettier | as briefed |

drei and post-processing packages were evaluated and **not** used: the scene needs no helpers that three does not already provide, and the one glow effect is done in the core's own shader (cheaper than a bloom pass).

## Routing and GitHub Pages

The site is served from `https://edrianqt.github.io/v3/`.

- Real paths, no hash: `/v3/`, `/v3/work/<slug>/`, `/v3/playground/`.
- `scripts/prerender.mjs` renders each route with `react-dom/server` and writes `dist/<route>/index.html` with its own `<title>`, description, canonical and Open Graph tags. Deep links and refreshes therefore hit a real file on Pages (no 404 trick needed), and the content is indexable without JavaScript.
- The client hydrates and handles in-app navigation with `history.pushState`. Back/forward use `popstate`. The home scroll position is stored in `history.state` when leaving and restored on return.

## Animation ownership

| Owner | Controls |
| --- | --- |
| Browser | the scroll position (native scrolling only; one programmatic `scrollTo` per explicit user action) |
| `lib/scroll.ts` | reads `scrollY` once per frame into a plain object; caches section offsets, recomputed only on width change or document-height change |
| R3F `useFrame` | everything in the canvas: camera, core, gallery, layers. Damped with frame-rate-independent `1 - exp(-k·dt)` |
| GSAP ScrollTrigger | DOM reveals only. `ignoreMobileResize: true`, contexts reverted on unmount |

No React state changes per frame. Frame data lives in refs and module objects.

## Rendering

- **One persistent `<Canvas>`**, fixed behind the document. It mounts after `load` + idle, only once the home route has been shown, and pauses (`frameloop="never"`) on other routes. The playground mounts its own canvas only for the active experiment (one at a time), lazy-loaded as a separate chunk.
- Scene groups: `EngineeringCore`, `SpatialGallery`, `SystemStack`. Each group skips its update and is set `visible = false` when the camera is far from it.
- Instancing: core plates, nodes and ring ticks are `InstancedMesh`; connection paths are one merged `LineSegments` with a shader that moves pulses along them.
- Textures for the gallery load only when the camera is within two frames of them, at 1024 px WebP.
- `frameloop="demand"` is not used (the core is always animating), but rendering pauses when the tab is hidden or the canvas is scrolled past the chapters that use it.

## Quality manager (`three/performance/quality.ts`)

Tiers `ultra | high | medium | low | off`. Initial tier from GPU renderer string (WEBGL_debug_renderer_info when exposed), `hardwareConcurrency`, `deviceMemory`, and `pointer: coarse`. Then measured: average frame time over a 2 s window; drop a tier above 24 ms, raise one tier only below 12 ms for 6 s and never more than once after a drop (prevents oscillation). A manual setting (Auto / High / Medium / Low / Off) is stored in `localStorage` when available.

| Tier | DPR cap | Plates | Nodes | Particles | Extras |
| --- | --- | --- | --- | --- | --- |
| ultra | 2 | 320 | 180 | 2400 | outer ring set, fresnel glow |
| high | 1.75 | 240 | 140 | 1600 | fresnel glow |
| medium | 1.25 | 160 | 100 | 900 | — |
| low | 1 | 96 | 60 | 400 | — |
| off | — | static poster image | | | |

`off` is also used for: no WebGL, `prefers-reduced-motion: reduce`, or a lost context that fails to restore.

## Mobile and in-app browsers

- Native scroll everywhere. No smooth-scroll library, no `preventDefault` on touch, pinch zoom allowed.
- Sticky tracks are sized in `svh` (with `vh` fallback) so toolbar collapse does not change track length.
- Resize handling ignores height-only changes for layout caches; the canvas itself may resize (it is `position: fixed` and cannot move the document).
- `history.scrollRestoration = 'manual'` only while restoring our own saved position.

## Accessibility

All projects, case studies, layers, skills, journey and contact exist as HTML. The canvas is `aria-hidden`. 3D selections (gallery, layers) are driven by real buttons. Skip link, focus rings in lime, one `h1` per route, dialog-free navigation.
