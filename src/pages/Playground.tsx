import { Suspense, lazy, useEffect, useState, useSyncExternalStore } from 'react';
import { experiments } from '../data/lab';
import { asset, href } from '../lib/router';
import { qualityStore } from '../three/performance/quality';

const Experiment = lazy(() => import('../experiments/Experiment'));

export function Playground() {
  const [active, setActive] = useState(experiments[0]!.id);
  const [mounted, setMounted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [param, setParam] = useState(0.5);
  const [copyStatus, setCopyStatus] = useState('');
  const { tier, ready } = useSyncExternalStore(qualityStore.subscribe, qualityStore.get, qualityStore.get);
  const x = experiments.find((e) => e.id === active)!;

  useEffect(() => {
    setMounted(true);
    const fromHash = () => {
      const id = location.hash.slice(1);
      setActive(experiments.find((e) => e.id === id)?.id ?? experiments[0]!.id);
      setPaused(false);
      setParam(0.5);
      setCopyStatus('');
    };
    fromHash();
    addEventListener('hashchange', fromHash);
    return () => removeEventListener('hashchange', fromHash);
  }, []);

  const choose = (id: string) => {
    setActive(id);
    setPaused(false);
    setParam(0.5);
    setCopyStatus('');
    history.replaceState(history.state, '', '#' + id);
  };
  const permalink = href({ name: 'playground' }) + '#' + x.id;
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(new URL(permalink, location.origin).href);
      setCopyStatus('Experiment link copied.');
    } catch {
      setCopyStatus('Open the experiment permalink to copy it from the address bar.');
    }
  };

  const canRun = mounted && ready && tier !== 'off';

  return (
    <div className="wrap pg">
      <h1>The Playground</h1>
      <p className="pg-intro">Explore five real-time graphics studies. Each has a preview, controls, and a short build note.</p>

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
        <div className="pg-stage" role="img" aria-label={`${x.title}. ${x.what}`}>
          <img className="pg-poster" src={asset(`images/lab/${x.id}.webp`)} alt="" width={480} height={300} />
          {canRun ? (
            <Suspense fallback={<p className="pg-static mono">Loading experiment…</p>}>
              <div className="pg-live">
                <Experiment key={active + resetKey} id={active} paused={paused} param={param} />
              </div>
            </Suspense>
          ) : (
            <p className="pg-static mono">Static preview{ready && tier === 'off' ? ' · Graphics are off' : ''}</p>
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
            <p>{x.technique}</p>
            <div className="pg-build-note">
              <h3>Build note</h3>
              <p>{x.buildNote}</p>
            </div>
            <div className="pg-share">
              <a href={permalink} aria-label={`Permalink for ${x.title}`}>Experiment permalink</a>
              <button className="btn" type="button" onClick={copyLink}>Copy link</button>
              <p className="soft" role="status">{copyStatus}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
