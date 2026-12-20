# edrian.dev V6: handoff

Branch `v6-studio`, created from `origin/edrian-domain` (cc6b437). **Nothing has been committed, pushed or deployed.** All work is in the working tree.

## Direction update (21 Dec 2026): "The Digital Architect"

At Edrian's request the light "Responsive Studio" look was replaced by a dark, immersive direction. All V6 content, routes, demos and tests were kept; only the visual layer changed. The earlier sections of this file still describe the engineering underneath.

**What's new**

- **One 3D world behind every page.** `src/v6/hero/world3d.ts`, mounted by `World.tsx` and lazy-loaded.
  - The scene: a chrome E monogram traced from the favicon grid, a corridor of blueprint frames, an endless glowing grid floor in fog, and a giant E at the far end.
  - Scrolling flies the camera along one spline, and each route owns a stretch of it. Changing page flies the camera to the new stretch.
  - A cobalt light and a pool on the floor follow the cursor. Section entries and resize-layout changes send pulse rings across the floor.
  - On the hero, the E tilts toward the cursor on springs, and dragging spins it with inertia.
- **Cost controls.**
  - The world renders only while something changes, drops the pixel ratio when frames run slow, stops when the tab is hidden, and disposes everything on exit.
  - Without WebGL, or in simple view, a poster (a render of the same scene, `hero-poster`) stands in.
- **Portrait.** The live site's cut-out portrait (`edrian-charcoal-overshirt-hd.webp`, transparent background kept) stands in front of the chrome E. It has a cobalt rim light and a slight parallax against the cursor.
- **Selected work as a 3D showroom** (`components/Rail.tsx`).
  - A native horizontal scroller: touch, trackpad, keyboard, drag, and Previous/Next all work.
  - Prints turn toward the centre, tilt under the cursor with a moving sheen, and are reflected on the floor (Chromium and Safari).
- **Section and page transitions.** Sections rise from the floor as they scroll in (CSS scroll-driven animation, transform only, so text contrast never drops). Page changes recede and arrive in depth through view transitions.
- **Simple view** (`lib/mode.ts`). The header toggle switches between the immersive and simple views.
  - A script in `index.html` sets the view before the first paint: the stored choice, otherwise simple on phones and for reduced motion.
  - Simple view turns off WebGL and motion and lays the showroom flat. An "At a glance" block (role, base, languages, stack, timeline, résumé) sits right under the hero in both views.
