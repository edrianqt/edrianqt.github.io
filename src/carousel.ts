// Keep the articles in normal document order. Only their optical surfaces
// orbit. The browser still owns scrolling, hash navigation and restoration.
export function carousel(items: HTMLElement[], motionAllowed: () => boolean, motion: MediaQueryList) {
  if (!items.length) return
  const root = document.documentElement
  const work = document.querySelector<HTMLElement>('#work')!
  const screens = items.map((node) => ({
    node,
    cover: node.querySelector<HTMLElement>('.cover')!,
    caption: node.querySelector<HTMLElement>('.caption')!,
  }))
  let frame = 0,
    prev = 0,
    lag = 0,
    last = scrollY,
    px = 0,
    py = 0,
    x = 0,
    y = 0
  const limit = (n: number) => Math.max(0, Math.min(1, n))
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  const enabled = () => motionAllowed() && innerHeight >= 490 && innerWidth >= 315
  function setup() {
    work.classList.toggle('reel', enabled())
    if (!enabled())
      for (const { node, cover, caption } of screens) {
        node.style.removeProperty('z-index')
        for (const child of [cover, caption]) {
          child.removeAttribute('style')
          child.inert = false
        }
      }
    lag = 0
    last = scrollY
    schedule()
  }
  function draw(now: number) {
    frame = 0
    if (!enabled()) return
    const w = innerWidth,
      h = innerHeight,
      phone = w <= 760
    const first = items[0].getBoundingClientRect(),
      step = first.height
    const offset = first.top + (step - h) * 0.5
    const delta = scrollY - last
    last = scrollY
    const dt = Math.min(64, now - prev)
    prev = now
    lag =
      Math.abs(delta) > h * 0.65
        ? 0
        : Math.min(0.31, Math.max(-0.31, (lag + delta / step) * Math.exp(-dt / 94)))
    x += (px - x) * (1 - Math.exp(-dt / 147))
    y += (py - y) * (1 - Math.exp(-dt / 147))
    const start = offset / step + lag
    const end = start + items.length - 1
    const ahead = Math.max(0, start),
      past = Math.max(0, -end)
    // On entry and exit travel with the surrounding copy rather than pinning.
    const drift = (ahead - past) * step
    const opacity = limit(1.24 - Math.max(ahead, past) * 1.38)
    screens.forEach(({ node, cover, caption }, i) => {
      const sign = i % 2 ? 1 : -1
      const d = i + start - ahead + past
      const a = Math.abs(d)
      const vis = limit((d < 0 ? 1.12 - a : 2.48 - a) * 2.2) * opacity
      const relative = offset + i * step
      const focused =
        node.contains(document.activeElement) && document.activeElement?.matches(':focus-visible')
      if (!focused) {
        cover.inert = vis < 0.13
        caption.inert = a > 0.53 || opacity < 0.1
      }
      node.style.zIndex = String(10 - Math.round(a * 4))
      cover.style.opacity = String(vis * limit(1.18 - a * 0.39))
      caption.style.opacity = String(opacity * limit((0.57 - a) * 4.6))
      if (!vis && !focused) return
      const scale = 1 / (1 + 0.34 * a * a + 0.08 * a)
      const dx = sign * (phone ? 0.046 + 0.14 * a : 0.203 + 0.066 * Math.sin(a * 1.77) + 0.027 * a)
      const dy = (phone ? -0.143 : -0.075) + d * (d < 0 ? 0.5 : phone ? 0.352 : 0.227)
      const sweep = Math.sin(Math.min(a, 2.1) * Math.PI * 0.93)
      const yaw = sign * (phone ? 7 : 14) + sign * (a * 16 + sweep * 6) + x * 6 + lag * 44
      const roll = d * 3.1 + lag * 18 + sign * y * 1.9
      const lift = -relative + drift
      cover.style.transform =
        'translate3d(' +
        (dx + x * 0.023 * scale) * w +
        'px,' +
        (lift + (dy + y * 0.017) * h) +
        'px,0) perspective(1080px) rotateY(' +
        yaw +
        'deg) rotateX(' +
        (-y * 4 - d * 6) +
        'deg) rotateZ(' +
        roll +
        'deg) scale(' +
        scale +
        ')'
      caption.style.transform = 'translate3d(0,' + (lift + h * d * 0.14) + 'px,0)'
    })
    if (opacity > 0 && (Math.abs(lag) > 0.00025 || Math.abs(x - px) + Math.abs(y - py) > 0.003))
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
}
