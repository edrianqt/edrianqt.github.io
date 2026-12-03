/** Featured projects. Every statement here is backed by docs/CONTENT_INVENTORY.md. */

export type Shot = { src: string; alt: string; caption: string; kind: 'screenshot' };

export type Project = {
  slug: string;
  title: string;
  category: string;
  /** Empty when no verified date is available. */
  year: string;
  place: string;
  status: string;
  live?: { href: string; label: string };
  repo?: { href: string; label: string };
  stack: string[];
  overview: string;
  problem: string;
  objectives: string[];
  responsibilities: string[];
  architecture: { layer: string; detail: string }[];
  features: string[];
  process: string[];
  challenges: { challenge: string; solution: string }[];
  outcomes: string[];
  notes: string;
  image: string;
  shots: Shot[];
  related: string[];
};

const shot = (src: string, alt: string, caption: string): Shot => ({ src, alt, caption, kind: 'screenshot' });

export const projects: Project[] = [
  {
    slug: 'hillsbrook-farm',
    title: 'Hillsbrook Farm',
    category: 'Interactive 3D website',
    year: '',
    place: 'Socorro, Bucas Grande Island',
    status: 'Live',
    live: { href: 'https://hillsbrook.farm/', label: 'hillsbrook.farm' },
    stack: ['React', 'Three.js', 'React Three Fiber', 'GSAP'],
    overview:
      'A website for a family dairy farm that sells Island Pure Cow’s Milk, built around an explorable 3D model of the farm.',
    problem:
      'The farm needed customers in Siargao and Bucas Grande to understand where the milk comes from and to order without friction, in the languages they speak.',
    objectives: [
      'Tell the farm’s story in a way people remember',
      'Show the route from feed to the Saturday boat to Siargao',
      'Make ordering one tap',
      'Stay usable on phones that cannot run 3D',
    ],
    responsibilities: [
      'Designed and built the full site',
      'Built the 3D farm scene with clickable buildings and interactive cows',
      'Built the scroll-driven five-step “Farm to You” journey',
      'Set up English, Bisaya and Filipino versions',
    ],
    architecture: [
      { layer: 'Interface', detail: 'React components with a React Three Fiber scene for the farm' },
      { layer: 'Motion', detail: 'GSAP drives the scroll story; the 3D scene reacts to clicks' },
      { layer: 'Content', detail: 'Three language versions of every page' },
      { layer: 'Ordering', detail: 'Messenger deep link carries the order' },
      { layer: 'Delivery', detail: 'Optimized AVIF and WebP images; a no-3D fallback' },
    ],
    features: [
      'Explorable 3D farm with clickable buildings and cows you can tap',
      'Five-step Farm to You journey, from feed to delivery',
      'English, Bisaya and Filipino versions',
      'Product pages and farm visit information',
      'One-tap ordering through Messenger',
    ],
    process: [
      'Mapped the farm’s story into five steps before modelling anything',
      'Built the scene and the scroll story together so each step has a place in 3D',
      'Tested the fallback path on devices without 3D support',
    ],
    challenges: [
      {
        challenge: 'A 3D scene is heavy for visitors on island mobile data.',
        solution: 'Optimized AVIF and WebP images and a fallback that keeps the site usable without 3D.',
      },
      {
        challenge: 'Customers order through Messenger, not carts.',
        solution: 'Ordering is a single tap that opens Messenger, matching how buyers already order.',
      },
    ],
    outcomes: ['Live at hillsbrook.farm', 'Available in three languages'],
    notes: 'The 3D is the story, but the order button is the point. Every scene leads back to it.',
    image: 'images/hillsbrook',
    shots: [
      shot('images/hillsbrook', 'Hillsbrook Farm homepage with the 3D farm scene', 'Homepage, 3D farm hero'),
    ],
    related: ['zung-zung-sangco', 'siargaohotels'],
  },
  {
    slug: 'zung-zung-sangco',
    title: 'Zung Zung Sangco',
    category: 'Couture atelier website',
    year: '',
    place: 'Socorro, Siargao and Bucas Grande',
    status: 'Live',
    live: { href: 'https://zungzungsangco.com/', label: 'zungzungsangco.com' },
    stack: ['React', '3D', 'Cloudflare Workers'],
    overview:
      'An editorial website for a couture atelier and event stylist: custom gowns, entourage rentals and event styling.',
    problem:
      'The atelier needed one elegant place to present collections, explain how a custom gown is made and take bookings.',
    objectives: [
      'Present collections with a luxury feel',
      'Explain the gown process clearly',
      'Turn interest into bookings',
    ],
    responsibilities: [
      'Designed and built the site',
      'Built the 3D flowing-silk and floating-pearl hero',
      'Built collections, rental packages, event styling and booking pages',
      'Deployed on Cloudflare Workers',
    ],
    architecture: [
      { layer: 'Interface', detail: 'React editorial layout' },
      { layer: '3D', detail: 'Silk cloth and pearls rendered in real time in the hero' },
      { layer: 'Hosting', detail: 'Cloudflare Workers static assets' },
    ],
    features: [
      '3D hero of flowing silk and floating pearls',
      'Couture collections',
      'Four-step gown process, consultation to fittings',
      'Five entourage rental packages',
      'Event styling for weddings, debuts and fiestas',
      'Portfolio and booking',
    ],
    process: [
      'Set the art direction first: cream, serif type, slow motion',
      'Previewed on a staging Worker before moving to the live domain',
    ],
    challenges: [
      {
        challenge: 'A 3D hero can fight with an editorial, quiet brand.',
        solution:
          'Slow, soft cloth motion and a restrained palette so the 3D reads as fabric, not a tech demo.',
      },
    ],
    outcomes: ['Live at zungzungsangco.com'],
    notes: 'Luxury is mostly restraint: fewer moves, slower, and more space.',
    image: 'images/zung',
    shots: [
      shot('images/zung', 'Zung Zung Sangco homepage with a 3D silk hero', 'Homepage, silk and pearls'),
    ],
    related: ['hillsbrook-farm', 'post-meridiem-spirits'],
  },
  {
    slug: 'municipality-of-socorro',
    title: 'Municipality of Socorro',
    category: 'Official LGU website',
    year: 'Web Hive PH, 2023–26',
    place: 'Socorro, Surigao del Norte',
    status: 'Live',
    live: { href: 'https://alamid.dict.gov.ph/~foukepyurler/', label: 'alamid.dict.gov.ph' },
    repo: { href: 'https://github.com/edrianqt/LGU-Socorro-Web', label: 'LGU-Socorro-Web (Flask prototype)' },
    stack: ['WordPress', 'PHP', 'HTML', 'CSS'],
    overview:
      'The official website of the Municipality of Socorro, on the Philippine Government Website Template, plus a separate Flask prototype exploring online service requests.',
    problem:
      'Residents, including older people and people with poor eyesight, needed one place for departments, services, tourism, hotlines and transparency documents.',
    objectives: [
      'Follow the Government Website Template',
      'Meet WCAG 2.0 accessibility features',
      'Publish transparency documents',
      'Put emergency hotlines one step away',
    ],
    responsibilities: [
      'Developed the municipal site on the GWT',
      'Built department, tourism, public service and transparency pages',
      'Added high-contrast mode, text resizing and keyboard shortcuts',
      'Built the Flask prototype: service requests, inquiry tracking and a staff dashboard',
    ],
    architecture: [
      { layer: 'Live site', detail: 'WordPress on the Government Website Template, hosted by DICT' },
      { layer: 'Accessibility', detail: 'High contrast, text resizing, keyboard shortcuts' },
      { layer: 'Prototype', detail: 'Flask + SQLite: requests, reference tracking, staff login, CSRF' },
    ],
    features: [
      'Accessibility tools for WCAG 2.0',
      'Emergency hotline directory',
      'Public services and transparency documents',
      'Departments and tourism pages',
      'Prototype: inquiry submission with reference tracking',
    ],
    process: [
      'Built inside the national template so the site meets government requirements',
      'Prototyped online requests separately in Flask, with tests, before proposing them',
    ],
    challenges: [
      {
        challenge: 'A government template limits layout freedom.',
        solution:
          'Kept to the template and put the effort into accessibility features and content structure.',
      },
    ],
    outcomes: ['Live on the DICT government hosting', 'Public Flask prototype with tests on GitHub'],
    notes: 'For a town site, the most important feature is that a grandparent can read it.',
    image: 'images/socorro',
    shots: [
      shot('images/socorro', 'Municipality of Socorro official website homepage', 'Homepage on the GWT'),
    ],
    related: ['siargaohotels', 'alagamind'],
  },
  {
    slug: 'post-meridiem-spirits',
    title: 'Post Meridiem Spirits',
    category: 'Craft cocktail brand website',
    year: 'Web Hive PH, 2023–26',
    place: 'Atlanta, Georgia, USA',
    status: 'Live',
    live: { href: 'https://postmeridiemspirits.com/', label: 'postmeridiemspirits.com' },
    stack: ['WordPress', 'Elementor', 'PHP'],
    overview: 'The website for an Atlanta ready-to-drink cocktail company.',
    problem:
      'The brand needed to show off its canned cocktails and send people straight to a store, the online shop or pickup.',
    objectives: ['Make every cocktail look worth buying', 'Get people from interest to a store in one step'],
    responsibilities: [
      'Built the site in WordPress and Elementor',
      'Built the cocktail pages and the Find Us page',
    ],
    architecture: [
      { layer: 'CMS', detail: 'WordPress with Elementor so the team can edit content' },
      { layer: 'Commerce', detail: 'Store locator, online ordering and pickup on one page' },
    ],
    features: [
      'Full-width video hero',
      'Sliding menu of every cocktail',
      'A page per cocktail with ingredients, proof and awards',
      'Find Us page with store locator, online ordering and pickup',
    ],
    process: ['Built in a CMS the client can maintain', 'Grouped every way to buy into one page'],
    challenges: [
      {
        challenge: 'Buyers had three different ways to buy.',
        solution: 'One Find Us page combines the store locator, online ordering and pickup.',
      },
    ],
    outcomes: ['Live at postmeridiemspirits.com'],
    notes: 'A product site succeeds when “where can I buy this?” has one answer.',
    image: 'images/postmeridiem',
    shots: [shot('images/postmeridiem', 'Post Meridiem Spirits homepage', 'Homepage, video hero')],
    related: ['zung-zung-sangco', 'siargaohotels'],
  },
  {
    slug: 'siargaohotels',
    title: 'SiargaoHotels.ph',
    category: 'Travel booking platform',
    year: 'Web Hive PH, 2023–26',
    place: 'Siargao Island',
    status: 'Live (WordPress) · Python rebuild in public repository',
    live: { href: 'https://siargaohotels.ph', label: 'siargaohotels.ph' },
    repo: { href: 'https://github.com/edrianqt/siargaohotels', label: 'siargaohotels (Flask rebuild)' },
    stack: ['WordPress', 'Elementor', 'PHP', 'Python', 'Flask', 'SQLite'],
    overview:
      'A booking site for Siargao hotels, tours and vehicle rentals, and a Python rebuild that replaces WordPress with its own admin.',
    problem:
      'Guests wanted to book hotels, tours and rentals directly instead of through long message threads; later, the owner wanted to leave WordPress without losing URLs or content.',
    objectives: [
      'Date search across hotels, tours and rentals',
      'Prices in pesos and dollars',
      'Keep every old URL when moving off WordPress',
    ],
    responsibilities: [
      'Built the live WordPress booking site',
      'Wrote the Flask rebuild: public site, cart, accounts and admin',
      'Wrote the WordPress REST importer and media bundler',
      'Wrote smoke tests for every page and the booking and admin flows',
    ],
    architecture: [
      { layer: 'Templates', detail: 'Jinja templates for the site and the admin' },
      { layer: 'Views', detail: 'Flask blueprints: public, cart, auth, admin' },
      {
        layer: 'Data',
        detail: 'SQLite schema: listings, rooms, reviews, bookings, booking items, posts, users and more',
      },
      { layer: 'Integrations', detail: 'WordPress REST API importer; SMTP booking emails' },
      { layer: 'Deploy', detail: 'Gunicorn behind Nginx with Let’s Encrypt HTTPS' },
    ],
    features: [
      'Hotel, tour and rental search with filters, sorting and pagination',
      'Cart with per-night, per-person, per-day and private-tour pricing',
      'Peso and dollar switch',
      'Booking requests with reference numbers and emails',
      'Admin for listings, rooms, reviews, bookings, posts and settings',
      'Canonical URLs, Open Graph, sitemap and robots.txt',
    ],
    process: [
      'Kept every WordPress URL so rankings and shared links carry over',
      'Bundled all 198 photos locally so nothing depends on the old server',
      'Covered every page with smoke tests before switching',
    ],
    challenges: [
      {
        challenge: 'Private tours are priced by group size, not per person.',
        solution:
          'The cart prices bookings per night, per person, per day or by group size, per listing type.',
      },
      {
        challenge: 'Migrating off WordPress risks broken links and lost content.',
        solution: 'Same URLs, a REST importer for posts and pages, and locally bundled media.',
      },
    ],
    outcomes: ['Live at siargaohotels.ph', 'Public rebuild with tests for every page'],
    notes: 'Migrations are mostly about the things that must not change: URLs, content and photos.',
    image: 'images/siargao',
    shots: [shot('images/siargao', 'SiargaoHotels.ph homepage with hotel search', 'Homepage, search')],
    related: ['municipality-of-socorro', 'hillsbrook-farm'],
  },
  {
    slug: 'alagamind',
    title: 'AlagaMind',
    category: 'Mental wellness app · Thesis',
    year: 'BS CS thesis',
    place: 'University of Cebu, Cebu City',
    status: 'Live · Team project',
    live: { href: 'https://alagamind.app/', label: 'alagamind.app' },
    stack: ['React', 'TypeScript', 'Python'],
    overview:
      'A mental wellness platform with an AI companion, private journaling and guided CBT exercises, in Cebuano, Tagalog and English. Built by a University of Cebu thesis team.',
    problem:
      'People in the Visayas and Mindanao often have to translate how they feel into English before an app can help.',
    objectives: [
      'Support conversations in Cebuano, Tagalog and English',
      'Make daily check-ins quick',
      'Keep crisis help one tap away',
    ],
    responsibilities: [
      'Built the responsive conversation screens in all three languages',
      'Built the daily mood tracking screens and the crisis-resource links',
      'Ran functional and usability testing across every workflow, in all three languages',
    ],
    architecture: [
      { layer: 'Client', detail: 'React + TypeScript screens' },
      { layer: 'Services', detail: 'Python services behind the companion and insights' },
    ],
    features: [
      'AI companion in three languages',
      'Smart journal',
      'CBT exercises',
      'Cognitive reframing lab',
      'Mood tracking and pattern insights',
      'One-tap crisis resources',
    ],
    process: ['Team build; my part was the conversation and mood screens, and testing'],
    challenges: [
      {
        challenge: 'Three languages triple the testing surface.',
        solution: 'Every workflow was tested in Cebuano, Tagalog and English.',
      },
    ],
    outcomes: ['Live at alagamind.app'],
    notes: 'Team project. Only my own contributions are listed here.',
    image: 'images/alaga-dashboard',
    shots: [
      shot('images/alaga-dashboard', 'AlagaMind dashboard', 'Dashboard'),
      shot('images/alaga-ai-companion', 'AlagaMind AI companion conversation screen', 'AI companion'),
      shot('images/alaga-smart-journal', 'AlagaMind smart journal', 'Smart journal'),
      shot('images/alaga-exercises', 'AlagaMind CBT exercises list', 'Exercises'),
      shot('images/alaga-insights', 'AlagaMind insights charts', 'Insights'),
      shot('images/alaga-reframinglab', 'AlagaMind reframing lab', 'Reframing lab'),
    ],
    related: ['municipality-of-socorro', 'hillsbrook-farm'],
  },
];

