export function projection(enabled: () => boolean, motion: MediaQueryList) {
  const shots = document.querySelectorAll<HTMLElement>(
    '.feature .shot,.case>figure .shot,#ongoing-projects .shot',
  )
  if (!shots.length) return
  const screen = document.createElement('canvas')
  screen.className = 'glass'
  screen.ariaHidden = 'true'
  let device: ReturnType<typeof import('./scene/lens.ts').projector> | undefined
  let current: HTMLElement | null = null,
    frame = 0,
    x = 0.5,
    y = 0.5,
    targetX = 0.5,
    targetY = 0.5,
    power = 0,
    failed = false
  function stop() {
    current = null
    cancelAnimationFrame(frame)
    frame = 0
    screen.remove()
    power = 0
  }
  function release() {
    stop()
    device?.dispose()
    device = undefined
  }
  function draw() {
    frame = 0
    if (!device || !current || !enabled()) return
    const dx = targetX - x,
      dy = targetY - y
    x += dx * 0.26
    y += dy * 0.26
    power += (1 - power) * 0.18
    device.draw(x, y, power, dx, dy)
    if (Math.hypot(dx, dy) > 0.0004 || power < 0.998) frame = requestAnimationFrame(draw)
  }
  function location(e: PointerEvent, node: HTMLElement) {
    const r = node.querySelector('img')!.getBoundingClientRect()
    targetX = (e.clientX - r.left) / r.width
    targetY = (e.clientY - r.top) / r.height
  }
  for (const node of shots) {
    node.onpointerenter = async (e) => {
      if (failed || !enabled() || e.pointerType !== 'mouse') return
      const image = node.querySelector('img')!
      if (!image.naturalWidth || image.hidden) return
      current = node
      location(e, node)
      x = targetX
      y = targetY
      try {
        const { projector } = await import('./scene/render.ts')
        if (current !== node || !enabled()) return
        device ??= projector(screen)
        device.load(image)
        node.append(screen)
        draw()
      } catch {
        release()
        failed = true
      }
    }
    node.onpointermove = (e) => {
      if (current !== node) return
      location(e, node)
      if (!frame && screen.parentElement === node) frame = requestAnimationFrame(draw)
    }
    node.onpointerleave = stop
  }
  screen.addEventListener('webglcontextlost', () => {
    release()
    failed = true
  })
  window.addEventListener('pagehide', release)
  window.addEventListener('resize', stop)
  document.addEventListener('graphics', release)
  motion.addEventListener('change', release)
}
