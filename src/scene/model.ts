import { unpack, type Model } from './unpack.ts'
// One download, shared by every scene that shows him.
let pending: Promise<Model> | undefined
export function model() {
  pending ??= load().catch((error: unknown) => {
    pending = undefined
    throw error
  })
  return pending
}
// A slow download may take as long as it needs. One that stops moving is
// dropped and tried once more, so nobody flies through an empty passage.
const PATIENCE = 5000
async function load() {
  try {
    return await attempt()
  } catch {
    return attempt()
  }
}
async function attempt() {
  const quit = new AbortController()
  let timer = 0
  const wait = () => {
    clearTimeout(timer)
    timer = window.setTimeout(() => quit.abort(), PATIENCE)
  }
  wait()
  try {
    const response = await fetch(new URL('./astronaut.bin', import.meta.url), { signal: quit.signal })
    if (!response.ok || !response.body) throw Error('Model unavailable')
    const moving = new TransformStream<Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>>({
      transform(chunk, out) {
        wait()
        out.enqueue(chunk)
      },
    })
    const plain = response.body.pipeThrough(moving).pipeThrough(new DecompressionStream('gzip'))
    return unpack(await new Response(plain).arrayBuffer())
  } finally {
    clearTimeout(timer)
  }
}
