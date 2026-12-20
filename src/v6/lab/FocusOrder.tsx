import { useEffect, useRef, useState } from 'react';

/** A small working form; the list beside it shows where the focused control sits in the Tab sequence. */
export function FocusOrder() {
  const formRef = useRef<HTMLFormElement>(null);
  const exitRef = useRef<HTMLAnchorElement>(null);
  const [items, setItems] = useState<string[]>([]);
  const [at, setAt] = useState(-1);
  const [done, setDone] = useState('');

  useEffect(() => {
    const f = formRef.current;
    if (!f) return;
    const list = () =>
      [...f.querySelectorAll<HTMLElement>('input, select, textarea, button')].filter((el) => !el.hasAttribute('disabled') && el.tabIndex >= 0);
    const name = (el: HTMLElement) =>
      el.getAttribute('aria-label') ||
      (el.id && f.querySelector(`label[for="${el.id}"]`)?.textContent) ||
      el.closest('label')?.textContent ||
      el.textContent ||
      el.tagName.toLowerCase();
    const seen = new Set<string>();
    setItems(
      list()
        .map((el) => {
          // Radio groups take one Tab stop.
          if (el instanceof HTMLInputElement && el.type === 'radio') {
            if (seen.has(el.name)) return null;
            seen.add(el.name);
            return 'Contact by (radio group)';
          }
          return name(el).trim();
        })
        .filter((x): x is string => !!x),
    );
    const onIn = (e: FocusEvent) => {
      const els = list();
      const stops: HTMLElement[] = [];
      const groups = new Set<string>();
      els.forEach((el) => {
        if (el instanceof HTMLInputElement && el.type === 'radio') {
          if (groups.has(el.name)) return;
          groups.add(el.name);
        }
        stops.push(el);
      });
      const t = e.target as HTMLElement;
      const idx = t instanceof HTMLInputElement && t.type === 'radio' ? stops.findIndex((s) => s instanceof HTMLInputElement && s.name === t.name) : stops.indexOf(t);
      setAt(idx);
    };
    const onOut = (e: FocusEvent) => {
      if (!f.contains(e.relatedTarget as Node)) setAt(-1);
    };
    f.addEventListener('focusin', onIn);
    f.addEventListener('focusout', onOut);
    return () => {
      f.removeEventListener('focusin', onIn);
      f.removeEventListener('focusout', onOut);
    };
  }, []);

  return (
    <div className="fo">
      <form
        ref={formRef}
        className="fo-form"
        onSubmit={(e) => {
          e.preventDefault();
          setDone('Sample form: nothing was sent.');
        }}
      >
        <label htmlFor="fo-name">Name</label>
        <input id="fo-name" autoComplete="off" />
        <label htmlFor="fo-email">Email</label>
        <input id="fo-email" type="email" autoComplete="off" />
        <fieldset>
          <legend>Contact by</legend>
          <label>
            <input type="radio" name="fo-by" defaultChecked /> Email
          </label>
          <label>
            <input type="radio" name="fo-by" /> Phone
          </label>
        </fieldset>
        <label htmlFor="fo-when">Best time</label>
        <select id="fo-when" defaultValue="morning">
          <option value="morning">Morning</option>
          <option value="afternoon">Afternoon</option>
        </select>
        <label className="fo-check">
          <input type="checkbox" id="fo-copy" /> Send me a copy
        </label>
        <button type="submit" className="btn">
          Send sample
        </button>
        <p role="status" className="fo-done">
          {done}
        </p>
      </form>
      <div className="fo-side">
        <p className="fo-k" aria-live="polite">
          {at >= 0 ? `Stop ${at + 1} of ${items.length}` : 'Press Tab inside the form'}
        </p>
        <ol className="fo-list">
          {items.map((it, i) => (
            <li key={it + i} className={i === at ? 'is-on' : ''} aria-current={i === at ? 'step' : undefined}>
              {it}
            </li>
          ))}
        </ol>
        <p className="fo-note">
          The two radio buttons share one stop: Tab enters the group, arrow keys move inside it. That is native behaviour; nothing here overrides it.
        </p>
        <a ref={exitRef} href="#material" className="arrow-link arrow-quiet">
          Leave the form study
        </a>
      </div>
    </div>
  );
}
