import { carousel } from './carousel.ts'
import { projection } from './projection.ts'
// Native links, filters and the full reading order are independent of these effects.
export function enhance(motion: MediaQueryList) {
  const root = document.documentElement
  const allowed = () => !motion.matches && root.dataset.quality !== 'static'
  if (
    !document.body.classList.contains('home') &&
    allowed() &&
    document.referrer.startsWith(location.origin + '/') &&
    !location.hash
  ) {
    document.querySelector('main')?.animate(
      [
        { opacity: 0.54, translate: '0 35px' },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: 490, easing: 'cubic-bezier(.22,.8,.22,1)' },
    )
  }
  const fine = matchMedia('(hover:hover) and (pointer:fine)')
  const full = () => allowed() && root.dataset.quality !== 'low' && fine.matches
  projection(full, motion)
  const list = (selector: string) => Array.from(document.querySelectorAll<HTMLElement>(selector))
  const clamp = (v: number) => Math.min(1, Math.max(-1, v))
  const features = list('.feature')
  carousel(features, allowed, motion)
  // The page's own policy allows no inline styles, so the colours arrive here.
  for (const node of list('[data-tones]')) {
    const [main, second] = node.dataset.tones!.split(' ')
    node.style.setProperty('--tone', main)
    node.style.setProperty('--tone-b', second)
    if (node.matches('.case')) {
      root.style.setProperty('--room', main)
      root.style.setProperty('--room-b', second)
    }
  }
  const top = document.querySelector<HTMLElement>('.return')!
  const portrait = document.querySelector<HTMLElement>('.portrait')
  const panels = list('.feature,.portrait,.showcase,#work .sectionhead')
  const visible = new Set<HTMLElement>()
  let frame = 0
  function render() {
    frame = 0
    const h = innerHeight
    const fraction = scrollY / Math.max(1, root.scrollHeight - h)
    const positions = new Map<HTMLElement, number>()
    // carousel.ts places the projects itself; only the plain list leans with the scroll.
    const orbit = !!document.querySelector('#work.reel')
    if (allowed())
      for (const node of visible) {
        if (node !== portrait && (orbit || !features.includes(node))) continue
        const rect = node.getBoundingClientRect()
        positions.set(node, clamp((rect.top + rect.height * 0.5 - h * 0.5) / h))
      }
    top.classList.toggle('shown', scrollY > h * 0.85)
    top.style.setProperty('--read', String(fraction))
    positions.forEach((depth, node) => node.style.setProperty('--depth', String(depth)))
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(render)
  }
  const watcher = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const node = entry.target as HTMLElement
      if (entry.isIntersecting) {
        visible.add(node)
        if (
          !node.hasAttribute('data-seen') &&
          allowed() &&
          entry.boundingClientRect.top > innerHeight * 0.36 &&
          !features.includes(node) &&
          node !== portrait
        ) {
          node.animate(
            [
              { opacity: 0.32, translate: '0 48px' },
              { opacity: 1, translate: '0 0' },
            ],
            { duration: 760, easing: 'cubic-bezier(.16,.8,.22,1)', id: 'uncover' },
          )
        }
        node.setAttribute('data-seen', '')
      } else visible.delete(node)
    }
    schedule()
  })
  panels.forEach((n) => watcher.observe(n))
  addEventListener('scroll', schedule, { passive: true })
  addEventListener('resize', schedule)
  new ResizeObserver(schedule).observe(document.body)
  const wall = document.querySelector<HTMLElement>('.wall')
  const tiles = list('.wall a')
  const label = document.querySelector<HTMLElement>('.walltitle span:last-child')
  function arc(x = 0, y = 0, live?: HTMLElement) {
    if (!wall || !label) return
    label.textContent = live?.ariaLabel || 'Browse the gallery'
    wall.style.setProperty('--yaw', String(x))
    wall.style.setProperty('--rise', String(y))
    tiles.forEach((tile, i) => {
      const side = ((i % 4) - 1.5) * 1.33
      const row = (Math.floor(i / 4) - 1.5) * 0.67
      const focus = tile === live
      const push = focus ? 1 : 0
      tile.style.setProperty('--lift', String(push))
      tile.style.setProperty('--side', String(side))
      tile.style.setProperty('--row', String(row))
      tile.style.zIndex = focus ? '3' : '0'
    })
  }
  if (wall) {
    arc()
    wall.onpointermove = (e) => {
      if (!full()) return
      const r = wall.getBoundingClientRect()
      arc(
        clamp(((e.clientX - r.left) / r.width) * 2 - 1),
        clamp(((e.clientY - r.top) / r.height) * 2 - 1),
        (e.target as HTMLElement).closest('a') || undefined,
      )
    }
    wall.onpointerleave = () => arc()
    wall.addEventListener('focusin', (e) => arc(0, 0, e.target as HTMLElement))
    wall.addEventListener('focusout', () => arc())
  }
  const overlays = list('.feature .cover,#ongoing-projects .trio a,.portrait,.related,#preview,.labshot')
  for (const node of overlays) {
    const card = node.querySelector<HTMLElement>('.shot') || node
    const hover = document.createElement('span')
    if (node.matches('.cover')) {
      hover.className = 'visit'
      hover.ariaHidden = 'true'
      hover.textContent = 'View ↗'
      node.append(hover)
    }
    node.addEventListener('pointermove', (e) => {
      if (!full()) return
      const rect = card.getBoundingClientRect()
      const x = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1),
        y = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1)
      node.style.setProperty('--mx', String(x))
      node.style.setProperty('--my', String(y))
      const r = node.getBoundingClientRect()
      hover.style.translate = e.clientX - r.left + 'px ' + (e.clientY - r.top) + 'px'
    })
    node.addEventListener('pointerleave', () => {
      node.style.setProperty('--mx', '0')
      node.style.setProperty('--my', '0')
    })
  }
  for (const a of list('.tools .btn,.explore,.brand,nav a,.solid,.return')) {
    a.addEventListener('pointermove', (e) => {
      if (!full()) return
      const r = a.getBoundingClientRect()
      a.style.translate =
        clamp(((e.clientX - r.left) / r.width) * 2 - 1) * 6 +
        'px ' +
        clamp(((e.clientY - r.top) / r.height) * 2 - 1) * 4 +
        'px'
    })
    a.addEventListener('pointerleave', () => a.style.removeProperty('translate'))
  }
  // One live preview canvas follows the active link. Its shader is disposed
  // whenever it leaves the link so an inactive study cannot keep rendering.
  const lab = document.querySelector<HTMLElement>('#lab')
  let preview = 0,
    entered = 0,
    over = false,
    focus = false,
    moving = false
  const enabled = () =>
    allowed() && !document.hidden && !document.documentElement.hasAttribute('data-paused')
  const canvas = document.createElement('canvas')
  canvas.ariaHidden = 'true'
  let gl: ReturnType<typeof import('./scene/render.ts').renderer> | undefined
  let current: HTMLElement | undefined,
    ticket = 0,
    drawFrame = 0,
    light = 0,
    bend = 0
  function detach() {
    ticket++
    cancelAnimationFrame(preview)
    preview = 0
    cancelAnimationFrame(drawFrame)
    drawFrame = 0
    gl?.destroy()
    gl = undefined
    canvas.remove()
    current = undefined
  }
  function paint() {
    drawFrame = 0
    if (!gl || !current) return
    try {
      const id = Number(current.dataset.live)
      gl.draw(
        {
          light: light * 95,
          roughness: id === 3 ? 34 + bend * 24 : 39 + bend * 33,
          metalness: id === 3 ? 48 + light * 32 : 94,
          bend: 50 + bend * 42,
          angle: 65 + light * 31,
        },
        light,
        id === 1 ? 1 : 0,
        [light * 0.62, bend * 0.31, 0, 0, 1, 0, 0, 0],
        true,
      )
    } catch {
      detach()
    }
  }
  const studies = list('[data-live]')
  const inView = new Set<HTMLElement>()
  function animateStudy(time: number) {
    preview = 0
    if (!gl || !current || !enabled() || over || focus || !moving) return
    const dt = time - entered
    if (dt > 2600) {
      const next = studies.slice(studies.indexOf(current) + 1).find((n) => inView.has(n))
      detach()
      if (next) void play(next, true)
      return
    }
    light = Math.sin(dt * 0.00165) * 0.8
    bend = Math.sin(dt * 0.0021) * 0.75
    paint()
    if (gl) preview = requestAnimationFrame(animateStudy)
  }
  async function play(node: HTMLElement, auto = false) {
    if (!enabled() || root.dataset.quality === 'low') return
    if (current === node && gl) return
    detach()
    const version = ticket
    current = node
    light = bend = 0
    try {
      const { renderer } = await import('./scene/render.ts')
      if (version !== ticket) return
      canvas.width = canvas.height = Math.min(auto ? 460 : 720, Math.round(node.clientWidth * 1.35))
      gl = renderer(canvas, Number(node.dataset.live), true)
      node.append(canvas)
      paint()
      if (auto) {
        entered = performance.now()
        preview = requestAnimationFrame(animateStudy)
      }
    } catch {
      if (version === ticket) detach()
    }
  }
  for (const node of list('[data-live]')) {
    const parent = node.closest('a') ?? node
    parent.addEventListener('focus', () => {
      focus = true
      void play(node)
    })
    parent.addEventListener('blur', () => {
      focus = false
      detach()
    })
    node.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') {
        over = true
        void play(node)
      }
    })
    node.addEventListener('pointermove', (e) => {
      if (current !== node || !gl) return
      const r = node.getBoundingClientRect()
      light = clamp(((e.clientX - r.left) * 2) / r.width - 1)
      bend = clamp(((e.clientY - r.top) * 2) / r.height - 1)
      if (!drawFrame) drawFrame = requestAnimationFrame(paint)
    })
    node.addEventListener('pointerleave', () => {
      over = false
      detach()
    })
  }
  if (lab && document.body.classList.contains('home')) {
    const samples = studies,
      visible = inView
    const watch = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const el = e.target as HTMLElement
          if (e.intersectionRatio > 0.35) visible.add(el)
          else visible.delete(el)
        }
        moving = visible.size > 0
        if (!moving || (current && !visible.has(current) && !over && !focus)) detach()
        if (moving && !over && !focus && !current) void play(Array.from(visible)[0], true)
      },
      { threshold: [0, 0.36] },
    )
    samples.forEach((el) => watch.observe(el))
    document.addEventListener('ambience', detach)
    document.addEventListener('visibilitychange', detach)
  }
  canvas.addEventListener('webglcontextlost', detach)
  window.addEventListener('pagehide', detach)
  function change() {
    detach()
    if (!allowed()) {
      for (const animation of document.getAnimations()) if (animation.id === 'uncover') animation.cancel()
      list('[style]').forEach((n) => {
        for (const k of ['--mx', '--my', '--depth', 'translate']) n.style.removeProperty(k)
      })
      arc()
    }
    schedule()
  }
  document.addEventListener('graphics', change)
  motion.addEventListener('change', change)
  const dialog = document.querySelector<HTMLDialogElement>('.viewer')
  if (dialog) {
    const zoom = dialog.querySelector<HTMLButtonElement>('.zoom')!
    const show = document.querySelector<HTMLButtonElement>('.enlarge')!
    const shot = document.querySelector<HTMLElement>('.case figure .shot')!
    const open = () => {
      zoom.ariaPressed = 'false'
      dialog.showModal()
      if (allowed())
        zoom.animate(
          [
            { scale: '.8', opacity: 0.4 },
            { scale: '1', opacity: 1 },
          ],
          { duration: 430, easing: 'cubic-bezier(.16,.8,.22,1)' },
        )
    }
    show.onclick = shot.onclick = open
    dialog.querySelector<HTMLButtonElement>('.close')!.onclick = () => dialog.close()
    dialog.onclick = (e) => {
      if (e.target === dialog) dialog.close()
    }
    zoom.onclick = (e) => {
      const zoomIn = zoom.ariaPressed !== 'true'
      const r = zoom.getBoundingClientRect()
      const x = e.detail ? (e.clientX - r.left) / r.width : 0.5,
        y = e.detail ? (e.clientY - r.top) / r.height : 0.5
      zoom.ariaPressed = String(zoomIn)
      if (zoomIn)
        dialog.scrollTo(
          zoom.offsetWidth * x - dialog.clientWidth / 2,
          zoom.offsetHeight * y - dialog.clientHeight / 2,
        )
    }
    dialog.onclose = () => show.focus({ preventScroll: true })
  }
}
