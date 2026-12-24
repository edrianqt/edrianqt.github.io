import { route } from './scene/journey.ts'
import { pacer } from './scene/pace.ts'
type Art = ReturnType<typeof import('./scene/forge.ts').forge>
export function chapters(motion: MediaQueryList) {
  const root = document.documentElement
  const all = (q: string) => Array.from(document.querySelectorAll<HTMLElement>(q))
  const reduce = () =>
    motion.matches || root.dataset.quality === 'static' || root.hasAttribute('data-paused')
  const deck = all('.deck article'),
    buttons = all('#ongoing-projects button')
  const mobile = matchMedia('(max-width:760px)')
  const years = all('.history'),
    jumps = all('.years button'),
    dial = document.querySelector<HTMLElement>('.dial span')
  const details = all('#capabilities details')
  const sections = all('#ongoing-projects,#engineer,#journey,#capabilities,#services,.closing')
  const live = new Set<HTMLElement>()
  // On the home page the flight draws the astronaut itself.
  const home = document.body.classList.contains('home')
  const fields = all(home ? '[data-form]:not(.signal)' : '[data-form]').map((node) => ({
    node,
    mode: Number(node.dataset.form),
    x: 0,
    y: 0,
    glow: 0,
    u: 0,
    v: 0,
    hot: false,
    spin: 0,
    goal: 0,
  }))
  if (!sections.length) return
  let previous = 0,
    skill = 0,
    changed = -1000,
    lastIndex = -1,
    selected = -1,
    manual = false
  function select(i: number) {
    if (selected === i) return
    selected = i
    buttons.forEach((b, n) => (b.ariaPressed = String(i === n)))
    deck[0]?.closest('section')?.setAttribute('data-active', String(i))
    deck.forEach((d, n) => {
      d.style.setProperty('--side', String(n - i))
      d.classList.toggle('spot', i === n)
    })
  }
  deck.forEach((card, i) => {
    const spot = () => select(i)
    card.onpointerenter = (e) => {
      if (e.pointerType === 'mouse' && !mobile.matches) spot()
    }
    card.addEventListener('focusin', spot)
    buttons[i].onclick = () => {
      spot()
      if (mobile.matches || card.getBoundingClientRect().top > innerHeight * 0.75)
        card.scrollIntoView({ block: 'center', behavior: reduce() ? 'instant' : 'smooth' })
    }
  })
  select(0)
  function year(i: number) {
    if (lastIndex === i || !dial) return
    const forward = i > lastIndex
    lastIndex = i
    const value = years[i].dataset.year!
    if (!reduce() && dial.textContent !== value)
      dial.animate(
        [
          { transform: 'translateY(' + (forward ? 65 : -65) + '%) rotateX(60deg)', opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        { id: 'chapter', duration: 580, easing: 'cubic-bezier(.2,.76,.2,1)' },
      )
    dial.textContent = value
    years.forEach((n, j) => n.classList.toggle('moment', j === i))
    jumps.forEach((b, j) => (b.ariaPressed = String(j === i)))
  }
  years.forEach((node, i) => {
    node.onpointerenter = (e) => {
      if (e.pointerType === 'mouse') {
        manual = true
        year(i)
      }
    }
    node.onpointerleave = () => {
      manual = false
    }
    jumps[i].onclick = () => {
      manual = false
      node.focus({ preventScroll: true })
      node.scrollIntoView({ block: 'center', behavior: reduce() ? 'instant' : 'smooth' })
      year(i)
    }
  })
  year(0)
  function shape(i: number) {
    if (skill === i) return
    previous = skill
    skill = i
    changed = performance.now()
  }
  details.forEach((node, i) => {
    const summary = node.querySelector('summary')!
    summary.onpointerenter = () => shape(i)
    summary.onfocus = () => shape(i)
    summary.onpointerleave = () => {
      const j = details.findIndex((d) => d.hasAttribute('open'))
      if (j >= 0) shape(j)
    }
    node.addEventListener('toggle', () => {
      if (!node.hasAttribute('open')) return
      shape(i)
      if (!reduce())
        Array.from(node.children)
          .slice(1)
          .forEach((child, j) =>
            child.animate(
              [
                { opacity: 0, transform: 'translate3d(0,15px,0)' },
                { opacity: 1, transform: 'none' },
              ],
              { duration: 420, delay: j * 65, fill: 'backwards', id: 'chapter', easing: 'ease-out' },
            ),
          )
    })
  })
  const canvas = document.createElement('canvas')
  canvas.className = 'metals'
  canvas.ariaHidden = 'true'
  let art: Art | undefined,
    loading = false,
    failed = false,
    frame = 0,
    last = 0,
    clock = 0,
    dirty = true
  let low = mobile.matches
  const slow = () => low || root.dataset.quality === 'low'
  const pace = pacer()
  const active = () => !reduce() && !document.hidden && !failed
  const visible = new Set<HTMLElement>()
  let windows: { field: (typeof fields)[number]; rect: DOMRect }[] = []
  // The canvas scrolls with the page, so between two frames the shapes keep
  // their place beside the words. Under a finger the page can run well ahead of
  // this script, so there the canvas reaches past the window at both ends.
  const touch = matchMedia('(pointer: coarse)')
  let seen = 0,
    from = 0,
    tall = 0
  async function build() {
    if (loading || art || failed || !active()) return
    loading = true
    try {
      const { forge } = await import('./scene/forge.ts')
      if (!active() || !visible.size) return
      art = forge(canvas)
      document.body.append(canvas)
      root.classList.add('forged')
      refresh()
    } catch {
      failed = true
      clear()
    } finally {
      loading = false
    }
  }
  function clear() {
    fields.forEach((f) => f.node.classList.remove('alive'))
    art?.dispose()
    art = undefined
    canvas.remove()
    root.classList.remove('forged')
    windows = []
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    failed = true
    clear()
  })
  canvas.addEventListener('webglcontextrestored', () => {
    failed = false
    refresh()
  })
  fields.forEach((field) => {
    const parent = field.node.parentElement!
    // The astronaut has controls of his own in figure.ts.
    if (field.mode >= 2 && field.mode < 5) {
      const button = document.createElement('button')
      button.className = 'spin'
      button.setAttribute('aria-label', 'Spin ' + parent.querySelector('h3')?.textContent + ' sculpture')
      button.title = button.getAttribute('aria-label')!
      button.onclick = () => {
        field.goal += Math.PI * 2
      }
      field.node.removeAttribute('aria-hidden')
      field.node.append(button)
    }
    parent.addEventListener('pointermove', (e) => {
      if (!active()) return
      const box = parent.getBoundingClientRect()
      field.u = ((e.clientX - box.left) / box.width - 0.5) * 2
      field.v = ((e.clientY - box.top) / box.height - 0.5) * 2
      field.hot = true
    })
    parent.addEventListener('pointerleave', () => {
      field.u = field.v = 0
      field.hot = false
    })
    parent.addEventListener('focusin', () => {
      field.hot = true
    })
    parent.addEventListener('focusout', () => {
      field.hot = false
    })
  })
  const observe = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const node = e.target as HTMLElement
      const set = node.hasAttribute('data-form') ? visible : live
      if (e.isIntersecting) {
        set.add(node)
        if (set === live) enter(node)
      } else set.delete(node)
    }
    refresh()
  })
  function enter(node: HTMLElement) {
    if (reduce() || node.hasAttribute('data-played')) return
    node.setAttribute('data-played', '')
    // Someone who arrives by keyboard should not wait for the entrance to finish.
    if (node.querySelector(':focus-visible')) return
    const items = node.querySelectorAll(
      'h1,h2,.bio>p,.bio>.actions,.history,details,.service>h3,.deck article,.labgrid>div,.closing .actions,.closing .email',
    )
    items.forEach((item, i) => {
      const title = item.matches('h1,h2'),
        deckCard = item.matches('.deck article,.labgrid>div')
      const start = title
        ? 'translateY(34px) rotateX(-42deg)'
        : deckCard
          ? 'translateY(80px) rotateX(-15deg)'
          : 'translateY(24px)'
      item.animate(
        [
          {
            opacity: 0.18,
            transform: 'perspective(900px) ' + start,
            filter: title ? 'blur(7px)' : 'none',
          },
          { opacity: 1, transform: 'none', filter: 'none' },
        ],
        {
          id: 'chapter',
          duration: title ? 950 : 790,
          delay: Math.min(6, i) * (deckCard ? 130 : 65),
          fill: 'backwards',
          easing: 'cubic-bezier(.17,.78,.2,1)',
        },
      )
    })
  }
  const resize = new ResizeObserver(refresh)
  for (const section of sections) {
    observe.observe(section)
    resize.observe(section)
  }
  fields.forEach((f) => observe.observe(f.node))
  function refresh() {
    dirty = true
    if (!frame && !document.hidden) frame = requestAnimationFrame(tick)
  }
  function tick(time: number) {
    frame = 0
    if (document.hidden) return
    const h = innerHeight
    const moved = dirty
    if (dirty) {
      dirty = false
      const progress = Array.from(live, (n) => ({ n, r: n.getBoundingClientRect() }))
      const closest = (list: HTMLElement[]) =>
        list
          .map((n, i) => ({
            i,
            d: Math.abs(n.getBoundingClientRect().top + n.offsetHeight * 0.5 - h * 0.53),
          }))
          .sort((a, b) => a.d - b.d)[0].i
      const choose =
        years.length && !manual && progress.some((o) => o.n.id === 'journey') ? closest(years) : -1
      const spot =
        deck.length && mobile.matches && progress.some((o) => o.n.id === 'ongoing-projects')
          ? closest(deck)
          : -1
      windows = fields
        .filter((f) => visible.has(f.node))
        .map((field) => ({ field, rect: field.node.getBoundingClientRect() }))
      if (windows.length) {
        const page = document.body.offsetHeight,
          spare = touch.matches ? Math.round(h * 0.2) : 0
        seen = scrollY
        tall = Math.min(page, h + 2 * spare)
        from = Math.max(0, Math.min(page - tall, Math.round(seen) - spare))
      }
      if (choose >= 0) year(choose)
      if (spot >= 0) select(spot)
      if (!reduce())
        for (const { n, r } of progress) {
          const p = Math.max(-1, Math.min(1, (h - 2 * r.top - r.height) / (r.height + h)))
          n.style.setProperty('--travel', p.toFixed(4))
        }
      if (!active() || !visible.size) {
        canvas.hidden = true
        last = 0
        return
      }
      if (!art) {
        void build()
        return
      }
    }
    if (!art || !active() || !windows.length) return
    const dt = last ? time - last : 16
    if (!moved && last && dt < (slow() ? 31 : 15)) {
      frame = requestAnimationFrame(tick)
      return
    }
    if (!low && pace.read(dt)) low = true
    last = time
    const travelling = route.live && home
    const ease = 1 - Math.exp(-Math.min(100, dt) / 165)
    clock = travelling ? route.clock : clock + Math.min(dt, 65) * 0.001
    const ratio = Math.min(
      devicePixelRatio,
      slow() ? 1 : 2,
      Math.sqrt((slow() ? 1100000 : 6000000) / (innerWidth * h)),
    )
    canvas.hidden = false
    canvas.style.height = tall + 'px'
    canvas.style.transform = 'translate3d(0,' + from + 'px,0)'
    art.begin(Math.round(root.clientWidth * ratio), Math.round(tall * ratio), seen - from)
    const q = Math.max(0, Math.min(1, (time - changed) / 740))
    for (const { field: f, rect } of windows) {
      f.x += (f.u - f.x) * ease
      f.y += (f.v - f.y) * ease
      f.spin += (f.goal - f.spin) * (1 - Math.exp(-Math.min(100, dt) / 420))
      f.glow += (Number(f.hot) - f.glow) * ease
      if (f.mode === 5) {
        art.draw(5, rect, ratio, clock, f.x, f.y, f.glow, 0, 0, 0, slow())
        const shown = art.companion(rect, ratio, clock, f.x, f.y, dt / 1000, slow())
        f.node.classList.toggle('alive', shown)
        continue
      }
      art.draw(
        f.mode,
        rect,
        ratio,
        clock,
        f.x + (travelling ? route.x * 0.24 + route.speed * 0.73 : 0),
        f.y + (travelling ? route.y * 0.24 + Math.sin(route.distance * 0.7) * 0.33 : 0),
        f.glow,
        f.mode === 1 ? skill : 0,
        previous,
        q * q * (3 - 2 * q),
        slow(),
        f.spin + (travelling ? Math.sin(route.distance * 0.76) * 0.5 + route.speed * 0.64 : 0),
      )
    }
    frame = requestAnimationFrame(tick)
  }
  function preferences() {
    if (reduce()) {
      document.getAnimations().forEach((anim) => {
        if (anim.id === 'chapter') anim.cancel()
      })
      clear()
      sections.forEach((n) => n.style.removeProperty('--travel'))
    }
    refresh()
  }
  document.addEventListener('ambience', preferences)
  document.addEventListener('graphics', () => {
    low = mobile.matches
    pace.clear()
    preferences()
  })
  motion.addEventListener('change', preferences)
  window.addEventListener(
    'scroll',
    () => {
      manual = false
      refresh()
    },
    { passive: true },
  )
  window.addEventListener('resize', refresh)
  window.addEventListener('pagehide', () => {
    clear()
    cancelAnimationFrame(frame)
    frame = 0
  })
  window.addEventListener('pageshow', refresh)
  document.addEventListener('visibilitychange', refresh)
}
