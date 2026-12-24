import { labs } from './content.ts'
import { Icon } from './ui.tsx'

export function Exhibit({ id = 0 }: { id?: number }) {
  const lab = labs[id - 1]
  const sliders =
    id === 2
      ? [
          ['angle', 'Fold angle', 70],
          ['bend', 'Curvature', 55],
        ]
      : id === 3
        ? [
            ['roughness', 'Slit width', 32],
            ['metalness', 'Softness', 45],
          ]
        : id === 1
          ? [
              ['roughness', 'Roughness', 42],
              ['metalness', 'Metalness', 94],
            ]
          : []
  return (
    <div className="exhibit" data-scene={id}>
      <div className="stage">
        <div
          className="object"
          role="img"
          aria-label={lab?.intro || 'Afterlight, an iridescent E suspended on twin glass filaments.'}
        >
          {/* At home the words come first and the scene opens behind them. Its still waits
              for the layout, so it never holds up the stylesheet. */}
          <picture>
            {!id && <source media="(max-aspect-ratio: 4/5)" srcSet="/images/scene-0-mid-tall.webp" />}
            <img
              className="poster"
              src={'/images/scene-' + id + '-mid.webp'}
              loading={id ? undefined : 'lazy'}
              fetchPriority={id ? 'high' : undefined}
              width={id ? '1500' : '1600'}
              height={id ? '1500' : '1000'}
              alt=""
            />
          </picture>
          <canvas aria-hidden="true" />
        </div>
        {!lab && (
          <div id="craft" hidden>
            <button className="round" aria-label="Close inspection">
              <Icon name="close" />
            </button>
            <strong>Afterlight</strong>
            <p>
              I built the E from three beveled prisms. The camera follows two glass strands through a
              field of light. Move your pointer to draw a trail, or drag the E to turn it.
            </p>
            <div className="finishes" role="group" aria-label="Surface finish">
              {['Silver', 'Copper', 'Oxide'].map((name, i) => (
                <button key={name} data-finish={i} aria-pressed={!i}>
                  {name}
                </button>
              ))}
            </div>
            <div className="torque">
              <button aria-label="Decrease twist" data-torque="-1">
                −
              </button>
              <output>Twist 0°</output>
              <button aria-label="Increase twist" data-torque="1">
                ＋
              </button>
            </div>
            <a href="/playground/metal/">
              Explore the metal study <Icon name="arrow" />
            </a>
          </div>
        )}
      </div>
      {!id && (
        <div className="direct js">
          <button className="spread" aria-pressed="false">
            <span aria-hidden="true">＋</span> <span>Separate layers</span>
          </button>
          <button className="orbit" aria-pressed="false">
            Orbit
          </button>
          <span className="gesture">Drag to turn</span>
          <button aria-label="Turn left" className="turn" data-turn="-1">
            ←
          </button>
          <button aria-label="Turn right" className="turn" data-turn="1">
            →
          </button>
        </div>
      )}
      <div className="controlbox js">
        <div className="light">
          <label htmlFor="light">Move the light</label>
          <Icon name="light" />
          <input
            id="light"
            name="light"
            aria-label="Move the light"
            type="range"
            min="-100"
            max="100"
            defaultValue="0"
          />
          <button className="round reset" aria-label="Reset view" title="Reset view">
            <Icon name="reset" />
          </button>
        </div>
        {lab ? (
          <>
            <div className="tuning">
              {sliders.map(([name, label, value]) => (
                <label key={name}>
                  {label}
                  <input name={String(name)} type="range" min="1" max="100" defaultValue={value} />
                  <output>{value}</output>
                </label>
              ))}
            </div>
            <div className="actions presets">
              <button className="btn small" data-preset="-1">
                {['Satin', 'Soft fold', 'Narrow'][id - 1]}
              </button>
              <button className="btn small" data-preset="1">
                {['Brushed', 'Deep fold', 'Wide'][id - 1]}
              </button>
              <button className="btn small pause">Pause</button>
            </div>
          </>
        ) : (
          <button aria-expanded="false" aria-controls="craft" className="inspect">
            <Icon name="inspect" />
            <span>
              Inspect <span>the craft</span>
            </span>
          </button>
        )}
      </div>
      {!id && (
        <div className="transport js">
          <button className="freeze" aria-pressed="false">
            Pause
          </button>
          <button className="audio" aria-pressed="false">
            Sound off
          </button>
        </div>
      )}
      <small className="feedback" role="status" />
    </div>
  )
}
export function LabGallery({ home = false }: { home?: boolean }) {
  return (
    <section id="lab" className="section">
      <div className="sectionhead">
        {home ? (
          <>
            <h2>
              In the <em>Lab</em>
            </h2>
            <a className="textlink" href="/playground/">
              Explore experiments <Icon name="arrow" />
            </a>
          </>
        ) : (
          <h2>Studies</h2>
        )}
      </div>
      <div className="trio labgrid">
        {labs.map((l, i) => (
          <div key={l.slug}>
            {!home &&
              l.aliases.map((a) => (
                <p key={a} className="legacy" id={a}>
                  The previous {a} demo has retired. Try this new study.
                </p>
              ))}
            <a href={'/playground/' + l.slug + '/'}>
              <div className="labshot" data-live={i + 1}>
                <img
                  alt=""
                  loading="lazy"
                  src={'/images/scene-' + (i + 1) + '-mid.webp'}
                  width="960"
                  height="960"
                />
              </div>
              <span className="labno" aria-hidden="true">
                0{i + 1} / 03
              </span>
              <h3>
                {l.title}
                <Icon name="arrow" />
              </h3>
              <p>{l.intro}</p>
            </a>
          </div>
        ))}
      </div>
    </section>
  )
}
export function Lab({ id }: { id: number }) {
  const l = labs[id - 1]
  return (
    <>
      <section className="labpage">
        <div>
          <a className="back" href="/playground/">
            ← Lab
          </a>
          <h1>{l.title}</h1>
          <p className="lead">{l.intro}</p>
          <p>{l.detail}</p>
          <small>WebGL 2 · src/scene/{l.file}</small>
        </div>
        <Exhibit id={id} />
      </section>
      <section className="section">
        <h2>Compare the extremes</h2>
        <div className="pair">
          {['left', 'right'].map((side, i) => (
            <figure key={side}>
              <img
                width="960"
                height="960"
                loading="lazy"
                alt={l.title + ' with light from the ' + side}
                src={'/images/scene-' + id + '-' + side + '.webp'}
              />
              <figcaption>
                {
                  [
                    ['Satin reflection', 'Broad reflection'],
                    ['Shallow fold', 'Deep fold'],
                    ['Narrow slit', 'Wide slit'],
                  ][id - 1][i]
                }{' '}
                · Light from the {side}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
      <LabGallery />
    </>
  )
}