export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug);

export type Repo = { name: string; href: string; what: string; stack: string[] };

export const repos: Repo[] = [
  {
    name: 'siargaohotels',
    href: 'https://github.com/edrianqt/siargaohotels',
    what: 'Flask rebuild of a booking site, with admin, importer and tests',
    stack: ['Python', 'Flask', 'SQLite'],
  },
  {
    name: 'soemco-website',
    href: 'https://github.com/edrianqt/soemco-website',
    what: 'Django cooperative site: accounts, applications, staff dashboard',
    stack: ['Django', 'PostgreSQL', 'Docker', 'Caddy'],
  },
  {
    name: 'LGU-Socorro-Web',
    href: 'https://github.com/edrianqt/LGU-Socorro-Web',
    what: 'Flask prototype for LGU service requests and inquiry tracking',
    stack: ['Python', 'Flask', 'SQLite'],
  },
  {
    name: 'Merceditas-Store',
    href: 'https://github.com/edrianqt/Merceditas-Store',
    what: 'Point-of-sale and store management system',
    stack: ['C#', 'ASP.NET Core MVC', '.NET 8'],
  },
  {
    name: 'ParkingSystemFinal',
    href: 'https://github.com/edrianqt/ParkingSystemFinal',
    what: 'Desktop parking system with login, dashboard and receipts',
    stack: ['C#', 'WinForms', 'SQL'],
  },
  {
    name: 'chat-server',
    href: 'https://github.com/edrianqt/chat-server',
    what: 'Real-time chat server',
    stack: ['Node.js', 'Express', 'Socket.IO'],
  },
  {
    name: 'DATA-STRUCTURES',
    href: 'https://github.com/edrianqt/DATA-STRUCTURES',
    what: 'Lists, trees, heaps, hash maps, sets and stacks from scratch',
    stack: ['Java'],
  },
];

