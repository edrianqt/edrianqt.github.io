import type { ReactNode } from 'react';
import { allProjects as projects, projectBySlug, type Project } from '../data/projects';
import { BackToWork, Link, asset, href } from '../lib/router';

function Sec({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  const id = `cs-${title.toLowerCase().replace(/[^a-z]+/g, '-')}`;
  return (
    <section className="cs-sec" aria-labelledby={id}>
      <header>
        <span className="mono lime">{n}</span>
        <h2 id={id}>{title}</h2>
      </header>
      <div className="content">{children}</div>
    </section>
  );
}

const Lined = ({ items }: { items: string[] }) => (
  <ul className="lined">
    {items.map((i) => (
      <li key={i}>{i}</li>
    ))}
  </ul>
);

function Picture({ src, alt, eager }: { src: string; alt: string; eager?: boolean }) {
  return (
    <picture>
      <source srcSet={asset(src + '.webp')} type="image/webp" />
      <img
        src={asset(src + '.jpg')}
        alt={alt}
        width={1200}
        height={750}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={eager ? 'high' : 'auto'}
      />
    </picture>
  );
}

export function CaseStudy({ slug }: { slug: string }) {
  const p = projectBySlug(slug);
  if (!p) return null;
  const i = projects.indexOf(p);
  const next = projects[(i + 1) % projects.length]!;
  const prev = projects[(i - 1 + projects.length) % projects.length]!;
  const related = p.related.map(projectBySlug).filter(Boolean) as Project[];
  const [first, ...rest] = p.shots;
  const spotlight = p.engineeringSpotlight;

  return (
    <article>
      <header className="wrap cs-hero">
        <nav className="crumbs mono" aria-label="Breadcrumb">
          <BackToWork>← All work</BackToWork>
          <span className="soft">
            Case study {String(i + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
          </span>
        </nav>
        <h1>{p.title}</h1>
        <dl className="cs-meta">
          <div>
            <dt className="mono soft">Category</dt>
            <dd>{p.category}</dd>
          </div>
          <div>
            <dt className="mono soft">Status</dt>
            <dd>{p.status}</dd>
          </div>
          <div>
            <dt className="mono soft">Where</dt>
            <dd>{p.place}</dd>
          </div>
          <div>
            <dt className="mono soft">{p.year ? 'When' : 'Stack'}</dt>
            <dd>{p.year || p.stack.slice(0, 2).join(', ')}</dd>
          </div>
        </dl>
        <div className="cs-links">
          {p.live && (
            <a className="btn primary" href={p.live.href} target="_blank" rel="noopener">
              Visit {p.live.label} ↗
            </a>
          )}
          {p.repo && (
            <a className="btn" href={p.repo.href} target="_blank" rel="noopener">
              Code: {p.repo.label} ↗
            </a>
          )}
        </div>
        {spotlight && (
          <section className="cs-spotlight" aria-labelledby="cs-spotlight-h">
            <p className="mono lime">Engineering decision</p>
            <h2 id="cs-spotlight-h">{spotlight.title}</h2>
            <p className="soft">{spotlight.reason}</p>
            <div className="cs-spotlight-paths">
              {spotlight.paths.map((path) => (
                <div key={path.title}>
                  <h3>{path.title}</h3>
                  <p>{path.detail}</p>
                </div>
              ))}
            </div>
            <p className="cs-spotlight-shared">{spotlight.shared}</p>
          </section>
        )}
        {first && (
          <figure className="cs-shot">
            <Picture src={first.src} alt={first.alt} eager />
            <figcaption className="mono soft">
              <span>{first.caption}</span>
              <span>Real screenshot</span>
            </figcaption>
          </figure>
        )}
      </header>

      <div className="wrap">
        <Sec n="01" title="Overview">
          <p>{p.overview}</p>
        </Sec>
        <Sec n="02" title="The problem">
          <p>{p.problem}</p>
        </Sec>
        <Sec n="03" title="Objectives">
          <Lined items={p.objectives} />
        </Sec>
        <Sec n="04" title="My responsibilities">
          <Lined items={p.responsibilities} />
        </Sec>
        <Sec n="05" title="Technology">
          <p className="mono" style={{ fontSize: 15 }}>
            {p.stack.join(' · ')}
          </p>
        </Sec>
        <Sec n="06" title="Architecture">
          <div className="flow" role="list" aria-label={`${p.title} architecture, from front to back`}>
            {p.architecture.map((a, k) => (
              <div key={a.layer} role="listitem">
                {k > 0 && <div className="flow-link" aria-hidden="true" />}
                <div className="flow-node">
                  <b>{a.layer}</b>
                  <span>{a.detail}</span>
                </div>
              </div>
            ))}
          </div>
          <p className="mono soft" style={{ fontSize: 12, marginTop: 14 }}>
            Simplified diagram of the shipped system.
          </p>
        </Sec>
        <Sec n="07" title="Features">
          <Lined items={p.features} />
        </Sec>
        {rest.length > 0 && (
          <Sec n="08" title="Interface">
            <div className="cs-gallery" tabIndex={0} aria-label={`${p.title} screens, scroll sideways`}>
              {rest.map((s) => (
                <figure key={s.src}>
                  <Picture src={s.src} alt={s.alt} />
                  <figcaption className="mono soft">
                    <span>{s.caption}</span>
                    <span>Real screenshot</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </Sec>
        )}
        <Sec n={rest.length ? '09' : '08'} title="Process">
          <Lined items={p.process} />
        </Sec>
        <Sec n={rest.length ? '10' : '09'} title="Challenges and solutions">
          <div className="pairs">
            {p.challenges.map((c) => (
              <div key={c.challenge}>
                <p className="k">{c.challenge}</p>
                <p>{c.solution}</p>
              </div>
            ))}
          </div>
        </Sec>
        <Sec n={rest.length ? '11' : '10'} title="Outcomes">
          <Lined items={p.outcomes} />
          <p className="mono soft" style={{ fontSize: 12, marginTop: 14 }}>
            Only verifiable outcomes are listed. No traffic or revenue figures are claimed.
          </p>
        </Sec>
        <Sec n={rest.length ? '12' : '11'} title="Lesson">
          <p>{p.notes}</p>
        </Sec>

        <nav className="cs-next" aria-label="More projects">
          <div className="related">
            <p className="mono soft">Related</p>
            <ul>
              {related.map((r) => (
                <li key={r.slug}>
                  <Link to={href({ name: 'work', slug: r.slug })}>
                    <span>{r.title}</span>
                    <span className="mono soft">{r.category}</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link to={href({ name: 'work', slug: prev.slug })}>
                  <span>← Previous: {prev.title}</span>
                </Link>
              </li>
            </ul>
          </div>
          <Link className="next" to={href({ name: 'work', slug: next.slug })}>
            <span className="mono lime">Next project →</span>
            <b>{next.title}</b>
            <span className="soft">{next.category}</span>
          </Link>
        </nav>
      </div>
    </article>
  );
}
