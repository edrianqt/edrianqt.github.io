// All metrics use untransformed layout coordinates. Measuring on resize keeps
// the path independent of mobile browser chrome and scroll-linked styles.
export const route = { distance: 0, phase: 0, clock: 0, speed: 0, x: 0, y: 0, live: false }
export function itinerary(stops: number[], distance: number) {
  if (!stops.length) return 0
  const j = stops.findIndex((value) => value > distance)
  if (j === 0) return 0
  if (j < 0) return stops.length - 1
  return j - 1 + (distance - stops[j - 1]) / Math.max(0.001, stops[j] - stops[j - 1])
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
  // Contact should resolve in the last frame even if the footer is shorter
  // than the viewport. The footer links can still scroll naturally.
  if (stops.length)
    stops[stops.length - 1] = ((document.documentElement.scrollHeight - height) * 1.92) / height
  return stops
}
