import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { applyBp, checkOut, peso, quote, stayById, validate, DEFAULT_BOOKING } from '../lib/booking';
import { addCompare, matches, needCounts, parseFilters, removeCompare, swapCompare, toQuery } from '../lib/archive';
import { parseRoute } from '../lib/router';
import { expand } from '../exhibit/LanguageStudy';
import { DEMOS } from '../exhibit/Exhibit';
import { foldVertex, pointAt, H } from '../lab/fold3d';
import { tierFor } from '../exhibit/ResizeFrame';
import { studies } from '../content/studies';
import { composeMail, validateDraft } from '../pages/Contact';

describe('booking pricing (integer centavos)', () => {
  it('one night in the Garden Loft', () => {
    const q = quote(stayById('loft'), 1, 2);
    expect(q.subtotal).toBe(380000);
    expect(q.fee).toBe(19000);
    expect(q.total).toBe(399000);
    expect(peso(q.total)).toBe('₱3,990.00');
  });
  it('a flat rate does not rise with every guest', () => {
    const loft = stayById('loft');
    expect(quote(loft, 2, 1).total).toBe(quote(loft, 2, 4).total);
  });
  it('extra guests are charged per night beyond the included count', () => {
    const lagoon = stayById('lagoon');
    const two = quote(lagoon, 3, 2);
    const three = quote(lagoon, 3, 3);
    expect(three.subtotal - two.subtotal).toBe(65000 * 3);
    expect(three.lines).toHaveLength(2);
  });
  it('rounds the fee half up with integers only', () => {
    expect(applyBp(10, 500)).toBe(1); // 0.5 → 1
    expect(applyBp(9, 500)).toBe(0); // 0.45 → 0
    expect(applyBp(245000 * 3 + 65000 * 3, 500)).toBe(46500);
  });
  it('default state is valid and totals ₱7,980.00 for 2 nights', () => {
    const v = validate(DEFAULT_BOOKING);
    expect(v.errors).toEqual({});
    expect(peso(quote(stayById('loft'), v.nights!, v.guests!).total)).toBe('₱7,980.00');
  });
  it('validates guests, nights and dates without changing what was typed', () => {
    const s = { ...DEFAULT_BOOKING, stayId: 'lagoon', guests: '4' };
    expect(validate(s).errors.guests).toMatch(/sleeps up to 3.*Garden Loft or Tide House fits 4/);
    expect(validate({ ...s, guests: '0' }).errors.guests).toMatch(/At least one/);
    expect(validate({ ...s, guests: 'two' }).errors.guests).toMatch(/whole number/);
    expect(validate({ ...s, guests: '2', stayId: 'house', nights: '1' }).errors.nights).toMatch(/2-night minimum/);
    expect(validate({ ...s, guests: '2', nights: '15' }).errors.nights).toMatch(/up to 14/);
    expect(validate({ ...s, guests: '2', checkIn: '2026-01-01' }).errors.checkIn).toMatch(/March 2027/);
    expect(s.guests).toBe('4');
  });
  it('computes check-out across a month boundary', () => {
    expect(checkOut('2027-03-28', 5)).toBe('2027-04-02');
  });
  it('formats negative and large amounts deterministically', () => {
    expect(peso(123456789)).toBe('₱1,234,567.89');
    expect(peso(-5)).toBe('−₱0.05');
  });
});

describe('resize tiers', () => {
  it('match the container query thresholds in exhibit.css', () => {
    const css = readFileSync(join(__dirname, '../styles/exhibit.css'), 'utf8');
    const booking = DEMOS.find((d) => d.id === 'booking')!;
    for (const t of booking.tiers.slice(1)) expect(css).toContain(`@container bk (min-width: ${t.min}px)`);
    const lang = DEMOS.find((d) => d.id === 'language')!;
    for (const t of lang.tiers.slice(1)) expect(css).toContain(`@container lg (min-width: ${t.min}px)`);
    const story = DEMOS.find((d) => d.id === 'story')!;
    for (const t of story.tiers.slice(1)) expect(css).toContain(`@container st (min-width: ${t.min}px)`);
  });
  it('picks the tier from a measured width', () => {
    const tiers = DEMOS[0]!.tiers;
    expect(tierFor(tiers, 250).id).toBe('compact');
    expect(tierFor(tiers, 316).id).toBe('medium');
    expect(tierFor(tiers, 900).id).toBe('wide');
  });
  it('phones get Compact and Roomy live, Wide as a labelled reference', () => {
    const p = DEMOS[0]!.presets;
    expect(p.map((x) => x.width(350))).toEqual([280, 350, null]);
    expect(p[1]!.label(350)).toBe('Roomy');
    expect(p.map((x) => x.width(1200))).toEqual([280, 520, 1200]);
  });
});

