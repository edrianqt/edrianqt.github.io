import { leap } from './tale.ts'
// Each note is local. Nothing plays until Sound is selected.
export function atmosphere(motion: MediaQueryList) {
  const button = document.querySelector<HTMLButtonElement>('.audio')
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.guide a'))
  const targets = links.map((a) => document.querySelector<HTMLElement>(a.hash)!)
  let sound: AudioContext | undefined, mix: GainNode | undefined, filter: BiquadFilterNode | undefined
  let sounding = false,
    key = -1,
    last = -1
  function tone(frequency: number) {
    if (!sound || !mix || !sounding || document.hidden) return
    const now = sound.currentTime
    const voice = sound.createOscillator(),
      gain = sound.createGain()
    voice.frequency.value = frequency
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(0.076, now + 0.06)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.1)
    voice.connect(gain).connect(mix)
    voice.start()
    voice.stop(now + 2.12)
  }
  if (button)
    button.onclick = async () => {
      if (!sound) {
        sound = new AudioContext()
        filter = sound.createBiquadFilter()
        filter.frequency.value = 440
        mix = sound.createGain()
        mix.gain.value = 0
        filter.connect(mix).connect(sound.destination)
        for (const hz of [73.42, 110, 146.83, 220.35, 293.66]) {
          const o = sound.createOscillator(),
            g = sound.createGain()
          o.type = 'triangle'
          o.frequency.value = hz
          g.gain.value = 9 / hz
          o.connect(g).connect(filter)
          o.start()
        }
      }
      sounding = !sounding
      button.ariaPressed = String(sounding)
      button.textContent = sounding ? 'Sound on' : 'Sound off'
      if (sounding) await sound.resume()
      mix!.gain.setTargetAtTime(sounding ? 0.54 : 0, sound.currentTime, 0.16)
      tone(440)
    }
  document.addEventListener('visibilitychange', () => {
    if (sound) void (document.hidden ? sound.suspend() : sounding ? sound.resume() : undefined)
  })
  window.addEventListener('pagehide', () => void sound?.suspend())
  window.addEventListener('pageshow', () => {
    if (sounding) void sound?.resume()
  })
  document.addEventListener(
    'pointermove',
    (e) => {
      if (!sounding || !sound || !filter) return
      filter.frequency.setTargetAtTime(200 + (e.clientX / innerWidth) * 1100, sound.currentTime, 0.06)
      const next = Math.floor((e.clientX / innerWidth) * 7)
      if (next !== key && sound.currentTime - last > 0.19) {
        tone([220, 293.66, 330, 440, 493.88, 587.33, 660][Math.min(6, next)])
        last = sound.currentTime
        key = next
      }
    },
    { passive: true },
  )
  let stops: number[] = [],
    current = -1
  function position() {
    const i = Math.max(
      0,
      stops.findLastIndex((y) => y <= scrollY + innerHeight * 0.5),
    )
    if (i === current) return
    current = i
    links.forEach((a, j) => {
      if (j === i) a.setAttribute('aria-current', 'location')
      else a.removeAttribute('aria-current')
    })
  }
  if (links.length) {
    addEventListener('scroll', position, { passive: true })
    new ResizeObserver(() => {
      stops = targets.map((n) => n.getBoundingClientRect().top + scrollY)
      position()
    }).observe(document.body)
  }
  for (const a of document.querySelectorAll<HTMLAnchorElement>('.guide a,.explore,.scrollcue')) {
    a.addEventListener('click', (e) => {
      if (
        motion.matches ||
        document.documentElement.dataset.quality === 'static' ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      )
        return
      const target = document.querySelector<HTMLElement>(a.hash)
      if (!target) return
      e.preventDefault()
      history.pushState(null, '', a.hash)
      const top = target.getBoundingClientRect().top + scrollY
      if (Math.abs(top - scrollY) > innerHeight * 8) {
        leap(target.closest('footer') ? document.documentElement.scrollHeight : top, target)
        return
      }
      target.tabIndex = -1
      target.focus({ preventScroll: true })
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }
}
