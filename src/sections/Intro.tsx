import { useState } from 'react';
import { clientProjects, projects, repos } from '../data/projects';
import { person } from '../data/site';
import { Clock } from '../components/Chrome';
import { BASE, asset } from '../lib/router';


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

  return (
    <section id="entrance" className="hero" aria-labelledby="hero-h">

        <img
          className="core-poster"
          src={asset('images/core-poster.webp')}
          alt=""
          width={1200}
          height={1200}
        />
      <div className="wrap">
        <p className="hero-kicker mono">Creative frontend &amp; full-stack development</p>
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
        <p className="statement">I build booking platforms, civic websites and interactive 3D experiences from Bucas Grande Island in the Philippines.</p>
        <div className="ctas">
          <a className="btn primary" href="#work">
            Explore work <span className="arrow">→</span>
          </a>
          <a className="btn" href={BASE + person.resume} download>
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

const skills = ['React', 'Three.js', 'GSAP', 'TypeScript', 'Django', 'WordPress', 'PostgreSQL', 'Docker'];
const services = [
  ['Websites & booking', 'Mobile-first websites for shops, farms and local offices, with bookings, payments and a handover for staff.'],
  ['Interactive 3D', 'Explorable Three.js scenes and scroll-driven stories with lightweight alternatives for slower phones.'],
  ['Ongoing support', 'Content updates, inquiry handling, reporting and fixes after launch.'],
];

function Services() {
  const [paused, setPaused] = useState(false);
  return <>
    <section id="services" className="services wrap" aria-labelledby="services-h">
      <h2 id="services-h">What I build</h2>
      <dl>{services.map(([name, detail]) => <div key={name}><dt>{name}</dt><dd>{detail}</dd></div>)}</dl>
    </section>
    <div className="skill-strip" aria-label="Technology skills">
      <div className="skill-window"><div className={paused ? 'skill-track paused' : 'skill-track'}>
        {[false, true].map(copy => <ul key={String(copy)} aria-hidden={copy || undefined}>{skills.map(skill => <li key={skill}>{skill}</li>)}</ul>)}
      </div></div>
      <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play skills marquee' : 'Pause skills marquee'}>{paused ? 'Play' : 'Pause'}</button>
    </div>
  </>;
}

export function Engineer() {
  return (
    <>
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
                <b>2022–26</b>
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
    <Services />
    </>
  );
}
