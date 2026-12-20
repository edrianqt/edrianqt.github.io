import { CopyButton } from '../components/Copy';
import { Picture } from '../components/Picture';
import { Previews } from '../components/Previews';
import { Rail } from '../components/Rail';
import { person, timeline } from '../content/site';
import { studies } from '../content/studies';
import { DEMOS, Exhibit, type DemoId } from '../exhibit/Exhibit';
import { Hero } from '../hero/Hero';
import { Link, paths, useSearch } from '../lib/router';

export function Home() {
  const search = useSearch();
  const q = new URLSearchParams(search).get('study');
  const initial = DEMOS.find((d) => d.slug === q)?.id as DemoId | undefined;
  return (
    <div className="home">
      <Hero />

      <Glance />

      <section className="work-sec sp" id="work" aria-labelledby="work-h">
        <div className="sec-head wrap">
          <h2 id="work-h" className="sec-title">
            Selected work
          </h2>
          <p className="sec-lede">Fifteen studies: booking platforms, brand sites, a thesis app and client work in the Philippines and the United States. Three have working demos below.</p>
        </div>
        <Rail items={studies} />
      </section>

      <section className="eng sp" id="engineering" aria-labelledby="eng-h">
        <div className="sec-head wrap">
          <h2 id="eng-h" className="sec-title">
            Engineering you can operate
          </h2>
          <p className="sec-lede">Three working studies from real projects. Resize the booking, stretch the language, cut the bandwidth: the state survives every change.</p>
        </div>
        <div className="exhibit-wrap" id="exhibit">
          <Exhibit initial={initial} />
        </div>
        <ul className="eng-more wrap">
          <li>
            <Link to={`${paths.study('siargaohotels')}#trace-h`}>
              <span className="eng-k">Backend</span>
              <span className="eng-t">One booking traced through the Flask rebuild, failures included</span>
            </Link>
          </li>
          <li>
            <Link to={`${paths.work}#archive`}>
              <span className="eng-k">Archive</span>
              <span className="eng-t">Filter fifteen studies and compare any two side by side</span>
            </Link>
          </li>
          <li>
            <Link to={paths.lab}>
              <span className="eng-k">Lab</span>
              <span className="eng-t">A paper fold in WebGL, a type-fit tool and a focus-order study</span>
            </Link>
          </li>
        </ul>
      </section>

      <figure className="interlude sp">
        <Picture
          name="hb-milking"
          alt="Holstein Friesian cows at the feeding trough in the Hillsbrook cow shed in Socorro, with two farmers in front"
          sizes="100vw"
        />
        <figcaption className="wrap">
          <span className="interlude-q">The website was never the product. The milk was.</span>
          <span className="interlude-c">
            Hillsbrook Farm, Socorro. Every step of the site I built for the farm ends at a one-tap order through Messenger.{' '}
            <Link to={paths.study('hillsbrook-farm')}>Read the study</Link>
          </span>
        </figcaption>
      </figure>

      <Previews />

      <section className="closing wrap sp" id="contact" aria-labelledby="closing-h">
        <h2 id="closing-h" className="closing-h">
          Have a booking flow, a website or an idea that needs to work on a slow phone?
        </h2>
        <div className="closing-row">
          <a className="closing-mail" href={`mailto:${person.email}`}>
            {person.email}
          </a>
          <CopyButton text={person.email} label="Copy email" />
          <Link to={paths.contact} className="btn">
            Write a message
          </Link>
          <a href={person.resume} target="_blank" rel="noopener" className="btn btn-ghost">
            Résumé (PDF)
          </a>
        </div>
      </section>
    </div>
  );
}

/** The fast path for recruiters: who, what, where, and the résumé. */
function Glance() {
  return (
    <section className="glance wrap" id="glance" aria-labelledby="glance-h">
      <h2 id="glance-h" className="glance-h">
        At a glance
      </h2>
      <dl className="glance-facts">
        <div>
          <dt>Role</dt>
          <dd>Full-stack developer, frontend and UI/UX</dd>
        </div>
        <div>
          <dt>Based in</dt>
          <dd>Socorro, Surigao del Norte, Philippines · works remotely</dd>
        </div>
        <div>
          <dt>Languages</dt>
          <dd>{person.languages.join(', ')}</dd>
        </div>
        <div>
          <dt>Builds with</dt>
          <dd>React, TypeScript, Three.js, Python (Flask, Django), WordPress, C# and ASP.NET</dd>
        </div>
      </dl>
      <ol className="glance-tl">
        {[...timeline].reverse().map((t) => (
          <li key={t.title}>
            <span className="glance-p">{t.period}</span>
            <span className="glance-t">{t.title}</span>
            <span className="glance-o">{t.org}</span>
          </li>
        ))}
      </ol>
      <p className="glance-actions">
        <a href={person.resume} target="_blank" rel="noopener" className="btn">
          Résumé (PDF)
        </a>
        <Link to={paths.about} className="arrow-link">
          Full profile
        </Link>
      </p>
    </section>
  );
}
