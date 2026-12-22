import {
  booking,
  caseUrl,
  email,
  git,
  historyRows,
  labs,
  ongoing,
  project,
  resume,
  services,
  skills,
  topics,
} from './content.ts'
import { projects, repos, type Project } from './work.ts'
import { Actions, Email, Icon, Live, Shot, StudyLink } from './ui.tsx'
import { Exhibit, Lab, LabGallery } from './exhibit.tsx'

function Arrival() {
  return (
    <section className="arrival" id="entrance">
      <div className="film">
        <Exhibit />
        <div className="intro">
          <h1>Edrian Nathaniel</h1>
          <p className="role">Creative frontend &amp; full-stack developer</p>
          <p className="statement">I build 3D websites and booking platforms.</p>
          <Actions>
            <a className="explore" href="#work">
              Explore work <Icon name="down" />
            </a>
            <a className="resume" href={resume}>
              Résumé <Icon name="out" />
            </a>
          </Actions>
        </div>
        <a className="scrollcue" href="#work">
          Scroll down
        </a>
        <div className="guide js" aria-label="Section navigation">
          {[
            ['entrance', 'Home'],
            ['work', 'Work'],
            ['ongoing-projects', 'In development'],
            ['engineer', 'About'],
            ['journey', 'Experience'],
            ['capabilities', 'Capabilities'],
            ['services', 'Services'],

            ['contact', 'Contact'],
          ].map(([id, label]) => (
            <a key={id} href={'#' + id} aria-label={label}>
              <span>{label}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

function Screening({ items }: { items: Project[] }) {
  return (
    <>
      {items.map((p) => (
        <template key={p.slug} data-pass={p.slug}>
          <div className="synopsis">
            <h2 id={'title-' + p.slug}>{p.title}</h2>
            <span>{p.category}</span>
            <p>{p.intro}</p>
            <StudyLink p={p} />
            <Live p={p} />
          </div>
        </template>
      ))}
      <dialog className="screening">
        <div className="rift" aria-hidden="true"></div>
        <div className="screen">
          <span>Scroll or swipe to close</span>
        </div>
        <div className="notes" />
        <button className="leave" aria-label="Close project">
          ← Close
        </button>
      </dialog>
    </>
  )
}
function Featured() {
  const picks = projects.filter((p) => p.feature).sort((a, b) => a.feature - b.feature)
  const total = picks.length
  return (
    <section id="work" className="section">
      <div className="sectionhead" id="work-list">
        <h2>
          Selected <em>work</em>
        </h2>
        <a className="textlink" href="/work/">
          All work ({projects.length}) <Icon name="arrow" />
        </a>
      </div>
      {picks.map((p, index) => (
        <article className="feature" id={'feature-' + p.feature} key={p.slug}>
          <div className="aura" aria-hidden="true">
            <img alt="" loading="lazy" width="640" height="400" src={'/images/' + p.slug + '-640.webp'} />
          </div>
          <a className="cover" data-reel={p.slug} href={caseUrl(p.slug)}>
            <Shot p={p} shared />
            <div className="plate" aria-hidden="true">
              <span>{p.category}</span>
              <strong>{p.title}</strong>
            </div>
          </a>
          <div className="caption">
            <div className="chapter">
              <span>
                {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </span>
              <a
                aria-label="Previous featured project"
                href={'#feature-' + picks[(index + total - 1) % total].feature}
              >
                ←
              </a>
              <a
                aria-label="Next featured project"
                href={'#feature-' + picks[(index + 1) % total].feature}
              >
                →
              </a>
            </div>
            <span className="kicker">{p.status}</span>
            <h3>{p.title}</h3>
            <p>{p.intro}</p>
            <small>{p.stack.join(' · ')}</small>
            <Actions>
              <StudyLink p={p} />
              <Live p={p} />
            </Actions>
          </div>
        </article>
      ))}
      <Screening items={picks} />
    </section>
  )
}
function Ongoing() {
  return (
    <section id="ongoing-projects" className="section">
      <div className="sectionhead">
        <h2>
          In <em>development</em>
        </h2>
        <div className="switches js" role="group" aria-label="Project spotlight">
          {ongoing.map((p, i) => (
            <button
              key={p.slug}
              aria-label={'0' + (i + 1) + ' Spotlight ' + p.title}
              aria-pressed={i === 0}
            >
              0{i + 1}
            </button>
          ))}
        </div>
      </div>
      <div className="trio deck">
        {ongoing.map((p, i) => (
          <article key={p.slug} id={'preview-' + p.slug} data-index={i}>
            <a href={p.url}>
              <Shot p={p} />
              <small>In development · {p.kind}</small>
              <h3>
                {p.title}
                <Icon name="out" />
              </h3>
            </a>
            <p>{p.intro}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
function CodeArchive() {
  return (
    <section id="code" className="section">
      <span className="kicker">Public repositories</span>
      <h2>Code archive</h2>
      {repos.map((r, i) => (
        <a key={r.href} href={r.href} className="repo">
          <strong>{r.name}</strong>
          <span>
            {i < 2 ? 'Rebuild' : 'Code study'} · {r.what}
          </span>
          <small>{r.stack.join(' / ')}</small>
          <Icon name="out" />
        </a>
      ))}
      <a className="textlink" href={git}>
        GitHub profile <Icon name="out" />
      </a>
    </section>
  )
}
function Profile({ home = false }: { home?: boolean }) {
  return (
    <>
      <section className={'profile section ' + (home ? 'compact' : '')} id="engineer">
        <div className="halo">
          <div className="halo-ring" aria-hidden="true" data-form="0" />
          <figure className="portrait">
            <img
              src="/images/edrian.webp"
              srcSet="/images/edrian-small.webp 480w, /images/edrian.webp 1000w"
              sizes="(max-width:760px) 92vw,40vw"
              loading={home ? 'lazy' : 'eager'}
              alt="Edrian Nathaniel in a charcoal overshirt"
            />
          </figure>
        </div>
        <div className="bio">
          <span className="kicker">About me</span>
          {home ? (
            <h2>
              From <em>Socorro</em> to the web.
            </h2>
          ) : (
            <h1>Edrian Nathaniel</h1>
          )}
          <p className="lead">
            I started out fixing computers and network connections in Socorro, Surigao del Norte.
          </p>
          <p>
            When a connection keeps dropping, the most important button on a page is the one that still
            works. That’s why a visitor can order milk without loading the 3D farm, or read this portfolio
            without turning on graphics.
          </p>
          {!home && (
            <p>
              I studied Computer Science at the University of Cebu while building websites with Web Hive
              PH. Today I move between interface design, creative development and the code that handles a
              booking after someone presses submit.
            </p>
          )}
          <small>English, Tagalog &amp; Cebuano · Philippines · UTC+8</small>
          <Actions>
            {home ? (
              <a className="textlink" href="/about/">
                More about me <Icon name="arrow" />
              </a>
            ) : (
              <a className="textlink" href="/contact/">
                Contact me <Icon name="arrow" />
              </a>
            )}
            <a href={resume}>
              Résumé <Icon name="out" />
            </a>
          </Actions>
        </div>
      </section>
      <section className="section columns" id="journey">
        <div className="years">
          <h2>
            Experience <br />
            &amp; <em>education</em>
          </h2>
          <div className="dial js" aria-hidden="true">
            <span>2026</span>
          </div>
          <div className="switches js" role="group" aria-label="Jump to experience">
            {historyRows.map((row, i) => (
              <button key={row[1]} aria-pressed={i === 0} aria-label={'0' + (i + 1) + ' Show ' + row[1]}>
                0{i + 1}
              </button>
            ))}
          </div>
        </div>
        <div>
          {historyRows.map(([date, title, org, story], i) => (
            <article
              className="history"
              tabIndex={-1}
              key={title}
              data-year={date.slice(-4)}
              data-index={i}
            >
              <small>{date}</small>
              <h3>{title}</h3>
              <strong>{org}</strong>
              <p>{story}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="section columns" id="capabilities">
        <div className="skillintro">
          <h2>Capabilities</h2>
          <p>Tools I’ve used, with an example from each area.</p>
          <label className="js">
            Find a skill
            <input id="skill" type="search" placeholder="Try Flask or Figma" />
          </label>
          <p id="skillstatus" role="status" />
          <div className="instrument" data-form="1" aria-hidden="true">
            <img width="720" height="720" alt="" loading="lazy" src="/images/form-1.webp" />
          </div>
        </div>
        <div>
          {skills.map(([label, list, desc, title, href], i) => (
            <details data-index={i} key={label} name="skills" open={i === 0}>
              <summary>
                <span aria-hidden="true">0{i + 1}</span>
                {label}
              </summary>
              <p>{list}</p>
              <p>{desc}</p>
              <a className="textlink" href={href}>
                {title} <Icon name="out" />
              </a>
            </details>
          ))}
          <a className="textlink" href={resume}>
            Full skills list in my résumé <Icon name="out" />
          </a>
        </div>
      </section>
      <section id="services" className="section">
        <h2>
          How I can <em>help</em>
        </h2>
        <div className="trio">
          {services.map(([name, summary, slug, topic], i) => (
            <article key={name} className="service">
              <div aria-hidden="true" className="model" data-form={i + 2}>
                <img
                  width="720"
                  height="720"
                  alt=""
                  loading="lazy"
                  src={'/images/form-' + (i + 2) + '.webp'}
                />
              </div>
              <h3>{name}</h3>
              <p>{summary}</p>
              <a href={caseUrl(slug)}>
                {project(slug).title} <Icon name="arrow" />
              </a>
              <a className="textlink" href={'/contact/?topic=' + topic}>
                Discuss a project <Icon name="out" />
              </a>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
function Work() {
  return (
    <>
      <section className="section pagehead indexhead">
        <span className="kicker">Portfolio</span>
        <h1>Work</h1>
        <Actions>
          <a href="#published">Case studies ↓</a>
          <a href="#ongoing-projects">In development ↓</a>
          <a href="#code">Code archive ↓</a>
        </Actions>
      </section>
      <section className="prints" aria-label="Project gallery">
        <div className="wall">
          {projects.map((p) => (
            <a
              key={p.slug}
              data-reel={p.feature ? p.slug : undefined}
              href={caseUrl(p.slug)}
              aria-label={p.title}
            >
              <img
                loading="lazy"
                width="640"
                height="400"
                alt=""
                src={'/images/' + p.slug + '-640.webp'}
              />
            </a>
          ))}
        </div>
        <div className="walltitle">
          <span>{projects.length} projects</span>
          <span>Browse the gallery</span>
        </div>
      </section>
      <section id="published" className="section">
        <div className="sectionhead">
          <h2>Case studies</h2>
          <output id="count">{projects.length} projects</output>
        </div>
        <div className="filters js">
          <div>
            {['', 'Interactive', 'Applications', 'Websites'].map((value) => (
              <button key={value} className="btn small" aria-pressed={!value} data-filter={value}>
                {value || 'All'} ({projects.filter((p) => !value || value === p.kind).length})
              </button>
            ))}
          </div>
          <label>
            <span className="sr">Search projects</span>
            <input id="search" type="search" maxLength={90} placeholder="Search projects or tools" />
          </label>
        </div>
        <div className="index">
          <div className="rows">
            {[...projects]
              .sort((a, b) => (a.feature || 99) - (b.feature || 99))
              .map((p) => (
                <article
                  className="workrow"
                  key={p.slug}
                  data-kind={p.kind}
                  data-words={[p.title, p.category, p.credit, ...p.stack].join(' ')}
                >
                  <a className="entry" data-reel={p.feature ? p.slug : undefined} href={caseUrl(p.slug)}>
                    <Shot p={p} />
                    <div>
                      <h3>{p.title}</h3>
                      <small>{p.category}</small>
                    </div>
                    <Icon name="arrow" />
                  </a>
                  <Live p={p} />
                </article>
              ))}
            <div id="empty" hidden>
              <p>No projects match those filters.</p>
              <button className="btn">Clear filters</button>
            </div>
          </div>
          <div id="preview" aria-hidden="true">
            <Shot p={projects.find((p) => p.feature === 1)!} />
            <p>{projects.find((p) => p.feature === 1)!.title}</p>
          </div>
        </div>
      </section>
      <Ongoing />
      <Screening items={projects} />
      <CodeArchive />
    </>
  )
}
function Case({ p }: { p: Project }) {
  const next = project(p.related[0])
  return (
    <article className={'case ' + (p.feature ? 'flagship' : '')}>
      <div className="pagehead">
        <a className="back" href="/work/">
          ← All work
        </a>
        <h1>{p.title}</h1>
        <p className="lead">{p.intro}</p>
        <Actions>
          <Live p={p} />
          {p.source && (
            <a href={p.source}>
              Flask source <Icon name="out" />
            </a>
          )}
          <a href="#project">Project details ↓</a>
        </Actions>
      </div>
      <figure>
        <Shot p={p} priority shared />
        <button className="enlarge js" aria-label="Enlarge project image">
          <Icon name="inspect" /> Enlarge
        </button>
        <dialog aria-label={p.title + ' screenshot'} className="viewer">
          <button className="round close" aria-label="Close image">
            <Icon name="close" />
          </button>
          <button className="zoom" aria-label="Zoom image" aria-pressed="false">
            <img
              alt={p.alt}
              loading="lazy"
              width="1440"
              height="900"
              src={'/images/' + p.slug + '-1440.webp'}
            />
          </button>
        </dialog>
        <figcaption>
          {p.title} · {p.caption} · Project archive
        </figcaption>
      </figure>
      <dl id="project">
        {[
          ['Project', p.category],
          ['Credit', p.credit],
          ['Status', p.status],
          ['Location', p.place],
          ['Stack', p.stack.join(' · ')],
        ].map(([label, v]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              {v}
              {label === 'Credit' && p.period && ' · ' + p.period}
            </dd>
          </div>
        ))}
      </dl>
      <section className="section columns">
        <h2>The brief</h2>
        <div>
          <p className="lead">{p.problem}</p>
          <h3>My contribution</h3>
          <ul>
            {p.role.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
      </section>
      <section className="section columns">
        <h2>Decisions</h2>
        <div>
          {p.challenges.map((c) => (
            <div key={c.challenge}>
              <h3>{c.challenge}</h3>
              <p>{c.solution}</p>
            </div>
          ))}
          <h3>Process</h3>
          <ul>
            {p.steps.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
      </section>
      <section className="section columns">
        <div>
          <span className="kicker">Implementation</span>
          <h2>{p.source ? 'Flask rebuild' : 'How it works'}</h2>
        </div>
        <div>
          {p.architecture.map((r) => (
            <div key={r.layer} className="layer">
              <strong>{r.layer}</strong>
              <p>{r.detail}</p>
            </div>
          ))}
          <h3>In the finished interface</h3>
          <p>{p.outcome}</p>
          {p.source && (
            <a href={booking + '/blob/main/siargao/wp_import.py'}>
              Read the importer <Icon name="out" />
            </a>
          )}
        </div>
      </section>

      {p.detail && (
        <section className="section showcase">
          <div className="detailcrop">
            <Shot p={p} />
          </div>
          <div>
            <span className="kicker">Interface detail</span>
            <h2>{p.detail[0]}</h2>
            <p>{p.detail[1]}</p>
          </div>
        </section>
      )}
      <div className="section">
        <Actions>
          <a className="btn solid" href={'/contact/?project=' + p.slug}>
            Discuss a similar project <Icon name="out" />
          </a>
          <a href="/work/">
            All work <Icon name="arrow" />
          </a>
        </Actions>
      </div>
      <a className="related" href={caseUrl(next.slug)}>
        <Shot p={next} />
        <div>
          <small>Related project</small>
          <h2>
            {next.title} <Icon name="arrow" />
          </h2>
        </div>
      </a>
    </article>
  )
}
function Contact() {
  return (
    <section className="contact pagehead">
      <div>
        <span className="kicker">Contact</span>
        <h1>Let’s talk.</h1>
        <p className="lead">Tell me what you’re building or what you’re hiring for.</p>
        <Email />
        <Actions>
          <a href="tel:+639639261461">0963 926 1461</a>
          <a href="sms:+639639261461">
            SMS <Icon name="out" />
          </a>
          <a href="https://m.me/edrian.sangco23">
            Messenger <Icon name="out" />
          </a>
          <a href={resume}>
            Résumé <Icon name="out" />
          </a>
        </Actions>
        <div className="labshot contactlight" data-live="1">
          <img loading="lazy" alt="" src="/images/scene-1-right.webp" width="960" height="960" />
        </div>
      </div>
      <datalist id="projects">
        {projects.map((p) => (
          <option key={p.slug} data-kind={p.kind} data-project={p.slug}>
            {p.title}
          </option>
        ))}
      </datalist>
      <form className="js" noValidate>
        <p>
          All fields are required. Your draft stays on this page until you copy it or open your email app.
        </p>
        {['Name', 'Email', 'Topic', 'Message'].map((name, i) => (
          <label key={name}>
            {name}
            {i === 2 ? (
              <select name="topic" required defaultValue={topics[1]}>
                {topics.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            ) : i === 3 ? (
              <textarea rows={5} name="message" required maxLength={1000} aria-describedby="error3" />
            ) : (
              <input
                type={i ? 'email' : 'text'}
                required
                name={name.toLowerCase()}
                autoComplete={name.toLowerCase()}
                maxLength={i ? 180 : 80}
                aria-describedby={'error' + i}
              />
            )}
            <span className="error" id={'error' + i} />
          </label>
        ))}
        <button className="btn solid">
          Prepare email <Icon name="arrow" />
        </button>
        <div id="draft" hidden>
          <p role="status" tabIndex={-1}>
            Draft ready. Review and send it in your email app.
          </p>
          <Actions>
            <a className="btn" href={'mailto:' + email}>
              Open email app <Icon name="out" />
            </a>
            <button type="button" className="btn" id="copydraft">
              Copy message <Icon name="copy" />
            </button>
          </Actions>
          <p role="status" id="copyresult" />
          <textarea hidden readOnly aria-label="Prepared message" rows={6} />
        </div>
      </form>
      <noscript>Use the email address or phone links above to get in touch.</noscript>
    </section>
  )
}
export function Page({ path }: { path: string }) {
  const p = projects.find((p) => caseUrl(p.slug) === path)
  const id = labs.findIndex((l) => path === '/playground/' + l.slug + '/') + 1
  if (p) return <Case p={p} />
  if (id) return <Lab id={id} />
  switch (path) {
    case '/':
      return (
        <>
          <Arrival />
          {/* Drawn by the scene; the opening already says it in text. */}
          <div id="statement" aria-hidden="true" />
          <Featured />
          <Ongoing />

          <Profile home />
          <div id="passage" aria-hidden="true" />
        </>
      )
    case '/work/':
      return <Work />
    case '/about/':
      return <Profile />
    case '/contact/':
      return <Contact />
    case '/playground/':
      return (
        <>
          <section className="pagehead">
            <span className="kicker">Creative coding</span>
            <h1>The Lab</h1>
            <p className="lead">
              Three experiments in light and form. I built these with TypeScript and WebGL 2, including
              the sculpture on the homepage.
            </p>
          </section>
          <LabGallery />
        </>
      )
    default:
      return (
        <section className="pagehead">
          <span className="kicker">404 · Page unavailable</span>
          <h1>Out of frame.</h1>
          <p className="lead">This page has moved or doesn’t exist.</p>
          <Actions>
            <a className="btn solid" href="/">
              Go home
            </a>
            <a href="/work/">Browse work →</a>
            <a href="/contact/">Contact</a>
          </Actions>
        </section>
      )
  }
}
