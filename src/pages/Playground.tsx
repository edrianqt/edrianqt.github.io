import { Suspense, lazy, useEffect, useState, useSyncExternalStore } from 'react';
import { experiments } from '../data/lab';
import { qualityStore } from '../three/performance/quality';

const Experiment = lazy(() => import('../experiments/Experiment'));

export function Playground() {
  const [active, setActive] = useState(experiments[0]!.id);
  const [mounted, setMounted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [param, setParam] = useState(0.5);
  const { tier, ready } = useSyncExternalStore(qualityStore.subscribe, qualityStore.get, qualityStore.get);
  const x = experiments.find((e) => e.id === active)!;

  useEffect(() => {
    setMounted(true);
    const fromHash = () => {
      const id = location.hash.slice(1);
      if (experiments.some((e) => e.id === id)) setActive(id);
    };
    fromHash();
    addEventListener('hashchange', fromHash);
    return () => removeEventListener('hashchange', fromHash);
  }, []);

  const choose = (id: string) => {
    setActive(id);
    setPaused(false);
    setParam(0.5);
    history.replaceState(history.state, '', '#' + id);
  };

  const canRun = mounted && ready && tier !== 'off';

  return (
    <div className="wrap pg">
      <p className="mono lime" style={{ marginBottom: 20 }}>
        07 · Laboratory
      </p>
      <h1>The Playground</h1>
      <p className="pg-intro">
        Portfolio experiments in real-time graphics, written for this site. They are studies, not client
        projects. One runs at a time, in its own canvas, and only after you open this page.
      </p>

      <div className="pg-tabs" role="tablist" aria-label="Experiments">
        {experiments.map((e, index) => (
          <button
            key={e.id}
            id={`tab-${e.id}`}
            role="tab"
            type="button"
            className="chip"
            aria-selected={e.id === active}
            tabIndex={e.id === active ? 0 : -1}
            onKeyDown={(event) => {
              const last = experiments.length - 1;
              const targets: Record<string, number> = {
                ArrowLeft: index === 0 ? last : index - 1,
                ArrowRight: index === last ? 0 : index + 1,
                Home: 0,
                End: last,
              };
              const target = targets[event.key];
              if (target === undefined) return;
              event.preventDefault();
              const next = experiments[target]!.id;
              choose(next);
              document.getElementById(`tab-${next}`)?.focus();
            }}
            aria-controls="pg-panel"
            onClick={() => choose(e.id)}
          >
            {e.n} {e.title}
          </button>
        ))}
      </div>

      <div id="pg-panel" role="tabpanel" aria-labelledby={`tab-${active}`}>
        <div className="pg-stage" role="img" aria-label={`Live experiment: ${x.title}. ${x.what}`}>
          {canRun ? (
            <Suspense fallback={<p className="pg-static mono">Loading experiment…</p>}>
              <Experiment key={active + resetKey} id={active} paused={paused} param={param} />
            </Suspense>
          ) : (
            <p className="pg-static mono">
              {mounted
                ? 'Graphics are off (reduced motion, no WebGL, or the setting in the footer). The description below explains the experiment.'
                : 'Experiments load in the browser.'}
            </p>
          )}
        </div>
        <div className="pg-controls">
          <div className="btns">
            <button
              className="btn"
              type="button"
              onClick={() => setPaused((v) => !v)}
              disabled={!canRun}
              aria-pressed={paused}
            >
              {paused ? 'Resume' : 'Pause'}
            </button>
            <button
              className="btn"
              type="button"
              onClick={() => setResetKey((k) => k + 1)}
              disabled={!canRun}
            >
              Reset
            </button>
            <a className="btn" href="../#lab">
              Exit to site
            </a>
          </div>
          <label>
            <span className="mono soft">Intensity</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={param}
              onChange={(e) => setParam(+e.target.value)}
              disabled={!canRun}
            />
          </label>
        </div>
        <div className="pg-desc">
          <h2>
            {x.n} {x.title}
          </h2>
          <div className="t">
            <p>{x.what}</p>
            <p className="mono" style={{ marginTop: 12, fontSize: 13 }}>
              {x.technique}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
