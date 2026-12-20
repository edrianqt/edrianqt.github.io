# edrian.dev V6

Edrian Nathaniel's portfolio, rebuilt from a blank visual canvas: a daylight studio with working studies at its centre. The home page opens on a resizable SiargaoHotels booking interface, followed by AlagaMind and Hillsbrook Farm studies, a filterable archive of fifteen studies with a two-project comparison, an About page, a Lab and a contact composer.

Use Node 24. `npm ci`, then `npm run dev`. `npm run build` typechecks, builds and prerenders every route to `dist/`; `node scripts/serve.mjs` serves it at http://127.0.0.1:4173. `npm run lint`, `npm test` (Vitest) and `npm run e2e` (Playwright, Chromium/Firefox/WebKit) are the checks.

The V6 code lives in `src/v6/`, its static files in `public-v6/`. Content comes from the plain records in `src/data/` through `src/v6/content/studies.ts`. See `docs/v6/HANDOFF.md` for the architecture, the media allowlist, the legacy audit, test results and how to add a project.

---

## Previous version (V4/V5, kept for reference)

Edrian Nathaniel Sangco’s portfolio pairs the Engineering Core with an editorial homepage, three project presentations and sixteen individually addressable case studies.

Use Node 24 and run npm ci, then npm run dev. The local homepage is at /v4/. Run npm test and npm run lint before npm run build. The production site is generated in dist. Run node scripts/serve.mjs to serve the production files on port 4173.

The typed project records live in src/data. The homepage sections, case study and Playground reuse these records. The root-level design, architecture, performance and QA reports describe V4. Historical documents under docs describe the V3 foundation.

See DEPLOYMENT_GUIDE.md for the GitHub Pages release process.
