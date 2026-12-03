import { renderToString } from 'react-dom/server';
import { App } from './app/App';
import { headFor, headHtml } from './lib/meta';
import { parseRoute } from './lib/router';
import { allProjects } from './data/projects';

export const routes = ['/v3/', '/v3/playground/', ...allProjects.map((p) => `/v3/work/${p.slug}/`)];

export function render(url: string) {
  const html = renderToString(<App path={url} />);
  const head = headHtml(headFor(parseRoute(url)));
  return { html, head };
}
