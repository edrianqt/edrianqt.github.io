// Apple devices ask for part of a video first and give up when a host answers
// with all of it, as this one does. They get an H.264 copy as a finished
// download instead. Everyone else streams the WebM.
const apple = /apple/i.test(navigator.vendor)
const clips = new Map<string, Promise<string>>()
function clip(slug: string) {
  let ready = clips.get(slug)
  if (!ready) {
    ready = fetch('/reels/' + slug + '.mp4').then(async (response) => {
      if (!response.ok) throw Error('Clip unavailable')
      return URL.createObjectURL(await response.blob())
    })
    ready.catch(() => clips.delete(slug))
    clips.set(slug, ready)
  }
  return ready
}
// Move one decoder between the panel and the viewer without seeking on entry.
export function reels(
  links: HTMLAnchorElement[],
  screen: HTMLElement,
  allowed: () => boolean,
  motion: MediaQueryList,
) {
  const movie = document.createElement('video')
  movie.muted = true
  movie.defaultMuted = true
  movie.loop = true
  movie.playsInline = true
  movie.className = 'reel-film'
  movie.ariaHidden = 'true'
  let current = '',
    selected: HTMLAnchorElement | undefined,
    inside = false
  const clean = () => {
    movie.pause()
    movie.remove()
    movie.classList.remove('running')
    selected = undefined
  }
  const play = (link: HTMLAnchorElement, host: HTMLElement) => {
    const slug = link.dataset.reel
    if (!slug || !allowed() || document.hidden) {
      clean()
      return
    }
    if (current !== slug) {
      movie.classList.remove('running')
      current = slug
      if (!apple) movie.src = '/reels/' + slug + '.webm'
    }
    selected = link
    if (movie.parentElement !== host) host.append(movie)
    const stopped = () => {
      if (movie.paused && selected === link) clean()
    }
    if (!apple) {
      void movie.play().catch(stopped)
      return
    }
    void clip(slug)
      .then((url) => {
        // The visitor may have moved on while it downloaded.
        if (selected !== link || current !== slug) return
        if (movie.src !== url) movie.src = url
        return movie.play()
      })
      .catch(stopped)
  }
  movie.onplaying = () => movie.classList.add('running')
  movie.onerror = () => {
    current = ''
    clean()
  }
  function start(link: HTMLAnchorElement) {
    if (!inside) play(link, link.querySelector('.shot') || link)
  }
  for (const link of links.filter((l) => l.dataset.reel)) {
    link.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'touch') start(link)
    })
    link.addEventListener('focus', () => {
      if (link.matches(':focus-visible')) start(link)
    })
    const stop = () => {
      if (!inside && selected === link) clean()
    }
    link.addEventListener('pointerleave', stop)
    link.addEventListener('blur', stop)
  }
  const check = () => {
    if (!allowed() || document.hidden) clean()
  }
  document.addEventListener('visibilitychange', check)
  document.addEventListener('ambience', check)
  document.addEventListener('graphics', check)
  motion.addEventListener('change', check)
  addEventListener('pagehide', clean)
  return {
    open(link: HTMLAnchorElement) {
      inside = true
      play(link, screen)
    },
    release() {
      inside = false
      clean()
    },
  }
}
