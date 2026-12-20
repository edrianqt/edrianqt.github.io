/**
 * AlagaMind interface study: a labelled text-expansion test, not a translation.
 * Approved Tagalog and Cebuano strings from AlagaMind were not available, so every string is
 * stretched by a measured factor instead. The factors come from Hillsbrook Farm's shipped Bisaya
 * and Filipino strings (252 strings each): about 22% longer on average, and 1 in 10 at least 63–70% longer.
 */
import { useId } from 'react';

export type LangMode = 'en' | 'x122' | 'x170';
export type LangTab = 'today' | 'journal' | 'exercises' | 'resources';
export type LangState = { mode: LangMode; tab: LangTab; reminder: 'morning' | 'afternoon' | 'evening' };
export const DEFAULT_LANG: LangState = { mode: 'en', tab: 'today', reminder: 'evening' };

export const MODES: { id: LangMode; label: string; factor: number; note: string }[] = [
  { id: 'en', label: 'English', factor: 1, note: 'Source strings' },
  { id: 'x122', label: '+22%', factor: 1.22, note: 'Average expansion' },
  { id: 'x170', label: '+70%', factor: 1.7, note: 'Long tail' },
];

const ACCENT: Record<string, string> = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú', c: 'ç', n: 'ñ', y: 'ý', A: 'Å', E: 'É', I: 'Í', O: 'Ó', U: 'Ú', C: 'Ç', N: 'Ñ' };

/**
 * Pseudo-localization: accented letters show which strings went through the test, and each word
 * is padded with middle dots so it grows to about `factor` × its length and still wraps as a word.
 */
export function expand(text: string, factor: number): string {
  if (factor <= 1) return text;
  const words = text.split(' ');
  const out = words.map((w) => {
    const pad = Math.max(1, Math.round(w.length * (factor - 1)));
    return w.replace(/[a-zA-Z]/g, (c) => ACCENT[c] ?? c) + '·'.repeat(pad);
  });
  return out.join(' ');
}

const S = {
  app: 'Sample check-in app',
  tabs: { today: 'Today', journal: 'Journal', exercises: 'Exercises', resources: 'Resources' } as Record<LangTab, string>,
  greet: 'Good evening',
  reminderQ: 'When should we remind you to check in?',
  times: { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening' },
  save: 'Save reminder time',
  journalTitle: 'Write a few lines about your day',
  journalHint: 'Only you can see your journal.',
  exTitle: 'Breathing exercise',
  exBody: 'Breathe in for four counts, hold for four, and breathe out for six.',
  start: 'Start exercise',
  resTitle: 'Need to talk to someone now?',
  resBody: 'These links open real help lines in the app. In this study they are labels only.',
  res1: 'Call a crisis hotline',
  res2: 'Message a trusted contact',
};

type Props = { state: LangState; set: (p: Partial<LangState>) => void };

export function LanguageStudy({ state, set }: Props) {
  const uid = useId();
  const f = MODES.find((m) => m.id === state.mode)!.factor;
  const t = (s: string) => expand(s, f);
  return (
    <div className="lg" lang={state.mode === 'en' ? 'en' : 'zxx'}>
      <div className="lg-c">
        <div className="lg-bar">
          <span className="lg-app">{t(S.app)}</span>
          <span className="lg-badge" lang="en">{state.mode === 'en' ? 'English source' : `Expansion test ${MODES.find((m) => m.id === state.mode)!.label}`}</span>
        </div>
        <nav className="lg-tabs" aria-label="Sample app sections">
          {(Object.keys(S.tabs) as LangTab[]).map((k) => (
            <button key={k} type="button" className="lg-tab" aria-current={state.tab === k ? 'page' : undefined} onClick={() => set({ tab: k })}>
              {t(S.tabs[k])}
            </button>
          ))}
        </nav>
        <div className="lg-panel">
          {state.tab === 'today' && (
            <fieldset className="lg-card">
              <legend>
                <span className="lg-greet">{t(S.greet)}</span>
                <span className="lg-q">{t(S.reminderQ)}</span>
              </legend>
              <div className="lg-options">
                {(['morning', 'afternoon', 'evening'] as const).map((k) => (
                  <label key={k} className={`lg-opt${state.reminder === k ? ' is-on' : ''}`}>
                    <input type="radio" name={`${uid}-r`} checked={state.reminder === k} onChange={() => set({ reminder: k })} />
                    {t(S.times[k])}
                  </label>
                ))}
              </div>
              <button type="button" className="lg-primary">{t(S.save)}</button>
            </fieldset>
          )}
          {state.tab === 'journal' && (
            <div className="lg-card">
              <p className="lg-q">{t(S.journalTitle)}</p>
              <div className="lg-lines" aria-hidden="true"><span /><span /><span /></div>
              <p className="lg-hint">{t(S.journalHint)}</p>
            </div>
          )}
          {state.tab === 'exercises' && (
            <div className="lg-card">
              <p className="lg-q">{t(S.exTitle)}</p>
              <p className="lg-hint">{t(S.exBody)}</p>
              <button type="button" className="lg-primary">{t(S.start)}</button>
            </div>
          )}
          {state.tab === 'resources' && (
            <div className="lg-card">
              <p className="lg-q">{t(S.resTitle)}</p>
              <p className="lg-hint">{t(S.resBody)}</p>
              <div className="lg-res">
                <span className="lg-link">{t(S.res1)}</span>
                <span className="lg-link">{t(S.res2)}</span>
              </div>
            </div>
          )}
        </div>
        <p className="bk-foot" lang="en">Interface study · neutral sample text · nothing is collected</p>
      </div>
    </div>
  );
}
