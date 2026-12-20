/**
 * The exhibit: three working studies in one resizable frame.
 * Each study keeps its own state for the visit; switching is a deliberate action and never resets.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_BOOKING, plural, stayById, validate, type BookingState } from '../lib/booking';
import { Link, paths } from '../lib/router';
import { MOTION } from '../lib/motion';
import { prefersReducedMotion } from '../lib/router';
import { load, save } from '../lib/store';
import { BookingStudy, type BookingUi } from './BookingStudy';
import { DEFAULT_LANG, LanguageStudy, MODES, type LangState } from './LanguageStudy';
import { ResizeFrame, type Preset, type Tier } from './ResizeFrame';
import { DEFAULT_STORY, StoryStudy, storyBytes, type StoryState } from './StoryStudy';
import { kb } from '../lib/media';
import { Picture } from '../components/Picture';

export type DemoId = 'booking' | 'language' | 'story';

type Saved = {
  booking: BookingState;
  bookingUi: BookingUi;
  lang: LangState;
  story: StoryState;
  widths: Record<DemoId, number | 'max'>;
};

const DEFAULTS: Saved = {
  booking: DEFAULT_BOOKING,
  bookingUi: { summaryOpen: false, calcOpen: false },
  lang: DEFAULT_LANG,
  story: DEFAULT_STORY,
  widths: { booking: 'max', language: 'max', story: 'max' },
};

export const DEMOS: {
  id: DemoId;
  slug: string;
  project: string;
  short: string;
  title: string;
  question: string;
  tiers: Tier[];
  presets: Preset[];
}[] = [
  {
    id: 'booking',
    slug: 'siargaohotels',
    project: 'SiargaoHotels.ph',
    short: 'SiargaoHotels',
    title: 'Keep the booking intact',
    question: 'What should stay visible when the screen gets smaller?',
    tiers: [
      { id: 'compact', label: 'Compact', min: 0 },
      { id: 'medium', label: 'Medium', min: 316 },
      { id: 'wide', label: 'Wide', min: 680 },
    ],
    presets: [
      { tier: 'compact', label: () => 'Compact', width: (m) => Math.min(280, m) },
      { tier: 'medium', label: (m) => (m < 560 ? 'Roomy' : 'Medium'), width: (m) => (m >= 560 ? 520 : m >= 316 ? m : null) },
      { tier: 'wide', label: () => 'Wide', width: (m) => (m >= 680 ? m : null) },
    ],
  },
  {
    id: 'language',
    slug: 'alagamind',
    project: 'AlagaMind',
    short: 'AlagaMind',
    title: 'Design for the language people use',
    question: 'What happens to the controls when every word gets longer?',
    tiers: [
      { id: 'narrow', label: 'Narrow', min: 0 },
      { id: 'regular', label: 'Regular', min: 420 },
      { id: 'wide', label: 'Wide', min: 640 },
    ],
    presets: [
      { tier: 'narrow', label: () => 'Narrow', width: (m) => Math.min(300, m) },
      { tier: 'regular', label: () => 'Regular', width: (m) => (m >= 500 ? 480 : m >= 420 ? m : null) },
      { tier: 'wide', label: () => 'Wide', width: (m) => (m >= 640 ? m : null) },
    ],
  },
  {
    id: 'story',
    slug: 'hillsbrook-farm',
    project: 'Hillsbrook Farm',
    short: 'Hillsbrook',
    title: 'Keep the story on a weak connection',
    question: 'How much of the story still works without the pictures?',
    tiers: [
      { id: 'stacked', label: 'Stacked', min: 0 },
      { id: 'beside', label: 'Side by side', min: 600 },
    ],
    presets: [
      { tier: 'stacked', label: () => 'Stacked', width: (m) => Math.min(320, m) },
      { tier: 'beside', label: () => 'Side by side', width: (m) => (m >= 600 ? m : null) },
    ],
  },
];

const WHY: Record<DemoId, { constraint: string; choice: string; detail: string }> = {
  booking: {
    constraint:
      'On a narrow screen the total is what a guest checks most, but a full itemised summary pushes the rooms out of view. On a wide screen the summary belongs beside the rooms, where it updates as you choose.',
    choice:
      'The form is one semantic form laid out with CSS container queries on its own frame, not media queries. It answers to the width it is given, so it behaves the same in a sidebar, a modal or a phone.',
    detail:
      'The booking state lives in one object above the layout and every amount is an integer number of centavos. Moving the summary never remounts a field, so focus, typed values and the total stay put.',
  },
  language: {
    constraint:
      'Cebuano and Tagalog interface text is often longer than English. A tab bar that fits in English can push the last tab off screen in another language.',
    choice:
      'Tabs wrap into rows instead of scrolling sideways, buttons grow with their label, and nothing has a fixed width. The expansion factors come from real translated strings, so the test is not guesswork.',
    detail:
      'The selected section and the reminder choice are state, not part of the text, so switching the test language swaps strings without resetting anything.',
  },
  story: {
    constraint:
      'Hillsbrook’s customers in Siargao and Bucas Grande are often on island mobile data. The story has to make sense before a single picture arrives.',
    choice:
      'The light layout ships the five steps as text and loads a small picture only when someone asks. The rich layout loads one 800px picture per step.',
    detail:
      'The step you are on is shared by both layouts, so switching never sends you back to step one. The byte counts shown come from the actual files.',
  },
};

function keepLine(b: BookingState) {
  const { errors, guests, nights } = validate(b);
  if (errors.guests || errors.nights || guests === undefined || nights === undefined) return 'Your entries stayed exactly as you typed them.';
  return `Your ${plural(guests, 'guest')}, ${plural(nights, 'night')} and ${stayById(b.stayId).name} stayed selected.`;
}

type Props = { initial?: DemoId; only?: DemoId; headingId?: string };

export function Exhibit({ initial, only, headingId }: Props) {
  const [s, setS] = useState<Saved>(DEFAULTS);
  const [demo, setDemo] = useState<DemoId>(only ?? initial ?? 'booking');
  const [note, setNote] = useState('');
  const [announce, setAnnounce] = useState('');
  const [why, setWhy] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const loaded = useRef(false);
  const swapAnim = useRef<Animation | null>(null);

  // Restore this visit's state after hydration.
  useEffect(() => {
    const saved = load<Saved>('exhibit');
    if (saved) setS((d) => ({ ...d, ...saved, widths: { ...d.widths, ...saved.widths } }));
    if (!only) {
      const d = load<DemoId>('exhibit-demo');
      if (d && !initial) setDemo(d);
    }
    loaded.current = true;
  }, [only, initial]);

  useEffect(() => {
    if (only || initial) setDemo((only ?? initial)!);
  }, [initial, only]);

  useEffect(() => {
    if (loaded.current) save('exhibit', s);
  }, [s]);

  const cfg = DEMOS.find((d) => d.id === demo)!;
  const stateRef = useRef(s);
  stateRef.current = s;
  const noteTimer = useRef(0);

  const say = useCallback((text: string, via: string) => {
    setNote(text);
    window.clearTimeout(noteTimer.current);
    // Screen readers hear one note when the movement ends, not one per crossed threshold.
    if (via === 'pointer') noteTimer.current = window.setTimeout(() => setAnnounce(text), 450);
    else setAnnounce(text);
  }, []);

  const onTier = useCallback(
    (from: string | null, to: string, via: string) => {
      const cur = stateRef.current;
      if (from === null) return;
      if (demo === 'booking') {
        if (to === 'compact') {
          // Keep focus: if it was inside the summary, open it instead of hiding the focused control.
          const active = document.activeElement;
          if (active && active.closest('.bk-sum-body')) setS((x) => ({ ...x, bookingUi: { ...x.bookingUi, summaryOpen: true } }));
        }
        requestAnimationFrame(() => {
          const root = bodyRef.current;
          const sum = root?.querySelector('.bk-sum')?.getBoundingClientRect();
          const stays = root?.querySelector('.bk-stays')?.getBoundingClientRect();
          const beside = !!sum && !!stays && sum.left >= stays.right - 1;
          const keep = keepLine(cur.booking);
          if (to === 'compact') say(`The summary folded into a total bar under the rooms. ${keep}`, via);
          else if (beside) say(`The summary moved beside the rooms and the search fits on one line. ${keep}`, via);
          else if (from === 'compact') say(`The full summary is back below the rooms. ${keep}`, via);
          else say(`The summary moved below the rooms. ${keep}`, via);
        });
      } else if (demo === 'language') {
        requestAnimationFrame(() => {
          const tabs = [...(bodyRef.current?.querySelectorAll<HTMLElement>('.lg-tab') ?? [])];
          const rows = new Set(tabs.map((t) => Math.round(t.offsetTop))).size;
          const tab = cur.lang.tab;
          say(`${rows > 1 ? `The tabs now need ${rows} rows` : 'The tabs fit on one row'}; ${tab[0]!.toUpperCase() + tab.slice(1)} is still selected.`, via);
        });
      } else {
        say(
          to === 'beside'
            ? `The picture moved beside the text. You are still on step ${cur.story.step + 1}.`
            : `The picture moved above the text. You are still on step ${cur.story.step + 1}.`,
          via,
        );
      }
    },
    [demo, say],
  );

  const choose = (id: DemoId) => {
    if (id === demo) return;
    setDemo(id);
    setNote('');
    setAnnounce('');
    setWhy(false);
    setReference(null);
    save('exhibit-demo', id);
    swapAnim.current?.cancel();
    if (!prefersReducedMotion()) {
      requestAnimationFrame(() => {
        swapAnim.current =
          bodyRef.current?.animate(
            [
              { opacity: 0, transform: 'translateY(8px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: MOTION.swap.duration, easing: MOTION.swap.easing },
          ) ?? null;
      });
    }
  };

  const w = WHY[demo];
  const bytes = demo === 'story' ? storyBytes() : null;

  return (
    <div className="ex" data-demo={demo}>
      {!only && (
        <div className="ex-pick" role="group" aria-label="Choose a working study">
          {DEMOS.map((d, i) => (
            <button key={d.id} type="button" className="ex-pick-b" aria-pressed={d.id === demo} onClick={() => choose(d.id)}>
              <span className="ex-pick-n">0{i + 1}</span>
              <span className="ex-pick-p">
                <span className="ex-long">{d.project}</span>
                <span className="ex-short" aria-hidden="true">
                  {d.short}
                </span>
              </span>
              <span className="ex-pick-t">{d.title}</span>
            </button>
          ))}
        </div>
      )}

      <div className="ex-head">
        <div>
          <h2 className="ex-title" id={headingId}>
            {only ? cfg.title : cfg.project}
          </h2>
          <p className="ex-q">{cfg.question}</p>
        </div>
        {!only && (
          <p className="ex-links">
            <Link to={paths.study(cfg.slug)} className="ex-link-strong">
              Read case study
            </Link>
            <Link to={paths.work}>All work</Link>
          </p>
        )}
      </div>

      {demo === 'language' && (
        <div className="ex-tools" role="group" aria-label="Text length test">
          <span className="ex-tools-l">Text</span>
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              className="seg"
              aria-pressed={s.lang.mode === m.id}
              onClick={() => {
                setS((x) => ({ ...x, lang: { ...x.lang, mode: m.id } }));
                requestAnimationFrame(() => {
                  const tabs = [...(bodyRef.current?.querySelectorAll<HTMLElement>('.lg-tab') ?? [])];
                  const rows = new Set(tabs.map((t) => Math.round(t.offsetTop))).size;
                  const tab = stateRef.current.lang.tab;
                  say(
                    `${m.id === 'en' ? 'English source text.' : `Every string is ${m.label} longer.`} ${rows > 1 ? `The tabs use ${rows} rows` : 'The tabs fit on one row'} and ${tab[0]!.toUpperCase() + tab.slice(1)} is still selected.`,
                    'key',
                  );
                });
              }}
            >
              {m.label}
              <span className="seg-note">{m.note}</span>
            </button>
          ))}
        </div>
      )}
      {demo === 'story' && bytes && (
        <div className="ex-tools" role="group" aria-label="Reading layout">
          <span className="ex-tools-l">Layout</span>
          <button
            type="button"
            className="seg"
            aria-pressed={s.story.mode === 'rich'}
            onClick={() => {
              setS((x) => ({ ...x, story: { ...x.story, mode: 'rich' } }));
              say(`Rich photo essay: one picture per step, ${kb(bytes.richTotal)} for all five. Still on step ${s.story.step + 1}.`, 'key');
            }}
          >
            Rich<span className="seg-note">{kb(bytes.richTotal)} of pictures</span>
          </button>
          <button
            type="button"
            className="seg"
            aria-pressed={s.story.mode === 'light'}
            onClick={() => {
              setS((x) => ({ ...x, story: { ...x.story, mode: 'light' } }));
              say(`Light reading layout: no pictures load until you ask. Still on step ${s.story.step + 1}.`, 'key');
            }}
          >
            Light<span className="seg-note">0 KB until asked</span>
          </button>
        </div>
      )}

      <ResizeFrame
        key={demo}
        id={`ex-${demo}`}
        label={`Width of the ${cfg.project} study`}
        tiers={cfg.tiers}
        presets={cfg.presets}
        minWidth={240}
        width={s.widths[demo]}
        onWidth={(v) => setS((x) => ({ ...x, widths: { ...x.widths, [demo]: v } }))}
        onTier={onTier}
        onReference={demo === 'booking' ? (t) => setReference(t) : undefined}
      >
        <div ref={bodyRef} className="ex-body">
          {demo === 'booking' && (
            <BookingStudy
              state={s.booking}
              ui={s.bookingUi}
              set={(p) => setS((x) => ({ ...x, booking: { ...x.booking, ...p } }))}
              setUi={(p) => setS((x) => ({ ...x, bookingUi: { ...x.bookingUi, ...p } }))}
            />
          )}
          {demo === 'language' && <LanguageStudy state={s.lang} set={(p) => setS((x) => ({ ...x, lang: { ...x.lang, ...p } }))} />}
          {demo === 'story' && <StoryStudy state={s.story} set={(p) => setS((x) => ({ ...x, story: { ...x.story, ...p } }))} />}
        </div>
      </ResizeFrame>

      <div className="ex-foot">
        <p className="ex-note" aria-hidden={note ? undefined : true}>
          {note || <span className="ex-hint">Drag the blue grip, use its arrow keys, or pick a layout.</span>}
        </p>
        <p className="sr-only" role="status" aria-live="polite">
          {announce}
        </p>
        <button type="button" className="ex-why-b" aria-expanded={why} aria-controls={`why-${demo}`} onClick={() => setWhy((v) => !v)}>
          Why this layout?
        </button>
      </div>
      {reference && (
        <figure className="ex-ref">
          <Picture name="ref-booking-wide" alt="Reference capture of the booking study in its wide layout: search on one row, three rooms, and the summary beside them" sizes="100vw" />
          <figcaption>
            Reference capture of the wide layout at 760px. It is a picture, not a working control; the live study above stays usable at this width.{' '}
            <button type="button" className="text-b" onClick={() => setReference(null)}>
              Close
            </button>
          </figcaption>
        </figure>
      )}
      {why && (
        <div className="ex-why" id={`why-${demo}`}>
          <dl>
            <div>
              <dt>The constraint</dt>
              <dd>{w.constraint}</dd>
            </div>
            <div>
              <dt>The choice</dt>
              <dd>{w.choice}</dd>
            </div>
            <div>
              <dt>One detail</dt>
              <dd>{w.detail}</dd>
            </div>
          </dl>
          {!only && (
            <Link to={paths.study(cfg.slug)} className="arrow-link">
              The {cfg.project} study
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
