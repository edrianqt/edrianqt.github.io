/**
 * In-progress sites. They refuse to be framed (frame-ancestors 'none'), so the "live preview" is a
 * short recording of the real site that loads and plays only when asked, plus a link to the site.
 */
import { useRef, useState } from 'react';
import { ongoing } from '../content/studies';
import { Picture } from './Picture';

const CLIPS: Record<string, { src: string; note: string }> = {
  terra: { src: '/clips/terra.mp4', note: 'Recorded 21 Dec 2026 · sped up 15×' },
  'discover-siargao': { src: '/clips/discover-siargao.mp4', note: 'Recorded 21 Dec 2026 · real time' },
  aura: { src: '/clips/aura.mp4', note: 'Recorded 21 Dec 2026 · real time' },
};

function Preview({ o, lead }: { o: (typeof ongoing)[number]; lead: boolean }) {
  const [on, setOn] = useState(false);
  const vid = useRef<HTMLVideoElement>(null);
  const clip = CLIPS[o.id];
  return (
    <article className={`pvw${lead ? ' pvw-lead' : ''}`}>
      <div className="pvw-screen">
        {on && clip ? (
          <video ref={vid} src={clip.src} muted playsInline loop autoPlay controls preload="auto" aria-label={`Recording of ${o.name}`} />
        ) : (
          <>
            <Picture name={o.media.name} alt="" sizes={lead ? '(min-width: 900px) 60vw, 92vw' : '(min-width: 900px) 30vw, 92vw'} />
            {clip && (
              <button type="button" className="pvw-play" onClick={() => setOn(true)}>
                <span aria-hidden="true" className="pvw-tri" />
                Play preview<span className="sr-only"> of {o.name}</span>
              </button>
            )}
          </>
        )}
      </div>
      <h3 className="pvw-name">
        <a href={o.url} target="_blank" rel="noopener">
          {o.name}
          <span className="pvw-url">{o.url.replace('https://', '').replace(/\/$/, '')}</span>
          <span className="sr-only"> (opens the live site in a new tab)</span>
        </a>
      </h3>
      <p>{o.what}</p>
      <p className="pvw-meta">In progress · {clip ? clip.note : o.media.caption}</p>
    </article>
  );
}

export function Previews({ heading = 'In the lab now', id = 'ongoing-projects' }: { heading?: string; id?: string }) {
  return (
    <section className="previews wrap sp" id={id} aria-labelledby={`${id}-h`}>
      <div className="sec-head">
        <h2 id={`${id}-h`} className="sec-title">
          {heading}
        </h2>
        <p className="sec-lede">Personal projects I am building now. Unfinished and changing often; each preview is a recording of the real site, and the name opens it live.</p>
      </div>
      <div className="pvw-grid">
        {ongoing.map((o, i) => (
          <Preview key={o.id} o={o} lead={i === 0} />
        ))}
      </div>
    </section>
  );
}
