import { route } from './scene/journey.ts'
// The astronaut beside the invitation. Drag to turn him, click for a wave.
// Both scenes read the outcome from the shared route, so this file never draws.
export function figure(motion: MediaQueryList) {
  const node = document.querySelector<HTMLElement>('.signal')
  if (!node) return
  const root = document.documentElement
  if (document.body.classList.contains('home'))
    document.addEventListener('figure', () => node.classList.toggle('alive', route.figure))
  const calm = () =>
    motion.matches || root.dataset.quality === 'static' || root.hasAttribute('data-paused')
  let turned = 0,
    lean = 0,
    momentum = 0,
    until = 0,
    frame = 0,
    last = 0,
    held: number | undefined,
    x = 0,
    y = 0,
    travelled = 0
  const full = Math.PI * 2
  function step(now: number) {
    frame = 0
    const dt = Math.min(60, last ? now - last : 16)
    last = now
    if (held === undefined) {
      turned += momentum * dt
      momentum *= Math.exp(-dt / 420)
      // Coast, then come round to face the visitor.
      const home = Math.round(turned / full) * full
      const pull = 1 - Math.exp(-dt / (380 + Math.abs(momentum) * 90000))
      turned += (home - turned) * pull
      lean *= Math.exp(-dt / 260)
    }
    const quick = 1 - Math.exp(-dt / 70)
    route.spin += (turned - route.spin) * quick
    route.tilt += (lean - route.tilt) * quick
    route.wave += (Number(now < until) - route.wave) * (1 - Math.exp(-dt / 150))
    const resting =
      held === undefined &&
      now > until &&
      Math.abs(route.wave) + Math.abs(route.spin - turned) + Math.abs(route.tilt) < 0.002 &&
      Math.abs(turned - Math.round(turned / full) * full) < 0.002
    if (!resting) frame = requestAnimationFrame(step)
    else {
      // Whole turns carry no meaning once he is still.
      turned = route.spin = route.tilt = route.wave = momentum = last = 0
    }
  }
  const wake = () => {
    if (!frame && !calm()) frame = requestAnimationFrame(step)
  }
  function wave() {
    until = performance.now() + 2300
    wake()
  }
  function spin() {
    turned += full
    wake()
  }
  node.removeAttribute('aria-hidden')
  for (const [name, label, act] of [
    ['hail', 'Wave to the astronaut', wave],
    ['spin', 'Spin the astronaut', spin],
  ] as const) {
    const button = document.createElement('button')
    button.className = name
    button.title = label
    button.setAttribute('aria-label', label)
    button.onclick = act
    node.append(button)
  }
  node.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button || calm() || (e.target as Element).closest('button')) return
    held = e.pointerId
    x = e.clientX
    y = e.clientY
    travelled = momentum = 0
    node.setPointerCapture(held)
    node.classList.add('held')
    wake()
  })
  node.addEventListener('pointermove', (e) => {
    if (e.pointerId !== held) return
    const dx = e.clientX - x,
      dy = e.clientY - y
    x = e.clientX
    y = e.clientY
    travelled += Math.abs(dx) + Math.abs(dy)
    turned += dx * 0.0095
    momentum = momentum * 0.6 + (dx * 0.0095) / 16 / 2.5
    lean = Math.max(-0.55, Math.min(0.55, lean + dy * 0.0045))
    wake()
  })
  const release = (e: PointerEvent) => {
    if (e.pointerId !== held) return
    held = undefined
    node.classList.remove('held')
    if (e.type === 'pointerup' && travelled < 7) wave()
    wake()
  }
  node.addEventListener('pointerup', release)
  node.addEventListener('pointercancel', release)
  node.addEventListener('lostpointercapture', release)
  // He greets the visitor the first time they reach him.
  const first = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting || calm()) return
      first.disconnect()
      setTimeout(wave, 900)
    },
    { threshold: 0.72 },
  )
  first.observe(node)
}
