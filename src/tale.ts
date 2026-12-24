// The words over the astronaut's flight, and the way past it.
// Both exist only while the flight does: without the scene the passage is closed.
export function tale(motion: MediaQueryList) {
  const passage = document.querySelector<HTMLElement>('#passage')
  if (!passage) return
  const box = passage.querySelector<HTMLElement>('.tale')!,
    escape = passage.querySelector<HTMLAnchorElement>('.escape')!
  const lines = Array.from(box.querySelectorAll<HTMLElement>('p'), (node) => {
    const line = node.querySelector('strong')!
    // Each word rises on its own.
    const words = line.textContent!.split(' ').map((word, i) => {
      const outer = document.createElement('span'),
        inner = document.createElement('span')
      inner.textContent = word
      inner.style.setProperty('--i', String(i))
      outer.append(inner)
      return outer
    })
    line.replaceChildren(...words.flatMap((w) => [w, ' ']))
    return { node, from: Number(node.dataset.from), to: Number(node.dataset.to) }
  })
  let frame = 0
  function read() {
    frame = 0
    const box_ = passage!.getBoundingClientRect(),
      span = box_.height - innerHeight
    const p = span > innerHeight * 0.5 ? -box_.top / span : -9
    let speaking = false
    for (const { node, from, to } of lines) {
      const on = p >= from && p < to
      node.classList.toggle('on', on)
      // Words leave upwards when the page moves on, downwards when it goes back.
      node.classList.toggle('gone', p >= to)
      speaking ||= on
    }
    box.classList.toggle('on', speaking)
    escape.classList.toggle('on', p > -0.02 && p < 0.93)
  }
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(read)
  }
  addEventListener('scroll', schedule, { passive: true })
  addEventListener('resize', schedule)
  document.addEventListener('graphics', schedule)
  document.addEventListener('ambience', schedule)
  motion.addEventListener('change', schedule)
  new ResizeObserver(schedule).observe(passage)
  escape.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const target = document.querySelector<HTMLElement>(escape.hash)
    if (!target) return
    e.preventDefault()
    history.pushState(null, '', escape.hash)
    leap(document.documentElement.scrollHeight, target)
  })
}
// Long jumps cut through a short dip to dark. Smooth scrolling over thirty
// screens would throw every scene, and one bright flash, past the visitor.
export function leap(top: number, focus: HTMLElement) {
  const veil = document.createElement('div')
  veil.className = 'dip'
  document.body.append(veil)
  const land = () => {
    scrollTo({ top, behavior: 'instant' })
    focus.tabIndex = -1
    focus.focus({ preventScroll: true })
  }
  veil
    .animate({ opacity: [0, 1] }, { duration: 170, easing: 'ease-out', fill: 'forwards' })
    .finished.then(() => {
      land()
      return veil.animate(
        { opacity: [1, 1, 0] },
        { duration: 620, easing: 'ease-out', fill: 'forwards', id: 'dip' },
      ).finished
    })
    .catch(land)
    .finally(() => veil.remove())
}
