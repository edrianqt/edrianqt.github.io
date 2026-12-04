import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { allProjects, clientProjects, projects, projectBySlug, repos } from '../data/projects';
import { techs } from '../data/skills';
import { layers } from '../data/layers';
import { segment } from '../three/cameras/CameraRig';

const pub = join(process.cwd(), 'public');

describe('content integrity', () => {
  it('has unique slugs and every related link resolves', () => {
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length);
    for (const p of projects)
      for (const r of p.related) expect(projectBySlug(r), `${p.slug} -> ${r}`).toBeDefined();
  });
  it('ships every image a project references, in WebP, JPEG and texture form', () => {
    for (const p of projects) {
      expect(existsSync(join(pub, p.image + '.webp')), p.image).toBe(true);
      expect(existsSync(join(pub, p.image + '.jpg')), p.image).toBe(true);
      expect(existsSync(join(pub, p.image + '-tex.webp')), p.image).toBe(true);
      for (const s of p.shots) expect(existsSync(join(pub, s.src + '.webp')), s.src).toBe(true);
    }
  });
  it('links every technology only to known projects or repositories', () => {
    const known = new Set([...allProjects.map((p) => p.slug), ...repos.map((r) => r.name)]);
    for (const t of techs) for (const u of t.used) expect(known.has(u), `${t.name} -> ${u}`).toBe(true);
  });
  it('uses https for every external link', () => {
    for (const p of projects) {
      if (p.live) expect(p.live.href.startsWith('https://')).toBe(true);
      if (p.repo) expect(p.repo.href.startsWith('https://github.com/edrianqt/')).toBe(true);
    }
  });
  it('has nine additional client case studies with screenshots and https links', () => {
    expect(projects[2]?.slug).toBe('avalon-events-center');
    expect(projectBySlug('municipality-of-socorro')).toBeUndefined();
    expect(clientProjects).toHaveLength(9);
    expect(new Set(allProjects.map((p) => p.slug)).size).toBe(allProjects.length);
    for (const c of clientProjects) {
      expect(c.live?.href.startsWith('https://')).toBe(true);
      expect(existsSync(join(pub, c.image + '.webp')), c.image).toBe(true);
      expect(existsSync(join(pub, c.image + '.jpg')), c.image).toBe(true);
      for (const r of c.related) expect(projectBySlug(r), `${c.slug} -> ${r}`).toBeDefined();
    }
  });
  it('describes eight architecture layers', () => {
    expect(layers).toHaveLength(8);
  });
  it('keeps SOEMCO out of featured work', () => {
    expect(projects.some((p) => /soemco/i.test(p.slug + p.title))).toBe(false);
  });
});

describe('camera segment', () => {
  const keys = [{ y: 0 }, { y: 100 }, { y: 300 }];
  it('clamps before and after the keys', () => {
    expect(segment(keys, -10)).toEqual([0, 0, 0]);
    expect(segment(keys, 1000)).toEqual([2, 2, 0]);
  });
  it('eases inside a segment with zero velocity at the ends', () => {
    const [a, b, t] = segment(keys, 200);
    expect([a, b]).toEqual([1, 2]);
    expect(t).toBeCloseTo(0.5);
    expect(segment(keys, 101)[2]).toBeLessThan(0.001);
  });
});
