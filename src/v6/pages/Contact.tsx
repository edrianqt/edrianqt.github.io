import { useEffect, useId, useRef, useState } from 'react';
import { CopyButton, copyText } from '../components/Copy';
import { person } from '../content/site';
import { studyBySlug } from '../content/studies';
import { useSearch } from '../lib/router';
import { load, save } from '../lib/store';

const TOPICS = [
  { id: 'job', label: 'A job or role', subject: 'A role for you' },
  { id: 'site', label: 'A website or web app', subject: 'A website or web app' },
  { id: 'interactive', label: 'An interactive project', subject: 'An interactive project' },
  { id: 'other', label: 'Something else', subject: 'Hello' },
] as const;

type Draft = { topic: string; name: string; message: string; project: string | null };
const EMPTY: Draft = { topic: 'site', name: '', message: '', project: null };

export function composeMail(d: Draft) {
  const topic = TOPICS.find((t) => t.id === d.topic) ?? TOPICS[3];
  const project = d.project ? studyBySlug(d.project) : undefined;
  const subject = `${topic.subject}${project ? ` (re: ${project.title})` : ''}`;
  const body = `${d.message.trim()}\n\n${project ? `I found you through your ${project.title} study.\n` : ''}— ${d.name.trim()}`;
  return { subject, body, href: `mailto:${person.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` };
}

export function validateDraft(d: Draft) {
  const e: Partial<Record<'name' | 'message', string>> = {};
  if (!d.name.trim()) e.name = 'Tell me your name so I know who to answer.';
  if (d.message.trim().length < 20) e.message = 'Write at least a sentence or two (20 characters) about what you need.';
  return e;
}

export function Contact() {
  const uid = useId();
  const search = useSearch();
  const [d, setD] = useState<Draft>(EMPTY);
  const [tried, setTried] = useState(false);
  const [status, setStatus] = useState('');
  const loaded = useRef(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const msgRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const saved = load<Draft>('contact');
    const p = new URLSearchParams(search).get('project');
    const project = p && studyBySlug(p) ? p : null;
    setD((x) => ({ ...x, ...(saved ?? {}), ...(project ? { project } : {}) }));
    loaded.current = true;
  }, [search]);
  useEffect(() => {
    if (loaded.current) save('contact', d);
  }, [d]);

  const errors = tried ? validateDraft(d) : {};
  const project = d.project ? studyBySlug(d.project) : undefined;
  const mail = composeMail(d);

  const check = () => {
    setTried(true);
    const e = validateDraft(d);
    if (e.name) nameRef.current?.focus();
    else if (e.message) msgRef.current?.focus();
    return !e.name && !e.message;
  };

  return (
    <>
      <section className="page-head wrap" aria-labelledby="page-title">
        <h1 id="page-title" tabIndex={-1} className="page-title">
          Contact
        </h1>
        <p className="page-lede">Tell me what you are building or hiring for. I read everything and answer from my own email.</p>
      </section>
      <div className="contact wrap">
        <form
          className="composer"
          noValidate
          aria-labelledby={`${uid}-h`}
          onSubmit={(e) => {
            e.preventDefault();
            if (!check()) return;
            setStatus(`Your email app should now open a draft to ${person.email}. Nothing is sent until you press send there. If no draft appeared, use Copy message.`);
            window.location.href = mail.href;
          }}
        >
          <h2 id={`${uid}-h`} className="composer-h">
            Prepare a message
          </h2>
          <fieldset className="composer-topics">
            <legend>It is about</legend>
            {TOPICS.map((t) => (
              <label key={t.id} className={`opt${d.topic === t.id ? ' is-on' : ''}`}>
                <input type="radio" name="topic" value={t.id} checked={d.topic === t.id} onChange={() => setD({ ...d, topic: t.id })} />
                {t.label}
              </label>
            ))}
          </fieldset>
          {project && (
            <p className="composer-project">
              <span>
                Mentions <strong>{project.title}</strong>
              </span>
              <button type="button" className="text-b" onClick={() => setD({ ...d, project: null })}>
                Remove<span className="sr-only"> the {project.title} mention</span>
              </button>
            </p>
          )}
          <div className={`field${errors.name ? ' has-err' : ''}`}>
            <label htmlFor={`${uid}-name`}>Your name</label>
            <input
              ref={nameRef}
              id={`${uid}-name`}
              autoComplete="name"
              value={d.name}
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? `${uid}-name-e` : undefined}
              onChange={(e) => setD({ ...d, name: e.target.value })}
            />
            {errors.name && (
              <p className="field-err" id={`${uid}-name-e`}>
                {errors.name}
              </p>
            )}
          </div>
          <div className={`field${errors.message ? ' has-err' : ''}`}>
            <label htmlFor={`${uid}-msg`}>Message</label>
            <textarea
              ref={msgRef}
              id={`${uid}-msg`}
              rows={7}
              value={d.message}
              aria-invalid={!!errors.message}
              aria-describedby={`${uid}-msg-h${errors.message ? ` ${uid}-msg-e` : ''}`}
              onChange={(e) => setD({ ...d, message: e.target.value })}
            />
            <p className="field-hint" id={`${uid}-msg-h`}>
              What it is, who it is for, and when you need it.
            </p>
            {errors.message && (
              <p className="field-err" id={`${uid}-msg-e`}>
                {errors.message}
              </p>
            )}
          </div>
          <div className="composer-actions">
            <button type="submit" className="btn">
              Open email draft
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={async () => {
                if (!check()) return;
                const ok = await copyText(`To: ${person.email}\nSubject: ${mail.subject}\n\n${mail.body}`);
                setStatus(ok ? `Message copied. Paste it into an email to ${person.email}.` : 'Copy failed. Select the message text and copy it yourself.');
              }}
            >
              Copy message
            </button>
          </div>
          <p className="composer-status" role="status">
            {status}
          </p>
        </form>

        <aside className="direct" aria-labelledby="direct-h">
          <h2 id="direct-h" className="composer-h">
            Or reach me directly
          </h2>
          <p className="direct-mail">
            <a href={`mailto:${person.email}`}>{person.email}</a>
          </p>
          <CopyButton text={person.email} label="Copy email" />
          <ul className="direct-list">
            <li>
              <a href={person.phoneHref}>Call {person.phone}</a>
            </li>
            <li>
              <a href={person.sms}>Send a text message</a>
            </li>
            <li>
              <a href={person.messenger} target="_blank" rel="noopener">
                Messenger
              </a>
            </li>
            <li>
              <a href={person.facebook} target="_blank" rel="noopener">
                Facebook
              </a>
            </li>
            <li>
              <a href={person.github} target="_blank" rel="me noopener">
                GitHub
              </a>
            </li>
            <li>
              <a href={person.agency} target="_blank" rel="noopener">
                Web Hive PH
              </a>
            </li>
            <li>
              <a href={person.resume} target="_blank" rel="noopener">
                Résumé (PDF)
              </a>
            </li>
          </ul>
        </aside>
      </div>
    </>
  );
}
