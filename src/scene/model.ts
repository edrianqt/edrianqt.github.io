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
async function load() {
  const response = await fetch(new URL('./astronaut.bin', import.meta.url))
  if (!response.ok || !response.body) throw Error('Model unavailable')
  return unpack(
    await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),
  )
}
