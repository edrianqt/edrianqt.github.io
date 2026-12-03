# QA report

Final build, 3 December 2026.

## Commands run

| Check | Command | Result |
| --- | --- | --- |
| TypeScript (strict) | `npm run typecheck` | pass, 0 errors |
| Lint | `npm run lint` | pass, 0 errors, 0 warnings |
| Unit + integration | `npm test` (Vitest) | 22 / 22 pass |
| End-to-end | `npm run e2e` (Playwright) | 26 / 26 pass |
| Production build | `npm run build` | pass; 8 routes prerendered, sitemap, robots |
| Lighthouse | see PERFORMANCE_AUDIT.md | a11y / BP / SEO 100 on all routes |

## Review passes

Reviews were done **sequentially by the lead agent**, not by three separate agents, to keep the build within one session. Each pass had its own checklist:

1. **Frontend & creative:** screenshots at 1440×900 and 390×844 of every chapter, case study and playground. Fixed: frames cut off at the right, core covering text on phones, constellation label overlap, missing page padding on case studies, previous gallery frame blocking the current one on phones, camera passing inside the core's rings.
2. **Architecture:** no per-frame React state, no per-frame allocations in the scene (one fixed in ShaderLab), resources disposed on unmount, one scroll reader, one animation owner per layer, no unused dependencies (drei removed).
3. **QA:** the e2e suite above, including context loss, missing textures, reduced motion, no WebGL, height-only resizes, back/forward.

## Outstanding

- Physical-device testing (iOS, Android, in-app browsers): **not tested**. Procedure in BROWSER_COMPATIBILITY.md.
- Home-page Lighthouse performance below 90 in this GPU-less environment.
- Case-study "Challenges", "Process" and "Lesson" text is written from documented features and should be read and corrected by Edrian before the site is promoted.
- The quote form uses the same FormSubmit inbox as the main site; its first message from the new `/v3/` page may require the usual FormSubmit confirmation email.
