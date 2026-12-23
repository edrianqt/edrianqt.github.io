// Decides whether the scene is steadily too heavy for this device. A driver
// compiling shaders or a large image can hold up a few frames, so single hitches
// never count: the middle frame of a whole second has to be slow.
export function pacer(patience = 1500) {
  let gaps: number[] = [],
    total = 0,
    grace = patience
  return {
    // Start again, leaving out the next few moments.
    clear(wait = patience) {
      gaps = []
      total = 0
      grace = wait
    },
    // Takes the time since the last frame. 0 is fine, 1 is slow, 2 is far too slow.
    read(ms: number): 0 | 1 | 2 {
      // Browsers hold a covered page at one frame a second, and a sleeping
      // computer leaves a longer gap. Neither says anything about the scene.
      if ((ms > 985 && ms < 1045) || ms > 4000) return 0
      if (grace > 0) {
        grace -= ms
        return 0
      }
      gaps.push(ms)
      total += ms
      while (gaps.length > 5 && total - gaps[0] > 1200) total -= gaps.shift()!
      if (gaps.length < 5 || total < 1100) return 0
      const middle = [...gaps].sort((a, b) => a - b)[gaps.length >> 1]
      return middle > 110 ? 2 : middle > 40 ? 1 : 0
    },
  }
}
