export const safeNumber = (raw: string | null, min: number, max: number, fallback: number) => {
  if (!raw?.trim() || !Number.isFinite(Number(raw))) return fallback
  return Math.max(min, Math.min(max, Math.round(Number(raw))))
}
export function draft(address: string, name: string, email: string, topic: string, message: string) {
  const body = message.trim() + '\n\n' + name.trim() + '\n' + email.trim()
  const subject = topic.replace(/[\r\n]/g, ' ').trim()
  return {
    body,
    href:
      'mailto:' +
      address +
      '?subject=' +
      encodeURIComponent(subject) +
      '&body=' +
      encodeURIComponent(body),
  }
}
export const matches = (term: string, filter: string, kind: string, words: string) =>
  (!filter || filter === kind) && words.toLowerCase().includes(term.trim().toLowerCase())
