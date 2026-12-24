import { route, crossing, held, measureJourney, itinerary, reading, show } from './journey.ts'
import { pacer } from './pace.ts'
import type { Params } from './render.ts'
import { safeNumber } from '../logic.ts'

export function mount(host: HTMLElement, motion: MediaQueryList, report: (s: string) => void) {
  const id = Number(host.dataset.scene)
  const surface = host.querySelector<HTMLElement>('.object')!
  const poster = surface.querySelector('img')!
  const upright = surface.querySelector('source')
  const canvas = surface.querySelector('canvas')!
  const feedback = host.querySelector<HTMLElement>('.feedback')!
  const sliders = Array.from(host.querySelectorAll<HTMLInputElement>('input[type=range]'))
  const inspect = host.querySelector<HTMLButtonElement>('.inspect')
  const craft = host.querySelector<HTMLElement>('#craft')
  const pause = host.querySelector<HTMLButtonElement>('.pause')
  const reset = host.querySelector<HTMLButtonElement>('.reset')!
  const params: Params = { light: 0, angle: 70, bend: 55, roughness: 36, metalness: 94 }
  let device: ReturnType<typeof import('./render.ts').renderer> | undefined
  let frame = 0,
    version = 0,
    last = 0,
    slow = 0,
    tries = 0
  const pace = pacer()
  let visible = false,
    paused = false,
    low = false,
    failed = false,
    opening = false,
    pending = false,
    away = false
  let flex = 0,
    zoom = id === 1 ? 1 : 0,
    drag: number | undefined,
    original = 0
  let backup = 0,
    settle = 0,
    restSize = 1,
    fastSize = 340,
    painted = false
  // Phones read the text first and open the scene once the page has settled.
  // A slow connection or a small device keeps the still until it is touched.
  let requested = id > 0 || !matchMedia('(max-width:760px)').matches
  function requestScene() {
    if (requested) return
    requested = true
    void sync()
  }
  if (!requested) {
    const { connection, deviceMemory = 4 } = navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string }
      deviceMemory?: number
    }
    if (!connection?.saveData && !/2g|3g/.test(connection?.effectiveType ?? '') && deviceMemory > 2) {
      const soon = () => setTimeout(requestScene, 150)
      if (document.readyState === 'complete') soon()
      else addEventListener('load', soon, { once: true })
    }
  }
  host.addEventListener('pointerdown', requestScene, { once: true, passive: true })
  host.addEventListener('focusin', requestScene, { once: true })
  host.addEventListener('input', requestScene, { once: true })
  const quality = () => document.documentElement.dataset.quality
  const isStatic = () => quality() === 'static' || motion.matches || failed
  const active = () =>
    visible &&
    !away &&
    !document.hidden &&
    !paused &&
    !document.documentElement.classList.contains('project-open')
  const targetZoom = () => (id === 1 ? 1 : opening ? (innerWidth < 760 ? 0.45 : 1) : 0)

  // The opening: a light runs up the cables, closes the ring and draws the mark.
  // It plays over a page that is already readable and hurries along when touched.
  let opened = !!id,
    struck = true,
    hurry = false
  function curtain() {
    if (opened) return
    opened = true
    const entry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    const seen =
      poster.complete && poster.naturalWidth > 0 && Number(getComputedStyle(poster).opacity) > 0.02
    // Too late for a dark start if the still is already showing.
    if (scrollY > innerHeight * 0.3 || entry?.type === 'back_forward') return
    if (seen) {
      route.burst = 0
      return
    }
    route.birth = 0
    struck = false
    for (const type of ['wheel', 'touchmove', 'pointerdown', 'keydown'])
      addEventListener(type, () => (hurry = true), { once: true, passive: true })
  }
  const film = host.closest<HTMLElement>('.arrival')
  const spread = host.querySelector<HTMLButtonElement>('.spread')
  let yaw = 0,
    pitch = 0,
    separated = false,
    progress = 0,
    px = 0,
    py = 0,
    downX = 0,
    downY = 0,
    startYaw = 0,
    startPitch = 0,
    moved = false
  // All views use the same time-based damping, including material inspection.
  const orbit = host.querySelector<HTMLButtonElement>('.orbit')
  let playing = false
  function autoplay(on: boolean) {
    playing = on
    if (orbit) {
      orbit.textContent = on ? 'Stop' : 'Orbit'
      orbit.ariaPressed = String(on)
    }
    schedule()
  }
  if (orbit) orbit.onclick = () => autoplay(!playing)
  let twist = 0,
    material = 0
  const finishes = host.querySelectorAll<HTMLButtonElement>('[data-finish]')
  const torque = host.querySelectorAll<HTMLButtonElement>('[data-torque]')
  function customize(value: number, finish: number) {
    twist = clamp(value, -150, 150)
    material = finish
    finishes.forEach((b, i) => (b.ariaPressed = String(i === material)))
    torque.forEach((b) => (b.disabled = twist === Number(b.dataset.torque) * 150))
    const output = craft?.querySelector('output')
    if (output) output.textContent = 'Twist ' + twist + '°'
    schedule()
  }
  finishes.forEach((b, i) => (b.onclick = () => customize(twist, i)))
  torque.forEach((b) => (b.onclick = () => customize(twist + Number(b.dataset.torque) * 30, material)))
  // Packed shader state: rotation and spread, projection and light, then finish.
  const movement = [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0]
  function separate(on: boolean) {
    separated = on
    if (spread) {
      spread.ariaPressed = String(on)
      spread.children[0].textContent = on ? '−' : '＋'
      spread.children[1].textContent = on ? 'Join layers' : 'Separate layers'
    }
    schedule()
  }
  if (spread) spread.onclick = () => separate(!separated)
  for (const b of host.querySelectorAll<HTMLButtonElement>('[data-turn]'))
    b.onclick = () => {
      yaw += (Number(b.dataset.turn) * Math.PI) / 4
      schedule()
    }
  const clamp = (v: number, min = -1, max = 1) => Math.min(max, Math.max(min, v))
  let position = 0,
    velocity = 0,
    clock = 0,
    hoverX = 0,
    hoverY = 0,
    force = 0,
    inkX = 0,
    inkY = 0
  let stillTime = 0,
    run = true
  const freeze = host.querySelector<HTMLButtonElement>('.freeze')
  if (freeze)
    freeze.onclick = () => {
      run = !run
      if (!run) stillTime = 2000
      freeze.ariaPressed = String(!run)
      freeze.textContent = run ? 'Pause' : 'Play'
      document.documentElement.toggleAttribute('data-paused', !run)
      document.dispatchEvent(new Event('ambience'))
      if (!run) autoplay(false)
      schedule()
    }
  const links = document.querySelector<HTMLElement>('header .links')
  let screenHeight = 1,
    stops: number[] = [],
    measured = false
  function camera() {
    if (!film || !measured) return
    const distance = Math.max(0, scrollY) / screenHeight
    if (distance > 0.01 && !requested && !isStatic()) requestScene()
    progress = isStatic() ? 0 : distance * 1.92
    const header = document.querySelector('header')!
    header.classList.toggle('travelling', distance > 0.42)
    if (opening && distance > 0.58) inspectMode(false, false)
    film.style.setProperty('--depart', String(isStatic() ? 0 : clamp(distance * 1.8, 0)))
    film.classList.toggle('past', distance > 0.62)
    if (!device || Math.abs(position - progress) > 6) position = progress
    schedule()
  }
  if (film) {
    addEventListener('scroll', camera, { passive: true })
    new ResizeObserver(() => {
      screenHeight = Math.max(1, film.offsetHeight)
      stops = measureJourney(screenHeight)
      measured = true
      camera()
    }).observe(document.body)
    film.addEventListener('focusin', (e) => {
      if (!(e.target as HTMLElement).closest('.guide') && scrollY > innerHeight * 0.35)
        scrollTo({ top: 0, behavior: 'instant' })
    })
    // Native pan remains in charge. Touch events continue after pointercancel.
    const touch = (e: TouchEvent) => {
      const point = e.touches[0]
      if (!run || isStatic() || !point || e.touches.length > 1) return
      px = inkX = clamp((point.clientX / innerWidth) * 2 - 1)
      py = inkY = clamp((point.clientY / innerHeight) * 2 - 1)
      stillTime = 0
      schedule()
    }
    const lift = () => {
      px = py = 0
      schedule()
    }
    document.addEventListener('touchmove', touch, { passive: true })
    document.addEventListener('touchend', lift, { passive: true })
    document.addEventListener('touchcancel', lift, { passive: true })
    document.addEventListener(
      'pointermove',
      (e) => {
        if (isStatic() || !run) return
        inkX = clamp((e.clientX / innerWidth) * 2 - 1)
        inkY = clamp((e.clientY / innerHeight) * 2 - 1)
        px = inkX
        py = inkY
        stillTime = 0
        schedule()
      },
      { passive: true },
    )
    document.documentElement.addEventListener('pointerleave', () => {
      px = py = 0
      schedule()
    })
  }
  function step(ms: number) {
    if (!id) {
      const a = 1 - Math.exp(-ms / 96)
      if (playing) yaw += ms * 0.00064
      if (run) clock += ms * 0.001
      stillTime += ms
      hoverX += (px - hoverX) * a
      hoverY += (py - hoverY) * a
      force += ((drag === undefined ? 0 : 1) - force) * a
      velocity += (clamp((progress - position) * 1.8) - velocity) * a
      position +=
        (progress - position) * (1 - Math.exp(-ms / (Math.abs(progress - position) > 1 ? 65 : 98)))
      if (Math.abs(progress - position) < 0.0002) position = progress
      if (route.birth < 1) {
        route.birth = Math.min(1, route.birth + (Math.min(ms, 50) / 2500) * (hurry ? 6 : 1))
        if (!struck && route.birth > 0.75) {
          struck = true
          route.burst = 0
        }
      }
      if (route.burst < 9) route.burst = Math.min(9, route.burst + Math.min(ms, 50) / 1000)
      const phase = itinerary(stops, position)
      Object.assign(route, {
        phase,
        clock,
        distance: held(position),
        verse: reading((position / 1.92) * screenHeight),
        speed: velocity,
        x: hoverX,
        y: hoverY,
        live: true,
        ...crossing((position / 1.92) * screenHeight),
      })
      const target = [
        yaw,
        pitch,
        separated ? 1 : 0,
        0,
        1,
        0,
        0,
        0,
        (twist * Math.PI) / 180,
        material === 1 ? 1 : 0,
        material === 2 ? 1 : 0,
      ]
      let settled = stillTime > 1350 && Math.abs(position - progress) < 0.001 && route.burst > 3
      for (let i = 0; i < target.length; i++) {
        movement[i] += (target[i] - movement[i]) * a
        if (Math.abs(target[i] - movement[i]) > 0.001) settled = false
      }
      movement.splice(11, 9, clock, route.distance, hoverX, hoverY, force, velocity, inkX, inkY, phase)
      links?.style.setProperty('--rush', velocity.toFixed(3))
      return !playing && settled
    }
    if (id > 1) return true
    const ease = 1 - Math.exp(-ms / (drag === undefined ? 89 : 49))
    let done = true
    for (const [i, v] of [yaw, pitch].entries()) {
      movement[i] += (v - movement[i]) * ease
      if (Math.abs(movement[i] - v) > 0.001) done = false
    }
    return done
  }
  function updatePoster() {
    const side = backup < 0 ? 'left' : backup > 0 ? 'right' : 'mid'
    const index = id
    const next = '/images/scene-' + index + '-' + side + '.webp'
    if (poster.getAttribute('src') !== next) {
      if (upright) upright.srcset = next.replace('.webp', '-tall.webp')
      poster.src = next
    }
  }
  function describe() {
    const state = failed
      ? '3D unavailable'
      : motion.matches
        ? 'Reduced motion'
        : quality() === 'static'
          ? 'Static'
          : paused
            ? 'Paused'
            : device
              ? (low ? 'Low' : 'Full') + ' detail'
              : 'Ready to load'
    if (!id) document.documentElement.classList.toggle('no-flight', isStatic())
    host.classList.toggle('still', isStatic())
    report(state)
    feedback.textContent = paused
      ? 'Paused · Resume to see changes'
      : isStatic()
        ? state + ' · Three stills'
        : ''
    if (freeze) freeze.hidden = isStatic()
    if (pause) pause.hidden = isStatic()
    if (isStatic() && paused) {
      paused = false
      sliders.forEach((s) => (s.disabled = false))
      host.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach((b) => (b.disabled = false))
      if (pause) pause.textContent = 'Pause'
      feedback.textContent = state + ' · Three stills'
    }
  }
  function resize() {
    restSize = Math.max(
      1,
      Math.round(
        Math.min(
          !id ? (low ? 1120 : route.plain ? 2200 : 3840) : low ? 630 : 1540,
          surface.clientWidth * Math.min(low ? 1 : 2, window.devicePixelRatio || 1),
        ),
      ),
    )
    setSize(restSize)
  }
  function setSize(side: number) {
    const h = id
      ? side
      : Math.max(1, Math.round((side * surface.clientHeight) / Math.max(1, surface.clientWidth)))
    if (canvas.width !== side || canvas.height !== h) {
      canvas.width = side
      canvas.height = h
    }
  }
  function stop() {
    clearTimeout(settle)
    cancelAnimationFrame(frame)
    frame = 0
    last = 0
  }
  function release() {
    stop()
    version++
    pending = false
    if (!id) {
      route.live = false
      show(false)
    }
    host.classList.remove('rendering')
    device?.destroy()
    device = undefined
    updatePoster()
  }
  function fail() {
    failed = true
    autoplay(false)
    camera()
    release()
    describe()
  }
  function schedule() {
    if (!frame && active() && device) {
      clearTimeout(settle)
      frame = requestAnimationFrame(draw)
    }
  }
  function draw(now: number) {
    frame = 0
    if (!active() || !device) return
    const ms = last ? now - last : 16
    last = now
    if ((!id ? stillTime < 1250 : true) && !low) {
      const load = pace.read(ms)
      if (load) {
        pace.clear()
        if (load < 2 && 'lighten' in device && device.lighten()) {
          resize()
          schedule()
          return
        }
        release()
        low = true
        slow = 0
        void sync()
        return
      }
    } else if (low && ms > 40 && ms < 400 && ++slow > 5) {
      // Degrade only the active frame on a sustained slow renderer.
      fastSize = !id ? 240 : id === 1 ? 304 : 232
    }
    const delta = Math.min(90, Math.max(1, ms))
    flex += (params.light / 100 - flex) * (1 - Math.exp(-delta / 65))
    zoom += (targetZoom() - zoom) * (1 - Math.exp(-delta / 88))
    const done =
      step(delta) && Math.abs(flex - params.light / 100) < 0.001 && Math.abs(zoom - targetZoom()) < 0.001
    if (done) {
      flex = params.light / 100
      zoom = targetZoom()
    }
    const resolution = restSize
    if (!low) setSize(resolution)
    if (!id && low) {
      const limit = done
        ? position > 1
          ? 820
          : 1040
        : position > 1
          ? Math.max(580, fastSize * 2)
          : Math.max(480, fastSize * 1.65)
      setSize(Math.min(restSize, Math.round(limit)))
    }
    if (low && id) {
      clearTimeout(settle)
      if (!done || drag !== undefined)
        setSize(Math.min(progress > 0.18 ? Math.max(fastSize, 520) : fastSize, resolution))
      if (done && drag === undefined && canvas.width !== resolution) {
        settle = window.setTimeout(() => {
          if (active() && device) {
            setSize(resolution)
            schedule()
          }
        }, 125)
      }
    }
    try {
      device.draw(params, flex, zoom, movement, !done || drag !== undefined)
      if (!host.classList.contains('rendering')) host.classList.add('rendering')
    } catch {
      fail()
      return
    }
    if (!id && run) {
      // The figure keeps moving, so only an empty view may slow down.
      if (done && low) {
        settle = window.setTimeout(schedule, route.figure ? 24 : 75)
      } else schedule()
    } else if (done) last = 0
    else schedule()
  }
  async function sync() {
    if (isStatic()) {
      release()
      describe()
      return
    }
    if (!active() || !requested) {
      stop()
      describe()
      return
    }
    if (device) {
      resize()
      schedule()
      describe()
      return
    }
    if (pending) return
    pending = true
    const token = ++version
    try {
      if (!painted) {
        // Let the words, or a study's still, paint before asking the driver to compile GLSL.
        if (id)
          await Promise.race([
            poster.decode().catch(() => undefined),
            new Promise((resolve) => setTimeout(resolve, 750)),
          ])
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        )
        painted = true
        if (token !== version) return
        if (!active()) {
          pending = false
          return
        }
      }
      const { renderer } = await import('./render.ts')
      if (token !== version) return
      pending = false
      if (!active()) return
      resize()
      if (id < 2 && !low) {
        // A software rasterizer must shade on the CPU. Start at the lower
        // tessellation there, without retaining or transmitting the driver name.
        const gl = canvas.getContext('webgl2', { alpha: true, antialias: true })
        const info = gl?.getExtension('WEBGL_debug_renderer_info')
        if (
          gl &&
          info &&
          /swiftshader|llvmpipe|software rasterizer|basic render/i.test(
            gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
          )
        ) {
          low = true

          resize()
        }
      }
      device = renderer(canvas, id, low)
      curtain()
      schedule()
      describe()
    } catch {
      if (version === token) fail()
    }
  }
  function changeQuality() {
    release()
    low =
      quality() === 'low' ||
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true
    slow = 0
    route.plain = false
    pace.clear()
    fastSize = id < 2 ? 420 : 340
    if (isStatic()) {
      autoplay(false)
      px = py = 0
      film?.style.setProperty('--aim', '0')
      film?.style.setProperty('--elev', '0')
    }
    if (measured) camera()
    void sync()
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    fail()
    tries++
  })
  canvas.addEventListener('webglcontextrestored', () => {
    if (tries === 1) {
      failed = false
      void sync()
    }
  })
  function values(write = true, source?: HTMLInputElement) {
    if (!id) {
      params.light = sliders[0].valueAsNumber
      backup = Math.abs(params.light) < 25 ? 0 : Math.sign(params.light)
      if (isStatic()) updatePoster()
      schedule()
      return
    }
    const url = new URL(location.href)
    if (id) for (const key of Object.keys(params)) url.searchParams.delete(key)
    for (const input of sliders) {
      const name = input.name as keyof Params
      const v = safeNumber(input.value, Number(input.min), Number(input.max), Number(input.defaultValue))
      params[name] = v
      if (input.nextElementSibling?.tagName === 'OUTPUT') input.nextElementSibling.textContent = String(v)
      if (String(v) === input.defaultValue) url.searchParams.delete(name)
      else url.searchParams.set(name, String(v))
      if (source === input)
        backup =
          input.name === 'light'
            ? Math.abs(v) < 25
              ? 0
              : Math.sign(v)
            : Math.sign(v - Number(input.defaultValue))
    }
    if (write && id && location.href !== url.href) {
      if (drag === undefined) history.replaceState(null, '', url)
    }
    if (isStatic() && !paused) updatePoster()
    schedule()
  }
  const search = new URLSearchParams(location.search)
  for (const input of sliders) {
    if (id)
      input.value = String(
        safeNumber(
          search.get(input.name),
          Number(input.min),
          Number(input.max),
          Number(input.defaultValue),
        ),
      )
    input.oninput = () => values(true, input)
  }
  backup = Math.sign(Number(sliders[0].value))
  values(true)
  flex = params.light / 100
  function light(e: PointerEvent) {
    const rect = surface.getBoundingClientRect()
    sliders[0].value = String(Math.round((200 * (e.clientX - rect.left)) / Math.max(1, rect.width) - 100))
    values(true, sliders[0])
  }
  surface.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0 || paused) return
    drag = e.pointerId
    autoplay(false)
    stillTime = 0
    downX = e.clientX
    downY = e.clientY
    startYaw = yaw
    startPitch = pitch
    moved = false
    original = params.light
    surface.setPointerCapture(drag)
    light(e)
  }
  surface.onpointermove = (e) => {
    if (drag === e.pointerId) {
      const x = e.clientX - downX,
        y = e.clientY - downY
      if (Math.hypot(x, y) > 5) moved = true
      if (id < 2 && !isStatic()) {
        yaw = startYaw + (x * 5) / surface.offsetWidth
        pitch = clamp(startPitch + (y * 3) / surface.offsetWidth, -1.4, 1.4)
      }
      light(e)
    }
  }
  surface.onpointerup = (e) => {
    if (drag === e.pointerId) {
      drag = undefined
      if (!moved && !id && !isStatic()) {
        sliders[0].value = String(original)
        separate(!separated)
        // Fast tapping must not turn into a strobe.
        if (route.burst > 0.5) route.burst = 0
      }
      values()
    }
  }
  function cancel() {
    if (drag !== undefined) {
      drag = undefined
      yaw = startYaw
      pitch = startPitch
      sliders[0].value = String(original)
      values(true, sliders[0])
    }
  }
  surface.onpointercancel = cancel
  surface.onlostpointercapture = cancel
  function inspectMode(show: boolean, focus = true) {
    if (!craft || !inspect) return
    opening = show
    const intro = film?.querySelector<HTMLElement>('.intro')
    if (intro) intro.inert = show
    craft.hidden = !show
    inspect.setAttribute('aria-expanded', String(show))
    if (show && film && scrollY > 0) film.scrollIntoView({ block: 'start', behavior: 'instant' })

    if (focus) (show ? craft.querySelector('button')! : inspect).focus({ preventScroll: true })
    if (isStatic()) updatePoster()
    schedule()
  }
  if (inspect && craft) {
    inspect.onclick = () => inspectMode(!opening)
    craft.querySelector('button')!.onclick = () => inspectMode(false)
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      autoplay(false)
      cancel()
      if (opening) inspectMode(false)
    }
  })
  function setPause(value: boolean) {
    paused = value
    if (pause) pause.textContent = value ? 'Resume' : 'Pause'
    sliders.forEach((s) => (s.disabled = value))
    host.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach((b) => (b.disabled = value))
    void sync()
  }
  if (pause) pause.onclick = () => setPause(!paused)
  for (const button of host.querySelectorAll<HTMLButtonElement>('[data-preset]')) {
    button.onclick = () => {
      const side = Number(button.dataset.preset)
      const preset =
        id === 1
          ? [75 * side, 42 + 32 * side, 94]
          : id === 2
            ? [75 * side, 70 + 29 * side, 55 + 35 * side]
            : [75 * side, 32 + 21 * side, 45 + 32 * side]
      sliders.forEach((input, i) => (input.value = String(preset[i])))
      backup = side
      values()
    }
  }
  reset.onclick = () => {
    cancel()
    autoplay(false)
    customize(0, 0)
    yaw = pitch = px = py = 0
    separate(false)
    inspectMode(false, false)
    sliders.forEach((s) => (s.value = s.defaultValue))
    backup = 0
    setPause(false)
    values()
  }
  document.addEventListener('graphics', changeQuality)
  motion.addEventListener('change', changeQuality)
  document.addEventListener('projectclose', () => schedule())
  document.addEventListener('visibilitychange', () => void sync())
  window.addEventListener('pagehide', () => {
    away = true
    release()
  })
  window.addEventListener('pageshow', () => {
    away = false
    void sync()
  })
  new ResizeObserver(() => void sync()).observe(surface)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    void sync()
  }).observe(surface)
  changeQuality()
}
