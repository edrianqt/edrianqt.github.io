# Research

Phase 0 findings, 3 December 2026. Everything below was read from the sites themselves. Where a site could not be read in full, the limitation is stated.

## Access limits

- The web reader returns page text and metadata, not rendered motion, CSS or WebGL. Motion and 3D behaviour are inferred from copy and markup, and marked as inferred.
- **blacklead.studio/works** returned metadata only (no body). Design notes for it are limited to what the metadata shows. Documented, not guessed.
- **github.com/edrianqt** profile page is not reachable from this environment. Repositories were listed through the session's GitHub connection and the public ones were cloned and read directly.

## Reference 01: vadimcarazan.com (primary spatial reference)

- Hero states name, role and city, then "Scroll to fly through the work". Scrolling drives a camera through the work (inferred from copy).
- Selecting a project makes the flight "take you straight to it": selection moves the camera rather than opening a page first.
- The full archive is ordered by date, so the flight doubles as a chronology.
- Content panels (About, Contact) open as overlays with Close controls, and contact is deep-linkable with a URL parameter.
- Near-black theme colour `#0a0a0b`. Served through Cloudflare.

**Takeaways used:** scroll is the camera; selection = camera move + then detail; immersive and conventional content are both one click away; every state is linkable.

## Reference 02: blacklead.studio/works

- Only metadata was readable: responsive viewport, white theme colour, full Open Graph/Twitter cards with a 1200×630 image, `index,follow`.

**Takeaways used:** complete social-share metadata per page. No visual claims are drawn from this reference.

## Reference 03: phenomenonstudio.com

- Hero with two CTAs (primary "Let's talk", secondary "View our cases").
- "Proof, not portfolio": each case card pairs tags, one large outcome metric and a short caption, then links to a full case study.
- Featured cases list category, client, stack, timeline and three bulleted results.
- Services grouped into stages, each with a one-line benefit.
- Closing full-width CTA; footer has a copy-to-clipboard email.

**Takeaways used:** case studies framed as problem → work → outcome; a consistent metadata row (category, stack, status, year); a copyable email. **Not used:** client counts, revenue figures, review scores and awards, because Edrian has no verified equivalents and inventing them is forbidden.

## Reference 04: nathanaellarida.com

- Hero: greeting, "Based in the Philippines", role, name as the main heading, one-line positioning, studio portrait.
- Six selected works with screenshot, title, discipline and year.
- Achievements shown as captioned event photos.
- Contact: one large heading with an italic emphasis word, email link, local time in Asia/Manila, GitHub and LinkedIn.
- Skip-to-content link and full metadata. Built on Next.js (image pipeline URLs).

**Takeaways used:** a Philippines-based engineer can lead with name + role + one honest sentence; local Manila time is a useful, human detail; a skip link. **Not used:** an achievements wall, because no verified certificates or awards were supplied.

## Reference 05: websitedesignlord.com

- A one-page WordPress + Elementor services site (verified by the generator tag). Hero video, stats with count-up placeholders, service sections, numbered approach cards, portfolio grid, testimonials, FAQ, CTA.
- **No 3D** on the page.

**Takeaways used:** a numbered process reads well. **Avoided:** stat placeholders that start at 0 (they read as empty without JavaScript), testimonial cards (none verified), stacked generic service cards.

## Edrian's existing work (primary content source)

See `CONTENT_INVENTORY.md` for the extracted facts and their sources.

## Interaction patterns adopted, in Edrian's own form

| Pattern | Source of the idea | How v3 does it differently |
| --- | --- | --- |
| Scroll-driven camera through work | Vadim Carazan | Camera follows a spline past real screenshots on display frames, with a list mode one click away |
| Case study as problem → work → outcome | Phenomenon | Outcomes are only what is verifiable (live URL, features shipped, tests in the repo), never invented metrics |
| Name-first personal hero, Manila clock | Larida | The hero object is an original procedural "Engineering Core", not a portrait |
| Copyable email | Phenomenon | Plus mailto and the existing FormSubmit inbox flow |

## Risks identified

1. **In-app browsers (Facebook, Messenger, Instagram)** resize the viewport when toolbars collapse. Mitigation: native scroll only, `svh` units for sticky tracks, `ScrollTrigger.config({ ignoreMobileResize: true })`, no JS that reads `innerHeight` to size layout, width-only resize handling.
2. **GPU variance.** Mitigation: a quality manager with measured frame time and hysteresis, plus a manual setting and a static fallback.
3. **Indexability of a WebGL site.** Mitigation: every route is prerendered to HTML at build time; the canvas is decoration over real content.
