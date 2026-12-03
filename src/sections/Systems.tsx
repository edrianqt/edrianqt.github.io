import { useState } from 'react';
import { architectureSource, layers } from '../data/layers';
import { systemsState } from '../three/state';
import { ChapterHead } from './Intro';

export function Systems() {
  const [sel, setSel] = useState(systemsState.selected);
  const layer = layers.find((l) => l.id === sel) ?? layers[0]!;
  const choose = (id: string) => {
    setSel(id);
    systemsState.selected = id;
  };
  return (
    <section id="systems" className="chapter systems" aria-labelledby="systems-h">
      <div className="wrap">
        <ChapterHead
          n="04"
          id="systems-h"
          title={
            <>
              Under the
              <br />
              surface
            </>
          }
          lede={
            <>
              Interfaces are the visible layer. This is everything under one: the {architectureSource.project}
              , read straight from{' '}
              <a href={architectureSource.href} target="_blank" rel="noopener">
                its public repository
              </a>
              . Select a layer to see what it does.
            </>
          }
        />
        <div className="sys">
          <ol className="layers" aria-label="Architecture layers, top to bottom">
            {layers.map((l, i) => (
              <li key={l.id}>
                <button
                  type="button"
                  aria-pressed={l.id === sel}
                  onClick={() => choose(l.id)}
                  onFocus={() => choose(l.id)}
                >
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  {l.name}
                </button>
              </li>
            ))}
          </ol>
          <div className="layer-detail" aria-live="polite">
            <h3>{layer.name}</h3>
            <p>{layer.role}</p>
            <ul>
              {layer.detail.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
            <p className="src mono soft">Source: {layer.source}</p>
          </div>
          <p className="sys-note mono soft">
            {architectureSource.label}. Green packets in the 3D view are illustrative of requests moving
            through the layers; they are not live traffic.
          </p>
        </div>
      </div>
    </section>
  );
}
