import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import manifest from '../content/media.json';
import { ongoing, repos, studies } from '../content/studies';

const SLUGS = [
  'hillsbrook-farm', 'zung-zung-sangco', 'avalon-events-center', 'post-meridiem-spirits', 'siargaohotels', 'alagamind', 'bhhs',
  'northern-plains-track', 'bank-forward', 'stylesafe', 'eyes-on-45th', 'vanna-vans', 'christensen-law', 'renue-health', 'luna-xpress',
];

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

describe('content', () => {
  it('keeps all fifteen public study slugs', () => {
    expect(studies.map((s) => s.slug).sort()).toEqual([...SLUGS].sort());
  });
  it('gives every study a problem, a role, a credit and authentic media', () => {
    for (const s of studies) {
      expect(s.problem.length, s.slug).toBeGreaterThan(20);
      expect(s.role.length, s.slug).toBeGreaterThan(0);
      expect(s.credit, s.slug).toBeTruthy();
      expect(s.media.length, s.slug).toBeGreaterThan(0);
      for (const m of s.media) expect(manifest, m.name).toHaveProperty(m.name);
    }
  });
  it('marks exactly three flagship studies, each with a demo', () => {
    const f = studies.filter((s) => s.flagship);
    expect(f.map((s) => s.slug)).toEqual(['siargaohotels', 'alagamind', 'hillsbrook-farm']);
    expect(f.every((s) => s.demo)).toBe(true);
  });
  it('keeps AlagaMind credited as a team project', () => {
    expect(studies.find((s) => s.slug === 'alagamind')!.credit).toMatch(/team/i);
  });
  it('links the six public repositories and three in-progress sites', () => {
    expect(repos.map((r) => r.name)).toEqual(['siargaohotels', 'soemco-website', 'Merceditas-Store', 'ParkingSystemFinal', 'chat-server', 'DATA-STRUCTURES']);
    expect(repos.every((r) => r.href.startsWith('https://github.com/edrianqt/'))).toBe(true);
    expect(ongoing.map((o) => o.url)).toEqual(['https://terra.edrian.dev/', 'https://siargao.edrian.dev/', 'https://aura.edrian.dev/']);
  });
  it('makes no unsupported claims anywhere in the V6 source', () => {
    const banned = [/\bsenior\b/i, /\b10\+? years\b/i, /\bdecade\b/i, /award-winning/i, /\bincreased (revenue|conversion|sales)/i, /\bexpert\b/i, /Responsive Studio/];
    const files = walk(join(__dirname, '..')).filter((f) => /\.(tsx?|css)$/.test(f) && !f.includes('/tests/'));
    for (const f of files) {
      const text = readFileSync(f, 'utf8');
      for (const re of banned) expect(re.test(text), `${re} in ${f}`).toBe(false);
    }
  });
  it('records real byte sizes for every media file', () => {
    for (const [name, m] of Object.entries(manifest as Record<string, { files: { bytes: number; src: string }[] }>)) {
      for (const f of m.files) {
        const size = statSync(join(__dirname, '../../../public-v6', f.src)).size;
        expect(size, `${name} ${f.src}`).toBe(f.bytes);
      }
    }
  });
});