- **Live previews.** AURA, TERRA and Discover Siargao all send `frame-ancestors 'none'` (TERRA and AURA also send `X-Frame-Options: DENY`), so they cannot be embedded.
  - Instead, each shows a still, and on request a short recording of the real site (`public-v6/clips/`, recorded 21 Dec 2026; TERRA's is sped up 15×, and the label says so). The name opens the live site.
  - To embed the live sites later, allow `frame-ancestors https://edrian.dev` on those three projects. That is a change to their own deployments, which I have not made.

**Borrowed techniques, not designs.** I took ideas from the ten reference sites, not their artwork, layouts or code:

| Reference | Technique used |
| --- | --- |
| Bruno Simon | Play first |
| Lusion | Cinematic camera |
| Maxime Heckel | One shader-lit colour field and a grid |
| David Heckhoff, JReyes MC | In-scene hints and a floating pill navigation |
| Samsy, Henry Heffernan, Jesse Zhou, Jordan Breton, Luca Nardi | Not studied: these sites did not finish loading in the headless capture |

**Budgets, measured locally:**

| Measure | Result | Budget |
| --- | --- | --- |
| Critical JS | 117 KB gzip (the 3D world loads after first paint) | 170 KB |
| Initial mobile transfer | 616 KB, including the portrait and poster | 1 MB |

**Tests:** 51 unit tests, and 149 Playwright tests passing across Chromium, Firefox and WebKit, with 3 skipped as before. The fold-cleanup test is slow when the GPU is emulated in software, so it now has a longer timeout.

**Trade-off to note:** the earlier V6 brief asked for no portrait hero, no immersive/classic toggle and a light palette. This direction deliberately reverses those three points on request. The particles, orange palette, condensed type and the old site's code are still not used.

## Run it

Use Node 24 to match Cloudflare Pages (this pass ran on Node 22.23).

```bash
npm ci
npm run dev            # http://localhost:5173 (client-only dev server)
npm run build          # typecheck, client build, SSR build, prerender to dist/
node scripts/serve.mjs # serves dist/ at http://127.0.0.1:4173 the way Pages does (308 slash, /v4 redirect, 404.html)
npm run lint
npm test               # Vitest: 49 tests
npx playwright install chromium firefox webkit   # once
npm run e2e            # Playwright: Chromium, Firefox, WebKit
```

Maintenance scripts, run by hand:

- `npm run media` (`python3 scripts/v6/media.py`, needs Pillow with AVIF): re-encodes the media allowlist into `public-v6/media` and rewrites `src/v6/content/media.json`, which records each file's dimensions and **real byte size**.
- `node scripts/v6/assets.mjs`, with the preview server running: social images, favicons, and the reference capture of the wide booking layout.
- `node scripts/v6/capture-ongoing.mjs media-src/ongoing`: fresh stills of TERRA, Discover Siargao and AURA.

## What changed

| Area | Before (V5 on `edrian-domain`) | V6 |
| --- | --- | --- |
| Entry point | `src/main.tsx`, `src/entry-server.tsx` | `src/v6/main.tsx`, `src/v6/entry-server.tsx` (`index.html` points here) |
| Static files | `public/` (old textures, lab stills, posters, favicon) | `public-v6/` only (`vite.config.ts` `publicDir`). `public/` is untouched but no longer shipped |
| Fonts | Big Shoulders, Inter, JetBrains Mono, Space Grotesk | Manrope and Newsreader (OFL), instanced and subset in `src/v6/fonts/`, 112 KB in total. Only Manrope (20 KB) is preloaded |
| 3D | R3F scenes, particles, spatial gallery | One lazy Three.js module, only in the Lab fold study (`src/v6/lab/fold3d.ts`, 129 KB gz, loaded on scroll) |
| Tests | `e2e/site.spec.ts` (V5 design) | `e2e/v6.spec.ts`. The old spec is kept as `e2e/legacy-v5.spec.ts.txt` and is not run |

- **Old source:** the V5 source in `src/` is kept as is. `tsconfig`, ESLint and Vitest now cover only `src/v6`.
- **Content source:** V6 reads the plain records in `src/data/projects.ts` and `src/data/site.ts` through one adapter, `src/v6/content/studies.ts`. That adapter adds needs, stories, comparison rows and captions.

### Routes

All prerendered, with canonical tags and social images:

- `/`, `/work/`, `/about/`, `/playground/` and `/contact/`.
- The 15 study pages under `/work/<slug>/`.
- `404.html`, `sitemap.xml` and `robots.txt`.

Redirects and legacy links:

- `/v4/*` still redirects through `_redirects`.
- **Old home anchors:** `#engineer`, `#journey`, `#systems`, `#capabilities` and `#lab` forward to their new pages. `#work`, `#contact` and `#ongoing-projects` still exist on the home page.
- **Old Lab hashes** (`#particles` and the rest): the Lab shows a note that the experiment was retired with the old design.

## The new interaction logic

### Resize instrument (`src/v6/exhibit/ResizeFrame.tsx`)

**Input**
- The grip is a `role="slider"`. Pointer drag tracks the pointer one to one, with pointer capture.
- Keys: Arrow (8px), Shift+Arrow or Page Up/Down (10%), Home and End. Escape cancels a drag.
- Cancel and lost capture are both handled.

**Rendering**
- The width is written to a CSS variable at most once per frame; React does not re-render while dragging.
- On release, the last pointer position is applied even if its frame has not painted yet. That bug was found by the WebKit tests and fixed.
- On release, the frame snaps only if it lands within 12px of a preset.
- Layout is decided by **container queries** inside the frame. The tier is measured from the frame's real content width with a ResizeObserver.

**Change note**
- The note is written from the actual layout (where the summary sits after the change) and the current state, for example: "The summary moved below the rooms. Your 3 guests, 2 nights and Garden Loft stayed selected."
- Pointer drags announce once, 450ms after the movement settles.

**Page stability**
- While the width is changing, the stage only grows in height, so the content below does not jump.

**Phones**
- Compact and Roomy are both live layouts.
- Wide does not fit, so its button opens a labelled reference capture of that layout instead.

### Booking study (`src/v6/lib/booking.ts`)

- **Sample data:** three fictitious stays and a March 2027 sample calendar.
- **Arithmetic:** integer centavos throughout. The 5% sample fee is rounded half up with integers only.
- **Business rule:** the Garden Loft and Tide House charge one rate for up to 4 and 6 guests, so the total does not rise with every guest.
- **Validation:** guests, nights, minimum stay and dates. Typed values are kept while an error shows.

### The other two studies

**AlagaMind** shows a labelled pseudo-localization test, *not* a translation:
- No approved AlagaMind Tagalog or Cebuano strings were available.
- The +22% and +70% factors come from Hillsbrook Farm's shipped Bisaya and Filipino strings: 252 each, about 22% longer on average, and a 90th percentile of 1.63× (Bisaya) and 1.70× (Filipino).
- The selected tab and the reminder choice survive every switch.

**Hillsbrook** offers a rich or a light layout:
- The step you are on is shared by both layouts.
- In the light layout a picture loads only on request.
- The byte counts shown come from `media.json`.

### Archive and comparison (`src/v6/lib/archive.ts`, `components/Archive.tsx`)

- **Filters:** filters and counts come from one dataset. The query parameters are `need`, `tech` and `compare=a,b`.
- **Preview:** on desktop, a stable preview follows hover or focus. On touch, each row has a Preview button.
- **Adding to the comparison:**
  - Compare buttons on every row.
  - Desktop mouse users can also drag the preview print onto the tray.
  - When two are already chosen, a third offers an explicit "Replace" choice.
- **Tray and table:** Swap, Remove, Close and Copy link. On phones the comparison table stacks the two answers under each heading.
- **Returning:** a shared comparison link opens scrolled to the comparison. "Back to work" on a study page returns to the filtered archive through history, restoring scroll and focus.

### Navigation

- Client-side history, with scroll and focus restored on Back and Forward.
- Where the browser supports view transitions and motion is allowed, the clicked print becomes the study's opening image (420ms). Every link is a normal link.

### Lab

- **Type fit:** the characters-per-line figure is measured with DOM Ranges.
- **Fold study:** a bent plane with a fixed spine, continuous UVs and a crease shadow. It renders on demand only and is cleaned up when you leave the page. A slider and a Show reverse button do the same as dragging, and there is a flat fallback without WebGL.
- **Focus order:** shows where the focused control sits in the Tab sequence.
- **Material proof:** a light-direction study of the cobalt grip.

## The eleven references, as used

I worked from the principles in the brief's table. I did not browse or copy the reference sites, and none of their layouts, art or code is in the build.

| Reference | Where it shows up in V6 |
| --- | --- |
| Bruno Simon: learn by doing | The first thing on the page is a working booking form you can resize |
| Dennis Snellenberg: editorial timing | A quiet header, and one decisive image transition from a print to its study |
| Tomasz Szmajda: flat to spatial | The frame has a physical edge, a footprint of its full width and a settled resting position |
| Katia Smet: a generative language | Every study cover is composed from its slug, its image ratio and the palette (`components/Cover.tsx`) |
| Niccolò Miranda: type as composition | One full-width nameplate against small serif captions |
| Geoffrey Heckmann: procedural material | The cobalt grip's bevel, ridges and contact shadow, and the Lab material proof |
| Carter Ogunsola: physical browsing | Drag a print onto the comparison tray; buttons do the same |
| Jesper Landberg: image-led transitions | View transition from the archive print to the case-study hero |
| Rauno Freiberg: interaction detail | Escape cancels a drag, lost capture is handled, the release settles, and a snap applies only within 12px |
| Brittany Chiang: legible evidence | Status, credit, place and stack on every study, with direct links to the live site and the code |
| Vadim Carazan: curated breadth | Three studies in depth, then a compact archive of all fifteen |

## Migration allowlist (what crossed the boundary)

- **Content:**
  - Name, the role line (from the brief), biography, timeline, languages and contact destinations, verified against `Edrian_Sangco_CV.pdf` (Dec 2026) and the live edrian.dev.
  - All 15 study records, the 6 repositories, and the 3 in-progress sites, described from each site's own title and meta description, read 21 Dec 2026.
- **Media**, encoded by `scripts/v6/media.py` from:
  - The existing authentic screenshots: 6 featured, 6 AlagaMind screens and 10 client sites.
  - `public/images/edrian.jpg`, the original portrait, resized only.
  - Five Hillsbrook Farm stills from the `edrianqt/hillsbrook-farm` repository: 2 photographs and 3 stills of the site's own 3D scene, captioned as such.
  - Fresh captures of TERRA, Discover Siargao and AURA.
  - A capture of V6's own booking study.
- **Résumé:** `documents/Edrian_Nathaniel_Resume.pdf`. It is identical to the file already published, which is the current CV.
- **Not carried over:**
  - Every `*-tex.webp`, `core-poster.webp`, the `lab/*.webp` stills, `portfolio-preview.png` and the old favicon.
  - The cut-out portraits on black backgrounds.
  - All V5 components, styles, motion hooks and fonts.

## Legacy audit of the production build (`dist/`)

- **Shipped files:** apart from HTML, `media/` and `og/`, `dist/` contains:
  - 2 JS chunks and 1 CSS file.
  - 4 V6 fonts.
  - `favicon.svg`, `favicon-32.png` and `apple-touch-icon.png`.
  - The résumé, `_headers`, `_redirects`, `robots.txt` and `sitemap.xml`.
- **String scan:** zero hits in `dist/` for `lenis`, `@react-three`, `ParticlePortrait`, `SpatialGallery`, `EngineeringCore`, `SystemStack`, `CameraRig`, `Big Shoulders` / `big-shoulders`, `Space Grotesk`, `JetBrains`, `Inter Variable`, `core-poster`, `-tex.webp`, `portfolio-preview`, `Immersive` and `orbit`.
- **Three.js:** `WebGLRenderer` appears only in the lazy `fold3d` chunk, which `index.html` does not reference.
- **Grayscale comparison** (`screens/grayscale-1440.png`, `screens/grayscale-390.png`):

  | | Previous site | V6 |
  | --- | --- | --- |
  | Field | Black | Light |
  | Name | Stacked, condensed all-caps | One-line, mixed case |
  | Opening image | Portrait hero with particles | A working interface |

  On phones the V6 name stays on one line and is sized to the content box, so the old two-line stacked silhouette does not return.
- **Dependencies:** `package.json` still lists V5 runtime dependencies (`@react-three/fiber`, `lenis` and the four old `@fontsource` packages). They are **not** in the bundle. Removing them is safe once you approve retiring the V5 source; I left them so the old code stays buildable.

## Contrast (computed, WCAG 2 formula)

| Pair | Ratio |
| --- | --- |
| Ink #18212A on chalk #F7F7F2 | 15.2:1 |
| Secondary #47515E on chalk / on table #ECEDE6 | 7.5:1 / 6.8:1 |
| Meta #5E6874 on chalk / on table | 5.3:1 / 4.8:1 |
| Cobalt #2345D8 on chalk / on table | 6.7:1 / 6.1:1 |
| White on cobalt (buttons) | 7.2:1 |
| Control borders #6B7482 on white / on table | 4.7:1 / 4.0:1 (3:1 required) |
| Error #A3261B on white | 7.4:1 |

Aluminum #BCC3CE (1.65:1) is used only for decorative rules, the ruler baseline and the dashed footprint, never for text or the only boundary of a control.

## Test results (this pass, local)

| Check | Result |
| --- | --- |
| `tsc --noEmit` (strict) | pass |
| `eslint .` | pass |
| Vitest | 49 / 49 |
| Playwright (Chromium, Firefox, WebKit) | 144 passed, 3 skipped, 0 failed |

The suite covers:

- The three-guest resize sequence, done separately with pointer, keyboard and touch.
- Validation, and the itemised calculation.
- State kept across studies and across the language and layout switches.
- Filters, comparison, replacement, swap, the shared link and Back.
- Every route, loaded directly and refreshed; slash and `/v4` redirects; the 404 status.
- Contact prefill and validation.
- No JavaScript, reduced motion, no WebGL, and blocked storage.
- No horizontal overflow at 320px.
- axe (WCAG 2.0, 2.1 and 2.2 A and AA rules): no serious or critical issues on 8 pages.
- The performance budgets (below).
- Fold cleanup.

The three skipped tests:

- The mobile transfer budget runs on Chromium only, so it is skipped on Firefox and WebKit.
- The fold-cleanup test needs WebGL, which headless Firefox does not provide. Firefox correctly showed the flat fallback instead.

**Local diagnostics, not field data:**

| Measure | Result | Budget |
| --- | --- | --- |
| Critical JS | 113.9 KB gzip | 170 KB |
| Initial mobile transfer, home page at 390×844, DPR 3 | 348 KB | 1 MB |

No LCP, INP or CLS field values exist yet; they need real visitors (Cloudflare Web Analytics or CrUX) after release.

## Not done, by design or for later

- **Frame-rate monitoring:** there is no live dropped-frame monitor. The site has no continuous animation loop: the resize writes once per frame only while you drag, and the fold renders only when it changes. A real-device frame-rate check is still owed.
- **Exploratory first frames:** the two static studies are in `design/v6-first-frame/` (screenshots in `screens/first-frame-*`). They are outside the build.

## Not verified

- **Physical devices:** no real phones were tested, and no in-app browsers (Messenger, Facebook). Firefox ran without WebGL in headless mode; real GPUs are untested. Please test on a midrange Android phone and an iPhone before release.
- **alagamind.app:** it could not be reached from this environment (the proxy returned 502). The link is kept, and the status reads "Team thesis project". Please confirm the site is up.
- **Bot-protected sites:** bhhs.com and renuehealth.com answer automated requests with 403 (Cloudflare bot checks), so their live status was not re-checked here.
- **Client role wording:** `docs/CONTENT_INVENTORY.md` notes that the role wording for the client sites "is for Edrian to confirm". V6 shows the same wording the live site shows today.
- **Agency attribution:** "Built through Web Hive PH" appears only where the CV or the records say so (SiargaoHotels, Post Meridiem, Vanna Vans). The other client sites say "Client website".
- **Mail draft:** the mailto draft was not opened in a real mail client, and no messages were sent.

## Add a project

1. Add the record to `src/data/projects.ts`, in the same shape as the others.
2. In `src/v6/content/studies.ts`:
   - Add an entry to `EXTRA` with `needs`, `credit` and `media` (name, alt and caption). Add `story` and `compare` only if you have evidence for them.
   - Add the slug to `ORDER`.
3. Put the screenshot in `public/images/…` (or `media-src/`), add it to `ALLOW` in `scripts/v6/media.py`, and run `npm run media`.
4. Run `node scripts/v6/assets.mjs` with the preview running, for the social image.
5. Run `npm test`. The content tests fail if media is missing, if credits are empty, or if banned claims appear.

The route, prerender and sitemap pick the new study up automatically. Update the slug list in `src/v6/tests/content.test.ts` and `e2e/v6.spec.ts`.

## Change the featured demo

- **Which study opens first:** `DEMOS` in `src/v6/exhibit/Exhibit.tsx` sets the order. The first entry opens by default, and `/?study=<slug>` opens a specific one.
- **Which projects are flagships:** set `flagship: true` and `demo` in `EXTRA`. A test expects exactly three.
- **New demo component:** give it a container query on its own wrapper and add its tiers to `DEMOS`. The tier-threshold test checks that the TypeScript tiers match the CSS.
