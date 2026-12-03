# Design direction: Engineer in Motion

## Idea

The site is a machine you walk through. It opens on **the Engineering Core**, a procedural object made of a living centre, a shell of armour plates, three orbital rings and a lattice of network nodes with data travelling between them. Scrolling takes the camera out of the core, past Edrian's real work hung on frames along a curved path, then down through a stack of software layers, and back to the core at the end, where the plates settle into place. Opening and closing are the same object: unassembled, then resolved.

## Audience

Recruiters and engineering leads (want credibility, stack, verifiable work, a résumé in one click), and small-business clients (want proof the sites are live and that he can be reached).

## Palette

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#08090C` | page |
| `--bg-2` | `#101217` | bands, inputs |
| `--surface` | `#161C24` | dialogs, selected rows |
| `--ink` | `#F5F5F1` | text |
| `--ink-2` | `#92979F` | secondary text (7.0:1 on `--bg`) |
| `--line` | `#252A32` | rules |
| `--lime` | `#BAFF66` | one signal at a time: the active element, the data in transit, focus rings |

Lime appears on what is *live or active*: the pulse on a data path, the selected layer, the current project index, focus. Nothing else is coloured.

## Type

- **Space Grotesk Variable** (display): engineered, slightly mechanical forms; set tight and large.
- **Inter Variable** (text): readable at every size.
- **JetBrains Mono Variable** (metadata): coordinates, indices, stack lists, timestamps.

All three are SIL Open Font License, self-hosted as WOFF2 through Fontsource.

## Layout

Twelve-column grid (`--cols`), fluid gutters, chapters numbered `01`–`08` in mono at the left edge like drawing sheets. Asymmetric: headings start in column 1, body copy in columns 7–12. Rules instead of boxes; no rounded cards. The 3D canvas sits behind the document; text always has its own clear column.

## Motion

One easing family (`expo.out` for entrances, critically damped springs in 3D). Text is visible without JavaScript; reveals only translate and fade elements that are already readable. Reduced motion: no camera flight, no reveals, a still frame of the core.

## What we deliberately avoid

Purple/blue gradients, glass panels, glowing buttons, stat counters that start at zero, skill bars, testimonial cards, stock imagery, decorative icons.
