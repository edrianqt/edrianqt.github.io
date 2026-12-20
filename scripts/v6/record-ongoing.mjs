// Records short clips of the in-progress sites for the Lab's "live preview" (they refuse to be framed).
// Usage: node scripts/v6/record-ongoing.mjs <outDir>  → <id>.webm, then encode with ffmpeg (see HANDOFF).
import { chromium } from '@playwright/test';
import { renameSync } from 'node:fs';
const out = process.argv[2] || 'media-src/clips';
const sites = [
  ['terra', 'https://terra.edrian.dev/', async (p) => { await p.mouse.move(720, 450); await p.mouse.down(); for (let i = 0; i < 40; i++) { await p.mouse.move(720 - i * 6, 450 + i); await p.waitForTimeout(60); } await p.mouse.up(); await p.waitForTimeout(2500); }],
  ['discover-siargao', 'https://siargao.edrian.dev/', async (p) => { for (let i = 0; i < 30; i++) { await p.mouse.wheel(0, 70); await p.waitForTimeout(120); } await p.waitForTimeout(1200); }],
  ['aura', 'https://aura.edrian.dev/', async (p) => { await p.mouse.move(700, 450); for (let i = 0; i < 30; i++) { await p.mouse.move(500 + i * 14, 420 + Math.sin(i / 4) * 60); await p.waitForTimeout(90); } await p.waitForTimeout(1500); }],
];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const [id, url, act] of sites) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, recordVideo: { dir: out, size: { width: 1280, height: 800 } } });
  const p = await ctx.newPage();
  await p.goto(url, { waitUntil: 'networkidle', timeout: 90_000 }).catch(() => {});
  await p.waitForTimeout(5000);
  const t0 = Date.now();
  await act(p);
  const v = p.video();
  await ctx.close();
  renameSync(await v.path(), `${out}/${id}.webm`);
  console.log('recorded', id, 'action seconds', (Date.now() - t0) / 1000);
}
await b.close();
