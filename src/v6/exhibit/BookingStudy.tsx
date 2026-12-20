/**
 * SiargaoHotels interactive study: one semantic form whose layout is decided by container queries.
 * The state object lives in the parent, so a layout change never remounts a field.
 */
import { useId, useState } from 'react';
import {
  CAL,
  FEE_BP,
  STAYS,
  checkOut,
  peso,
  plural,
  quote,
  shortDate,
  stayById,
  validate,
  type BookingState,
} from '../lib/booking';

export type BookingUi = { summaryOpen: boolean; calcOpen: boolean };

type Props = {
  state: BookingState;
  ui: BookingUi;
  set: (patch: Partial<BookingState>) => void;
  setUi: (patch: Partial<BookingUi>) => void;
};

export function BookingStudy({ state, ui, set, setUi }: Props) {
  const uid = useId();
  const { errors, nights, guests } = validate(state);
  const stay = stayById(state.stayId);
  const ok = !errors.guests && !errors.nights && !errors.checkIn && nights !== undefined && guests !== undefined;
  const q = ok ? quote(stay, nights, guests) : null;
  const [sent, setSent] = useState(false);

  const step = (field: 'guests' | 'nights', d: number) => {
    const n = Number(state[field]);
    const base = Number.isFinite(n) && /^\d+$/.test(state[field].trim()) ? n : field === 'guests' ? 1 : stay.minNights;
    set({ [field]: String(Math.max(1, base + d)) });
    setSent(false);
  };

  const err = (f: 'guests' | 'nights' | 'checkIn') => (errors[f] ? `${uid}-${f}-err` : undefined);

  return (
    <form
      className="bk"
      noValidate
      aria-label="Sample booking form"
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
    >
      <div className="bk-c">
        <div className="bk-grid">
          <fieldset className="bk-search">
            <legend className="bk-legend">Your trip</legend>
            <div className={`bk-field bk-date${errors.checkIn ? ' has-err' : ''}`}>
              <label htmlFor={`${uid}-in`}>Check-in</label>
              <input
                id={`${uid}-in`}
                type="date"
                min={CAL.first}
                max={CAL.last}
                value={state.checkIn}
                aria-invalid={!!errors.checkIn}
                aria-describedby={err('checkIn')}
                onChange={(e) => {
                  set({ checkIn: e.target.value });
                  setSent(false);
                }}
              />
              {errors.checkIn && <p className="bk-err" id={err('checkIn')}>{errors.checkIn}</p>}
            </div>
            {(['nights', 'guests'] as const).map((f) => (
              <div key={f} className={`bk-field bk-step${errors[f] ? ' has-err' : ''}`}>
                <label htmlFor={`${uid}-${f}`}>{f === 'nights' ? 'Nights' : 'Guests'}</label>
                <div className="bk-stepper">
                  <button type="button" aria-label={f === 'nights' ? 'One night fewer' : 'One guest fewer'} onClick={() => step(f, -1)}>
                    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10" /></svg>
                  </button>
                  <input
                    id={`${uid}-${f}`}
                    inputMode="numeric"
                    autoComplete="off"
                    value={state[f]}
                    aria-invalid={!!errors[f]}
                    aria-describedby={err(f)}
                    onChange={(e) => {
                      set({ [f]: e.target.value });
                      setSent(false);
                    }}
                  />
                  <button type="button" aria-label={f === 'nights' ? 'One night more' : 'One guest more'} onClick={() => step(f, 1)}>
                    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M8 3v10" /></svg>
                  </button>
                </div>
                {errors[f] && <p className="bk-err" id={err(f)}>{errors[f]}</p>}
              </div>
            ))}
          </fieldset>

          <fieldset className="bk-stays">
            <legend className="bk-legend">Choose a stay</legend>
            {STAYS.map((s) => (
              <label key={s.id} className={`bk-stay${s.id === stay.id ? ' is-on' : ''}`}>
                <input
                  type="radio"
                  name={`${uid}-stay`}
                  value={s.id}
                  checked={s.id === stay.id}
                  onChange={() => {
                    set({ stayId: s.id });
                    setSent(false);
                  }}
                />
                <span className="bk-stay-name">{s.name}</span>
                <span className="bk-stay-detail">{s.detail}</span>
                <span className="bk-stay-rate">
                  {peso(s.rate).replace('.00', '')}
                  <small> / night</small>
                </span>
              </label>
            ))}
          </fieldset>

          <section className="bk-sum" data-open={ui.summaryOpen ? '' : undefined} aria-labelledby={`${uid}-sum`}>
            <button
              type="button"
              className="bk-sum-toggle"
              aria-expanded={ui.summaryOpen}
              aria-controls={`${uid}-sumbody`}
              onClick={() => setUi({ summaryOpen: !ui.summaryOpen })}
            >
              <span>{q ? peso(q.total) : 'No total yet'}</span>
              <span className="bk-sum-toggle-label">{ui.summaryOpen ? 'Hide summary' : 'Show summary'}</span>
            </button>
            <div className="bk-sum-body" id={`${uid}-sumbody`}>
              <h3 className="bk-sum-h" id={`${uid}-sum`}>
                Your stay
              </h3>
              <dl className="bk-dl">
                <div>
                  <dt>Stay</dt>
                  <dd>{stay.name}</dd>
                </div>
                <div>
                  <dt>Dates</dt>
                  <dd>
                    {!errors.checkIn && nights !== undefined && !errors.nights
                      ? `${shortDate(state.checkIn)} – ${shortDate(checkOut(state.checkIn, nights))}, ${plural(nights, 'night')}`
                      : '—'}
                  </dd>
                </div>
                <div>
                  <dt>Guests</dt>
                  <dd>{guests !== undefined && !errors.guests ? plural(guests, 'guest') : '—'}</dd>
                </div>
                <div className="bk-total">
                  <dt>Total</dt>
                  <dd>{q ? peso(q.total) : 'Fix the marked field'}</dd>
                </div>
              </dl>
              <button type="button" className="bk-calc-toggle" aria-expanded={ui.calcOpen} aria-controls={`${uid}-calc`} onClick={() => setUi({ calcOpen: !ui.calcOpen })}>
                See the calculation
              </button>
              {ui.calcOpen && (
                <div className="bk-calc" id={`${uid}-calc`}>
                  {q ? (
                    <>
                      <table>
                        <caption>Amounts in centavos are added as whole numbers, then shown in pesos.</caption>
                        <tbody>
                          {q.lines.map((l) => (
                            <tr key={l.label}>
                              <th scope="row">
                                {l.label}
                                <span>{l.math}</span>
                              </th>
                              <td>{peso(l.amount)}</td>
                            </tr>
                          ))}
                          <tr>
                            <th scope="row">
                              Sample service fee<span>{FEE_BP / 100}% of {peso(q.subtotal)}, rounded half up</span>
                            </th>
                            <td>{peso(q.fee)}</td>
                          </tr>
                          <tr className="bk-calc-total">
                            <th scope="row">Total</th>
                            <td>{peso(q.total)}</td>
                          </tr>
                        </tbody>
                      </table>
                      <p className="bk-calc-note">
                        {stay.extra === 0
                          ? `${stay.name} has one rate for up to ${stay.included} guests, so adding a guest does not change the total.`
                          : `${stay.name} covers ${stay.included} guests; each extra guest adds ${peso(stay.extra)} a night.`}
                      </p>
                    </>
                  ) : (
                    <p className="bk-calc-note">The calculation appears when every field is valid.</p>
                  )}
                </div>
              )}
              <button type="submit" className="bk-book" disabled={!q}>
                Request booking
              </button>
              <p className="bk-sent" role="status">
                {sent && q ? 'Sample only: nothing was sent and nothing is stored.' : ''}
              </p>
            </div>
          </section>
        </div>
        <p className="bk-foot">Interactive study · sample rooms and rates · {CAL.label}</p>
      </div>
    </form>
  );
}
