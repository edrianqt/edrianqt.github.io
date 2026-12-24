// A phone can be set to show every letter larger than planned. These two places
// must stay on one line, so they make room instead of running off the screen.
export function fit() {
  const dial = document.querySelector<HTMLElement>('.dial'),
    face = dial?.querySelector('span'),
    left = document.querySelector<HTMLElement>('.transport'),
    right = document.querySelector<HTMLElement>('.film .inspect')
  // The longest range sets the size for every year, so the page below never
  // moves when the year changes.
  const widest = Array.from(
    document.querySelectorAll<HTMLElement>('.history'),
    (n) => n.dataset.year!,
  ).reduce((a, b) => (b.length > a.length ? b : a), '')
  function place() {
    if (dial?.clientWidth && face) {
      const shown = face.textContent
      dial.style.removeProperty('--fit')
      face.textContent = widest
      const share = dial.clientWidth / face.scrollWidth
      face.textContent = shown
      if (share < 1) dial.style.setProperty('--fit', share.toFixed(3))
    }
    if (left && right)
      left.classList.toggle(
        'raised',
        left.getBoundingClientRect().right > right.getBoundingClientRect().left - 8,
      )
  }
  place()
  addEventListener('resize', place)
  void document.fonts.ready.then(place)
}
