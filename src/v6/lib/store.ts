/** Session memory that tolerates storage being blocked (private modes, in-app browsers). */
export function load<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem('v6:' + key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function save(key: string, value: unknown) {
  try {
    sessionStorage.setItem('v6:' + key, JSON.stringify(value));
  } catch {
    /* storage unavailable: the visit still works, it just is not remembered */
  }
}
