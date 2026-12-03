# Content inventory

Every fact on the site traces to one of these sources:

- **[P]** the live portfolio, https://edrianqt.github.io/ (December 2026)
- **[R]** Edrian's developer résumé (Edrian_Sangco_Resume.pdf, shipped at `/v3/documents/`)
- **[G]** a public GitHub repository, read directly (README and source)
- **[L]** the live project website itself

## Identity

| Item | Value | Source |
| --- | --- | --- |
| Name | Edrian Nathaniel Sangco | P, R |
| Role | Full-stack developer / software developer | P, R |
| Location | Socorro, Surigao del Norte, Philippines | P, R |
| Email | edriansangco23@gmail.com | P, R |
| GitHub | https://github.com/edrianqt | P |
| Web Hive PH work | https://webhiveph.com/our-work/ | P |
| LinkedIn | **Not verified. Not included.** | — |
| Portrait | `img/edrian.jpg` (supplied by Edrian earlier) | P |
| Languages spoken | English, Tagalog, Cebuano | P |

## Experience and education

| Period | Role | Source |
| --- | --- | --- |
| 2022 – 2026 | Freelance Web Developer, Web Hive PH (dates updated by Edrian, 3 Dec 2026) | P, R |
| 2025 | SAP ABAP Developer Intern (OJT), Accenture Philippines, Accenture Training Academy, Cebu City. Material Master report for SAP MM: selection screens, validation, modular processing, SALV output, hotspot navigation to MM03, OO ABAP | R |
| 2022 – 2026 | BS Computer Science, University of Cebu. Coursework: DSA, OOP, database systems, software engineering | P, R |
| 2018 – 2020 | IT Support & Network Technician, Socorro | P, R |

**Certifications and awards:** none supplied or found. The site shows none.

## Skills (only what P or R lists)

- Languages: Python, JavaScript, TypeScript, C#, PHP, Java, SQL, SAP ABAP
- Frontend: React, Three.js, React Three Fiber, GSAP, HTML, CSS, Tailwind CSS, Django templates, WCAG accessibility, Figma
- Backend: Django, Flask (G), Express.js, ASP.NET MVC / ASP.NET Core MVC (G), REST APIs, Drizzle ORM, Socket.IO (G)
- Data: PostgreSQL, MySQL, SQL Server, SQLite
- Shipping: Docker, Docker Compose, Gunicorn, Caddy, Cloudflare Workers, WordPress, Elementor, Git/GitHub
- Testing/tools: Django test framework, pytest (G), Postman, Chrome DevTools, VS Code, Visual Studio
- AI tools: Claude Code, Cursor, OpenAI Codex

Not listed in any source, so **excluded**: Next.js, Java frameworks, percentages of any kind.

## Featured projects (status verified)

| Project | Status | Stack | Source |
| --- | --- | --- | --- |
| Hillsbrook Farm | Live, hillsbrook.farm | React, Three.js, R3F, GSAP | P, R, L |
| Zung Zung Sangco | Live, zungzungsangco.com | React, 3D, Cloudflare Workers | P, R, L |
| Municipality of Socorro website | Live on DICT's GWT host | WordPress, PHP, HTML/CSS | P, R |
| Post Meridiem Spirits | Live, postmeridiemspirits.com | WordPress, Elementor, PHP | P, R, L |
| SiargaoHotels.ph | Live (WordPress); Python rebuild in public repo | WordPress / Flask, SQLite | P, R, G |
| AlagaMind | Live, alagamind.app; university thesis, team build | React, TypeScript, Python | P, R |

## Client sites (added 3 Dec 2026, confirmed by Edrian as his builds)

Descriptions come from each site's own title and meta description. Platform is listed only where visible in the page source. Screenshots captured 3 Dec 2026.

| Site | What it is | Platform seen |
| --- | --- | --- |
| bhhs.com | Berkshire Hathaway HomeServices, real estate network | not visible (site blocks automated browsers; screenshot supplied by Edrian) |
| northernplainstrack.com | Camso track systems dealer | WordPress, Elementor |
| bankforward.com | Community bank, ND and MN | WordPress |
| stylesafefargo.com | Bath remodels and accessibility, Fargo | WordPress |
| eyeson45th.com | Eye care clinic, Fargo | not visible |
| avaloneventscenter.com | Event venue, Fargo | WordPress, Elementor |
| vannavans.com | Custom camper vans, West Fargo | WordPress, Elementor |
| christensen-law.com | Law firm, Minnesota | not visible (captured via thum.io) |
| renuehealth.com | Hormone therapy clinic, telemedicine | WordPress |
| luna-xpress.com | International courier, Philippines | WordPress, Elementor |

Edrian's specific role on each (solo build, team, agency) is not yet recorded; the site says "I built".

### How the client case studies were reconstructed (3 Dec 2026)

Edrian did not remember the details of these builds, so each case study was rebuilt from evidence on the live site:

1. Crawled the homepage and up to nine main pages per site with a real browser (`crawl.json`): titles, headings, navigation, forms and their fields, iframes, and every loaded script and stylesheet.
2. Read the platform from the page source: WordPress themes and plugins (`wp-content/themes|plugins/<name>`), third-party hosts (chat, analytics, consent, spam protection, careers portals).
3. Wrote features only from what was observed; wrote "problem" and "objectives" from the site's own calls to action; wrote challenges only where a specific mechanism on the site answers them (for example, JetEngine branch records → per-branch phone numbers).
4. Christensen Law and BHHS block automated browsers; their pages were read through a separate fetcher and the BHHS screenshot was supplied by Edrian.

Observation: Bank Forward, Avalon, Vanna Vans and Northern Plains Track share one toolkit (Astra, Elementor Pro, JetEngine, CleanTalk), and Bank Forward loads a Growmodo plugin, which suggests these were built through one agency. "My responsibilities" lists what the site contains; Edrian should trim anything he did not personally build.

## Code archive (public repositories, read directly)

| Repo | What it is | Stack |
| --- | --- | --- |
| siargaohotels | Flask + SQLite rebuild of the WordPress site with its own admin, WP REST importer, smoke tests | Python, Flask, SQLite, Jinja, Gunicorn |
| soemco-website | Django rebuild of a cooperative site: accounts, applications with status, staff dashboard, rate limiting | Django, PostgreSQL, Docker, Caddy |
| LGU-Socorro-Web | Flask prototype for the LGU: departments, service requests, inquiry tracking, staff dashboard, CSRF | Python, Flask, SQLite |
| Merceditas-Store | Point-of-sale and store management system | ASP.NET Core MVC, C#, .NET 8 |
| ParkingSystemFinal | Desktop parking system with login, dashboard, receipts | C#, WinForms, SQL |
| chat-server | Real-time chat server | Node.js, Express, Socket.IO |
| DATA-STRUCTURES | Implementations of lists, trees, BST, heaps, hash maps, sets, stacks | Java |

## Candidates from the brief that were not included

| Candidate | Reason |
| --- | --- |
| One Resilient Socorro | Repos are private; public presentation not confirmed by Edrian |
| ICT Congress Registration System | No repository, page or asset found |
| Election System | No repository, page or asset found |
| Clinic Consultations Logging System | No repository found; would involve patient data |
| LGU Socorro Website | Included, as the Municipality of Socorro project |
| SOEMCO | Kept to the code archive only (Edrian asked for it to be removed from the main site's featured work) |

## Numbers used on the site

Only countable, verified facts: 16 live sites (6 case studies + 10 client sites), 7 public repositories, 3 languages, 2022–2026 freelance period. No visitor, revenue or client-satisfaction figures exist, so none are shown.
