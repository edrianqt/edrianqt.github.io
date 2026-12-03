import { useSyncExternalStore } from 'react';
import { clientProjects, projects, repos } from '../data/projects';
import { person } from '../data/site';
import { Clock } from '../components/Chrome';
import { BASE, asset } from '../lib/router';
import { qualityStore } from '../three/performance/quality';

export function ChapterHead({
  n,
  title,
  lede,
  id,
}: {
  n: string;
  title: React.ReactNode;
  lede?: React.ReactNode;
  id: string;
}) {
  return (
    <header className="chapter-head">
      <p className="idx mono" aria-hidden="true">
        <b>{n}</b>
        <span>/ 08</span>
      </p>
      <h2 id={id} data-reveal>
        {title}
      </h2>
      {lede && (
        <p className="lede" data-reveal>
          {lede}
        </p>
      )}
    </header>
  );
}

export function Hero() {
  const { tier, ready } = useSyncExternalStore(qualityStore.subscribe, qualityStore.get, qualityStore.get);
  return (
    <section id="entrance" className="hero" aria-labelledby="hero-h">
      {ready && tier === 'off' && (
        <img
          className="core-poster"
          src={asset('images/core-poster.webp')}
          alt=""
          width={1200}
          height={1200}
        />
      )}
      <div className="wrap">
        <h1 id="hero-h" aria-label={person.name}>
          <span className="line">
            <span>Edrian</span>
          </span>
          <span className="line">
            <span>Nathaniel</span>
          </span>
          <span className="line">
            <span>Sangco</span>
          </span>
        </h1>
        <p className="role mono">
          <span>{person.role}</span>
          {person.disciplines.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </p>
        <p className="statement">{person.statement}</p>
        <div className="ctas">
          <a className="btn primary" href="#work">
            Explore work <span className="arrow">→</span>
          </a>
          <a className="btn" href={BASE + person.resume} target="_blank" rel="noopener">
            Download résumé (PDF)
          </a>
        </div>
        <div className="meta mono soft">
          <span>{person.location}</span>
          <Clock />
          <span className="scroll-cue">
            <i aria-hidden="true" />
            Scroll to move through the work
          </span>
        </div>
      </div>
    </section>
  );
}

export function Engineer() {
  return (
    <section id="engineer" className="chapter engineer" aria-labelledby="engineer-h">
      <div className="wrap">
        <ChapterHead n="02" id="engineer-h" title={<>The engineer</>} />
        <div className="grid">
          <div className="body" data-reveal>
            <p>
              I’m Edrian. I build the whole thing: the interface people touch, the server behind it, the
              database under that, and the deployment that keeps it online.
            </p>
            <p>
              I started out fixing networks and computers around Socorro, on Bucas Grande Island. That is why
              my sites load on weak mobile data and can be run by real staff. Since then I’ve shipped an
              official town website, booking platforms, two interactive 3D sites and a multilingual wellness
              app, and I interned as an SAP ABAP developer at Accenture.
            </p>
          </div>
          <dl className="facts" data-reveal>
            <div>
              <dt className="sr-only">Live sites built</dt>
              <dd style={{ margin: 0 }}>
                <b>{projects.length + clientProjects.length}</b>
                <span>live sites built</span>
              </dd>
            </div>
            <div>
              <dt className="sr-only">Public repositories</dt>
              <dd style={{ margin: 0 }}>
                <b>{repos.length}</b>
                <span>public repositories</span>
              </dd>
            </div>
            <div>
              <dt className="sr-only">Freelance</dt>
              <dd style={{ margin: 0 }}>
                <b>2023–26</b>
                <span>freelance, Web Hive PH</span>
              </dd>
            </div>
            <div>
              <dt className="sr-only">Languages</dt>
              <dd style={{ margin: 0 }}>
                <b>{person.languages.length}</b>
                <span>{person.languages.join(', ')}</span>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
