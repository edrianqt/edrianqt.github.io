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
// Browsers accept a@b. Mail outside one's own network needs a full domain.
export const reachable = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(email.trim())
// A kept message: the address it was written at, then name, email, message, topic.
export function letter(raw: string | null): string[] {
  const value: unknown = JSON.parse(raw || '[]')
  return Array.isArray(value) && value.length === 5 && value.every((v) => typeof v === 'string')
    ? value
    : []
}
