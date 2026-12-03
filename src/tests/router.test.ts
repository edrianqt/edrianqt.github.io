import { describe, expect, it } from 'vitest';
import { href, parseRoute } from '../lib/router';

describe('parseRoute', () => {
  it('parses home with and without trailing slash or index.html', () => {
    expect(parseRoute('/v4/')).toEqual({ name: 'home' });
    expect(parseRoute('/v4/index.html')).toEqual({ name: 'home' });
  });
  it('parses case studies and the playground', () => {
    expect(parseRoute('/v4/work/hillsbrook-farm/')).toEqual({ name: 'work', slug: 'hillsbrook-farm' });
    expect(parseRoute('/v4/work/hillsbrook-farm')).toEqual({ name: 'work', slug: 'hillsbrook-farm' });
    expect(parseRoute('/v4/playground/')).toEqual({ name: 'playground' });
  });
  it('returns notfound for anything else', () => {
    expect(parseRoute('/v4/work/')).toEqual({ name: 'notfound' });
    expect(parseRoute('/v4/nope/')).toEqual({ name: 'notfound' });
  });
  it('round-trips href', () => {
    const r = { name: 'work', slug: 'alagamind' } as const;
    expect(parseRoute(href(r))).toEqual(r);
  });
});
