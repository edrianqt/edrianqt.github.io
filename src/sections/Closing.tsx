import { useEffect, useRef, useState } from 'react';
import { experiments } from '../data/lab';
import { journey, person } from '../data/site';
import { BASE, Link, asset, href } from '../lib/router';
import { ChapterHead } from './Intro';

export function Journey() {
  const list = useRef<HTMLDivElement>(null);
  // The spine fills as the timeline scrolls past (CSS variable only, read on scroll, rAF-throttled).
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = document.documentElement.clientHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.7 - r.top) / r.height));
      el.style.setProperty('--p', `${(p * 100).toFixed(1)}%`);
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    addEventListener('scroll', on, { passive: true });
    return () => {
      removeEventListener('scroll', on);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <section id="journey" className="chapter" aria-labelledby="journey-h">
      <div className="wrap">
        <ChapterHead n="04" id="journey-h" title="Experience and journey" />
        <div className="journey-grid">
          <figure className="portrait" data-reveal>
            <img
              src={asset(person.portrait)}
              srcSet={`${asset(person.portrait)} 640w, ${asset(person.portraitHd)} 1120w`}
              sizes="(max-width: 760px) min(91vw, 320px), 30vw"
              alt="Edrian Nathaniel Sangco in a graphite field jacket with copper seams"
              width={640}
              height={800}
              loading="lazy"
              decoding="async"
            />
            <figcaption className="mono soft">
              Edrian Nathaniel Sangco · Socorro, Surigao del Norte
            </figcaption>
          </figure>
          <div className="timeline" ref={list}>
            <span className="spine" aria-hidden="true">
              <i />
            </span>
            <ol className="tl-items">
              {[...journey].reverse().map((j) => (
                <li key={j.title} data-reveal>
                  <time className="mono lime">{j.period}</time>
                  <h3>{j.title}</h3>
                  <p className="org mono soft">
                    {j.org} · {j.place}
                  </p>
                  <p>{j.detail}</p>
                </li>
              ))}
            </ol>
          </div>
          <p className="languages mono soft">
            <span>Works in</span>
            {person.languages.map((l) => (
              <span key={l} style={{ color: 'var(--ink)' }}>
                {l}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}

export function Lab() {
  return (
    <section id="lab" className="chapter" aria-labelledby="lab-h">
      <div className="wrap">
        <ChapterHead
          n="07"
          id="lab-h"
          title={
            <>
              The
              <br />
              Playground
            </>
          }
          lede="Five portfolio experiments in real-time graphics. Not client work. Each one loads only when you open it, and runs alone, so it never slows this page."
        />
        <ul className="lab-list">
          {experiments.map((x) => (
            <li key={x.id}>
              <Link to={href({ name: 'playground' }) + '#' + x.id}>
                <span className="mono lime">{x.n}</span>
                <b>{x.title}</b>
                <span className="d soft">{x.what}</span>
                <span className="ar mono" aria-hidden="true">
                  Open →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

type Status = { kind: '' | 'ok' | 'bad'; text: string };

export function Contact() {
  const [status, setStatus] = useState<Status>({ kind: '', text: '' });
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);

  const [draft, setDraft] = useState({ name: '', email: '', topic: 'A full-time role', message: '' });
  const [emailFallback, setEmailFallback] = useState(false);
  const body = [draft.message.trim(), draft.name.trim(), draft.email.trim()].filter(Boolean).join('\n\n');
  const emailDraft = 'mailto:' + person.email + '?subject=' + encodeURIComponent(draft.topic) + '&body=' + encodeURIComponent(body);
  const smsDraft = person.phoneHref.replace('tel:', 'sms:') + (body ? '?body=' + encodeURIComponent(body) : '');

  const copyInquiry = async () => {
    if (!body) return;
    try {
      await navigator.clipboard.writeText(body);
      setStatus({ kind: '', text: 'Inquiry copied. Paste it into your Messenger chat.' });
    } catch {
      setStatus({ kind: '', text: 'Copy your message from this form and paste it into Messenger.' });
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      location.href = `mailto:${person.email}`;
    }
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = e.currentTarget;
    const data = new FormData(f);
    const name = String(data.get('name') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    const message = String(data.get('message') ?? '').trim();
    if (!name) return setStatus({ kind: 'bad', text: 'Add your name so I know who to reply to.' });
    if (!email || !(f.elements.namedItem('email') as HTMLInputElement).checkValidity())
      return setStatus({ kind: 'bad', text: 'Add an email address I can reply to.' });
    if (!message) return setStatus({ kind: 'bad', text: 'Tell me a little about what you need.' });
    setEmailFallback(false);
    setSending(true);
    setStatus({ kind: '', text: 'Sending…' });
    try {
      const r = await fetch(`https://formsubmit.co/ajax/${person.email}`, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data,
        signal: AbortSignal.timeout(15000),
      });
      const d = (await r.json().catch(() => ({}))) as { success?: string | boolean; message?: string };
      if (d.success !== true && d.success !== 'true' && /needs activation/i.test(d.message ?? '')) {
        setEmailFallback(true);
        setStatus({ kind: 'bad', text: 'Direct email delivery is awaiting activation. Your inquiry is ready to send from your email app.' });
        return;
      }
      if (!r.ok || (d?.success !== true && d?.success !== 'true')) throw new Error('rejected');
      setStatus({ kind: 'ok', text: `Sent. I’ll reply to ${email} within a day.` });
      f.reset();
      setDraft({ name: '', email: '', topic: 'A full-time role', message: '' });
    } catch {
      setEmailFallback(true);
      setStatus({
        kind: 'bad',
        text: 'Email delivery was not confirmed. Open your email draft below or choose another contact option.',
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className="chapter contact" aria-labelledby="contact-h">
      <div className="wrap">
        <p className="mono lime" style={{ marginBottom: 24 }}>
          08 / 08 · Contact
        </p>
        <h2 id="contact-h" className="big" data-reveal>
          Let’s build something that works.
        </h2>
        <div className="contact-grid">
          <div className="contact-links">
            <p className="soft" style={{ fontSize: 'var(--step-1)', lineHeight: 1.45, maxWidth: '36ch' }}>
              Open to full-time developer roles and to client projects. I reply within a day, in English,
              Tagalog or Cebuano.
            </p>
            <a className="email" href={`mailto:${person.email}`}>
              {person.email}
            </a>
            <div className="row">
              <button className="btn" type="button" onClick={copy} aria-live="polite">
                {copied ? 'Copied' : 'Copy email'}
              </button>
              <a className="btn primary" href={BASE + person.resume} target="_blank" rel="noopener">
                Résumé (PDF) ↓
              </a>
            </div>
            <ul>
              <li>
                <a href={person.phoneHref}>
                  <span>Phone</span>
                  <span className="mono soft">{person.phone}</span>
                </a>
              </li>
              <li>
                <a href={person.facebook} target="_blank" rel="noopener">
                  <span>Facebook</span>
                  <span className="mono soft">edrian.sangco23 ↗</span>
                </a>
              </li>
              <li>
                <a href={person.github} target="_blank" rel="noopener">
                  <span>GitHub</span>
                  <span className="mono soft">edrianqt ↗</span>
                </a>
              </li>
              <li>
                <a href={person.agency} target="_blank" rel="noopener">
                  <span>Web Hive PH work</span>
                  <span className="mono soft">webhiveph.com ↗</span>
                </a>
              </li>
            </ul>
          </div>
          <form className="contact-form" onSubmit={submit} onChange={(event) => {
            const data = new FormData(event.currentTarget);
            setDraft({ name: String(data.get('name') ?? ''), email: String(data.get('email') ?? ''),
              topic: String(data.get('topic') ?? ''), message: String(data.get('message') ?? '') });
          }} noValidate aria-describedby="form-msg">
            <div className="two">
              <label>
                Your name
                <input name="name" autoComplete="name" required />
              </label>
              <label>
                Your email
                <input name="email" type="email" autoComplete="email" required />
              </label>
            </div>
            <label>
              About
              <select name="topic" defaultValue="A full-time role">
                <option>A full-time role</option>
                <option>A website or web app</option>
                <option>An interactive 3D site</option>
                <option>Something else</option>
              </select>
            </label>
            <label>
              Message
              <textarea name="message" required />
            </label>
            <input
              className="hp"
              type="text"
              name="_honey"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
            />
            <input type="hidden" name="_subject" value={'Portfolio inquiry · ' + draft.topic} />
            <input type="hidden" name="_template" value="table" />
            <button className="btn primary" type="submit" disabled={sending} style={{ justifySelf: 'start' }}>
              {sending ? 'Sending…' : 'Send by email'} <span className="arrow">→</span>
            </button>
            <p id="form-msg" className={'form-msg ' + status.kind} role="status">
              {status.text}
            </p>
            {emailFallback && <a className="btn" href={emailDraft}>Open email draft</a>}
            <div className="inquiry-channels">
              <a className="btn" href="https://m.me/edrian.sangco23" target="_blank" rel="noopener" onClick={copyInquiry}>
                {body ? 'Copy inquiry & open Messenger' : 'Open Messenger'}
              </a>
              <a className="btn" href={smsDraft}>Send a text message</a>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
