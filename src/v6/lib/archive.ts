/** Pure helpers for the work archive: filters, counts and shareable query strings. */
import type { Need, Study, Tech } from '../content/schema';

export type Filters = { need: Need | null; tech: Tech | null; compare: string[] };

const NEEDS: Need[] = ['booking', 'brand', 'services', 'apps', 'interactive'];
const TECHS: Tech[] = ['react', 'wordpress', 'python', 'three', 'cloudflare'];

export function parseFilters(search: string, known: string[]): Filters {
  const q = new URLSearchParams(search);
  const need = q.get('need');
  const tech = q.get('tech');
  const compare = (q.get('compare') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter((s, i, a) => known.includes(s) && a.indexOf(s) === i)
    .slice(0, 2);
  return {
    need: NEEDS.includes(need as Need) ? (need as Need) : null,
    tech: TECHS.includes(tech as Tech) ? (tech as Tech) : null,
    compare,
  };
}

export function toQuery(f: Filters): string {
  const q = new URLSearchParams();
  if (f.need) q.set('need', f.need);
  if (f.tech) q.set('tech', f.tech);
  if (f.compare.length) q.set('compare', f.compare.join(','));
  const s = q.toString().replace(/%2C/g, ',');
  return s ? `?${s}` : '';
}

export const matches = (s: Study, f: Pick<Filters, 'need' | 'tech'>) =>
  (!f.need || s.needs.includes(f.need)) && (!f.tech || s.techs.includes(f.tech));

/** Count for each option given the other active filter, so numbers always describe what a click would show. */
export function needCounts(all: Study[], tech: Tech | null) {
  const out = {} as Record<Need, number>;
  for (const n of NEEDS) out[n] = all.filter((s) => matches(s, { need: n, tech })).length;
  return out;
}

export function techCounts(all: Study[], need: Need | null) {
  const out = {} as Record<Tech, number>;
  for (const t of TECHS) out[t] = all.filter((s) => matches(s, { need, tech: t })).length;
  return out;
}

/** Add a project to the comparison. With two already chosen, `replace` says which slot to swap out. */
export function addCompare(current: string[], slug: string, replace?: 0 | 1): string[] {
  if (current.includes(slug)) return current;
  if (current.length < 2) return [...current, slug];
  if (replace === undefined) return current;
  const next = [...current];
  next[replace] = slug;
  return next;
}

export const removeCompare = (current: string[], slug: string) => current.filter((s) => s !== slug);
export const swapCompare = (current: string[]) => (current.length === 2 ? [current[1]!, current[0]!] : current);
