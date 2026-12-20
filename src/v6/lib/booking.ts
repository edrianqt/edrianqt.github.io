/**
 * Booking study: deterministic sample inventory and pure pricing.
 * All amounts are integer centavos (1 PHP = 100). Nothing here is real inventory or a real price.
 * The rules echo the SiargaoHotels Flask rebuild: per-night pricing, a minimum stay, and a rate
 * that does not have to rise with every guest.
 */

export type Stay = {
  id: string;
  name: string;
  detail: string;
  rate: number; // centavos per night
  included: number; // guests covered by the nightly rate
  max: number;
  extra: number; // centavos per extra guest per night
  minNights: number;
};

export const STAYS: Stay[] = [
  { id: 'lagoon', name: 'Lagoon Room', detail: 'Queen bed · sleeps up to 3', rate: 245000, included: 2, max: 3, extra: 65000, minNights: 1 },
  { id: 'loft', name: 'Garden Loft', detail: 'Two queen beds · one rate for up to 4', rate: 380000, included: 4, max: 4, extra: 0, minNights: 1 },
  { id: 'house', name: 'Tide House', detail: 'Three bedrooms · 2\u00a0nights minimum', rate: 690000, included: 6, max: 6, extra: 0, minNights: 2 },
];

/** 5% sample service fee, expressed in basis points to keep the math integer. */
export const FEE_BP = 500;
export const CAL = { first: '2027-03-01', last: '2027-03-28', label: 'March 2027 sample calendar' };
export const MAX_NIGHTS = 14;

export type BookingState = { stayId: string; checkIn: string; nights: string; guests: string };
export const DEFAULT_BOOKING: BookingState = { stayId: 'loft', checkIn: '2027-03-12', nights: '2', guests: '2' };

export type Field = 'guests' | 'nights' | 'checkIn';
export type Errors = Partial<Record<Field, string>>;

export const stayById = (id: string) => STAYS.find((s) => s.id === id) ?? STAYS[0]!;

function asInt(v: string): number | null {
  const t = v.trim();
  if (!/^\d{1,3}$/.test(t)) return null;
  return Number(t);
}

export function validate(s: BookingState): { errors: Errors; nights?: number; guests?: number } {
  const stay = stayById(s.stayId);
  const errors: Errors = {};
  const guests = asInt(s.guests);
  const nights = asInt(s.nights);
  if (guests === null) errors.guests = 'Enter a whole number of guests.';
  else if (guests < 1) errors.guests = 'At least one guest stays.';
  else if (guests > stay.max) {
    const fits = STAYS.filter((x) => x.max >= guests).map((x) => x.name);
    errors.guests = `${stay.name} sleeps up to ${stay.max}.` + (fits.length ? ` ${fits.join(' or ')} fits ${guests}.` : '');
  }
  if (nights === null) errors.nights = 'Enter a whole number of nights.';
  else if (nights < stay.minNights) errors.nights = stay.minNights > 1 ? `${stay.name} has a ${stay.minNights}-night minimum.` : 'Stay at least one night.';
  else if (nights > MAX_NIGHTS) errors.nights = `The sample calendar takes up to ${MAX_NIGHTS} nights.`;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s.checkIn) || Number.isNaN(Date.parse(s.checkIn + 'T00:00:00Z'))) errors.checkIn = 'Choose a check-in date.';
  else if (s.checkIn < CAL.first || s.checkIn > CAL.last) errors.checkIn = 'Choose a date between 1 and 28 March 2027.';
  return { errors, nights: nights ?? undefined, guests: guests ?? undefined };
}

export type Line = { label: string; math: string; amount: number };
export type Quote = { lines: Line[]; subtotal: number; fee: number; total: number };

/** Round-half-up of a * bp / 10000 using integers only. */
export const applyBp = (amount: number, bp: number) => Math.floor((amount * bp + 5000) / 10000);

export function quote(stay: Stay, nights: number, guests: number): Quote {
  const lines: Line[] = [
    { label: `${stay.name}, ${plural(nights, 'night')}`, math: `${peso(stay.rate)} × ${nights}`, amount: stay.rate * nights },
  ];
  const extraGuests = Math.max(0, guests - stay.included);
  if (extraGuests > 0 && stay.extra > 0) {
    lines.push({
      label: `${plural(extraGuests, 'extra guest')} beyond ${stay.included}`,
      math: `${peso(stay.extra)} × ${extraGuests} × ${nights}`,
      amount: stay.extra * extraGuests * nights,
    });
  }
  const subtotal = lines.reduce((t, l) => t + l.amount, 0);
  const fee = applyBp(subtotal, FEE_BP);
  return { lines, subtotal, fee, total: subtotal + fee };
}

export function checkOut(checkIn: string, nights: number): string {
  const d = new Date(checkIn + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + nights);
  return d.toISOString().slice(0, 10);
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function shortDate(iso: string): string {
  const [, m, d] = iso.split('-').map(Number);
  return `${MONTHS[(m ?? 1) - 1]}\u00a0${d}`;
}

export function plural(n: number, word: string) {
  return `${n}\u00a0${word}${n === 1 ? '' : 's'}`;
}

/** Deterministic peso formatting (no locale differences between server and browser). */
export function peso(minor: number): string {
  const sign = minor < 0 ? '−' : '';
  const abs = Math.abs(minor);
  const whole = Math.floor(abs / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const cents = (abs % 100).toString().padStart(2, '0');
  return `${sign}₱${whole}.${cents}`;
}
