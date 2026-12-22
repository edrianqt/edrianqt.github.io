import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { projects, repos } from '../src/work.ts'
import { pages, labs, ongoing, caseUrl, resume } from '../src/content.ts'
import { profile } from '../src/scene/iris.ts'
import { mesh } from '../src/scene/mesh.ts'
import { matches, draft, safeNumber } from '../src/logic.ts'
test('typed inventory, evidence and media', () => {
  assert.equal(new Set(pages).size, pages.length)
  assert.equal(new Set(projects.map((p) => p.slug)).size, projects.length)
  assert.ok(projects.length >= 15 && repos.length === 6 && ongoing.length === 3 && labs.length >= 3)
  for (const item of [...projects, ...ongoing]) {
    assert.match(item.slug, /^[a-z0-9-]+$/)
    assert.equal(new URL(item.url).protocol, 'https:')
    for (const width of [640, 1440])
      assert.ok(fs.statSync('public/images/' + item.slug + '-' + width + '.webp').size > 1000)
  }
  for (const p of projects) {
    if (p.feature) assert.ok(p.detail?.[1]?.length)
    for (const f of [
      'title',
      'stack',
      'category',
      'status',
      'credit',
      'intro',
      'challenge' + 's',
      'architecture',
      'role',
      'outcome',
      'related',
      'alt',
    ])
      assert.ok(p[f].length)
    for (const s of p.related) assert.ok(s !== p.slug && pages.includes(caseUrl(s)))
  }
  assert.equal(
    fs
      .readFileSync('public' + resume)
      .subarray(0, 5)
      .toString(),
    '%PDF-',
  )
})
test('fold UV grid has bounded indices in both detail levels', () => {
  for (const low of [true, false]) {
    const { vertices, indices } = mesh(low)
    assert.ok(vertices.every((x) => x >= 0 && x <= 1))
    assert.ok(indices.every((i) => i < vertices.length / 2) && indices.length > 100)
  }
})
test('all three ribbon profiles close on a full turn with valid bevel indices', () => {
  for (const [low, moving] of [
    [false, false],
    [true, false],
    [true, true],
  ]) {
    const { vertices: v, indices } = profile(low, moving)
    assert.ok(indices.every((i) => i < v.length / 3) && indices.length > 100 && indices.length % 3 === 0)
    assert.ok(v.every(Number.isFinite))
    const stride = v.findIndex((x, i) => i % 3 === 0 && x > 0)
    for (let i = 0; i < stride; i += 3) {
      assert.ok(Math.abs(v[v.length - stride + i] - Math.PI * 2) < 1e-6)
      assert.deepEqual(
        v.slice(i + 1, i + 3),
        v.slice(v.length - stride + i + 1, v.length - stride + i + 3),
      )
    }
  }
})
test('draft cannot inject headers and retains Unicode', () => {
  const a = draft('a@example.org', 'E', 'e@x.ph', 'Inquiry\r\nBcc: other', 'a+b & ? # 😊')
  const u = new URL(a.href)
  assert.deepEqual([...u.searchParams.keys()], ['subject', 'body'])
  assert.equal(u.searchParams.get('body'), 'a+b & ? # 😊\n\nE\ne@x.ph')
  assert.ok(!u.searchParams.get('subject').includes('\n'))
})
test('selected projects follow the editorial order', () => {
  assert.deepEqual(
    projects
      .filter((p) => p.feature)
      .sort((a, b) => a.feature - b.feature)
      .map((p) => [p.feature, p.slug]),
    [
      [1, 'avalon-events-center'],
      [2, 'post-meridiem-spirits'],
      [3, 'vanna-vans'],
      [4, 'siargaohotels'],
      [5, 'zung-zung-sangco'],
      [6, 'hillsbrook-farm'],
    ],
  )
})
test('query validation, bounds, combined filtering', () => {
  for (const x of ['Infinity', 'NaN', '', null]) assert.equal(safeNumber(x, 1, 100, 40), 40)
  assert.equal(safeNumber('-2', 1, 100, 40), 1)
  assert.equal(safeNumber('2e4', 1, 100, 40), 100)
  assert.ok(matches(' FLASK ', 'Applications', 'Applications', 'Flask'))
  assert.ok(!matches('', 'Websites', 'Applications', 'Flask'))
})
