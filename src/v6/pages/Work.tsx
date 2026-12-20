import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CompareTray, WorkIndex, useDragToTray } from '../components/Archive';
import { copyText } from '../components/Copy';
import { Cover } from '../components/Cover';
import { NEEDS, TECHS, flagships, repos, studies } from '../content/studies';
import { addCompare, matches, needCounts, parseFilters, techCounts, toQuery, type Filters } from '../lib/archive';
import { Link, lastNavKind, navigate, paths, setQuery, useSearch } from '../lib/router';
import { Previews } from '../components/Previews';

export function Work() {
  const search = useSearch();
  const known = useMemo(() => studies.map((s) => s.slug), []);
  const f = parseFilters(search, known);
  const [compareOn, setCompareOn] = useState(false);
  const [status, setStatus] = useState('');
  const trayRef = useRef<HTMLDivElement>(null);
  const on = compareOn || f.compare.length > 0;

  const update = useCallback((patch: Partial<Filters>) => {
    const cur = parseFilters(location.search, known);
    const next = { ...cur, ...patch };
    setQuery({ need: next.need, tech: next.tech, compare: next.compare.join(',') || null });
    setStatus('');
  }, [known]);

  const results = studies.filter((s) => matches(s, f));
  const nc = needCounts(studies, f.tech);
  const tc = techCounts(studies, f.need);

  const onDrop = useCallback(
    (slug: string) => {
      const cur = parseFilters(location.search, known).compare;
      if (cur.length >= 2 && !cur.includes(slug)) {
        setStatus('Two projects are already chosen. Remove one first, or use Compare on a row to replace one.');
        return;
      }
      update({ compare: addCompare(cur, slug) });
    },
    [known, update],
  );
  useDragToTray(on, trayRef, onDrop);

  // A shared comparison link opens at the comparison, not at the top of the page.
  useEffect(() => {
    if (lastNavKind() !== 'pop' && new URLSearchParams(location.search).get('compare')?.includes(',')) {
      document.getElementById('archive')?.scrollIntoView();
    }
  }, []);

  return (
    <>
      <section className="page-head wrap" aria-labelledby="page-title">
        <h1 id="page-title" tabIndex={-1} className="page-title">
          Work
        </h1>
        <p className="page-lede">
          Fifteen studies: three in depth with working demos, and a compact archive of client sites. Each one says what I personally built.
        </p>
      </section>

      <section className="spreads wrap" aria-label="Three studies in depth">
        {flagships.map((s, i) => (
          <article key={s.slug} className={`spread spread-${i}`}>
            <Link to={paths.study(s.slug)} className="spread-print" tabIndex={-1} aria-hidden="true" data-vt-source={`spread-${s.slug}`}>
              <Cover study={s} sizes="(min-width: 1000px) 52vw, 92vw" vtKey={`spread-${s.slug}`} />
            </Link>
            <div className="spread-text">
              <p className="spread-k">
                {s.category} · {s.place}
              </p>
              <h2 className="spread-t">
                <Link to={paths.study(s.slug)} data-vt-source={`spread-${s.slug}`}>
                  {s.title}
                </Link>
              </h2>
              <p>{s.problem}</p>
              <p className="spread-credit">{s.credit}</p>
              <p className="spread-links">
                <Link to={`/?study=${s.slug}#exhibit`} className="arrow-link arrow-quiet">
                  Try the working study
                </Link>
              </p>
            </div>
          </article>
        ))}
      </section>

      <section className="archive wrap" id="archive" aria-labelledby="archive-h">
        <div className="sec-head">
          <h2 id="archive-h" className="sec-title">
            Archive
          </h2>
        </div>
        <div className="filters">
          <fieldset className="filt">
            <legend>What do you need?</legend>
            <div className="filt-opts">
              <button type="button" className="chip" aria-pressed={!f.need} onClick={() => update({ need: null })}>
                Everything <span className="count">{studies.filter((s) => matches(s, { need: null, tech: f.tech })).length}</span>
              </button>
              {NEEDS.map((n) => (
                <button key={n.id} type="button" className="chip" aria-pressed={f.need === n.id} disabled={nc[n.id] === 0 && f.need !== n.id} onClick={() => update({ need: f.need === n.id ? null : n.id })}>
                  {n.label} <span className="count">{nc[n.id]}</span>
                </button>
              ))}
            </div>
          </fieldset>
          <div className="filt filt-tech">
            <label htmlFor="tech">Built with</label>
            <select id="tech" value={f.tech ?? ''} onChange={(e) => update({ tech: (e.target.value || null) as Filters['tech'] })}>
              <option value="">Any technology</option>
              {TECHS.map((t) => (
                <option key={t.id} value={t.id} disabled={tc[t.id] === 0}>
                  {t.label} ({tc[t.id]})
                </option>
              ))}
            </select>
          </div>
          <div className="filt-status">
            <p role="status">
              {results.length} of {studies.length} studies
            </p>
            {(f.need || f.tech) && (
              <button type="button" className="text-b" onClick={() => update({ need: null, tech: null })}>
                Clear filters
              </button>
            )}
            {!on && (
              <button type="button" className="chip chip-strong" onClick={() => setCompareOn(true)}>
                Compare two projects
              </button>
            )}
          </div>
        </div>

        {on && (
          <CompareTray
            chosen={f.compare}
            set={(next) => update({ compare: next })}
            trayRef={trayRef}
            status={status}
            onShare={async () => setStatus((await copyText(location.href)) ? 'Link copied.' : 'Copy failed. Use the address bar.')}
            onClose={() => {
              setCompareOn(false);
              update({ compare: [] });
            }}
          />
        )}

        {results.length ? (
          <WorkIndex items={results} label="Matching studies" compare={{ on, chosen: f.compare, set: (next) => update({ compare: next }) }} />
        ) : (
          <div className="empty">
            <p>No study matches both filters.</p>
            <button type="button" className="chip" onClick={() => update({ need: null, tech: null })}>
              Clear filters
            </button>
            <button type="button" className="text-b" onClick={() => navigate(paths.contact + toQuery({ need: null, tech: null, compare: [] }))}>
              Or tell me what you need
            </button>
          </div>
        )}
      </section>

      <Previews heading="In progress" />

      <section className="code wrap" id="code" aria-labelledby="code-h">
        <div className="sec-head">
          <h2 id="code-h" className="sec-title">
            Code to read
          </h2>
          <p className="sec-lede">Public repositories on GitHub. Production rebuilds, applications and coursework are labelled as what they are.</p>
        </div>
        <ul className="code-list">
          {repos.map((r) => (
            <li key={r.name}>
              <a href={r.href} target="_blank" rel="noopener">
                {r.name}
                <span className="sr-only"> on GitHub (opens in a new tab)</span>
              </a>
              <span className="code-what">{r.what}</span>
              <span className="code-kind">{r.kind}</span>
              <span className="code-stack">{r.stack.join(', ')}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
