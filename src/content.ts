import { projects } from './work.ts'
export const resume = '/documents/Edrian_Nathaniel_Resume.pdf'
export const email = 'edriansangco23@gmail.com'
export const git = 'https://github.com/edrianqt'
export const booking = git + '/siargaohotels'
export const caseUrl = (slug: string) => '/work/' + slug + '/'
export const ongoing = [
  {
    slug: 'aura',
    title: 'AURA',
    url: 'https://aura.edrian.dev/',
    kind: 'Interactive commerce',
    intro:
      'Turn a fragrance bottle in the light and explore four fictional scents. The store runs in test mode.',
    alt: 'Ember bottle on the amber AURA collection screen',
  },
  {
    slug: 'discover-siargao',
    title: 'Discover Siargao',
    url: 'https://siargao.edrian.dev/',
    kind: 'Island atlas',
    intro:
      'Explore Siargao and Bucas Grande in relief. A destination guide and a local itinerary keep trip planning within reach.',
    alt: 'Island atlas with the 3D terrain of Siargao and Bucas Grande',
  },
  {
    slug: 'terra',
    title: 'TERRA',
    url: 'https://terra.edrian.dev/',
    kind: 'Earth visualization',
    intro:
      'Inspect earthquakes and natural events on a Cesium globe. The monitor identifies sources such as USGS and NASA EONET.',
    alt: 'The TERRA globe with event counts and data source panels',
  },
]
export const labs = [
  {
    slug: 'metal',
    title: 'Light & metal',
    intro: 'Move a light across the brushed edge of the Aperture.',
    detail:
      'I sample the surface in two directions to find its normal, then reflect the view vector across it. A rough finish broadens the simulated studio lights. Metalness shifts the balance from diffuse color toward reflection.',
    file: 'iris.ts',
    aliases: ['materials'],
  },
  {
    slug: 'fold',
    title: 'Procedural fold',
    intro: 'Bend a single sheet into a run of rounded pleats.',
    detail:
      'Each vertex has one height for each position on a flat grid. That limits the folding range but prevents the surface from crossing itself. The slope of the same wave sets the normal at each vertex, keeping the highlights continuous when you change the curvature.',
    file: 'mesh.ts',
    aliases: ['geometry'],
  },
  {
    slug: 'slit',
    title: 'Light through a slit',
    intro: 'Adjust the width and softness of a narrow beam.',
    detail:
      'A single triangle covers the view. The fragment shader measures distance from a tilted line, then widens the beam as it travels. A Gaussian profile softens its edges. This approximation costs one pass and cannot cast shadows through a real volume.',
    file: 'shaders.ts',
    aliases: ['shader', 'particles', 'graph'],
  },
]
export const historyRows = [
  [
    '2022–2026',
    'Freelance web developer',
    'Web Hive PH · Remote',
    'I took requirements through design, development and launch. I connected bookings, payments, inventory and chat, then trained editors to make updates.',
  ],
  [
    '2025',
    'SAP ABAP developer intern',
    'Accenture Philippines · Cebu City',
    'At Accenture Training Academy I built an SAP MM Material Master report with selection screens, input validation, modular processing, SALV output and navigation to MM03.',
  ],
  [
    '2022–2026',
    'BS Computer Science',
    'University of Cebu · Cebu City',
    'I studied data structures, object-oriented programming, databases and software engineering. Our thesis team built AlagaMind.',
  ],
  [
    '2018–2020',
    'IT support & network technician',
    'Independent · Socorro',
    'I set up networks and routers and solved operating system, hardware and connectivity problems.',
  ],
]
// What the flight says on the way. Each line restates a row above.
export const story = [
  ['2018', 'I started by fixing computers and networks in Socorro.', 0.235, 0.39],
  ['2022', 'I studied computer science and built client websites at the same time.', 0.475, 0.645],
  ['Today', 'Now I design them, build them and keep them running.', 0.795, 0.905],
] as const
export const skills = [
  [
    'Frontend & UI/UX',
    'React, TypeScript, HTML, CSS, Tailwind CSS, Figma and Elementor Pro',
    'Multilingual conversation screens and daily check-ins',
    'AlagaMind',
    caseUrl('alagamind'),
  ],
  [
    'Creative development',
    'Three.js, React Three Fiber, GSAP and WebGL',
    'Interactive farm buildings and a five-step story with a lightweight fallback',
    'Hillsbrook Farm',
    caseUrl('hillsbrook-farm'),
  ],
  [
    'Backend & APIs',
    'Python, Flask, Django, Express, PHP, REST APIs, C#, ASP.NET Core MVC and WooCommerce',
    'Hotel search, booking and staff tools rebuilt in Flask',
    'SiargaoHotels.ph',
    caseUrl('siargaohotels'),
  ],
  [
    'Data',
    'SQL, PostgreSQL, SQLite, MySQL and SQL Server',
    'Local SQLite development and PostgreSQL configuration for a cooperative website',
    'SOEMCO',
    git + '/soemco-website',
  ],
  [
    'Delivery',
    'Docker, Gunicorn, Caddy, WordPress and Cloudflare Workers',
    'A couture collection and booking pages on Workers',
    'Zung Zung Sangco',
    caseUrl('zung-zung-sangco'),
  ],
  [
    'Foundations',
    'Java, SAP ABAP, object-oriented programming and data structures',
    'Building stacks, trees and heaps in Java',
    'Data structures',
    git + '/DATA-STRUCTURES',
  ],
  [
    'Quality',
    'Git, GitHub, automated tests, DevTools, Postman, accessibility and performance',
    'Smoke tests for booking, pricing and staff flows',
    'Test source',
    booking + '/blob/main/tests/test_site.py',
  ],
]
export const topics = ['Full-time role', 'Website or web app', 'Interactive 3D site', 'Something else']
export const services = [
  [
    'Websites & booking',
    'I build mobile booking and payment flows, then show staff how to manage them.',
    'siargaohotels',
    1,
  ],
  [
    'Interactive 3D',
    'I build interactive scenes and scroll stories with a lighter path for slower devices.',
    'hillsbrook-farm',
    2,
  ],
  [
    'Ongoing support',
    'I help with content updates, inquiry handling, reporting and fixes after launch.',
    'avalon-events-center',
    3,
  ],
] as const
export const project = (slug: string) => projects.find((p) => p.slug === slug)!
export const pages = [
  '/',
  '/work/',
  '/about/',
  '/contact/',
  '/playground/',
  ...labs.map((l) => '/playground/' + l.slug + '/'),
  ...projects.map((p) => caseUrl(p.slug)),
]
export const site = 'https://edrian.dev'
