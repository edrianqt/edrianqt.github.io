import { useEffect, useRef, useState } from 'react';

/** Copies text and reports the result next to the control. Falls back to selection when the clipboard is blocked. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.append(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export function CopyButton({ text, label, className = 'chip' }: { text: string; label: string; className?: string }) {
  const [msg, setMsg] = useState('');
  const t = useRef(0);
  useEffect(() => () => window.clearTimeout(t.current), []);
  return (
    <span className="copy">
      <button
        type="button"
        className={className}
        onClick={async () => {
          const ok = await copyText(text);
          setMsg(ok ? 'Copied' : 'Copy failed. Select the text instead.');
          window.clearTimeout(t.current);
          t.current = window.setTimeout(() => setMsg(''), 4000);
        }}
      >
        {label}
      </button>
      <span className="copy-msg" role="status">
        {msg}
      </span>
    </span>
  );
}
