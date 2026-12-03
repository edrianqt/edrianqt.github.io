# edrian.dev on Cloudflare Pages

Branch `edrian-domain` is v4 built for the domain root.

| Setting | Value |
| --- | --- |
| Repository | edrianqt/edrianqt.github.io |
| Production branch | edrian-domain |
| Build command | `npm ci && npm run build` |
| Output directory | `dist` |
| Environment | `NODE_VERSION=24` |
| Custom domains | edrian.dev (primary), www.edrian.dev → 301 to apex |

Differences from v4-source: base `/`, canonical/OG/sitemap/robots on https://edrian.dev, prerendered `404.html`,
`_headers` (immutable assets, security headers) and `_redirects` (`/v4/*` → `/*`).
Older versions stay on GitHub Pages: edrianqt.github.io, /v2/, /v3/, /v4/.

Live: https://edrian.dev (Cloudflare Pages project `edrian-dev`, auto-deploys on push to `edrian-domain`).
