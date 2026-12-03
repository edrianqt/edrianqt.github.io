# GitHub Pages release

Use Node 24 and the lockfile on v4-source. Run npm ci, npm run lint, npm test and npm run build. The build prerenders the homepage, Playground and sixteen project pages in dist. Use npm run preview to inspect /v4/ locally.

Publish the contents of dist at v4/ on the current main branch. Advertise the sitemap at https://edrianqt.github.io/v4/sitemap.xml in the root robots.txt. Preserve existing crawler directives. Inspect the staged diff, then use a normal push. If main advances, reapply the release on its new tip. Check the published homepage, a nested case-study URL and the sitemap after Pages completes.

The manual Build and deploy v4 workflow performs these steps from the v4-source ref. Check the Pages build after a workflow-initiated push because repository automation credentials can affect downstream workflow triggers.

For rollback, revert the deployment commit on main and verify the Pages build. The source branch retains the build inputs.
