// Small capitals resolve out of noise when they arrive or are pointed at.
// Only visible text nodes change; the accessible name is pinned meanwhile.
const glyphs = 'ABCDEFGHKLMNPRSTUVXYZ0123456789/—+'
export function cipher(motion: MediaQueryList) {
  const root = document.documentElement
  const calm = () =>
    motion.matches || root.dataset.quality === 'static' || root.hasAttribute('data-paused')
  const busy = new Map<HTMLElement, { nodes: [Text, string][]; start: number; pinned: boolean }>()
  let frame = 0
  function restore(node: HTMLElement) {
    const job = busy.get(node)
    if (!job) return
    for (const [text, value] of job.nodes) text.data = value
    if (job.pinned) node.removeAttribute('aria-label')
    busy.delete(node)
  }
  function step(now: number) {
    frame = 0
    for (const [node, job] of busy) {
      job.start ||= now
      const t = (now - job.start) / 1000
      let open = false
      for (const [text, value] of job.nodes) {
        const settled = Math.floor(t * 34 - 4)
        if (settled < value.length) open = true
        text.data = Array.from(value, (c, i) =>
          i < settled || c === ' '
            ? c
            : i > settled + 9
              ? '\u00a0'
              : glyphs[(i * 7 + Math.floor(now / 45) * 11) % glyphs.length],
        ).join('')
      }
      if (!open) restore(node)
    }
    if (busy.size) frame = requestAnimationFrame(step)
  }
  function decode(node: HTMLElement) {
    if (calm() || busy.has(node)) return
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT)
    const nodes: [Text, string][] = []
    while (walker.nextNode()) {
      const text = walker.currentNode as Text
      if (text.data.trim()) nodes.push([text, text.data])
    }
    if (!nodes.length) return
    const pinned = node.matches('a,button') && !node.hasAttribute('aria-label')
    if (pinned) node.setAttribute('aria-label', node.textContent!.trim())
    busy.set(node, { nodes, start: 0, pinned })
    if (!frame) frame = requestAnimationFrame(step)
  }
  const list = (q: string) => Array.from(document.querySelectorAll<HTMLElement>(q))
  const arrivals = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries)
      if (isIntersecting) {
        arrivals.unobserve(target)
        decode(target as HTMLElement)
      }
  })
  list('.kicker,.labno,.chapter>span:first-child').forEach((n) => arrivals.observe(n))
  for (const node of list('header .links a,.base a:not(.brand),#work .sectionhead a,.scrollcue')) {
    node.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') decode(node)
    })
    node.addEventListener('focus', () => decode(node))
  }
  const change = () => {
    if (calm()) for (const node of [...busy.keys()]) restore(node)
  }
  motion.addEventListener('change', change)
  document.addEventListener('graphics', change)
  document.addEventListener('ambience', change)
}
