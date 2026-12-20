import { Picture } from '../components/Picture';
import { person, timeline } from '../content/site';
import { repos } from '../content/studies';
import { Link, paths } from '../lib/router';

const SKILLS: { skill: string; evidence: { label: string; to: string; ext?: boolean }[] }[] = [
  {
    skill: 'React and TypeScript',
    evidence: [
      { label: 'Hillsbrook Farm', to: paths.study('hillsbrook-farm') },
      { label: 'Zung Zung Sangco', to: paths.study('zung-zung-sangco') },
      { label: 'AlagaMind', to: paths.study('alagamind') },
    ],
  },
  {
    skill: 'Three.js and React Three Fiber',
    evidence: [
      { label: 'Hillsbrook Farm', to: paths.study('hillsbrook-farm') },
      { label: 'Zung Zung Sangco', to: paths.study('zung-zung-sangco') },
      { label: 'The fold study in the Lab', to: paths.lab + '#fold' },
    ],
  },
  {
    skill: 'Python: Flask and Django',
    evidence: [
      { label: 'SiargaoHotels Flask rebuild', to: paths.study('siargaohotels') },
      { label: 'soemco-website (Django)', to: repos.find((r) => r.name === 'soemco-website')!.href, ext: true },
    ],
  },
  {
    skill: 'WordPress and Elementor',
    evidence: [
      { label: 'Avalon Events Center', to: paths.study('avalon-events-center') },
      { label: 'Northern Plains Track', to: paths.study('northern-plains-track') },
      { label: 'Bank Forward', to: paths.study('bank-forward') },
    ],
  },
  {
    skill: 'C# and ASP.NET Core MVC',
    evidence: [{ label: 'Merceditas-Store', to: repos.find((r) => r.name === 'Merceditas-Store')!.href, ext: true }],
  },
  {
    skill: 'Node.js and Socket.IO',
    evidence: [{ label: 'chat-server', to: repos.find((r) => r.name === 'chat-server')!.href, ext: true }],
  },
  {
    skill: 'Cloudflare Workers',
    evidence: [{ label: 'Zung Zung Sangco', to: paths.study('zung-zung-sangco') }],
  },
];

const AREAS = [
  {
    title: 'Websites and booking',
    body: 'Sites for businesses that take bookings, quotes and inquiries, from a Siargao booking platform to a Fargo event venue.',
    links: [
      { label: 'SiargaoHotels.ph', to: paths.study('siargaohotels') },
      { label: 'Avalon Events Center', to: paths.study('avalon-events-center') },
      { label: 'StyleSafe', to: paths.study('stylesafe') },
    ],
  },
  {
    title: 'Interactive experiences',
    body: 'Explorable 3D and story-led pages that still work on a phone that cannot run them.',
    links: [
      { label: 'Hillsbrook Farm', to: paths.study('hillsbrook-farm') },
      { label: 'Zung Zung Sangco', to: paths.study('zung-zung-sangco') },
    ],
  },
  {
    title: 'Ongoing support',
    body: 'Launch, editor training and the upkeep that follows: SSL, SEO, analytics and content that clients can change themselves.',
    links: [
      { label: 'Post Meridiem Spirits', to: paths.study('post-meridiem-spirits') },
      { label: 'Vanna Vans', to: paths.study('vanna-vans') },
    ],
  },
];

const A = ({ to, label, ext }: { to: string; label: string; ext?: boolean }) =>
  ext ? (
    <a href={to} target="_blank" rel="noopener">
      {label}
      <span className="sr-only"> (GitHub, opens in a new tab)</span>
    </a>
  ) : (
    <Link to={to}>{label}</Link>
  );

export function About() {
  return (
    <>
      <section className="about-head wrap" aria-labelledby="page-title">
        <div className="about-text">
          <h1 id="page-title" tabIndex={-1} className="page-title">
            About
          </h1>
          <p className="about-lede">
            I started out fixing computers and networks in Socorro, on Bucas Grande Island. I still think about the person waiting for a page to load on a weak connection. That shapes what I put on screen and what I build behind it.
          </p>
          <p className="about-p">
            I am a Computer Science graduate of the University of Cebu and a freelance web developer with Web Hive PH since 2022. I build the frontend and the system behind it: booking flows, content that owners can edit, and interactive pages that degrade gracefully.
          </p>
          <p className="about-p">
            I speak English, Tagalog and Cebuano. I work from {person.location}, in Philippine time.
          </p>
        </div>
        <figure className="about-portrait">
          <Picture name="portrait" alt="Edrian Nathaniel, in a black shirt against a white wall" sizes="(min-width: 900px) 30vw, 70vw" eager />
          <figcaption>Edrian Nathaniel R. Sangco</figcaption>
        </figure>
      </section>

      <section className="timeline wrap" aria-labelledby="tl-h">
        <h2 id="tl-h" className="sec-title">
          Timeline
        </h2>
        <ol className="tl">
          {[...timeline].reverse().map((t) => (
            <li key={t.title} className="tl-item">
              <p className="tl-period">{t.period}</p>
              <div>
                <h3 className="tl-title">{t.title}</h3>
                <p className="tl-org">
                  {t.org} · {t.place}
                </p>
                <p className="tl-detail">{t.detail}</p>
                {t.work && (
                  <p>
                    <Link to={t.work.to} className="arrow-link arrow-quiet">
                      {t.work.label}
                    </Link>
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="areas wrap" aria-labelledby="areas-h">
        <h2 id="areas-h" className="sec-title">
          What I can take on
        </h2>
        <div className="areas-grid">
          {AREAS.map((a) => (
            <div key={a.title} className="area">
              <h3>{a.title}</h3>
              <p>{a.body}</p>
              <p className="area-links">
                {a.links.map((l, i) => (
                  <span key={l.to}>
                    {i > 0 && ', '}
                    <Link to={l.to}>{l.label}</Link>
                  </span>
                ))}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="skills wrap" aria-labelledby="skills-h">
        <h2 id="skills-h" className="sec-title">
          Skills, with the work that shows them
        </h2>
        <dl className="skills-list">
          {SKILLS.map((s) => (
            <div key={s.skill}>
              <dt>{s.skill}</dt>
              <dd>
                {s.evidence.map((e, i) => (
                  <span key={e.label}>
                    {i > 0 && ' · '}
                    <A {...e} />
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
        <p className="about-p">
          The full list, including SAP ABAP from my internship at Accenture Philippines, is in my{' '}
          <a href={person.resume} target="_blank" rel="noopener">
            résumé (PDF)
          </a>
          .
        </p>
      </section>
    </>
  );
}
