import { route } from './scene/journey.ts'
// The articles keep their normal document order and their place in the page.
// The browser itself pins the panels (position: sticky in screening.css), so
// they stand still between two frames however fast the page scrolls. This file
// only moves them around that fixed point, never against the scroll: a phone
// scrolls at 60 or 120 frames a second while scripts may run at half of that,
// and anything a script has to pull back into place would shake.
export function carousel(items: HTMLElement[], motionAllowed: () => boolean, motion: MediaQueryList) {
  if (!items.length) return
  const root = document.documentElement
  const work = document.querySelector<HTMLElement>('#work')!
  const screens = items.map((node) => ({
    node,
    cover: node.querySelector<HTMLElement>('.cover')!,
    title: node.querySelector<HTMLElement>('.plate h3')!,
    label: node.querySelector<HTMLElement>('.plate span')!,
  }))
  let frame = 0,
    prev = 0,
    lag = 0,
    last = scrollY,
    centre = 0,
    px = 0,
    py = 0,
    x = 0,
    y = 0,
    running: boolean | undefined
  const limit = (n: number) => Math.max(0, Math.min(1, n))
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  // Only what has changed is written, so a frame stays light on a phone.
  let written = new WeakMap<HTMLElement, Record<string, string>>()
  const put = (node: HTMLElement, name: string, value: string) => {
    const seen = written.get(node) ?? {}
    if (seen[name] === value) return
    written.set(node, { ...seen, [name]: value })
    node.style.setProperty(name, value)
  }
  // Too little room, or text so large that a panel would fill the window, and
  // the projects stay a plain list.
  let crowded = false,
    wide = 0,
    tall = 0
  const enabled = () => motionAllowed() && innerHeight >= 490 && innerWidth >= 315 && !crowded
  function fit() {
    if (!work.classList.contains('reel')) return
    work.style.removeProperty('--strip')
    for (const { cover, title, label } of screens) {
      cover.classList.remove('roomy')
      title.style.removeProperty('--fit')
      label.style.removeProperty('--fit')
    }
    // Title and label stay on one line each, however large the reader's text.
    // A label that would shrink by a fifth, or below 12 px, takes two instead.
    // Letters do not shrink in perfect proportion, hence the second look.
    const fits = screens.map(() => ({ title: 1, label: 1 }))
    for (const last of [false, true]) {
      const sizes = screens.map(({ cover, title, label }) => ({
        title: (cover.offsetWidth * 0.86) / Math.max(1, title.scrollWidth),
        label: (cover.offsetWidth * 0.94) / Math.max(1, label.scrollWidth),
        least: Math.max(0.8, (12 * 1.3) / Math.max(1, label.offsetHeight - 0.5)),
      }))
      screens.forEach(({ cover, title, label }, i) => {
        const fit = fits[i],
          size = sizes[i]
        if (size.title < 1) title.style.setProperty('--fit', (fit.title *= size.title).toFixed(3))
        if (size.label > 0.98 || cover.matches('.roomy')) return
        if (!last && size.label < size.least) cover.classList.add('roomy')
        else label.style.setProperty('--fit', (fit.label *= size.label).toFixed(3))
      })
    }
    // The strip below the picture grows with them, on all panels alike.
    const { cover } = screens[0],
      picture = cover.offsetWidth / 1.6,
      words = Math.max(
        ...screens.map(({ title, label }) => title.offsetTop + title.offsetHeight - label.offsetTop),
      ),
      share = picture / (picture + words + 12)
    if (share < Number(getComputedStyle(cover).getPropertyValue('--picture')))
      work.style.setProperty('--strip', share.toFixed(4))
    if (cover.offsetHeight > items[0].offsetHeight * 0.78) {
      crowded = true
      setup()
    }
  }
  function setup() {
    if (innerWidth !== wide || Math.abs(innerHeight - tall) > 140) {
      crowded = false
      wide = innerWidth
      tall = innerHeight
    }
    const on = enabled()
    // A phone's address bar resizes the window mid-scroll; that alone must not
    // disturb a panel that is already moving.
    if (work.classList.toggle('reel', on) !== running) {
      running = on
      written = new WeakMap()
      route.screens = 0
      lag = 0
      last = scrollY
      centre = 0
      for (const [i, { node, cover }] of screens.entries()) {
        cover.removeAttribute('style')
        cover.removeAttribute('data-off')
        cover.inert = false
        node.style.removeProperty('z-index')
        node.style.setProperty('--i', String(i))
        node.style.setProperty('--n', String(items.length))
      }
    }
    fit()
    schedule()
  }
  function draw(now: number) {
    frame = 0
    if (!running) return
    // Upright windows stack the panels, wide ones set them left and right.
    const w = innerWidth,
      upright = w <= 760 || innerHeight > w
    const { top, height: h } = items[0].getBoundingClientRect()
    const delta = scrollY - last
    last = scrollY
    const dt = Math.min(64, now - prev)
    prev = now
    lag =
      Math.abs(delta) > h * 0.65
        ? 0
        : Math.min(0.31, Math.max(-0.31, (lag + delta / h) * Math.exp(-dt / 94)))
    x += (px - x) * (1 - Math.exp(-dt / 147))
    y += (py - y) * (1 - Math.exp(-dt / 147))
    // The pins are as tall as the window with its bars showing. When a phone
    // hides them, settle in the middle of the room that appears.
    const room = Math.max(0, innerHeight - h) / 2
    centre += (room - centre) * (1 - Math.exp(-dt / 160))
    if (Math.abs(room - centre) < 0.5) centre = room
    const start = top / h + lag
    const end = start + items.length - 1
    // Before the first and after the last the page carries the whole pin along.
    const ahead = Math.max(0, start),
      past = Math.max(0, -end)
    const opacity = limit(1.24 - Math.max(ahead, past) * 1.38)
    route.screens = opacity
    const depths = screens.map((_, i) => Math.abs(i + start - ahead + past))
    screens.forEach(({ node, cover }, i) => {
      const sign = i % 2 ? 1 : -1
      const d = i + start - ahead + past
      const a = depths[i]
      const vis = limit((d < 0 ? 1.12 - a : 2.48 - a) * 2.2) * opacity
      const focused =
        node.contains(document.activeElement) && document.activeElement?.matches(':focus-visible')
      if (!focused) cover.inert = vis < 0.13
      // The nearest project is always in front. Two of them trade places exactly
      // halfway, where the panels stand apart.
      put(node, 'z-index', String(1 + depths.filter((b, j) => b > a || (b === a && j < i)).length))
      put(cover, 'opacity', (vis * limit(1.18 - a * 0.39)).toFixed(3))
      put(cover, '--near', limit(1.35 - a * 1.5).toFixed(3))
      cover.toggleAttribute('data-off', !vis && !focused)
      if (!vis && !focused) {
        // Out of sight, and so far off that its picture need not load yet.
        put(cover, 'transform', 'translate3d(0,' + (d > 0 ? 400 : -400) + 'svh,0)')
        return
      }
      const scale = 1 / (1 + 0.34 * a * a + 0.08 * a)
      const dx = sign * (upright ? 0.046 + 0.14 * a : 0.203 + 0.066 * Math.sin(a * 1.77) + 0.027 * a)
      const dy = (upright ? -0.03 : 0.005) + d * (d < 0 ? 0.5 : upright ? 0.352 : 0.227)
      const sweep = Math.sin(Math.min(a, 2.1) * Math.PI * 0.93)
      const yaw = sign * (upright ? 7 : 14) + sign * (a * 16 + sweep * 6) + x * 6 + lag * 44
      const roll = d * 3.1 + lag * 18 + sign * y * 1.9
      put(
        cover,
        'transform',
        'translate3d(' +
          (dx + x * 0.023 * scale) * w +
          'px,' +
          (centre + (dy + y * 0.017) * h) +
          'px,0) perspective(1080px) rotateY(' +
          yaw +
          'deg) rotateX(' +
          (-y * 4 - d * 6) +
          'deg) rotateZ(' +
          roll +
          'deg) scale(' +
          scale +
          ')',
      )
    })
    if (
      opacity > 0 &&
      (Math.abs(lag) > 0.00025 || centre !== room || Math.abs(x - px) + Math.abs(y - py) > 0.003)
    )
      schedule()
  }
  addEventListener(
    'pointermove',
    (e) => {
      if (
        e.pointerType !== 'mouse' ||
        root.hasAttribute('data-paused') ||
        work.matches(':has(dialog[open])')
      )
        return
      px = (e.clientX / innerWidth) * 2 - 1
      py = (e.clientY / innerHeight) * 2 - 1
      schedule()
    },
    { passive: true },
  )
  // Tab from the gallery heading should enter the first project even
  // while all the panels are outside the camera frustum.
  work.querySelector('.sectionhead a')?.addEventListener('keydown', (event) => {
    const e = event as KeyboardEvent
    if (e.key === 'Tab' && !e.shiftKey && enabled()) {
      e.preventDefault()
      screens[0].cover.inert = false
      screens[0].cover.removeAttribute('data-off')
      items[0].scrollIntoView({ block: 'center', behavior: 'instant' })
      screens[0].cover.focus({ preventScroll: true })
      schedule()
    }
  })
  work.addEventListener('focusin', (event) => {
    const target = event.target as HTMLElement
    if (!enabled() || !target.matches('.cover:focus-visible') || root.classList.contains('project-open'))
      return
    const article = target.closest('article')!
    const box = article.getBoundingClientRect()
    if (Math.abs(box.top + (box.height - innerHeight) / 2) > innerHeight * 0.45) {
      article.scrollIntoView({ block: 'center', behavior: 'instant' })
      schedule()
    }
  })
  addEventListener('scroll', schedule, { passive: true })
  addEventListener('resize', setup)
  addEventListener('pageshow', setup)
  document.addEventListener('graphics', setup)
  motion.addEventListener('change', setup)
  new ResizeObserver(schedule).observe(work)
  setup()
  // The strip's own typeface may arrive after the first measurement.
  void document.fonts.ready.then(fit)
}
