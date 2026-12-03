# Accessibility audit

Target: WCAG 2.2 AA. Automated: Lighthouse/axe 100 on home, a case study and the playground (mobile and desktop presets). Manual review by the build agent; no screen-reader session on a real device yet.

| Requirement | Implementation |
| --- | --- |
| Semantic structure | one `h1` per route (unit-tested), chapters are `section` with `aria-labelledby`, lists for lists, `dl` for metadata |
| Skip link | first focusable element, jumps to `main` (e2e-tested) |
| Keyboard | every 3D interaction has a button: project ticks and prev/next, layer buttons, technology buttons, experiment tabs; arrow keys move between projects |
| Focus | 2 px lime outline, offset 3 px, on all focusable elements |
| Contrast | `--ink-2` #92979F on #08090C ≈ 7:1; lime #BAFF66 on #08090C ≈ 16:1; dark text on lime buttons ≈ 16:1 |
| 3D content | canvas is `aria-hidden`; everything it shows exists as HTML (project list, architecture layers, technologies, contact) |
| Motion | `prefers-reduced-motion` turns the 3D off, disables reveals and CSS animation; manual Graphics: Off in the footer |
| Dialogs | mobile menu is `role=dialog`, `aria-modal`, Escape closes, focus returns to the Menu button |
| Live regions | selected layer, selected technology and form status announce politely |
| Forms | visible labels, inline error messages, honeypot hidden from assistive tech |
| Images | descriptive alt for screenshots and portrait; decorative images `alt=""` |
| Zoom | viewport allows pinch zoom; layout reflows to 320 px |
| Target size | ≥ 24 px everywhere (axe `target-size` passing) |

Known gaps: no manual VoiceOver/TalkBack pass yet; the constellation's spatial arrangement is visual only (the same data is available as the list under "Show every technology as a list").
