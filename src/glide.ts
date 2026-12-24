// Wheel scrolling with weight. The page still scrolls natively: this only
// spreads each wheel step over a few frames, so the scrollbar, keyboard,
// touch, anchors and find-in-page behave exactly as before.
export function glide(motion: MediaQueryList) {
  const root = document.documentElement
  const mouse = matchMedia('(hover:hover) and (pointer:fine)')
  let current = 0,
    target = 0,
    frame = 0,
    last = 0,
    ours = -1
  const allowed = () =>
    mouse.matches &&
    !motion.matches &&
    root.dataset.quality !== 'static' &&
    !root.hasAttribute('data-paused') &&
    !root.classList.contains('project-open')
  const limit = () => Math.max(0, root.scrollHeight - innerHeight)
  function stop() {
    cancelAnimationFrame(frame)
    frame = last = 0
    ours = -1
  }
  function step(now: number) {
    frame = 0
    if (!allowed()) return stop()
    const dt = Math.min(50, last ? now - last : 16)
    last = now
    current += (target - current) * (1 - Math.exp(-dt / 118))
    const done = Math.abs(target - current) < 0.5
    if (done) current = target
    ours = current
    scrollTo({ top: current, behavior: 'instant' })
    if (done) last = 0
    else frame = requestAnimationFrame(step)
  }
  // Leave lists, text areas and open panels to scroll themselves.
  function inner(node: Element | null, down: boolean) {
    for (let n = node; n && n !== document.body; n = n.parentElement) {
      if (n.scrollHeight <= n.clientHeight + 1) continue
      const flow = getComputedStyle(n).overflowY
      if (flow !== 'auto' && flow !== 'scroll') continue
      if (down ? n.scrollTop + n.clientHeight < n.scrollHeight - 1 : n.scrollTop > 0) return true
    }
    return false
  }
  addEventListener(
    'wheel',
    (e) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || !allowed()) return
      if (!e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      if ((e.target as Element).closest('dialog,select') || inner(e.target as Element, e.deltaY > 0))
        return
      e.preventDefault()
      const unit = e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? innerHeight * 0.9 : 1
      if (!frame) current = target = scrollY
      target = Math.min(limit(), Math.max(0, target + e.deltaY * unit))
      if (!frame) frame = requestAnimationFrame(step)
    },
    { passive: false },
  )
  // Any other way of moving the page takes over at once.
  addEventListener(
    'scroll',
    () => {
      if (frame && ours >= 0 && Math.abs(scrollY - ours) > 3) stop()
    },
    { passive: true },
  )
  for (const type of ['keydown', 'pointerdown', 'touchstart'])
    addEventListener(type, () => frame && stop(), { passive: true })
}
