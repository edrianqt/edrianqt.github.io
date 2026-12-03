# Deployment guide

## Where things live

| What | Where |
| --- | --- |
| Source code, docs, tests | branch `v3-source` of `edrianqt/edrianqt.github.io` |
| Built site | folder `v3/` on branch `main` of the same repo |
| Live URL | https://edrianqt.github.io/v3/ |

A separate `edrian-portfolio-v2` repository (as the brief suggested) could not be created from the build session, which only had access to the existing repository. Keeping the build in `main/v3/` gives exactly the requested URL and leaves the old site at `/` untouched.

## Build and publish by hand

```bash
git clone -b v3-source https://github.com/edrianqt/edrianqt.github.io edrian-v3
cd edrian-v3
npm ci
npm run typecheck && npm run lint && npm test
npm run build                       # writes dist/ with prerendered routes
npx playwright install chromium && npm run e2e   # optional, ~1.5 min

# publish
git clone https://github.com/edrianqt/edrianqt.github.io site
rm -rf site/v3 && cp -r dist site/v3
cd site && git add v3 && git commit -m "deploy: v3" && git push
```

GitHub Pages serves `main` from the repository root, so `/v3/index.html`, `/v3/work/<slug>/index.html` and `/v3/playground/index.html` are real files: deep links and refreshes work without a 404 redirect.

## Automated (GitHub Actions)

`.github/workflows/deploy-v3.yml` on `v3-source` runs typecheck, lint, unit tests and the build on every push, then copies `dist/` into `main/v3/` and pushes it with the workflow's `GITHUB_TOKEN`. Requirements: Settings → Actions → General → Workflow permissions → **Read and write**.

## Rolling back

`git revert` the deploy commit on `main`, or restore the folder from any earlier commit: `git checkout <sha> -- v3 && git commit`.
