/** Verified technologies only (docs/CONTENT_INVENTORY.md). No proficiency scores by design. */

export type Category = 'Frontend' | 'Creative' | 'Backend' | 'Data' | 'Shipping' | 'Languages' | 'Quality';

export type Tech = {
  name: string;
  category: Category;
  /** Project slugs or repo names where it was used. */
  used: string[];
  /** One verified sentence about practical use. */
  practice: string;
};

export const categories: { id: Category; blurb: string }[] = [
  { id: 'Frontend', blurb: 'Interfaces people use on weak phones and strong laptops' },
  { id: 'Creative', blurb: 'Real-time 3D and motion' },
  { id: 'Backend', blurb: 'Servers, routes, auth and business rules' },
  { id: 'Data', blurb: 'Schemas and the databases behind them' },
  { id: 'Shipping', blurb: 'Getting it online and keeping it there' },
  { id: 'Languages', blurb: 'What the code is written in' },
  { id: 'Quality', blurb: 'Testing, tooling and accessibility' },
];

export const techs: Tech[] = [
  {
    name: 'React',
    category: 'Frontend',
    used: ['hillsbrook-farm', 'zung-zung-sangco', 'alagamind'],
    practice: 'Built the Hillsbrook and Zung Zung sites and AlagaMind’s conversation and mood screens.',
  },
  {
    name: 'TypeScript',
    category: 'Languages',
    used: ['alagamind'],
    practice: 'Used for AlagaMind’s React screens and for this portfolio.',
  },
  {
    name: 'HTML & CSS',
    category: 'Frontend',
    used: ['municipality-of-socorro', 'siargaohotels'],
    practice: 'Hand-written templates and styles for the LGU site and the Flask rebuilds.',
  },
  {
    name: 'Tailwind CSS',
    category: 'Frontend',
    used: [],
    practice: 'Listed on his résumé for frontend styling.',
  },
  {
    name: 'Figma',
    category: 'Frontend',
    used: [],
    practice: 'Design and layout before build, per his résumé.',
  },
  {
    name: 'Three.js',
    category: 'Creative',
    used: ['hillsbrook-farm', 'zung-zung-sangco'],
    practice: 'Real-time 3D for the Hillsbrook farm and the Zung Zung silk hero.',
  },
  {
    name: 'React Three Fiber',
    category: 'Creative',
    used: ['hillsbrook-farm'],
    practice: 'The explorable farm scene with clickable buildings and cows.',
  },
  {
    name: 'GSAP',
    category: 'Creative',
    used: ['hillsbrook-farm'],
    practice: 'The scroll-driven Farm to You journey.',
  },
  {
    name: 'Python',
    category: 'Languages',
    used: ['siargaohotels', 'LGU-Socorro-Web', 'soemco-website', 'alagamind'],
    practice: 'Flask and Django rebuilds, and AlagaMind’s services.',
  },
  {
    name: 'Flask',
    category: 'Backend',
    used: ['siargaohotels', 'LGU-Socorro-Web'],
    practice: 'Blueprints, CLI commands, CSRF and an admin for the SiargaoHotels rebuild.',
  },
  {
    name: 'Django',
    category: 'Backend',
    used: ['soemco-website'],
    practice: 'Accounts, applications with status tracking and a staff dashboard.',
  },
  {
    name: 'Express.js',
    category: 'Backend',
    used: ['chat-server'],
    practice: 'An Express + Socket.IO real-time chat server.',
  },
  {
    name: 'ASP.NET Core MVC',
    category: 'Backend',
    used: ['Merceditas-Store'],
    practice: 'A point-of-sale and store management system on .NET 8.',
  },
  {
    name: 'PHP',
    category: 'Backend',
    used: ['municipality-of-socorro', 'post-meridiem-spirits', 'siargaohotels'],
    practice: 'WordPress builds for the LGU, Post Meridiem and SiargaoHotels.',
  },
  {
    name: 'REST APIs',
    category: 'Backend',
    used: ['siargaohotels'],
    practice: 'The rebuild imports posts and pages through the WordPress REST API.',
  },
  {
    name: 'C#',
    category: 'Languages',
    used: ['Merceditas-Store', 'ParkingSystemFinal'],
    practice: 'ASP.NET Core and WinForms applications.',
  },
  {
    name: 'Java',
    category: 'Languages',
    used: ['DATA-STRUCTURES'],
    practice: 'Data structures implemented from scratch.',
  },
  {
    name: 'SAP ABAP',
    category: 'Languages',
    used: [],
    practice: 'Object-oriented ABAP report for SAP MM during the Accenture internship.',
  },
  {
    name: 'SQL',
    category: 'Languages',
    used: ['ParkingSystemFinal', 'siargaohotels'],
    practice: 'Schemas and mock data scripts for the parking system and the booking rebuild.',
  },
  {
    name: 'PostgreSQL',
    category: 'Data',
    used: ['soemco-website'],
    practice: 'Production database for the Django build.',
  },
  {
    name: 'SQLite',
    category: 'Data',
    used: ['siargaohotels', 'LGU-Socorro-Web'],
    practice: 'The data layer of both Flask apps.',
  },
  {
    name: 'MySQL',
    category: 'Data',
    used: ['post-meridiem-spirits', 'municipality-of-socorro'],
    practice: 'Behind the WordPress sites.',
  },
  {
    name: 'SQL Server',
    category: 'Data',
    used: [],
    practice: 'Listed on his résumé alongside the .NET work.',
  },
  {
    name: 'Docker',
    category: 'Shipping',
    used: ['soemco-website'],
    practice: 'Docker Compose with PostgreSQL, Gunicorn and Caddy.',
  },
  {
    name: 'Gunicorn',
    category: 'Shipping',
    used: ['soemco-website', 'siargaohotels'],
    practice: 'The WSGI server for both Python deployments.',
  },
  {
    name: 'Caddy',
    category: 'Shipping',
    used: ['soemco-website'],
    practice: 'Automatic HTTPS in front of the Django app.',
  },
  {
    name: 'Cloudflare Workers',
    category: 'Shipping',
    used: ['zung-zung-sangco'],
    practice: 'Hosts the Zung Zung Sangco site.',
  },
  {
    name: 'WordPress',
    category: 'Shipping',
    used: [
      'municipality-of-socorro',
      'post-meridiem-spirits',
      'siargaohotels',
      'bank-forward',
      'northern-plains-track',
      'stylesafe',
      'avalon-events-center',
      'vanna-vans',
      'christensen-law',
      'renue-health',
      'luna-xpress',
    ],
    practice: 'Eleven live client sites, from a town website to a bank, a law firm and a B2B dealer portal.',
  },
  {
    name: 'Elementor Pro',
    category: 'Frontend',
    used: [
      'post-meridiem-spirits',
      'siargaohotels',
      'northern-plains-track',
      'bank-forward',
      'stylesafe',
      'avalon-events-center',
      'vanna-vans',
      'christensen-law',
      'luna-xpress',
    ],
    practice:
      'Page building on most client WordPress sites, with JetEngine for structured content like branches and ballrooms.',
  },
  {
    name: 'WooCommerce',
    category: 'Backend',
    used: ['northern-plains-track'],
    practice: 'Product catalog with a B2BKing dealer portal and dealer pricing.',
  },
  {
    name: 'Gravity & Formidable Forms',
    category: 'Backend',
    used: ['renue-health', 'vanna-vans'],
    practice: 'Telemedicine intake, program questionnaires and per-model van option forms.',
  },
  {
    name: 'Git & GitHub',
    category: 'Quality',
    used: ['siargaohotels', 'soemco-website', 'LGU-Socorro-Web'],
    practice: 'Seven public repositories.',
  },
  {
    name: 'Automated tests',
    category: 'Quality',
    used: ['siargaohotels', 'soemco-website', 'LGU-Socorro-Web'],
    practice: 'Smoke tests for every page in the SiargaoHotels rebuild; Django and Flask tests elsewhere.',
  },
  {
    name: 'Accessibility (WCAG)',
    category: 'Quality',
    used: ['municipality-of-socorro'],
    practice: 'High contrast, text resizing and keyboard shortcuts on the LGU site.',
  },
  {
    name: 'Postman & DevTools',
    category: 'Quality',
    used: [],
    practice: 'API and browser debugging, per his résumé.',
  },
];
