import { flagships } from '../content/studies';
import { Link, paths } from '../lib/router';

export function NotFound() {
  return (
    <section className="nf wrap" aria-labelledby="page-title">
      <p className="nf-code" aria-hidden="true">
        404
      </p>
      <h1 id="page-title" tabIndex={-1} className="page-title">
        This page is not here
      </h1>
      <p className="page-lede">The address may be from an older version of the site. Everything that was published is still reachable from these pages.</p>
      <ul className="nf-links">
        <li>
          <Link to={paths.home}>Home and the working studies</Link>
        </li>
        <li>
          <Link to={paths.work}>All fifteen studies</Link>
        </li>
        {flagships.map((s) => (
          <li key={s.slug}>
            <Link to={paths.study(s.slug)}>{s.title}</Link>
          </li>
        ))}
        <li>
          <Link to={paths.contact}>Contact</Link>
        </li>
      </ul>
    </section>
  );
}
