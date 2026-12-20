// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { render, routes } from '../entry-server';

describe('prerender', () => {
  it.each(routes)('%s renders one h1, main landmark and head tags', (url) => {
    const { html, head } = render(url);
    expect(html.match(/<h1[\s>]/g)?.length).toBe(1);
    expect(html).toContain('<main id="main"');
    expect(html).toContain('href="/documents/Edrian_Nathaniel_Resume.pdf"');
    expect(head).toMatch(/<title>.+<\/title>/);
    expect(head).toContain('rel="canonical" href="https://edrian.dev' + url + '"');
  });
  it('home leads with the name, the role and the working booking form', () => {
    const { html } = render('/');
    expect(html).toContain('Edrian Nathaniel</h1>');
    expect(html).toContain('Full-stack developer specializing in frontend and UI/UX.');
    expect(html).toContain('Sample booking form');
    expect(html).toContain('/work/siargaohotels/');
  });
  it('404 is noindex and links back', () => {
    const { html, head } = render('/404/');
    expect(head).toContain('noindex');
    expect(html).toContain('href="/work/"');
  });
});