describe('archive filters and comparison URLs', () => {
  const known = studies.map((s) => s.slug);
  it('parses and rejects unknown values', () => {
    expect(parseFilters('?need=booking&tech=react&compare=bhhs,nope,bhhs,stylesafe', known)).toEqual({
      need: 'booking',
      tech: 'react',
      compare: ['bhhs', 'stylesafe'],
    });
    expect(parseFilters('?need=evil&compare=x', known)).toEqual({ need: null, tech: null, compare: [] });
  });
  it('round-trips a shareable query', () => {
    const f = { need: 'apps' as const, tech: null, compare: ['bhhs', 'siargaohotels'] };
    expect(toQuery(f)).toBe('?need=apps&compare=bhhs,siargaohotels');
    expect(parseFilters(toQuery(f), known)).toEqual(f);
  });
  it('adds, replaces explicitly, removes and swaps', () => {
    expect(addCompare([], 'a')).toEqual(['a']);
    expect(addCompare(['a', 'b'], 'c')).toEqual(['a', 'b']);
    expect(addCompare(['a', 'b'], 'c', 1)).toEqual(['a', 'c']);
    expect(removeCompare(['a', 'b'], 'a')).toEqual(['b']);
    expect(swapCompare(['a', 'b'])).toEqual(['b', 'a']);
  });
  it('counts come from the same dataset as the results', () => {
    const counts = needCounts(studies, null);
    expect(counts.booking).toBe(studies.filter((s) => matches(s, { need: 'booking', tech: null })).length);
  });
});

describe('routes', () => {
  it('parses every route, including legacy forms', () => {
    expect(parseRoute('/')).toEqual({ name: 'home' });
    expect(parseRoute('/work/bhhs/')).toEqual({ name: 'study', slug: 'bhhs' });
    expect(parseRoute('/work/bhhs')).toEqual({ name: 'study', slug: 'bhhs' });
    expect(parseRoute('/playground/index.html')).toEqual({ name: 'lab' });
    expect(parseRoute('/v4/whatever')).toEqual({ name: 'notfound' });
  });
});

describe('language expansion test', () => {
  it('grows text by about the factor and marks it', () => {
    const src = 'When should we remind you to check in?';
    const out = expand(src, 1.7);
    expect(out.length / src.length).toBeGreaterThan(1.55);
    expect(out.length / src.length).toBeLessThan(1.9);
    expect(out).not.toBe(src);
    expect(expand(src, 1)).toBe(src);
  });
});

describe('fold geometry', () => {
  it('keeps the spine fixed for every fold amount', () => {
    for (let t = 0; t <= 1; t += 0.1) {
      const p = pointAt(t);
      for (const y of [-H / 2, 0, H / 2]) {
        const v = foldVertex({ x: 0, y }, p);
        expect(v.z).toBe(0);
        expect(v.x).toBeCloseTo(0, 5);
      }
    }
  });
  it('flat at rest, folded over at the end', () => {
    expect(foldVertex({ x: 1, y: -H / 2 }, pointAt(0)).z).toBe(0);
    const end = foldVertex({ x: 1, y: -H / 2 }, pointAt(1));
    expect(end.x).toBeLessThan(0);
    expect(end.z).toBeGreaterThan(0);
  });
});

describe('contact composer', () => {
  it('validates and keeps a project mention editable', () => {
    expect(validateDraft({ topic: 'site', name: '', message: 'short', project: null })).toEqual({
      name: expect.any(String),
      message: expect.any(String),
    });
    const m = composeMail({ topic: 'site', name: 'Ana', message: 'I need a booking page for our resort.', project: 'vanna-vans' });
    expect(m.subject).toBe('A website or web app (re: Vanna Vans)');
    expect(m.href.startsWith('mailto:edriansangco23@gmail.com?subject=')).toBe(true);
    expect(decodeURIComponent(m.href)).toContain('Vanna Vans study');
  });
});

describe('view mode', () => {
  it('index.html boots the mode before paint with the same script the app documents', async () => {
    const { MODE_BOOT } = await import('../lib/mode');
    const html = readFileSync(join(__dirname, '../../../index.html'), 'utf8');
    expect(html).toContain(MODE_BOOT);
  });
  it('the monogram outlines stay on the favicon grid and do not overlap', async () => {
    const { E_PIECES } = await import('../hero/monogram');
    for (const piece of E_PIECES) for (const [x, y] of piece) expect(x >= 0 && x <= 16 && y >= 0 && y <= 16).toBe(true);
    const svg = readFileSync(join(__dirname, '../../../public-v6/favicon.svg'), 'utf8');
    expect(svg).toContain('M2.5 6.5V1.5h11M2.5 9.5v5h11M5.5 8h6');
  });
});
