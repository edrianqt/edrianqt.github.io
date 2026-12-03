# Progress

## Session 1 (3 December 2026): all phases

**Completed:** every phase in BUILD_PLAN.md; deployed to https://edrianqt.github.io/v3/.

**Key decisions**
- One repo, two branches (`v3-source` for code, `main/v3/` for the build), because a new repository could not be created from the session.
- Plain CSS with tokens instead of Tailwind; no drei, no post-processing; glow done in the core's shader.
- Real paths + build-time prerender instead of hash routing.
- 3D starts after load + idle and only on the home route.
- SOEMCO kept out of featured work (Edrian asked for it to be removed from the main site); it appears in the code archive only.
- Architecture chapter uses the SiargaoHotels Python rebuild because it is fully documented in a public repo.

**Test results:** typecheck, lint, 22 unit tests, 26 e2e tests, build: all pass. Lighthouse in PERFORMANCE_AUDIT.md.

**Outstanding**
1. Physical-device and in-app-browser testing (procedure in BROWSER_COMPATIBILITY.md).
2. Edrian to review case-study narrative text (process, challenges, lesson).
3. Optional: LinkedIn link once he shares a verified URL; certificates if he supplies them.
4. Optional: move `/v3/` to the root once approved.

**Next steps:** device QA pass; tune mobile 3D tier after real-device frame times.
