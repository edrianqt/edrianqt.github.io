import { renderToString } from 'react-dom/server';
import { App } from './App';
import { studies } from './content/studies';
import { headHtml, metaFor } from './lib/meta';
import { SsrUrl, parseRoute } from './lib/router';

export const routes = ['/', '/work/', ...studies.map((s) => `/work/${s.slug}/`), '/about/', '/playground/', '/contact/'];

export function render(url: string) {
  const html = renderToString(
    <SsrUrl.Provider value={{ path: url, search: '' }}>
      <App />
    </SsrUrl.Provider>,
  );
  return { html, head: headHtml(metaFor(parseRoute(url))) };
}

/** Used by scripts/v6/assets.mjs to draw social images. */
export const ogData = studies.map((s) => ({ slug: s.slug, title: s.title, category: s.category, media: s.media[0]!.name }));
