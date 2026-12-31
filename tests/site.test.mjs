import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { projects, repos } from '../src/work.ts'
import { historyRows, pages, labs, ongoing, caseUrl, resume, story } from '../src/content.ts'
import { profile } from '../src/scene/iris.ts'
import { mesh } from '../src/scene/mesh.ts'
import { matches, draft, letter, reachable, safeNumber } from '../src/logic.ts'
import { gunzipSync } from 'node:zlib'
import { crossing, held, reading } from '../src/scene/journey.ts'
import { STRIDE, unpack } from '../src/scene/unpack.ts'
import { pose, skeleton } from '../src/scene/astronaut.ts'
import { pacer } from '../src/scene/pace.ts'
test('typed inventory, evidence and media', () => {
  assert.equal(new Set(pages).size, pages.length)
  assert.equal(new Set(projects.map((p) => p.slug)).size, projects.length)
  assert.ok(projects.length >= 15 && repos.length === 6 && ongoing.length === 2 && labs.length >= 3)
  for (const item of [...projects, ...ongoing]) {
    assert.match(item.slug, /^[a-z0-9-]+$/)
    assert.equal(new URL(item.url).protocol, 'https:')
    for (const width of [640, 1440])
      assert.ok(
        fs.statSync('public/images/' + (item.art ?? item.slug) + '-' + width + '.webp').size > 1000,
      )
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
      [1, 'amihan-house'],
      [2, 'avalon-events-center'],
      [3, 'post-meridiem-spirits'],
      [4, 'vanna-vans'],
      [5, 'siargaohotels'],
      [6, 'zung-zung-sangco'],
      [7, 'hillsbrook-farm'],
      [8, 'aura'],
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
test('the statement slows the scene without moving the chapters after it', () => {
  const at = { from: 1.6, length: 3, height: 800 }
  assert.equal(held(1, at), 1)
  assert.ok(held(4.6, at) - held(1.6, at) < 0.7)
  // Later chapters keep their own spacing.
  assert.ok(Math.abs(held(9, at) - held(7, at) - 2) < 1e-9)
  let before = -1
  for (let d = 0; d < 12; d += 0.1) {
    assert.ok(held(d, at) > before)
    before = held(d, at)
  }
  assert.equal(held(5, { from: 0, length: 0, height: 800 }), 5)
  assert.ok(reading(300, at) >= 0 && reading(900, at) > reading(300, at))
})
test('the passage maps scroll to progress, arrival and the rising window', () => {
  const at = { top: 5000, span: 4000, rest: 800, height: 800 }
  assert.deepEqual(crossing(5000, at), { passage: 0, arrive: 0, lift: 0 })
  assert.equal(crossing(9000, at).passage, 1)
  assert.equal(crossing(9400, at).arrive, 0.5)
  assert.equal(crossing(99999, at).arrive, 1)
  assert.equal(crossing(4600, at).lift, 1)
  // Without a passage there is no flight to start.
  assert.equal(crossing(9000, { ...at, span: 0 }).passage, -9)
})
test('the astronaut file unpacks to a sound, rigged mesh', () => {
  const file = fs.readFileSync('src/scene/astronaut.bin')
  assert.ok(file.length < 420000)
  const raw = gunzipSync(file)
  const { vertices, indices, low, span } = unpack(
    raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length),
  )
  const count = vertices.byteLength / STRIDE
  assert.ok(count > 20000 && count < 65536 && indices.length % 3 === 0)
  let top = 0
  for (const i of indices) top = Math.max(top, i)
  assert.equal(top, count - 1)
  assert.ok(low.every(Number.isFinite) && span > 1.8 && span < 2.4)
  const view = new DataView(vertices)
  const ten = (word, shift) => ((word >> shift) << 22) >> 22
  for (let i = 0; i < count; i += 7) {
    const o = i * STRIDE,
      n = view.getUint32(o + 8, true)
    const length = Math.hypot(ten(n, 0), ten(n, 10), ten(n, 20)) / 511
    assert.ok(Math.abs(length - 1) < 0.02, 'normal ' + i + ' ' + length)
    assert.ok(view.getUint8(o + 16) < 10 && view.getUint8(o + 17) < 15 && view.getUint8(o + 18) < 15)
  }
  assert.throws(() => unpack(new ArrayBuffer(64)))
})
test('the rig rests exactly in the modelled pose and turns about its joints', () => {
  const still = skeleton(new Float32Array(180), pose({}))
  for (let b = 0; b < 15; b++)
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 4; c++)
        assert.ok(Math.abs(still[b * 12 + r * 4 + c] - (r === c ? 1 : 0)) < 1e-6)
  // Bending an elbow leaves the shoulder and the other arm alone.
  const bent = skeleton(new Float32Array(180), pose({ elbowA: [-1, 0, 0] }))
  assert.deepEqual([...bent.slice(36, 48)], [...still.slice(36, 48)])
  assert.deepEqual([...bent.slice(72, 108)], [...still.slice(72, 108)])
  assert.ok(Math.abs(bent[48 + 5] - Math.cos(1)) < 1e-6)
})
test('only a steadily slow second lowers the detail', () => {
  // Feeds frame gaps in order and returns the first verdict that is not fine.
  const judge = (gaps) => {
    const pace = pacer()
    let clock = 0
    for (const ms of gaps) {
      clock += ms
      const load = pace.read(ms)
      if (load) return { load, clock }
    }
    return { load: 0, clock }
  }
  const run = (ms, n) => Array(n).fill(ms)
  assert.equal(judge(run(16.7, 600)).load, 0)
  // Displays and battery savers that hold 30 frames a second are not slow.
  assert.equal(judge(run(33.4, 600)).load, 0)
  // A page in the background is paused, whatever its first frames looked like.
  assert.equal(judge([...run(1016, 40), ...run(33.4, 60), ...run(1016, 40)]).load, 0)
  // Shader compiles and image decodes come in bursts.
  const hitch = [220, 90, 310, 140, 60]
  assert.equal(
    judge([...hitch, ...run(16.7, 120), ...hitch, ...run(16.7, 120), ...hitch, ...run(16.7, 60)]).load,
    0,
  )
  const slow = judge(run(50, 200))
  assert.ok(slow.load === 1 && slow.clock < 3000)
  const crawl = judge(run(300, 40))
  assert.ok(crawl.load === 2 && crawl.clock < 3500)
  // Queued frames arrive in uneven pairs on a renderer without a graphics card.
  const queued = judge(Array(10).fill([617, 17, 1817, 433]).flat())
  assert.ok(queued.load === 2 && queued.clock < 8000)
  const pace = pacer()
  for (let i = 0; i < 60; i++) pace.read(50)
  pace.clear()
  assert.equal(pace.read(50), 0)
})
test('a kept message survives only in the shape it was saved in', () => {
  const kept = ['?project=siargaohotels', 'Ana', 'a@b.co', 'Hello', 'Full-time role']
  assert.deepEqual(letter(JSON.stringify(kept)), kept)
  for (const raw of [null, '', '{}', '[1,2,3,4,5]', '["a"]', 'null']) assert.deepEqual(letter(raw), [])
  assert.throws(() => letter('{broken'))
})
test('an address needs a full domain', () => {
  for (const ok of [
    'ana@example.com',
    ' ana@mail.example.ph ',
    'a.b+c@sub.example.co.uk',
    'ana@bücher.example',
  ])
    assert.ok(reachable(ok), ok)
  for (const bad of ['a@b', 'a@b.', 'a@.com', 'a b@example.com', '@example.com', 'ana@example.c', ''])
    assert.ok(!reachable(bad), bad)
})
test('project light and the story in the flight', () => {
  for (const p of projects) {
    assert.equal(p.tones.length, 2)
    for (const tone of p.tones) assert.match(tone, /^#[0-9a-f]{6}$/)
    assert.ok(fs.existsSync('public/share/' + p.slug + '.jpg'), p.slug)
    // The thumbnail wall must never go back to full-size pictures.
    assert.ok(fs.statSync('public/images/' + (p.art ?? p.slug) + '-320.webp').size < 20000, p.slug)
  }
  // Lines appear in order, never together, inside the flight.
  let before = 0.2
  for (const [, , from, to] of story) {
    assert.ok(from > before && to > from && to < 0.93)
    before = to
  }
  // The years come from the experience section.
  for (const [when] of story.slice(0, -1))
    assert.ok(historyRows.some(([years]) => years.startsWith(when)))
})
