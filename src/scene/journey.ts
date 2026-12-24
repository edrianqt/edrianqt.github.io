// All metrics use untransformed layout coordinates. Measuring on resize keeps
// the path independent of mobile browser chrome and scroll-linked styles.
export const route = {
  distance: 0,
  phase: 0,
  clock: 0,
  speed: 0,
  x: 0,
  y: 0,
  live: false,
  // How much of the project gallery is on screen, set by carousel.ts.
  screens: 0,
  // The opening lights up once, 0 to 1. Seconds since the mark last burst.
  birth: 1,
  burst: 9,
  // set once the finishing pass has proved too much for this device
  plain: false,
  // The large statement after the opening, 0 to 1.
  verse: 0,
  // The flight through #passage: 0 when it fills the screen, 1 when it ends.
  passage: -9,
  // From the end of the passage to the end of the page.
  arrive: 0,
  // How far the opening window still has to rise, in half screens.
  lift: 0,
  // Contact figure: set by figure.ts, read by whichever scene draws him.
  figure: false,
  spin: 0,
  tilt: 0,
  wave: 0,
}
// The page swaps his still for the live figure, and back, on this event.
export function show(figure: boolean) {
  if (route.figure === figure) return
  route.figure = figure
  document.dispatchEvent(new Event('figure'))
}
export function itinerary(stops: number[], distance: number) {
  if (!stops.length) return 0
  const j = stops.findIndex((value) => value > distance)
  if (j === 0) return 0
  if (j < 0) return stops.length - 1
  return j - 1 + (distance - stops[j - 1]) / Math.max(0.001, stops[j] - stops[j - 1])
}
// The cables slow to a drift while the statement is on screen, and the rest of
// the page keeps the timing it had without it.
const pause = { from: 0, length: 0, height: 1 }
const DRIFT = 0.2
export function held(distance: number, at = pause) {
  if (!at.length) return distance
  const passed = Math.min(at.length, Math.max(0, distance - at.from))
  return distance - passed * (1 - DRIFT)
}
export const reading = (scroll: number, at = pause) =>
  at.length ? (scroll / at.height - 0.32) / (at.length / 1.92 + 0.62) : 0
const leg = { top: 0, span: 0, rest: 1, height: 1 }
export function crossing(scroll: number, at = leg) {
  if (at.span < at.height * 0.5) return { passage: -9, arrive: 0, lift: 0 }
  return {
    passage: (scroll - at.top) / at.span,
    arrive: Math.min(1, Math.max(0, (scroll - at.top - at.span) / Math.max(1, at.rest))),
    lift: Math.max(0, (2 * (at.top - scroll)) / at.height),
  }
}
export function measureJourney(height: number) {
  const anchors = Array.from(
    document.querySelectorAll<HTMLElement>(
      '.feature,#ongoing-projects,#engineer,#journey,#capabilities,#services,#passage,footer #contact',
    ),
  )
  const y = scrollY
  const stops = anchors.map((n) => {
    const rect = n.getBoundingClientRect()
    return Math.max(0, ((y + rect.top + rect.height * 0.5 - height * 0.5) * 1.92) / height)
  })
  const end = document.documentElement.scrollHeight - height
  // Contact should resolve in the last frame even if the footer is shorter
  // than the viewport. The footer links can still scroll naturally.
  if (stops.length) stops[stops.length - 1] = (end * 1.92) / height
  const lines = document.querySelector('#statement')?.getBoundingClientRect()
  pause.height = height
  pause.length =
    lines && lines.height > height * 0.5 ? ((lines.height - height * 0.62) * 1.92) / height : 0
  pause.from = lines ? ((y + lines.top) / height - 0.2) * 1.92 : 0
  const passage = document.querySelector('#passage')?.getBoundingClientRect()
  leg.height = height
  leg.top = passage ? y + passage.top : 0
  leg.span = passage ? passage.height - height : 0
  // He settles once his place is in the middle of the screen, which on a
  // phone is well before the end of the page.
  const seat = document.querySelector('.home .signal')?.getBoundingClientRect(),
    left = end - leg.top - leg.span
  leg.rest =
    0.95 *
    Math.min(left, seat ? y + seat.top + seat.height / 2 - height * 0.52 - leg.top - leg.span : left)
  return stops
}
