import { Picture } from '../components/Picture';
import { Trace } from '../components/Trace';
import { studies, studyBySlug } from '../content/studies';
import { Exhibit } from '../exhibit/Exhibit';
import { Link, backTo, paths } from '../lib/router';
import { NotFound } from './NotFound';

export function StudyPage({ slug }: { slug: string }) {
  const s = studyBySlug(slug);
  if (!s) return <NotFound />;
  const [hero, ...more] = s.media;
  const related = s.related.map(studyBySlug).find((r) => r && r.slug !== s.slug) ?? studies.find((x) => x.slug !== s.slug)!;
  return (
    <article className="study">
      <header className="study-head wrap">
        <p className="study-crumb">
          <Link to={paths.work}>Work</Link> <span aria-hidden="true">/</span> No. {String(s.n).padStart(2, '0')}
        </p>
        <h1 className="study-title" id="page-title" tabIndex={-1}>
          {s.title}
        </h1>
        <p className="study-problem">{s.problem}</p>
        <div className="study-facts">
          <dl>
            <div>
              <dt>Status</dt>
              <dd>{s.status}</dd>
            </div>
            <div>
              <dt>Credit</dt>
              <dd>{s.credit}</dd>
            </div>
            <div>
              <dt>Type and place</dt>
              <dd>
                {s.category} · {s.place}
                {s.attribution ? ` · ${s.attribution}` : ''}
              </dd>
            </div>
            <div>
              <dt>Built with</dt>
              <dd>{s.stack.join(', ')}</dd>
            </div>
          </dl>
          <p className="study-links">
            {s.live && (
              <a href={s.live.href} target="_blank" rel="noopener" className="btn">
                Visit {s.live.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
            {s.repo && (
              <a href={s.repo.href} target="_blank" rel="noopener" className="btn btn-ghost">
                Code on GitHub
                <span className="sr-only">: {s.repo.label} (opens in a new tab)</span>
              </a>
            )}
          </p>
        </div>
      </header>

      {hero && (
        <figure className="study-hero wrap">
          <Picture name={hero.name} alt={hero.alt} sizes="(min-width: 1400px) 1200px, 94vw" eager vt="study-hero" />
          <figcaption>{hero.caption}</figcaption>
        </figure>
      )}

      <div className="study-body wrap">
        <section className="study-role" aria-labelledby="role-h">
          <h2 id="role-h" className="study-h2">
            What I did
          </h2>
          <ul className="study-list">
            {s.role.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </section>

        <section className="study-story" aria-labelledby="story-h">
          <h2 id="story-h" className="study-h2 study-h2-serif">
            {s.story.heading}
          </h2>
          <p className="study-p">{s.story.constraint}</p>
          {s.story.options && (
            <div className="study-options">
              <p className="study-k">The options</p>
              <ol>
                {s.story.options.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ol>
            </div>
          )}
          <p className="study-p">{s.story.choice}</p>
          <p className="study-evidence">
            <span className="study-k">Evidence</span> {s.story.evidence}
          </p>
        </section>

        {s.demo && (
          <section className="study-demo" aria-labelledby="demo-h">
            <p className="study-k">Working study</p>
            <Exhibit only={s.demo} headingId="demo-h" />
            <p className="study-demo-back">
              <Link to={`/?study=${s.slug}#exhibit`} className="arrow-link arrow-quiet">
                Open this study on the home page
              </Link>
            </p>
          </section>
        )}

        {s.slug === 'siargaohotels' && <Trace />}

        {more.length > 0 && (
          <section className="study-shots" aria-label="More screens">
            {more.map((m) => (
              <figure key={m.name}>
                <Picture name={m.name} alt={m.alt} sizes="(min-width: 900px) 45vw, 92vw" />
                <figcaption>{m.caption}</figcaption>
              </figure>
            ))}
          </section>
        )}

        <section className="study-detail" aria-labelledby="detail-h">
          <h2 id="detail-h" className="study-h2">
            What shipped
          </h2>
          <div className="study-cols">
            <ul className="study-list">
              {s.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <dl className="study-arch">
              {s.architecture.map((a) => (
                <div key={a.layer}>
                  <dt>{a.layer}</dt>
                  <dd>{a.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
          <p className="study-note">{s.note}</p>
        </section>

        <section className="study-out" aria-labelledby="out-h">
          <h2 id="out-h" className="study-h2">
            Outcome
          </h2>
          <ul className="study-list">
            {s.outcomes.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </section>
      </div>

      <footer className="study-end wrap">
        <div className="study-next">
          <p className="study-k">A different skill</p>
          <Link to={paths.study(related.slug)} className="study-next-link">
            <span className="study-next-t">{related.title}</span>
            <span className="study-next-c">{related.category}</span>
          </Link>
        </div>
        <div className="study-cta">
          <p>Need something like {s.title}?</p>
          <Link to={`${paths.contact}?project=${s.slug}`} className="btn">
            Write to me about it
          </Link>
          <Link
            to={paths.work}
            className="arrow-link arrow-back"
            onClick={(e) => {
              if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              backTo('/work/', paths.work);
            }}
          >
            Back to work
          </Link>
        </div>
      </footer>
    </article>
  );
}
