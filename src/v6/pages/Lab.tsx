import { useEffect, useState, type ReactNode } from 'react';
import { CopyButton } from '../components/Copy';
import { FocusOrder } from '../lab/FocusOrder';
import { FoldStudy } from '../lab/FoldStudy';
import { MaterialProof } from '../lab/MaterialProof';
import { TypeFit } from '../lab/TypeFit';
import { SITE_URL } from '../content/site';
import { Previews } from '../components/Previews';

const RETIRED = ['particles', 'geometry', 'shader', 'graph', 'materials'];

const LAB: { id: string; n: string; title: string; technique: string; body: ReactNode }[] = [
  {
    id: 'type-fit',
    n: '01',
    title: 'Type fit',
    technique:
      'The characters-per-line figure is measured, not estimated: a DOM Range returns one rectangle per rendered line, and the text length is divided by that count.',
    body: <TypeFit />,
  },
  {
    id: 'fold',
    n: '02',
    title: 'Fold study',
    technique:
      'One subdivided plane is bent in a vertex loop: points past the fold line wrap round a small cylinder and lie flat beyond it, so the texture never tears. The flat paper under the flap darkens near the crease. Nothing renders while the print is still.',
    body: <FoldStudy />,
  },
  {
    id: 'focus-order',
    n: '03',
    title: 'Focus order',
    technique:
      'The list is built from the form’s own focusable elements in document order, the same order Tab follows. Radio buttons count once because browsers give a group a single Tab stop.',
    body: <FocusOrder />,
  },
  {
    id: 'material',
    n: '04',
    title: 'Material proof',
    technique:
      'The grip’s bevel is two gradients and a shadow. Turning the light rotates the gradient and moves the shadow to the opposite side; lowering it lengthens and softens the shadow.',
    body: <MaterialProof />,
  },
];

export function Lab() {
  const [retired, setRetired] = useState<string | null>(null);
  useEffect(() => {
    const id = location.hash.slice(1);
    if (RETIRED.includes(id)) setRetired(id);
  }, []);
  return (
    <>
      <section className="page-head wrap" aria-labelledby="page-title">
        <h1 id="page-title" tabIndex={-1} className="page-title">
          Lab
        </h1>
        <p className="page-lede">Small studies to handle, each about one technique. They run in your browser, send nothing, and can be reset.</p>
        {retired && (
          <p className="lab-retired" role="note">
            The “{retired}” experiment from the previous version of this site has been retired with that design. The current studies are below.
          </p>
        )}
        <nav className="lab-index" aria-label="Lab studies">
          <a href="#live">
            <span>00</span> Live projects
          </a>
          {LAB.map((l) => (
            <a key={l.id} href={`#${l.id}`}>
              <span>{l.n}</span> {l.title}
            </a>
          ))}
        </nav>
      </section>
      <Previews heading="Live projects" id="live" />
      {LAB.map((l) => (
        <section key={l.id} id={l.id} className="lab-item wrap" aria-labelledby={`${l.id}-h`}>
          <div className="lab-head">
            <p className="lab-n">{l.n}</p>
            <h2 id={`${l.id}-h`} className="lab-title">
              {l.title}
            </h2>
            <p className="lab-tech">{l.technique}</p>
            <CopyButton text={`${SITE_URL}/playground/#${l.id}`} label="Copy link" className="text-b" />
          </div>
          <div className="lab-body">{l.body}</div>
        </section>
      ))}
    </>
  );
}
