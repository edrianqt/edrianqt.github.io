/**
 * Hillsbrook Farm study: the five-step "Farm to You" story in a rich photo essay or a light reading
 * layout. The selected step survives every switch. Byte counts come from the files in media.json.
 * Step text is the English copy shipped on hillsbrook.farm.
 */
import { kb, media, smallest } from '../lib/media';

export type StoryState = { step: number; mode: 'rich' | 'light'; shown: number[] };
export const DEFAULT_STORY: StoryState = { step: 0, mode: 'rich', shown: [] };

export const STEPS = [
  {
    label: 'Feed',
    title: 'Grown on our own hills',
    body: 'We grow our own feed on the hills of Barangay Del Pilar: a big field of Napier grass and a separate cornfield, right beside the pen of our crossbred Holstein Friesian cows.',
    media: 'hb-feed',
    alt: 'Two farmers planting rows of Napier grass cuttings in red soil, with the cow shed behind them.',
    source: 'Photograph',
  },
  {
    label: 'Milking',
    title: 'Milked with care',
    body: 'Each cow steps into her stall in our Milking Parlor, where she is milked gently, without rush. We milk twice a day, at 7 AM and 4 PM.',
    media: 'hb-milking',
    alt: 'Black-and-white Holstein Friesian cows at the feeding trough in the Hillsbrook cow shed, with two farmers in front.',
    source: 'Photograph',
  },
  {
    label: 'Processing',
    title: 'Pasteurized and cooled',
    body: 'Milk for our pasteurized products goes into our 100-litre line: the pasteurizer heats it, the homogenizer keeps the cream evenly mixed, and the cooling tank chills it fast.',
    media: 'hb-processing',
    alt: 'The 100-litre processing line in the site’s 3D scene: a pasteurization machine, a homogenizer and a cooling tank.',
    source: 'Still from the site’s 3D scene',
  },
  {
    label: 'Bottling',
    title: 'Pasteurized or pure raw',
    body: 'We bottle Island Pure Cow’s Milk at the farm: pasteurized milk in PET or HDPE bottles, and raw whole milk for those who prefer it.',
    media: 'hb-bottling',
    alt: 'A steel bottling table in the site’s 3D scene, with a bottle being filled and rows of bottles.',
    source: 'Still from the site’s 3D scene',
  },
  {
    label: 'To your table',
    title: 'Across the water to Siargao',
    body: 'Every Saturday a bangka carries the bottles across to Dapa Port and on to General Luna, to resort kitchens and family breakfast tables.',
    media: 'hb-table',
    alt: 'A breakfast table on a resort deck in the site’s 3D scene, with a bottle of milk and a bangka at the pier.',
    source: 'Still from the site’s 3D scene',
  },
] as const;

const fileAt = (name: string, type: 'avif' | 'webp', w: number) => media(name).files.find((f) => f.type === type && f.w === w)!;

/** Rich layout delivers the 800px AVIF of each step; light delivers nothing until asked, then the 360px WebP. */
export const storyBytes = () => {
  const rich = STEPS.map((s) => fileAt(s.media, 'avif', 800).bytes);
  const light = STEPS.map((s) => smallest(media(s.media), 'webp').bytes);
  return { rich, light, richTotal: rich.reduce((a, b) => a + b, 0) };
};

type Props = { state: StoryState; set: (p: Partial<StoryState>) => void };

export function StoryStudy({ state, set }: Props) {
  const s = STEPS[state.step]!;
  const bytes = storyBytes();
  const shown = state.shown.includes(state.step);
  return (
    <div className={`st st-${state.mode}`}>
      <div className="st-c">
        <ol className="st-steps" aria-label="Farm to You, five steps">
          {STEPS.map((x, i) => (
            <li key={x.label}>
              <button type="button" aria-current={i === state.step ? 'step' : undefined} onClick={() => set({ step: i })}>
                <span className="st-n">{i + 1}</span>
                <span className="st-l">{x.label}</span>
              </button>
            </li>
          ))}
        </ol>
        <article className="st-body" aria-live="polite">
          {state.mode === 'rich' ? (
            <figure className="st-fig">
              <picture>
                <source type="image/avif" srcSet={'/' + fileAt(s.media, 'avif', 800).src} />
                <img src={'/' + fileAt(s.media, 'webp', 800).src} width={800} height={fileAt(s.media, 'webp', 800).h} alt={s.alt} />
              </picture>
              <figcaption>
                {s.source} · {kb(bytes.rich[state.step]!)} at 800px (AVIF; WebP where AVIF is unsupported)
              </figcaption>
            </figure>
          ) : shown ? (
            <figure className="st-fig st-fig-small">
              <img src={'/' + smallest(media(s.media), 'webp').src} width={360} height={Math.round((360 * media(s.media).h) / media(s.media).w)} alt={s.alt} />
              <figcaption>
                {s.source} · {kb(bytes.light[state.step]!)} at 360px (WebP), loaded on request
              </figcaption>
            </figure>
          ) : (
            <button type="button" className="st-load" onClick={() => set({ shown: [...state.shown, state.step] })}>
              Show the picture <span>{kb(bytes.light[state.step]!)}</span>
            </button>
          )}
          <div className="st-text">
            <p className="st-kicker">
              Step {state.step + 1} of 5 · {s.label}
            </p>
            <h3 className="st-title">{s.title}</h3>
            <p>{s.body}</p>
            {state.step === 4 && <p className="st-order">On the real site, every step ends at a one-tap order through Messenger. This study never sends one.</p>}
          </div>
        </article>
        <p className="bk-foot">Interactive study · text and images from hillsbrook.farm</p>
      </div>
    </div>
  );
}
