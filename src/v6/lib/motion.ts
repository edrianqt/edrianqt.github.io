/**
 * V6 motion tokens. Written from the brief's motion table, not from any earlier implementation.
 * CSS mirrors these in styles/tokens.css (--t-press, --t-release, --t-swap, --t-open).
 * Every entry has a reduced-motion equivalent: no movement, immediate final state.
 */
export const MOTION = {
  /** Grip settles once after hydration */
  settle: { duration: 260, easing: 'cubic-bezier(.2,.7,.2,1)' },
  /** Pointer down on the grip: state legible within 90ms */
  press: { duration: 80, easing: 'cubic-bezier(.3,0,.2,1)' },
  /** Release: damped return of the bevel, 140–200ms */
  release: { duration: 180, easing: 'cubic-bezier(.25,1.4,.4,1)' },
  /** Gentle snap to a nearby preset after release */
  snap: { duration: 160 },
  /** Study selection: replace the print within its frame, 220–320ms */
  swap: { duration: 260, easing: 'cubic-bezier(.2,.7,.2,1)' },
  /** Case study opening image, 350–480ms (CSS view transition) */
  open: { duration: 420 },
  /** Compare: a print moves into its slot */
  place: { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' },
} as const;
