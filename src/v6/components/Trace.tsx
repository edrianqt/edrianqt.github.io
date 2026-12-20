/**
 * One booking traced through the public Flask rebuild. Values are fictitious (sample listing,
 * sample guest, invented reference); the rules, messages and status codes are the ones in the code.
 */
const SRC = 'https://github.com/edrianqt/siargaohotels/blob/main/siargao';

type Step = { n: string; title: string; req: string; res: string; note: string; src: { label: string; href: string }; fail?: boolean };

const STEPS: Step[] = [
  {
    n: '1',
    title: 'Add a one-night stay to a property with a 2-night minimum',
    req: 'POST /cart/add\n_csrf=…  listing_id=7  room_id=12\nstart=2027-03-12  end=2027-03-13\nadults=2  rooms=1',
    res: '302 Found → /st_hotel/sample-cove/\nflash: “A minimum stay of 2 nights is required\nfor this property.”',
    note: 'Dates are validated before anything is stored: the end date must be after the start, past dates are refused, and hotels and rentals enforce their minimum stay.',
    src: { label: 'views/cart.py · add()', href: `${SRC}/views/cart.py` },
    fail: true,
  },
  {
    n: '2',
    title: 'Try again with three nights',
    req: 'POST /cart/add\n_csrf=…  listing_id=7  room_id=12\nstart=2027-03-12  end=2027-03-15\nadults=2  rooms=1',
    res: '302 Found → /cart/\nsession cart: [{listing_id: 7, room_id: 12,\n  start, end, adults: 2, children: 0, rooms: 1}]',
    note: 'The session stores what was chosen, not a price. A room without a published price falls back to the listing’s standard rate.',
    src: { label: 'views/cart.py · _priced_room()', href: `${SRC}/views/cart.py` },
  },
  {
    n: '3',
    title: 'Open the cart',
    req: 'GET /cart/',
    res: '200 OK\nSample Cove — Garden Room · 3 night(s) × 1 room(s)\n₱1,800 × 3 = ₱5,400',
    note: 'Every line is re-priced from the database on each request (“never trust stored prices”). Hotels price per night per room; private tours price by group size.',
    src: { label: 'helpers.py · price_line()', href: `${SRC}/helpers.py` },
  },
  {
    n: '4',
    title: 'Check out without a valid email',
    req: 'POST /cart/checkout/\nname=Ana Sample  email=ana.example.com\nphone=0900 000 0000  accept=1',
    res: '200 OK (form shown again)\nflash: “Name, email and phone are required.”\nThe typed values stay in the form.',
    note: 'The checkout form is re-rendered with what the guest typed, so nothing has to be entered twice.',
    src: { label: 'views/cart.py · checkout()', href: `${SRC}/views/cart.py` },
    fail: true,
  },
  {
    n: '5',
    title: 'Check out correctly',
    req: 'POST /cart/checkout/\nname=Ana Sample  email=ana@example.com\nphone=0900 000 0000  accept=1',
    res: '302 Found → /cart/booking/SH270301A1B2C3/\nbookings + booking_items rows written\nemails: owner notification, guest copy',
    note: 'The reference is “SH”, the date and six random hex characters. The cart is emptied and the reference is remembered in the guest’s session.',
    src: { label: 'views/cart.py · checkout()', href: `${SRC}/views/cart.py` },
  },
  {
    n: '6',
    title: 'Open that confirmation from another browser',
    req: 'GET /cart/booking/SH270301A1B2C3/',
    res: '403 Forbidden',
    note: 'A confirmation is shown only to the session that made it, the signed-in owner of the booking, or an admin. Every POST also needs the CSRF token; without it the app answers 400.',
    src: { label: 'views/cart.py · confirmation()', href: `${SRC}/views/cart.py` },
    fail: true,
  },
];

export function Trace() {
  return (
    <section className="trace" aria-labelledby="trace-h">
      <h2 id="trace-h" className="study-h2">
        One booking through the Flask rebuild
      </h2>
      <p className="study-p">
        A request-by-request walk through the public repository, including the paths that fail. The listing, guest and reference are invented; the rules, messages and status codes are the code’s.
      </p>
      <ol className="trace-list">
        {STEPS.map((s) => (
          <li key={s.n} className={`trace-step${s.fail ? ' is-fail' : ''}`}>
            <h3>
              <span className="trace-n">{s.n}</span>
              {s.title}
            </h3>
            <div className="trace-pair">
              <pre aria-label="Request">
                <code>{s.req}</code>
              </pre>
              <pre aria-label="Response" className="trace-res">
                <code>{s.res}</code>
              </pre>
            </div>
            <p>
              {s.note}{' '}
              <a href={s.src.href} target="_blank" rel="noopener" className="trace-src">
                {s.src.label}
                <span className="sr-only"> (source on GitHub, opens in a new tab)</span>
              </a>
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
