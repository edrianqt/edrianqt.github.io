import { useEffect, useRef, useState } from 'react';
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

      <div className="hero-portrait" aria-hidden="true">
        <img
          className="core-poster"
          src={asset(person.portrait)}
          srcSet={`${asset(person.portrait)} 640w, ${asset(person.portraitHd)} 1120w`}
          sizes="(max-width: 760px) min(76vw, 32svh, 320px), min(41vw, 56svh, 540px)"
          alt=""
          width={640}
          height={800}
          fetchPriority="high"
        />
      </div>
      <div className="wrap">
        <p className="hero-kicker mono">Creative frontend &amp; full-stack development</p>
        <h1 id="hero-h" aria-label={person.name}>
          {['Edrian', 'Sangco'].map((word) => (
            <span className="line" key={word} aria-hidden="true">
              {Array.from(word.toUpperCase(), (letter, index) => (
                <span key={index} className="hero-letter" style={{ '--letter': index } as React.CSSProperties}>
                  <i>{letter}</i>
                </span>
              ))}
            </span>
          ))}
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

export function Services() {
  return (
    <section id="services" className="services wrap" aria-labelledby="services-h">
      <h2 id="services-h">What I build</h2>
      <dl>{services.map(([name, detail]) => <div key={name}><dt>{name}</dt><dd>{detail}</dd></div>)}</dl>
    </section>
  );
}

export function Skills() {
  const [paused, setPaused] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const strip = ref.current;
    if (!strip || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => {
      strip.dataset.inView = String(entry?.isIntersecting);
    });
    observer.observe(strip);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="skill-strip" ref={ref} aria-label="Technology skills" data-paused={paused}>
      <div className="skill-window">
        {[false, true].map(reverse => (
          <div className="skill-track" key={String(reverse)} aria-hidden={reverse || undefined}>
            {[false, true].map(copy => (
              <ul key={String(copy)} aria-hidden={copy || undefined}>
                {(reverse ? [...skills].reverse() : skills).map(skill => <li key={skill}>{skill}</li>)}
              </ul>
            ))}
          </div>
        ))}
      </div>
      <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play skills marquee' : 'Pause skills marquee'}>
        {paused ? 'Play' : 'Pause'}
      </button>
    </div>
  );
}

export function Engineer() {
  return (
    <>
    <section id="engineer" className="chapter engineer" aria-labelledby="engineer-h">
      <div className="wrap">
        <ChapterHead n="03" id="engineer-h" title={<>The engineer</>} />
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
    </>
  );
}
