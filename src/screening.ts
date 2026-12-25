import { reels } from './reels.ts'
import { refraction } from './refraction.ts'
const clamp = (x: number) => Math.min(1, Math.max(0, x))
const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x))
export function screening(motion: MediaQueryList) {
  const dialog = document.querySelector<HTMLDialogElement>('.screening')!
  if (!dialog || !dialog.showModal) return
  const root = document.documentElement
  const notes = dialog.querySelector<HTMLElement>('.notes')!,
    screen = dialog.querySelector<HTMLElement>('.screen')!
  const rift = dialog.querySelector<HTMLElement>('.rift')!,
    poster = new Image(),
    image = new Image()
  const leave = dialog.querySelector<HTMLButtonElement>('.leave')!
  const canvas = document.createElement('canvas')
  canvas.addEventListener('webglcontextlost', () => {
    poster.hidden = false
    canvas.remove()
  })
  const title = document.title
  const allowed = () =>
    !motion.matches && root.dataset.quality !== 'static' && !root.hasAttribute('data-paused')
  const links = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('.feature .cover,.wall a,.workrow .entry'),
  )
  const reel = reels(links, screen, allowed, motion)
  let current: HTMLAnchorElement | undefined, source: HTMLElement | undefined
  let lens: ReturnType<typeof refraction>,
    frame = 0,
    progress = 0,
    last = 0,
    target = 0,
    scroll = 0
  let others: HTMLElement[] = [],
    opened = 0
  const layout = () => dialog.style.setProperty('--detail', notes.offsetHeight + 'px')
  new ResizeObserver(layout).observe(notes)
  function finish() {
    reel.release()
    dialog.close()
    if (source) source.style.removeProperty('visibility')
    for (const el of others) {
      el.style.removeProperty('scale')
      el.style.removeProperty('translate')
    }
    current?.focus({ preventScroll: true })
    current = source = undefined
    lens?.dispose()
    lens = undefined
    canvas.remove()
    document.title = title
    root.classList.remove('project-open')
    document.dispatchEvent(new Event('projectclose'))
    if (Math.abs(scrollY - scroll) > 1) scrollTo({ top: scroll, behavior: 'instant' })
  }
  function animate(now: number) {
    frame = 0
    if (!source) return
    if (!source.offsetWidth) {
      finish()
      return
    }
    // Real time, so a slow screen closes a project as quickly as a fast one.
    const dt = last ? Math.min(250, now - last) : 0
    last = now
    progress = allowed() ? clamp(progress + (target ? dt / 1150 : -dt / 895)) : target
    const p = progress
    if (!p && !target) {
      finish()
      return
    }
    const bounds = source.getBoundingClientRect()
    const w = innerWidth,
      h = innerHeight
    const x = bounds.left + bounds.width * 0.5,
      y = bounds.top + bounds.height * 0.5
    const lead = smooth(p / 0.81)
    const bend = smooth((p - 0.21) / 0.59)
    const open = smooth((p - 0.36) / 0.44)
    const text = smooth((p - 0.2) / 0.75)
    const side = x / w - 0.5
    const width = bounds.width + (Math.max(w * 1.45, h * 1.87) - bounds.width) * lead
    const height = (width * source.offsetHeight) / Math.max(1, source.offsetWidth)
    const sx = (x - w * 0.5) * (1 - lead),
      sy = (y - h * 0.5) * (1 - lead)
    const angle =
      (source.matches('.cover') ? side * 62 : 0) * (1 - lead) + Math.sin(Math.PI * lead) * side * 40
    rift.style.width = bounds.width + 'px'
    rift.style.height = (bounds.width * height) / width + 'px'
    rift.style.transform =
      'translate3d(' +
      (w * 0.5 + sx - bounds.width * 0.5) +
      'px,' +
      (h * 0.5 + sy - ((bounds.width * height) / width) * 0.5) +
      'px,0) perspective(1700px) rotateY(' +
      angle +
      'deg) rotateZ(' +
      Math.sin(Math.PI * lead) * side * 12 +
      'deg) scale(' +
      width / bounds.width +
      ')'
    rift.hidden = p >= 0.8
    rift.style.opacity = String(1 - smooth((p - 0.52) / 0.27))
    if (p < 0.8) lens?.draw(bend)
    dialog.style.setProperty('--open', String(open))
    dialog.style.setProperty('--text', String(text))
    for (const el of others) {
      const direction = el.closest('.feature')?.matches(':nth-of-type(even)') ? 1 : -1
      el.style.translate = direction * lead * 41 + 'vw 0'
      el.style.scale = String(1 + lead * 0.61)
    }
    if (progress !== target) frame = requestAnimationFrame(animate)
  }
  function play(value: number) {
    cancelAnimationFrame(frame)
    last = 0
    target = value
    animate(performance.now())
  }
  function enter(link: HTMLAnchorElement, push: boolean) {
    const slug = link.pathname.split('/')[2]
    const template = document.querySelector<HTMLTemplateElement>('template[data-pass="' + slug + '"]')
    // In the gallery the title strip opens along with the picture. In a list only
    // the picture does, and on the wall a tile is nothing but its picture.
    const node = link.closest('.reel') ? link : (link.querySelector<HTMLElement>('.shot') ?? link)
    const img = node.querySelector('img')
    if (!template || !img || !img.naturalWidth || !node.offsetWidth) return false
    if (current === link) {
      if (push) history.pushState({ screening: links.indexOf(link) }, '', link.href)
      play(1)
      return true
    }
    if (push) history.pushState({ screening: links.indexOf(link) }, '', link.href)
    current = link
    source = node
    scroll = scrollY
    others = Array.from(document.querySelectorAll<HTMLElement>('.feature .cover:not([inert])')).filter(
      (n) => n !== link,
    )
    notes.replaceChildren(template.content.cloneNode(true))
    dialog.setAttribute('aria-labelledby', 'title-' + slug)
    document.title = notes.querySelector('h2')!.textContent + ' · Edrian Nathaniel'
    image.alt = img.alt || link.ariaLabel || ''
    image.onerror = () => {
      image.onerror = null
      image.src = img.currentSrc || img.src
    }
    image.src = img.currentSrc || img.src
    poster.src = image.src
    poster.alt = ''
    rift.prepend(poster)
    screen.append(image)
    if (innerWidth > 630) image.src = image.src.replace(/-\d+\.webp$/, '-1440.webp')
    if (allowed())
      try {
        lens = refraction(node, img, canvas)
        if (lens) rift.append(canvas)
      } catch {
        canvas.remove()
      }
    poster.hidden = !!lens
    node.style.visibility = 'hidden'
    root.classList.add('project-open')
    reel.open(link)
    dialog.showModal()
    dialog.scrollTop = 0
    layout()
    opened = performance.now()
    play(1)
    return true
  }
  links.forEach((link) =>
    link.addEventListener('click', (e) => {
      if (
        e.defaultPrevented ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.shiftKey ||
        e.button !== 0 ||
        !allowed()
      )
        return
      if (enter(link, true)) e.preventDefault()
    }),
  )
  function close() {
    if (target && Number.isInteger(history.state?.screening)) {
      history.back()
    }
  }
  leave.onclick = close
  dialog.oncancel = (e) => {
    e.preventDefault()
    close()
  }
  dialog.onclick = (e) => {
    if (e.target === dialog) close()
  }
  dialog.onwheel = (e) => {
    if (e.ctrlKey || Math.abs(e.deltaY) < 3 || performance.now() - opened < 550) return
    if (
      getComputedStyle(dialog).overflowY === 'auto' &&
      dialog.scrollHeight > dialog.clientHeight + 1 &&
      (e.deltaY > 0
        ? dialog.scrollTop + dialog.clientHeight < dialog.scrollHeight - 1
        : dialog.scrollTop > 0)
    )
      return
    e.preventDefault()
    close()
  }
  let touchY = 0
  dialog.ontouchstart = (e) => {
    touchY = e.touches[0].clientY
  }
  dialog.ontouchend = (e) => {
    if (e.changedTouches.length !== 1 || dialog.scrollHeight > dialog.clientHeight + 1) return
    if (Math.abs(e.changedTouches[0].clientY - touchY) > 45) close()
  }
  dialog.onpointermove = (e) => {
    if (!allowed() || e.pointerType !== 'mouse') return
    screen.style.setProperty('--look', String((2 * e.clientX) / innerWidth - 1))
    screen.style.setProperty('--rise', String((2 * e.clientY) / innerHeight - 1))
  }
  notes.addEventListener('click', (e) => {
    const anchor = (e.target as Element).closest('a')
    if (anchor?.href === location.href && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
      e.preventDefault()
      location.replace(anchor.href)
    }
  })
  addEventListener('popstate', (e) => {
    if (Number.isInteger(e.state?.screening)) {
      const link = links[e.state.screening]
      if (!link || !enter(link, false)) location.reload()
    } else if (current) play(0)
  })
  addEventListener('pageshow', () => {
    if (current && !Number.isInteger(history.state?.screening)) play(0)
  })
}
