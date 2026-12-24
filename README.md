# Edrian Nathaniel · Afterlight V7

**[Open the live site](https://edrian.dev/)**

![The opening of the site](https://edrian.dev/share/edrian.jpg)

The portfolio of Edrian Nathaniel, a creative frontend and full-stack developer in the Philippines. It is a static site: TypeScript and React write the HTML at build time, and hand-written WebGL 2 draws the scenes. There is no server, tracker or remote font.

To run it on Windows, build once and double-click START-PREVIEW.cmd, or use the commands below. It needs Node. The pages use root-relative links, so opening an HTML file from Explorer will not work.

## Take a first look

Move the pointer through the opening and watch the trail follow it. Drag the E to rotate it and click to separate its facets. Open Inspect the craft to change the surface or twist. Reset returns to the initial view. Sound starts off. Scroll to fly into the featured projects. Use the Work link for the full index. The case images open at a larger size. About carries Edrian’s original portrait.

## Build and verify

Use Node 24 and npm. The build was verified on Windows using Node 24.22.1. In PowerShell use npm.cmd if the script execution policy blocks npm.ps1.

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npm run preview
```

The last command binds 127.0.0.1:4177. Use another terminal for these checks.

```sh
npx playwright install chromium firefox webkit
npm run e2e
npm run motion
npm run voyage
npm run story
npm run scroll
node tests/touch.mjs
node tests/journey.mjs
npm run scan
npm run profile
npm audit
```

PORT sets the server port. BASE sets the test origin. CHROME_PATH can select an installed Chromium executable. Set RECORD=1 in the environment before running the motion suite to refresh the walkthrough. The suites write screenshots and measurements to docs/evidence, which stays out of the repository. npm run dev builds once and serves dist. Rerun npm run build after edits and refresh. There is no backend or external submission service. The email form validates locally and offers a mailto draft and a copy fallback.

## Architecture and maintenance

React components in src/pages.tsx, src/ui.tsx and src/exhibit.tsx generate semantic HTML at build time. Vite compiles the small browser module separately. Browser behavior uses scoped DOM listeners in src/client.ts, src/gallery.ts, src/atmosphere.ts and src/projection.ts and the optional WebGL 2 renderer under src/scene. There is no React hydration bundle, animation framework, remote font, external model or production API call. The only outside script is Cloudflare Web Analytics, which Cloudflare adds on edrian.dev. Static files and standard links handle reloads and browser history. The source-only Vite SSR build stays out of dist.

- Add a project in src/work.ts with a unique slug, two related slugs, role, credit, date or blank period, evidence, availability and feature order. Use 0 for an ordinary study and feature positions 1 to 6 in display order for Selected Work. Store the optional interface detail heading and text together on that record. On reordering, update the expected list in tests/site.test.mjs and tests/qa.mjs. Add approved screenshots under public/images as slug-640.webp and slug-1440.webp, ideally 8:5, and log the source and rights. The larger historical captures preserve their original 1200 px width. Cards, filters, case pages, menu count, contact context, migration inventory, sitemap and share cards derive from the record. Review responsive screenshots and the share image for long titles.
- Update profile facts, services, capabilities, topics, ongoing projects and the email in src/content.ts. Phone and SMS links live in Contact in src/pages.tsx. Social links are in src/ui.tsx. Replace the verified PDF under public/documents only with an approved file. Update its digest in tools/verify.mjs, the source record and aliases if necessary.
- Edit the opening geometry, pigments, dust and trails in src/scene/flight.ts. Camera timing, lights, pointer sampling, quality and pause live in src/scene/controller.ts. Edit the Lab metal study in src/scene/iris.ts. The 27 sheets share one indexed instanced draw. The pleat study uses a UV grid in src/scene/mesh.ts. The slit uses a full-screen triangle. The two study shaders live in src/scene/shaders.ts. Update study notes in src/content.ts and controls in src/exhibit.tsx. After geometry, defaults or material changes, run npm run posters, inspect the stills, rebuild and repeat the graphics tests. Keep preset values aligned between tools/posters.mjs and src/scene/controller.ts.
- Graphics settings are in the header sliders button. Auto starts software renderers in Low and can downshift other devices after sustained slow frames. Low limits resolution and mesh complexity. Static uses three representative renders per study. OS reduced motion takes precedence. The selected mode is stored as afterlight where localStorage works. On phones the scene starts by itself just after loading, except with data saving on, a slow connection or little memory. There a still shows first and the renderer loads on the first touch or scroll. On larger screens the renderer follows poster paint. The Lab creates one additional preview canvas on demand for hover. The opening animates continuously until paused or out of view. On slower devices it reduces idle updates. The renderer releases resources on page exit, allows one browser context restoration and keeps the still if graphics fail. No automatic page reload.
- Caching is in public/_headers. Fonts are kept for a year, so give a changed font a new file name. Pictures and clips are kept for a day.
- The pictures shown when a page is shared live in public/share. Run npm run cards after changing a project's title, screenshot or colours, and npm run thumbs after changing a screenshot. Each project's two light colours are `tones` in src/work.ts.
- The words over the astronaut's flight are `story` in src/content.ts, with the stretch of the flight each one covers. Nearby lights fade and walls smear as the flight speeds up (`pace` in src/scene/voyage.ts), so nothing flashes more than three times a second.
- Build output verification lives in tools/verify.mjs. It checks expected files, local asset paths, canonical tags, sitemap entries, the approved PDF hash, presentation exclusions and size budgets.

## Animation and graphics

Open [Selected Work](https://edrian.dev/#feature-1) and click or tap the image itself. Scroll, swipe, press Escape or choose Close to return to the same place. Read case study opens the full page. The animated preview uses the case URL so reload and copied links also lead to the full study. Reduced motion and Static use direct links.

Edit the camera stops in src/scene/journey.ts, the orbit in src/carousel.ts and the reversible project animation in src/screening.ts. The radial shader in src/refraction.ts uses the current video frame on hover. It uses a still and the panel title on first tap. Keep the title and category in src/work.ts. The six local WebM reels in public/reels are silent recordings of the actual public sites. Each has an .mp4 copy for Apple devices, whose browsers need partial downloads that Cloudflare Pages does not offer; `src/reels.ts` hands them the whole file instead. When replacing a clip, match the project slug and make the copy with `ffmpeg -i clip.webm -an -c:v libx264 -crf 23 -pix_fmt yuv420p -movflags +faststart clip.mp4`. Keep the 8:5 crop and use a short seamless loop. The inline player in src/reels.ts moves into the viewer on click. On touch, tap to play. Reduced motion and Static skip the statement and the passage and use the normal project links.

The lower sections use src/chapters.ts and src/chapters.css. Edit the analytic curves and materials in src/scene/forge.ts. Run node tools/forms.mjs to regenerate the four sculpture stills and the astronaut still before rebuilding. Use npm run posters for the opening and the three Lab studies. The service models have Spin buttons. Use the numbers beside In development or Experience to choose an item. A skill selection changes the knot in Capabilities.

## Statement, passage and astronaut

- `src/scene/verse.ts` draws the large statement after the opening. The visible opening already carries the same sentence as text, so the canvas copy is hidden from assistive technology. The glass rod is part of `src/scene/finish.ts`, the last pass on capable desktops: bloom, a blur that grows with speed, and the wake behind the pointer. A slow graphics card loses this pass first and geometry detail second. The scene is drawn at the screen's own resolution, up to 3840 pixels wide; `budget()` in `src/scene/flight.ts` times the graphics card and draws a little smaller, then sharpens, when it falls behind. `src/scene/pace.ts` decides on the larger steps from a steadily slow second and ignores short hitches.
- `src/scene/voyage.ts` is the flight between Services and Contact, in seven parts: a portrait in a window, giant words, an empty void, a shaft that builds itself, a twisting dive, a burst of light and a hall that shows the six project pictures. `stage()` sets the pacing, `PATH` holds the positions and poses of the figure, and the bars and beams are built once as instances. Section lengths are `#statement` and `#passage` in `src/screening.css`.
- `src/scene/astronaut.ts` poses, lights and shades the figure. He is original work: `tools/astronaut` sculpts him from code, settles the suit with Blender's cloth solver and packs the result into `src/scene/astronaut.bin` (about 375 KB, downloaded only near the passage). To rebuild him:

```sh
pip install bpy numpy scipy scikit-image fast-simplification meshoptimizer
cd tools/astronaut
python suit.py /tmp/cloth.npz
RAYS=110 python build.py /tmp/cloth.npz ../../src/scene
cd ../.. && node tools/forms.mjs
```

- `src/figure.ts` handles dragging, spinning and waving. On the home page the flight draws him; on other pages `src/scene/forge.ts` does. If the model cannot load, or its download stalls twice for five seconds, the page keeps his still and closes the passage.
- `src/glide.ts` spreads wheel steps over a few frames on mouse devices. Scrolling itself stays native. `src/cipher.ts` resolves small capitals when they arrive or are pointed at.

## V7 deployment and rollback

Push to `edrian-domain` to deploy [edrian.dev](https://edrian.dev/). Cloudflare Pages builds that branch itself in the `edrian-dev` project (`npm ci && npm run build`, output `dist`, Node 24). To go back, restore the previous deployment there and revert the merge.

Push to `codex/edrian-portfolio-v7` to deploy the older address, https://edrian-portfolio.pages.dev. GitHub Actions installs dependencies with Node 24, builds the static site and runs the tests before uploading dist. Check the Deploy V7 portfolio run for the result.

The edrian-portfolio-v7 GitHub environment supplies CLOUDFLARE_ACCOUNT_ID and the encrypted CLOUDFLARE_API_TOKEN. Wrangler targets the main production slot of the separate edrian-portfolio Pages project. The GitHub main branch and edrian.dev are independent.

For rollback, restore a known-good deployment in Cloudflare Pages and revert the regression on the V7 branch before the next push.
