/**
 * The architecture shown in chapter 04 is the SiargaoHotels.ph Python rebuild,
 * read from https://github.com/edrianqt/siargaohotels (README, schema.sql, views/, wp_import.py).
 */
export type Layer = { id: string; name: string; role: string; detail: string[]; source: string };

export const architectureSource = {
  project: 'SiargaoHotels.ph Python rebuild',
  href: 'https://github.com/edrianqt/siargaohotels',
  label: 'Verified from the public repository',
};

export const layers: Layer[] = [
  {
    id: 'client',
    name: 'Client',
    role: 'Guests and staff in a browser, mostly on phones.',
    detail: ['Server-rendered pages load fast on mobile data', 'No front-end build step to break'],
    source: 'README',
  },
  {
    id: 'ui',
    name: 'Interface',
    role: 'Jinja templates for the public site and the admin.',
    detail: ['templates/ for site and admin', 'Shared CSS and small JS in static/'],
    source: 'siargao/templates',
  },
  {
    id: 'routes',
    name: 'Request layer',
    role: 'Flask blueprints turn URLs into responses.',
    detail: ['public.py, cart.py, auth.py, admin.py', 'Every old WordPress URL kept'],
    source: 'siargao/views',
  },
  {
    id: 'auth',
    name: 'Auth & security',
    role: 'Who you are, and that the form came from the site.',
    detail: ['Werkzeug password hashing', 'CSRF token checked on every POST', 'Honeypots on forms'],
    source: 'siargao/__init__.py, helpers.py',
  },
  {
    id: 'services',
    name: 'Business rules',
    role: 'Pricing and booking logic.',
    detail: [
      'Per-night, per-person, per-day and group-size pricing',
      'Minimum-stay rule',
      'Booking reference numbers',
    ],
    source: 'siargao/views/cart.py',
  },
  {
    id: 'data',
    name: 'Database',
    role: 'One SQLite file with 14 tables.',
    detail: [
      'listings, rooms, reviews, bookings, booking_items',
      'posts, pages, faqs, users, messages, subscribers',
    ],
    source: 'siargao/schema.sql',
  },
  {
    id: 'integrations',
    name: 'Integrations',
    role: 'Talking to systems outside the app.',
    detail: ['WordPress REST API importer', 'SMTP emails for booking requests'],
    source: 'wp_import.py, mailer.py',
  },
  {
    id: 'deploy',
    name: 'Deployment',
    role: 'How it runs on a server.',
    detail: [
      'Gunicorn, 3 workers',
      'Nginx in front, Let’s Encrypt HTTPS',
      'Back up the SQLite file and uploads',
    ],
    source: 'README: Deploy',
  },
];
