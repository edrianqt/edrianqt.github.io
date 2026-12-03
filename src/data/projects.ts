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
  /** Client site (not in the 3D flight; shown in the client grid). */
  client?: boolean;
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
    year: 'Web Hive PH, 2022–26',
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
    year: 'Web Hive PH, 2022–26',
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
    year: 'Web Hive PH, 2022–26',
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

export const projectBySlug = (slug: string) => allProjects.find((p) => p.slug === slug);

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
 * Ten client sites Edrian built (confirmed by him, 3 Dec 2026). Case studies reconstructed from each live site:
 * every feature, plugin and integration listed was observed on the site or in its page source
 * (see docs/CONTENT_INVENTORY.md). Role wording is for Edrian to confirm.
 */
export const clientProjects: Project[] = [
  {
    slug: 'bhhs',
    title: 'Berkshire Hathaway HomeServices',
    category: 'National real estate website',
    year: '',
    place: 'United States',
    status: 'Live',
    live: { href: 'https://www.bhhs.com/', label: 'bhhs.com' },
    stack: ['JavaScript', 'Cloudflare', 'Google Tag Manager', 'Microsoft Clarity'],
    overview:
      'The national website of Berkshire Hathaway HomeServices: home search, agent and office search, rentals, a free home value report, and market research for buyers and sellers.',
    problem:
      'Buyers, sellers and agents across a national network need one front door: search homes, find an agent or office, and get local market data, from any city.',
    objectives: [
      'One search for homes, agents, offices and rentals',
      'Turn sellers into leads with a free home value report',
      'Publish market and luxury research',
      'Let visitors save properties and searches',
    ],
    responsibilities: [
      'Front-end work on the national homepage and its search experience',
      'Tabbed search for homes, agents, offices and rentals, with bedroom and bathroom filters',
      'Account areas: sign in, saved properties and saved searches',
      'Currency and language switching',
      'The "Sell Smarter" home value report section and market report blocks',
    ],
    architecture: [
      {
        layer: 'Interface',
        detail: 'Client-side templates render account data (name, saved items) after sign-in',
      },
      { layer: 'Search', detail: 'Location search with tabs and filters' },
      { layer: 'Content', detail: 'Blog, market reports and luxury collection' },
      { layer: 'Edge', detail: 'Cloudflare security verification in front of the site' },
      { layer: 'Insight', detail: 'Google Tag Manager and Microsoft Clarity' },
    ],
    features: [
      'Hero search: Homes, Agents, Offices and Rentals',
      'Bedroom and bathroom filters',
      'Sign in, saved properties, saved searches',
      'Currency and language selectors',
      'Location-aware hero ("Find great homes in California")',
      'Free home value report: ProValue estimate, price history, comparable sales',
      'Market snapshots and the Luxury Landscape report',
      'Blog and "Good to know" articles',
    ],
    process: [
      'Built inside an established national brand system',
      'Components shared across buying, selling and research pages',
    ],
    challenges: [
      {
        challenge: 'A national site has to feel local to every visitor.',
        solution: 'The hero greets visitors with homes in their own state.',
      },
      {
        challenge: 'Listing data attracts scrapers and bots.',
        solution: 'Cloudflare verification sits in front of every page.',
      },
    ],
    outcomes: ['Live at bhhs.com'],
    notes:
      'On a national brand, the work is consistency: every component has to hold up for thousands of agents and listings.',
    image: 'images/clients/bhhs',
    shots: [shot('images/clients/bhhs', 'Berkshire Hathaway HomeServices homepage', 'Homepage')],
    related: ['northern-plains-track', 'luna-xpress'],
    client: true,
  },
  {
    slug: 'northern-plains-track',
    title: 'Northern Plains Track',
    category: 'B2B catalog and dealer portal',
    year: '',
    place: 'North America',
    status: 'Live',
    live: { href: 'https://www.northernplainstrack.com/', label: 'northernplainstrack.com' },
    stack: ['WordPress', 'Elementor Pro', 'WooCommerce', 'B2BKing', 'GTranslate'],
    overview:
      'The website of a Camso track supplier: rubber tracks and track systems for agriculture, construction, powersports, defense and turf, with a product catalog, a track and wheel finder, and a dealer portal.',
    problem:
      'Farmers and dealers need the right track for one specific machine, ordered correctly the first time, and dealers need their own pricing and resources.',
    objectives: [
      'Match a track to a machine in a few clicks',
      'Give dealers a private login with pricing and announcements',
      'Serve English and French customers',
      'Help buyers find a nearby dealer',
    ],
    responsibilities: [
      'Built the five industry pages and the product catalog',
      'Built the Easy Track & Wheel Finder: type, brand, model, year, application and usage',
      'Set up the dealer login, dashboard and announcements on WooCommerce with B2BKing',
      'Added the English and French switch, the dealer locator and the product-number contact form',
      'Set up the consent banner and analytics',
    ],
    architecture: [
      { layer: 'Theme', detail: 'Astra with a custom "northern-plains-track" child theme' },
      { layer: 'Commerce', detail: 'WooCommerce catalog; B2BKing for dealer accounts and pricing' },
      { layer: 'Finder', detail: 'Cascading filters: pick a brand first, then model and year' },
      { layer: 'Language', detail: 'GTranslate English and French' },
      { layer: 'Compliance', detail: 'Osano consent banner; reCAPTCHA on forms' },
    ],
    features: [
      'Five industries: agriculture, construction, powersports, defense, turf',
      'Track and wheel finder on every industry page',
      'Product catalog with search and filters',
      'Dealer login, dealer dashboard and announcements',
      'Find a dealer with map',
      'English and French',
      'Resources and brochures',
      'Contact form that captures product number and model',
    ],
    process: [
      'Organised the catalog by industry first, then machine',
      'Separated public pages from the dealer area',
    ],
    challenges: [
      {
        challenge: 'Thousands of machine and track combinations.',
        solution: 'A cascading finder: choose type and brand, then only matching models and years appear.',
      },
      {
        challenge: 'Two audiences, public buyers and dealers.',
        solution: 'B2BKing keeps dealer pricing and announcements behind a dealer login.',
      },
    ],
    outcomes: ['Live at northernplainstrack.com', 'Catalog, finder and dealer portal in one WordPress site'],
    notes:
      'A catalog works when people can describe their machine, not the part number. Build the finder around what they know.',
    image: 'images/clients/northernplains',
    shots: [shot('images/clients/northernplains', 'Northern Plains Track homepage', 'Homepage')],
    related: ['bank-forward', 'bhhs'],
    client: true,
  },
  {
    slug: 'bank-forward',
    title: 'Bank Forward',
    category: 'Community bank website',
    year: '',
    place: 'North Dakota and Minnesota',
    status: 'Live',
    live: { href: 'https://bankforward.com/', label: 'bankforward.com' },
    stack: ['WordPress', 'Elementor Pro', 'JetEngine', 'JetSmartFilters'],
    overview:
      'The website of a community bank with four business lines (Bank, Insure, Invest, Tax) and a foundation, serving branches across North Dakota and Minnesota.',
    problem:
      'Many branches, each with its own hours and a different phone number for every service, plus banking rules about what has to be disclosed where.',
    objectives: [
      'Let customers pick their branch and see the right hours and numbers',
      'Present four business lines clearly',
      'Teach online banking',
      'Keep required disclosures visible',
    ],
    responsibilities: [
      'Built the "Select Location" panel with lobby and drive-up hours and per-service phone numbers',
      'Built location pages from structured branch data with JetEngine',
      'Built the Learning Center with online banking user guides and video tutorials',
      'Built contact and newsletter forms with reCAPTCHA and CleanTalk',
      'Integrated live chat, an accessibility widget and the careers portal',
    ],
    architecture: [
      { layer: 'Data', detail: 'Branches as structured JetEngine records' },
      { layer: 'Filtering', detail: 'JetSmartFilters on lists' },
      { layer: 'Support', detail: 'Glia live chat' },
      { layer: 'Accessibility', detail: 'Screen-reader mode toggle (Alt+1)' },
      { layer: 'Careers', detail: 'HireClick job portal' },
    ],
    features: [
      'Location selector with hours and Bank, Insure, Invest and Tax numbers per branch',
      'Mega menus for Bank, Insure, Invest, Tax and Foundation',
      'FDIC banner and insurance disclaimers on slides',
      'Learning Center with embedded user guides and video playlists',
      'Online banking login',
      'News, team and careers pages',
      'Live chat ("Let’s talk!")',
    ],
    process: [
      'Modelled each branch once, displayed it everywhere',
      'Placed regulatory text next to the products it applies to',
    ],
    challenges: [
      {
        challenge: 'Every branch offers a different mix of services.',
        solution: 'Structured branch records, so each card shows only that branch’s services and numbers.',
      },
      {
        challenge: 'Insurance and deposits have different legal rules.',
        solution: 'FDIC line site-wide; "not FDIC insured" disclaimers on every insurance slide.',
      },
    ],
    outcomes: ['Live at bankforward.com'],
    notes:
      'For a bank, trust is in the details: the right phone number for the right branch matters more than any animation.',
    image: 'images/clients/bankforward',
    shots: [shot('images/clients/bankforward', 'Bank Forward homepage', 'Homepage')],
    related: ['stylesafe', 'northern-plains-track'],
    client: true,
  },
  {
    slug: 'stylesafe',
    title: 'StyleSafe Bath & Shower',
    category: 'Remodeling lead-generation website',
    year: '',
    place: 'Fargo, North Dakota',
    status: 'Live',
    live: { href: 'https://www.stylesafefargo.com/', label: 'stylesafefargo.com' },
    stack: ['WordPress', 'Elementor Pro', 'WP Rocket', 'Kinsta'],
    overview:
      'The website of a Fargo bath remodeling and accessibility company: bath and shower remodels, walk-in tubs, stair lifts, ramps and grab bars, with free quote forms everywhere.',
    problem:
      'Homeowners compare several remodelers. The site had to explain many similar services and turn interest into quote requests.',
    objectives: [
      'A quote form on every service page',
      'Clear structure for two service families',
      'Show trust: local, licensed, BBB A+, USA-made',
      'Help people picture their new bathroom',
    ],
    responsibilities: [
      'Built the Bath & Shower and Accessibility & Mobility service categories and their service pages',
      'Built quote forms with service checkboxes',
      'Built the Design Resources page linking three bath designer tools',
      'Built testimonials, gallery, recent projects, team, service areas, FAQs and blog',
      'Tuned speed with WP Rocket and EWWW image optimization on Kinsta hosting',
    ],
    architecture: [
      {
        layer: 'Pages',
        detail: 'One reusable service template: trust strip, process, testimonials, quote form',
      },
      { layer: 'Forms', detail: 'Elementor forms with CleanTalk spam protection' },
      { layer: 'Speed', detail: 'WP Rocket caching and EWWW images on Kinsta' },
    ],
    features: [
      'Hero quote form',
      'Eight service pages: remodels, tub-to-shower, tub and shower replacement, walk-in tubs, stair lifts, ramps, grab bars',
      'Bath Designer Tool link in the top bar',
      'Trust strip: USA-made, locally owned, A+ BBB, payment plans',
      'Testimonials, gallery and recent projects',
      'Certified Aging-in-Place Specialists section',
    ],
    process: [
      'Grouped services into two families before building pages',
      'One template for every service so updates stay consistent',
    ],
    challenges: [
      {
        challenge: 'Many near-identical services.',
        solution: 'A shared service template with the same trust strip, process and quote form.',
      },
      {
        challenge: 'Photo-heavy pages load slowly.',
        solution: 'Caching and automatic image optimization on managed hosting.',
      },
    ],
    outcomes: ['Live at stylesafefargo.com'],
    notes: 'On a lead-generation site, the quote form is the product. Every page should end at one.',
    image: 'images/clients/stylesafe',
    shots: [shot('images/clients/stylesafe', 'StyleSafe Bath & Shower homepage', 'Homepage')],
    related: ['eyes-on-45th', 'bank-forward'],
    client: true,
  },
  {
    slug: 'eyes-on-45th',
    title: 'Eyes on 45th',
    category: 'Eye clinic website',
    year: '',
    place: 'Fargo, North Dakota',
    status: 'Live',
    live: { href: 'https://eyeson45th.com/', label: 'eyeson45th.com' },
    stack: ['Custom JavaScript site', 'Replit', 'Google Tag Manager', 'Google Ads'],
    overview:
      'The website of an independent Fargo eye clinic: routine and medical eye care, five specialty clinics, its doctors, careers and appointment requests.',
    problem:
      'The clinic does medical eye care and specialty treatments, not just glasses, and needed patients to understand that and book.',
    objectives: [
      'Explain medical and specialty care clearly',
      'Make booking and calling one tap',
      'Recruit staff',
    ],
    responsibilities: [
      'Built the services hub for routine, preventive and medical eye care',
      'Built specialty clinic pages: dry eye, myopia management, contact lenses, macular degeneration, glaucoma',
      'Built the doctors page and the careers page with an employment application',
      'Added appointment requests and click-to-call on every page',
      'Set up Google Tag Manager and ad conversion tracking',
    ],
    architecture: [
      { layer: 'Build', detail: 'Custom site, not WordPress; assets served from Replit' },
      { layer: 'Content', detail: 'Each condition page: what it is, signs, treatments, FAQs' },
      { layer: 'Tracking', detail: 'Google Tag Manager and Google Ads conversions' },
    ],
    features: [
      'Request an Appointment and Call Now on every page',
      'Dry eye center (Envision by InMode)',
      'Myopia management: five treatments incl. Ortho-K',
      'Contact lens center incl. scleral and hard-to-fit lenses',
      'Macular degeneration care with Valeda red light therapy',
      'Glaucoma diagnosis with OCT',
      'Meet the doctors',
      'Careers with employment application',
    ],
    process: ['One structure for every condition so patients know where to look'],
    challenges: [
      {
        challenge: 'Medical topics are hard to read.',
        solution: 'Every condition page follows the same order: what it is, signs, treatments, questions.',
      },
      {
        challenge: 'Most patients browse on phones.',
        solution: 'Call and appointment buttons stay one tap away.',
      },
    ],
    outcomes: ['Live at eyeson45th.com'],
    notes:
      'Health pages earn trust by being plain: say what it is, what you will feel, and what the clinic does about it.',
    image: 'images/clients/eyeson45th',
    shots: [shot('images/clients/eyeson45th', 'Eyes on 45th homepage', 'Homepage')],
    related: ['avalon-events-center', 'stylesafe'],
    client: true,
  },
  {
    slug: 'avalon-events-center',
    title: 'Avalon Events Center',
    category: 'Event venue website',
    year: '',
    place: 'Fargo, North Dakota',
    status: 'Live',
    live: { href: 'https://avaloneventscenter.com/', label: 'avaloneventscenter.com' },
    stack: ['WordPress', 'Elementor Pro', 'JetEngine', 'Tidio'],
    overview:
      'The website of a Fargo event center with five ballrooms and full-service catering, for weddings, corporate, social and non-profit events.',
    problem:
      'Couples and planners compare venues room by room. The site had to show each ballroom, each kind of event and the catering, and turn browsing into an inquiry.',
    objectives: [
      'A page for each event type and each ballroom',
      'Show social proof',
      'Make planning an event one click',
    ],
    responsibilities: [
      'Built pages for weddings, corporate, social and non-profit events',
      'Built five ballroom pages from one JetEngine template',
      'Built food and beverage menus, testimonials, team, FAQs and gallery',
      'Added the WeddingWire rating, Tidio live chat and Cloudflare Turnstile spam protection',
      'Set up Meta Pixel and Google Ads tracking',
    ],
    architecture: [
      { layer: 'Data', detail: 'Ballrooms as structured records with venue details' },
      { layer: 'Chat', detail: 'Tidio live chat' },
      { layer: 'Spam', detail: 'Cloudflare Turnstile and CleanTalk' },
      { layer: 'Tracking', detail: 'GA, GTM, Meta Pixel, Google Ads' },
    ],
    features: [
      '"Plan your event" call to action site-wide',
      'Four event-type pages',
      'Five ballrooms: Millennium, Prairie Rose, Dakota, Sheyenne, Roosevelt',
      'Food and beverage menus',
      'WeddingWire 4.7 rating in the header',
      'Testimonials page',
      'Live chat',
    ],
    process: ['Mapped event types to rooms so every page cross-links the right ballrooms'],
    challenges: [
      {
        challenge: 'Five rooms with similar details.',
        solution: 'One ballroom template fed by structured data.',
      },
      { challenge: 'Inquiry forms attract spam.', solution: 'Cloudflare Turnstile plus CleanTalk.' },
    ],
    outcomes: ['Live at avaloneventscenter.com'],
    notes:
      'Venue sites sell a feeling first and square footage second; the details still have to be one click away.',
    image: 'images/clients/avalon',
    shots: [shot('images/clients/avalon', 'Avalon Events Center homepage', 'Homepage')],
    related: ['vanna-vans', 'eyes-on-45th'],
    client: true,
  },
  {
    slug: 'vanna-vans',
    title: 'Vanna Vans',
    category: 'Camper van builder and rental website',
    year: '',
    place: 'West Fargo, North Dakota',
    status: 'Live',
    live: { href: 'https://vannavans.com/', label: 'vannavans.com' },
    stack: ['WordPress', 'Elementor Pro', 'JetEngine', 'Formidable Forms'],
    overview:
      'The website of a West Fargo company that builds four-season, off-grid camper vans and rents them: eight models, custom builds and rentals.',
    problem:
      'Buyers need to compare eight layouts and configure options; renters need rates and rules. Both need to get to a conversation with the builder.',
    objectives: [
      'A clear page for every model',
      'Capture custom build requests with options',
      'Sell rentals',
    ],
    responsibilities: [
      'Built eight model pages (SK1, MK1, MK2, MK4, MK4-DH, EK4, EK4-D, EKW) with drive and sleep counts',
      'Built option forms on each model page with Formidable Forms',
      'Built Build a Custom Van, chassis specifications, gallery and recent projects',
      'Built rentals, rental information and rental testimonials',
      'Embedded YouTube video tours and review widgets',
    ],
    architecture: [
      { layer: 'Models', detail: 'Model pages with shared layout' },
      { layer: 'Forms', detail: 'Formidable Pro forms per model for options' },
      { layer: 'Media', detail: 'YouTube embeds and Elfsight widgets' },
      { layer: 'Tracking', detail: 'GTM, Meta Pixel, Google Ads' },
    ],
    features: [
      'Mega menu of eight models with Drive/Sleep counts',
      'Wheelchair-accessible EKW model',
      'Per-model option forms',
      'Build a Custom Van',
      'Chassis specifications',
      'Van rentals with seasonal rates',
      'Video tours',
      'Request a Consultation',
    ],
    process: ['Started from the model lineup, then built rentals and custom builds around it'],
    challenges: [
      {
        challenge: 'Each model has many options.',
        solution: 'A form on each model page captures the configuration with the inquiry.',
      },
      {
        challenge: 'Two businesses, sales and rentals, on one site.',
        solution: 'Separate rental section with its own information and testimonials.',
      },
    ],
    outcomes: ['Live at vannavans.com'],
    notes: 'When the product is configurable, the inquiry form should be the configurator.',
    image: 'images/clients/vannavans',
    shots: [shot('images/clients/vannavans', 'Vanna Vans homepage', 'Homepage')],
    related: ['christensen-law', 'avalon-events-center'],
    client: true,
  },
  {
    slug: 'christensen-law',
    title: 'Christensen Law PLLC',
    category: 'Law firm website',
    year: '',
    place: 'Minneapolis, Minnesota',
    status: 'Live',
    live: { href: 'https://christensen-law.com/', label: 'christensen-law.com' },
    stack: ['WordPress', 'Elementor Pro', 'Google Maps'],
    overview:
      'The website of a Minneapolis law firm handling real estate, consumer protection, bankruptcy, business litigation and more.',
    problem:
      'A firm with many practice areas needed each one easy to find, and a fast path to a free consultation.',
    objectives: [
      'A page per practice area',
      'Introduce the attorneys',
      'Make calling and contacting one step',
    ],
    responsibilities: [
      'Built the practice area pages, including Consumer Law sub-pages for EFTA, FCRA, FDCPA and foreclosure defense',
      'Built attorney bio pages',
      'Built the blog, contact page with map, and Call Now actions',
      'Added the BBB seal, social links and search verification',
    ],
    architecture: [
      { layer: 'CMS', detail: 'WordPress with Elementor' },
      { layer: 'Contact', detail: 'Elementor popup, map embed, click-to-call' },
    ],
    features: [
      'Ten practice areas with consumer-law sub-pages',
      'Attorney team pages',
      'Call Now in the header',
      'Office map',
      'Blog',
      'BBB seal',
    ],
    process: ['Structured navigation by practice area, with sub-pages where cases are most specific'],
    challenges: [
      {
        challenge: 'Consumer law covers several federal statutes.',
        solution: 'A sub-page for each statute (EFTA, FCRA, FDCPA) so clients find their exact issue.',
      },
    ],
    outcomes: ['Live at christensen-law.com'],
    notes: 'People looking for a lawyer search by their problem, so the menu is organised by problem.',
    image: 'images/clients/christensen',
    shots: [shot('images/clients/christensen', 'Christensen Law PLLC homepage', 'Homepage')],
    related: ['renue-health', 'vanna-vans'],
    client: true,
  },
  {
    slug: 'renue-health',
    title: 'ReNue Health',
    category: 'Hormone therapy clinic website',
    year: '',
    place: 'United States (with telemedicine)',
    status: 'Live',
    live: { href: 'https://www.renuehealth.com/', label: 'renuehealth.com' },
    stack: ['WordPress', 'Avada', 'Gravity Forms', 'Slider Revolution'],
    overview:
      'The website of a hormone replacement and regenerative medicine clinic, with telemedicine, VIP health programs and consultation requests.',
    problem:
      'Patients research sensitive treatments privately online. The site had to explain each therapy and let people request a consultation or start telemedicine.',
    objectives: [
      'A page per therapy',
      'Telemedicine intake online',
      'Program questionnaires',
      'Keep old links working',
    ],
    responsibilities: [
      'Built treatment pages: testosterone, menopause, thyroid, cardio-metabolic health, HGH, sexual health, regenerative therapies',
      'Built the telemedicine page with an intake form and the VIP programs questionnaire in Gravity Forms',
      'Built consultation forms with reCAPTCHA and FAQ sections',
      'Set up redirects for old URLs and Meta Pixel tracking',
    ],
    architecture: [
      { layer: 'Theme', detail: 'Avada with a custom Renue-Health child theme' },
      { layer: 'Forms', detail: 'Gravity Forms intake and questionnaires' },
      { layer: 'Redirects', detail: 'Quick Page/Post Redirect for old URLs' },
      { layer: 'Tracking', detail: 'PixelYourSite, GA, GTM' },
    ],
    features: [
      'Telemedicine with intake form',
      'VIP performance-based health programs with questionnaire',
      'Seven treatment pages with FAQs',
      'Request a consultation',
      'Health masterclass',
      'Clinic hours and schedule appointment on every page',
    ],
    process: ['Same layout for every therapy: what it is, how it works, FAQs, consultation'],
    challenges: [
      {
        challenge: 'Sensitive topics and long forms.',
        solution: 'Step-by-step Gravity Forms intake with spam protection.',
      },
      { challenge: 'Old URLs had to keep working.', solution: 'Redirects from previous page addresses.' },
    ],
    outcomes: ['Live at renuehealth.com'],
    notes: 'For sensitive care, a calm structure and a private form do more than bold claims.',
    image: 'images/clients/renue',
    shots: [shot('images/clients/renue', 'ReNue Health homepage', 'Homepage')],
    related: ['luna-xpress', 'christensen-law'],
    client: true,
  },
  {
    slug: 'luna-xpress',
    title: 'Luna Xpress',
    category: 'Courier and logistics website',
    year: '',
    place: 'Philippines',
    status: 'Live',
    live: { href: 'https://luna-xpress.com/', label: 'luna-xpress.com' },
    stack: ['WordPress', 'Elementor Pro', 'Ultimate Addons', 'All in One SEO'],
    overview:
      'The website of a Philippine courier company: air, sea, land and last-mile delivery, published rates, and a franchising program.',
    problem:
      'Senders want rates before they call, and the company wanted provincial partners to join as franchise hubs.',
    objectives: [
      'Publish shipping and cargo rates',
      'Explain the four services',
      'Recruit franchise partners',
      'Be found on Google',
    ],
    responsibilities: [
      'Built the homepage with air, sea, land and last-mile services',
      'Built the Shipping Rates and Domestic Mail & Air Cargo Rates pages',
      'Built the Franchising page for provincial hub partners',
      'Built the contact form with reCAPTCHA and click-to-call',
      'Set up SEO with All in One SEO',
    ],
    architecture: [
      { layer: 'Theme', detail: 'Hello Elementor with a custom Luna-Xpress child theme' },
      { layer: 'Forms', detail: 'Elementor forms with reCAPTCHA' },
      { layer: 'SEO', detail: 'All in One SEO' },
    ],
    features: [
      'Four services: air, sea, land, last mile',
      'Rates pages',
      'Franchising: become a provincial hub partner',
      'Call Us Anytime in the header',
      'Contact form',
    ],
    process: ['Put the information people call about (rates) on its own pages'],
    challenges: [
      { challenge: 'Rate questions tie up the phone line.', solution: 'Rates published on dedicated pages.' },
    ],
    outcomes: ['Live at luna-xpress.com'],
    notes:
      'Small logistics companies win on clarity: services, rates, and a phone number that is always visible.',
    image: 'images/clients/lunaxpress',
    shots: [shot('images/clients/lunaxpress', 'Luna Xpress homepage', 'Homepage')],
    related: ['bhhs', 'renue-health'],
    client: true,
  },
];

export const allProjects: Project[] = [...projects, ...clientProjects];
