import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { App } from '../app/App';
import { allProjects, projects } from '../data/projects';

describe('prerendered markup', () => {
  it('renders the home page with all chapters, the project list and contact details without WebGL', () => {
    const html = renderToString(<App path="/" />);
    for (const id of ['entrance', 'engineer', 'work', 'systems', 'capabilities', 'journey', 'lab', 'contact'])
      expect(html).toContain(`id="${id}"`);
    for (const p of projects) expect(html).toContain(p.title.replace(/&/g, '&amp;'));
    expect(html).toContain('edriansangco23@gmail.com');
    expect(html).toContain('Edrian_Nathaniel_Resume.pdf');
    expect(html).toContain('aria-label="Edrian Nathaniel"');
    expect(html.match(/<h1/g)).toHaveLength(1);
  });
  it('renders a full case study for every project', () => {
    for (const p of allProjects) {
      const html = renderToString(<App path={`/work/${p.slug}/`} />);
      expect(html).toContain('The problem');
      expect(html).toContain('Next project');
      expect(html.match(/<h1/g)).toHaveLength(1);
    }
  });
  it('renders a not-found page for unknown slugs', () => {
    expect(renderToString(<App path="/work/nope/" />)).toContain('Nothing here');
  });
});
