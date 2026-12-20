import manifest from '../content/media.json';

export type MediaFile = { w: number; h: number; type: 'avif' | 'webp'; src: string; bytes: number };
export type MediaEntry = { w: number; h: number; kind: 'screenshot' | 'photo' | 'render' | 'cutout'; files: MediaFile[] };

const all = manifest as Record<string, MediaEntry>;

export function media(name: string): MediaEntry {
  const m = all[name];
  if (!m) throw new Error(`Unknown media ${name}`);
  return m;
}

export const srcset = (m: MediaEntry, type: 'avif' | 'webp') =>
  m.files.filter((f) => f.type === type).map((f) => `/${f.src} ${f.w}w`).join(', ');

export const largest = (m: MediaEntry, type: 'avif' | 'webp' = 'webp') =>
  m.files.filter((f) => f.type === type).sort((a, b) => b.w - a.w)[0]!;

export const smallest = (m: MediaEntry, type: 'avif' | 'webp' = 'webp') =>
  m.files.filter((f) => f.type === type).sort((a, b) => a.w - b.w)[0]!;

export const kb = (bytes: number) => `${(bytes / 1024).toFixed(bytes < 10240 ? 1 : 0)} KB`;

export const hasMedia = (name: string) => name in all;
