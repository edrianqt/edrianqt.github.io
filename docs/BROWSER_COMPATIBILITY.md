# Browser compatibility

## Tested automatically (Playwright, Chromium 159 headless, SwiftShader WebGL)

26 end-to-end tests in `e2e/site.spec.ts`, all passing on the final build:

- Home at 360, 390, 430, 768, 1024, 1366, 1440, 1920 and 2560 px: no horizontal overflow, every chapter present, no console errors after scrolling the full page
- Deep link + refresh for all 6 case studies (HTML contains the content before JavaScript)
- Back and forward from a case study restore the home scroll position (±40 px); "← All work" does the same
- Skip link and keyboard focus
- No WebGL → static poster, list view, no canvas
- `prefers-reduced-motion: reduce` → 3D off, all content present
- WebGL context loss → static poster after 3 s, with the reason shown in the footer
- Missing project textures → gallery still works (placeholder grid in the shader)
- Height-only viewport changes (mobile toolbar collapse/expand) do not move `scrollY`
- Résumé PDF and every internal link return 200
- Playground: one experiment canvas at a time; pause, reset and switching all five experiments without errors
- Title, description, canonical and Open Graph image on every route; sitemap

## Not tested (no physical devices in this environment)

| Browser | Status |
| --- | --- |
| iOS Safari | **Not tested** |
| Android Chrome | **Not tested** (Chromium engine covered above) |
| Facebook in-app browser | **Not tested** |
| Messenger in-app browser | **Not tested** |
| Instagram in-app browser | **Not tested** |
| Desktop Edge | **Not tested** (Chromium engine covered) |
| Desktop Firefox | **Not tested** |
| Safari on macOS | **Not tested** |

## Why in-app browsers should not jump (design, not yet device-verified)

1. Native scrolling only. No smooth-scroll library, no wheel/touch interception, pinch zoom allowed.
2. Sticky gallery track sized in `svh`, which does not change when toolbars collapse.
3. `lib/scroll.ts` ignores height-only resizes when caching section offsets; only width or document-height changes re-measure.
4. GSAP `ScrollTrigger.config({ ignoreMobileResize: true })`, refresh only on `load` and visibility change.
5. The only programmatic scrolls are one `scrollTo` per explicit click (project ticks, prev/next) and one restore on Back.
6. `history.scrollRestoration = 'manual'` so the browser and the app never both restore.
7. No content above the fold changes height after load (CLS 0 measured).

## Manual test procedure (5 minutes per browser)

1. Send `https://edrianqt.github.io/v3/` to yourself in Messenger. Open it inside Messenger.
2. Scroll slowly from the top to the contact form, then fling quickly back up. **Pass:** no jumps, no snapping back.
3. In Selected work, scroll so the toolbar collapses and expands several times. **Pass:** project title does not flicker between projects; page does not jump.
4. Tap "Open case study", then the system Back. **Pass:** you return to the same project.
5. Rotate the phone to landscape and back. **Pass:** the frame re-centres, no horizontal scroll.
6. Footer → Graphics → Off. **Pass:** the 3D disappears, all content remains.
7. Repeat in Facebook, Instagram, iOS Safari, Android Chrome.

Record results in QA_REPORT.md.