/**
 * Client websites Edrian built (confirmed by him, 3 Dec 2026). Descriptions come from each site's own
 * title and meta description; platform only where it is visible in the page source.
 */
export type ClientSite = {
  slug: string;
  name: string;
  url: string;
  domain: string;
  industry: string;
  place: string;
  platform: string[];
  /** Screenshot under public/, without extension. Absent when the site blocks automated capture. */
  image?: string;
};

export const clientSites: ClientSite[] = [
  {
    slug: 'bhhs',
    name: 'Berkshire Hathaway HomeServices',
    url: 'https://www.bhhs.com/',
    domain: 'bhhs.com',
    industry: 'Real estate network',
    place: 'United States',
    platform: [],
    image: 'images/clients/bhhs',
  },
  {
    slug: 'northernplains',
    name: 'Northern Plains Track',
    url: 'https://www.northernplainstrack.com/',
    domain: 'northernplainstrack.com',
    industry: 'Camso track systems for agriculture, construction and powersports',
    place: 'North America',
    platform: ['WordPress', 'Elementor'],
    image: 'images/clients/northernplains',
  },
  {
    slug: 'bankforward',
    name: 'Bank Forward',
    url: 'https://bankforward.com/',
    domain: 'bankforward.com',
    industry: 'Community bank: banking, insurance, investing and tax',
    place: 'North Dakota and Minnesota',
    platform: ['WordPress'],
    image: 'images/clients/bankforward',
  },
  {
    slug: 'stylesafe',
    name: 'StyleSafe Bath & Shower',
    url: 'https://www.stylesafefargo.com/',
    domain: 'stylesafefargo.com',
    industry: 'Bath remodels and accessibility solutions',
    place: 'Fargo, North Dakota',
    platform: ['WordPress'],
    image: 'images/clients/stylesafe',
  },
  {
    slug: 'eyeson45th',
    name: 'Eyes on 45th',
    url: 'https://eyeson45th.com/',
    domain: 'eyeson45th.com',
    industry: 'Eye care clinic and eyewear',
    place: 'Fargo, North Dakota',
    platform: [],
    image: 'images/clients/eyeson45th',
  },
  {
    slug: 'avalon',
    name: 'Avalon Events Center',
    url: 'https://avaloneventscenter.com/',
    domain: 'avaloneventscenter.com',
    industry: 'Wedding and event venue',
    place: 'Fargo, North Dakota',
    platform: ['WordPress', 'Elementor'],
    image: 'images/clients/avalon',
  },
  {
    slug: 'vannavans',
    name: 'Vanna Vans',
    url: 'https://vannavans.com/',
    domain: 'vannavans.com',
    industry: 'Custom four-season camper vans',
    place: 'West Fargo, North Dakota',
    platform: ['WordPress', 'Elementor'],
    image: 'images/clients/vannavans',
  },
  {
    slug: 'christensen',
    name: 'Christensen Law PLLC',
    url: 'https://christensen-law.com/',
    domain: 'christensen-law.com',
    industry: 'Law firm',
    place: 'Minnesota',
    platform: [],
    image: 'images/clients/christensen',
  },
  {
    slug: 'renue',
    name: 'ReNue Health',
    url: 'https://www.renuehealth.com/',
    domain: 'renuehealth.com',
    industry: 'Hormone therapy clinic and telemedicine',
    place: 'United States',
    platform: ['WordPress'],
    image: 'images/clients/renue',
  },
  {
    slug: 'lunaxpress',
    name: 'Luna Xpress',
    url: 'https://luna-xpress.com/',
    domain: 'luna-xpress.com',
    industry: 'International courier and shipping',
    place: 'Philippines',
    platform: ['WordPress', 'Elementor'],
    image: 'images/clients/lunaxpress',
  },
];
