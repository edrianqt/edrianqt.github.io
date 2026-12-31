export type Project = {
  slug: string
  // Two light colours taken from the client's own site. They tint the scene
  // behind the project at home and the glow on its case page.
  tones: [main: string, second: string]
  title: string
  category: string
  kind: 'Interactive' | 'Applications' | 'Websites'
  status: string
  credit: string
  place: string
  period: string
  url: string
  source?: string
  linkState: 'ok' | 'challenge' | 'offline'
  intro: string
  problem: string
  role: string[]
  steps: string[]
  architecture: { layer: string; detail: string }[]
  challenges: { challenge: string; solution: string }[]
  stack: string[]
  // Name of the picture and clip files when it differs from the slug. Browsers
  // keep them for days, so a new picture or clip needs a new name.
  art?: string
  alt: string
  caption: string
  outcome: string
  related: string[]
  detail?: [heading: string, copy: string]
  feature: number
}
export const media = (p: { slug: string; art?: string }) => p.art ?? p.slug
export const picture = (p: { slug: string; art?: string }) => '/images/' + media(p)
export const projects: Project[] = [
  {
    slug: 'amihan-house',
    tones: ['#f0b67a', '#7baab8'],
    title: 'Amihan House',
    category: '3D architectural tour',
    kind: 'Interactive',
    status: 'Live website · Fictional residence',
    credit: 'Personal project · Design & development',
    place: 'Siargao, Philippines',
    period: '2026',
    url: 'https://amihan.edrian.dev/',
    linkState: 'ok',
    intro:
      'I designed a fictional coastal home in Siargao. Scroll from the water to the living pavilion, follow the pool terrace and step inside the suites.',
    problem:
      'A view from the water shows how the house sits on the coast. It tells you very little about how the rooms connect. I wanted visitors to see both without losing their place.',
    role: [
      'Designed the tour and its five chapters',
      'Built the 3D house, coastal scene and camera movement',
      'Drew floor plans for both levels',
    ],
    steps: [
      'Framed the house from offshore so the terrace and the two floors are visible together',
      'Lined up the camera approach with the view from the living pavilion',
      'Added room details and plans that open over the tour',
    ],
    architecture: [
      {
        layer: 'House',
        detail: 'Three.js renders the glTF model, shadows and pool reflections in the browser.',
      },
      {
        layer: 'Tour',
        detail: 'TypeScript maps scroll position to the camera path and the active chapter.',
      },
      { layer: 'Plans', detail: 'Two SVG drawings keep room labels sharp as visitors zoom in.' },
    ],
    challenges: [
      {
        challenge: 'Keeping the house visible when 3D is unavailable',
        solution:
          'A still view of the residence takes the place of the WebGL scene. Visitors can still explore the rooms and plans.',
      },
    ],
    stack: ['Three.js', 'WebGL', 'TypeScript', 'Vite', 'SVG'],
    art: 'amihan-house-tour',
    alt: 'Amihan House above the rocky shore, with a sunlit timber facade and a pool facing the sea',
    caption: 'The approach from the water in Siargao.',
    outcome:
      'Visitors can tour five chapters at their own pace or jump straight to a room and check its position on the floor plan.',
    related: ['hillsbrook-farm', 'aura'],
    detail: [
      'From the terrace to the plan',
      'Open a floor plan, switch levels and zoom in on a room. Close the plan and the tour resumes at the same view.',
    ],
    feature: 1,
  },
  {
    slug: 'aura',
    tones: ['#f0935a', '#58b4cf'],
    detail: [
      'Four bottles, four climates',
      'The page opens on four bottles in front of four columns of light. Point at one and the room takes its colour. Choose it and the camera flies in, then scrolling moves you through its world.',
    ],
    title: 'AURA',
    category: 'Interactive fragrance concept',
    kind: 'Interactive',
    status: 'Live website · Store in test mode',
    credit: 'Personal project · Design & development',
    place: 'Philippines',
    period: '2026',
    url: 'https://aura.edrian.dev/',
    linkState: 'ok',
    intro:
      'I invented a fragrance house and gave each of its four scents a world in 3D. Choose a bottle, scroll through its world, then engrave your own.',
    problem:
      'A screen can’t carry a scent. I wanted light, glass and movement to suggest one instead, on a site that still works as a store. The brand, the products and the prices are fictional, and no real orders are placed.',
    role: [
      'Designed the brand, the four worlds and every page',
      'Built the bottle with a Blender script and lit it live in the browser',
      'Built the scroll journey from the four bottles into each world',
      'Built the atelier, the scent finder and the bag',
    ],
    steps: [
      'Built every page in plain HTML first, then added the 3D over a matching still',
      'Finished Ember from start to end before the other three worlds',
      'Measured the live site on a Windows laptop and fixed what made it wait',
    ],
    architecture: [
      {
        layer: 'Interface',
        detail: 'Next.js and TypeScript, with text and links ready before any 3D loads',
      },
      {
        layer: '3D',
        detail:
          'One bottle in React Three Fiber, with its own GLSL for the glass, the wet floor and the light',
      },
      {
        layer: 'Motion',
        detail: 'Scroll position drives the camera, the words and the cuts. GSAP times the entrances',
      },
      {
        layer: 'Atelier',
        detail: 'Glass, cap, size and up to 12 engraved characters, kept in a link you can share',
      },
      {
        layer: 'Delivery',
        detail: 'Cloudflare Workers, with full versions for reduced motion, no 3D and no JavaScript',
      },
    ],
    challenges: [
      {
        challenge: 'A first visit on a Windows laptop froze for about 10 seconds while the 3D got ready.',
        solution:
          'The graphics driver now prepares everything in the background while the still image stays up. On the same laptop, the longest pause fell to 0.2 seconds.',
      },
      {
        challenge: 'Real glass is expensive to draw on built-in graphics.',
        solution:
          'Quality follows the device. The journey through Ember runs at 55 to 58 frames a second on an Intel Iris Xe at the middle setting.',
      },
    ],
    stack: ['Next.js', 'React', 'TypeScript', 'Three.js', 'React Three Fiber', 'GSAP', 'GLSL', 'Blender'],
    art: 'aura-four-worlds',
    alt: 'AURA opening screen with four perfume bottles in front of columns of orange, blue, pink and grey light',
    caption: 'Opening screen, four worlds',
    outcome: 'Four worlds to scroll through, a bottle you can engrave and a five-question scent finder',
    related: ['hillsbrook-farm', 'zung-zung-sangco'],
    feature: 8,
  },
  {
    slug: 'hillsbrook-farm',
    tones: ['#8fe07a', '#ffa566'],
    detail: [
      'Ordering on a slow connection',
      'Someone on a weak connection still needs delivery details. I kept the five stages of Farm to You in readable text with optimized images. The same Messenger link works in either version.',
    ],
    title: 'Hillsbrook Farm',
    category: 'Interactive 3D website',
    kind: 'Interactive',
    status: 'Live website',
    credit: 'Design & development',
    place: 'Socorro, Bucas Grande Island',
    period: '',
    url: 'https://hillsbrook.farm/',
    linkState: 'ok',
    intro:
      'I built the page as one day on the farm. Follow the milk from sunrise in the fields to the boat for Siargao, then order in Messenger.',
    problem:
      'The farm needed customers in Siargao and Bucas Grande to understand where the milk comes from and to order without friction, in the languages they speak.',
    role: [
      'Designed and built the full site',
      'Built a 3D farm you can look around, with cows that turn and show a name tag',
      'Built the five-step “Farm to You” journey, with a bottle that fills as you scroll',
      'Set up English, Bisaya and Filipino versions',
    ],
    steps: [
      'Mapped the farm’s story into five steps before modelling anything',
      'Built the scene and the scroll story together so each step has a place in 3D',
      'Tested the fallback path on devices without 3D support',
    ],
    architecture: [
      {
        layer: 'Interface',
        detail: 'React components with a React Three Fiber scene for the farm',
      },
      {
        layer: 'Motion',
        detail: 'GSAP drives the scroll story. The 3D scene reacts to clicks',
      },
      {
        layer: 'Content',
        detail: 'Three language versions of every page',
      },
      {
        layer: 'Ordering',
        detail: 'Messenger deep link carries the order',
      },
      {
        layer: 'Delivery',
        detail: 'Optimized AVIF and WebP images and a no-3D fallback',
      },
    ],
    challenges: [
      {
        challenge: 'A 3D scene is heavy for visitors on island mobile data.',
        solution: 'Optimized AVIF and WebP images and a fallback that keeps the site usable without 3D.',
      },
      {
        challenge: 'Customers order through Messenger, not carts.',
        solution: 'Every product opens Messenger with the order already written.',
      },
      {
        challenge: 'White haze behind the headline hid about half the farm.',
        solution:
          'I moved the horizon to the middle. The words now have the sky and the farm has the rest.',
      },
    ],
    stack: ['React', 'Three.js', 'React Three Fiber', 'GSAP'],
    art: 'hillsbrook-farm-sunrise',
    alt: 'Hillsbrook Farm homepage with the 3D farm at sunrise',
    caption: 'Homepage, sunrise on the farm',
    outcome: 'A 3D farm to look around, cows you can tap and a page that ends at dusk with the lamps on',
    related: ['zung-zung-sangco', 'siargaohotels'],
    feature: 7,
  },
  {
    slug: 'zung-zung-sangco',
    tones: ['#ffd2bd', '#e98a7a'],
    detail: [
      'One piece of silk',
      'The silk hangs over the opening, falls onto a dress form and becomes a gown. At sunset it returns as the drape on a beach arch. Rentals stay separate, so a visitor can find an entourage package without following the custom fitting process.',
    ],
    title: 'Zung Zung Sangco',
    category: 'Couture atelier website',
    kind: 'Interactive',
    status: 'Live website',
    credit: 'Design & development',
    place: 'Socorro, Siargao and Bucas Grande',
    period: '',
    url: 'https://zungzungsangco.com/',
    linkState: 'ok',
    intro:
      'Scroll and a gown is sketched, draped, measured and finished in front of you. I built separate paths for a custom gown, a rental and an event.',
    problem:
      'The atelier needed one elegant place to present collections, explain how a custom gown is made and take bookings.',
    role: [
      'Designed and built the site',
      'Built the silk, the gown and the beach at sunset in code, with no 3D model files',
      'Built the portfolio, saved board, rental packages, event styling and booking',
      'Deployed on Cloudflare Workers',
    ],
    steps: [
      'Chose cream tones, serif type and slow motion before modeling the fabric',
      'Previewed on a staging Worker before moving to the live domain',
    ],
    architecture: [
      {
        layer: 'Interface',
        detail: 'React editorial layout',
      },
      {
        layer: '3D',
        detail: 'One camera path from the silk to the gown to the beach, driven by scrolling',
      },
      {
        layer: 'Fallback',
        detail: 'A still picture for every chapter when motion or 3D is off',
      },
      {
        layer: 'Hosting',
        detail: 'Cloudflare Workers static assets',
      },
    ],
    challenges: [
      {
        challenge: 'A 3D hero can fight with an editorial, quiet brand.',
        solution:
          'Slow, soft cloth motion and a restrained palette so the 3D reads as fabric, not a tech demo.',
      },
      {
        challenge:
          'Opening all the photos made the page longer, and the beach appeared behind the wrong chapter.',
        solution:
          'The scene now reads its place from the page in every frame, so it always keeps in step.',
      },
    ],
    stack: ['React', 'TypeScript', 'Three.js', 'React Three Fiber', 'Cloudflare Workers'],
    art: 'zung-zung-sangco-silk',
    alt: 'Zung Zung Sangco homepage with blush silk hanging beside the name',
    caption: 'Homepage, silk and pearls',
    outcome: 'A gown you can turn and recolour, 47 photos to browse and a board for favourites',
    related: ['hillsbrook-farm', 'post-meridiem-spirits'],
    feature: 6,
  },
  {
    slug: 'avalon-events-center',
    tones: ['#ffb980', '#7fd8c4'],
    detail: [
      'Five ballrooms, one layout',
      'A couple comparing rooms can find the capacity, photos and menu in the same place on every page. I linked each event type to suitable ballrooms and kept Plan your event within reach.',
    ],
    title: 'Avalon Events Center',
    category: 'Event venue website',
    kind: 'Websites',
    status: 'Live website',
    credit: 'Website development',
    place: 'Fargo, North Dakota',
    period: '',
    url: 'https://avaloneventscenter.com/',
    linkState: 'ok',
    intro:
      'I made five ballrooms comparable by giving the venue one template for capacities, photographs and menus.',
    problem:
      'Couples and planners compare venues room by room. The site had to show each ballroom, each kind of event and the catering, and turn browsing into an inquiry.',
    role: [
      'Built pages for weddings, corporate, social and non-profit events',
      'Built five ballroom pages from one JetEngine template',
      'Built food and beverage menus, testimonials, team, FAQs and gallery',
      'Added the WeddingWire rating, Tidio live chat and Cloudflare Turnstile spam protection',
    ],
    steps: ['Mapped event types to rooms so every page cross-links the right ballrooms'],
    architecture: [
      {
        layer: 'Data',
        detail: 'Ballrooms as structured records with venue details',
      },
      {
        layer: 'Chat',
        detail: 'Tidio live chat',
      },
      {
        layer: 'Spam',
        detail: 'Cloudflare Turnstile and CleanTalk',
      },
      {
        layer: 'Tracking',
        detail: 'GA, GTM, Meta Pixel, Google Ads',
      },
    ],
    challenges: [
      {
        challenge: 'Five rooms with similar details.',
        solution: 'One ballroom template fed by structured data.',
      },
      {
        challenge: 'Inquiry forms attract spam.',
        solution: 'Cloudflare Turnstile plus CleanTalk.',
      },
    ],
    stack: ['WordPress', 'Elementor Pro', 'JetEngine', 'Tidio'],
    alt: 'Avalon Events Center homepage',
    caption: 'Homepage',
    outcome: '"Plan your event" call to action site-wide',
    related: ['vanna-vans', 'eyes-on-45th'],
    feature: 2,
  },
  {
    slug: 'post-meridiem-spirits',
    tones: ['#6fb4ff', '#ff8a57'],
    detail: [
      'From a cocktail to a store',
      'The opening video introduces the drinks. From a cocktail page, Find Us brings the store locator, pickup and online ordering together so visitors can choose how to buy.',
    ],
    title: 'Post Meridiem Spirits',
    category: 'Craft cocktail brand website',
    kind: 'Websites',
    status: 'Live website',
    credit: 'Freelance · Web Hive PH',
    place: 'Atlanta, Georgia, USA',
    period: '2022–26',
    url: 'https://postmeridiemspirits.com/',
    linkState: 'ok',
    intro:
      'I connected each cocktail to a single choice of where to buy it, from local pickup to online ordering.',
    problem:
      'The brand needed to show off its canned cocktails and send people straight to a store, the online shop or pickup.',
    role: ['Built the site in WordPress and Elementor', 'Built the cocktail pages and the Find Us page'],
    steps: ['Built in a CMS the client can maintain', 'Grouped every way to buy into one page'],
    architecture: [
      {
        layer: 'CMS',
        detail: 'WordPress with Elementor so the team can edit content',
      },
      {
        layer: 'Commerce',
        detail: 'Store locator, online ordering and pickup on one page',
      },
    ],
    challenges: [
      {
        challenge: 'Buyers had three different ways to buy.',
        solution: 'One Find Us page combines the store locator, online ordering and pickup.',
      },
    ],
    stack: ['WordPress', 'Elementor', 'PHP'],
    alt: 'Post Meridiem Spirits homepage',
    caption: 'Homepage, video hero',
    outcome: 'Full-width video hero',
    related: ['zung-zung-sangco', 'siargaohotels'],
    feature: 3,
  },
  {
    slug: 'siargaohotels',
    tones: ['#4fe3d6', '#7fa6ff'],
    detail: [
      'One cart for different rates',
      'A private tour has a group rate. A room has a nightly rate. In the Flask rebuild, I used each listing’s pricing rule to calculate its line in the cart so guests could review both together.',
    ],
    title: 'SiargaoHotels.ph',
    category: 'Travel booking platform',
    kind: 'Applications',
    status: 'Live site · Separate Flask rebuild',
    credit: 'Freelance · Web Hive PH',
    place: 'Siargao Island',
    period: '2022–26',
    url: 'https://siargaohotels.ph',
    source: 'https://github.com/edrianqt/siargaohotels',
    linkState: 'ok',
    intro:
      'I built a WordPress booking site, then rebuilt its search, cart and staff tools in Flask while keeping the original URLs.',
    problem:
      'Guests wanted to book hotels, tours and rentals directly instead of through long message threads. The next challenge was to leave WordPress without losing URLs or content.',
    role: [
      'Built the live WordPress booking site',
      'Wrote the public site, cart, account and admin modules in Flask',
      'Wrote the WordPress REST importer and media bundler',
      'Wrote smoke tests for every page and the booking and admin flows',
    ],
    steps: [
      'Kept every WordPress URL so rankings and shared links carry over',
      'Bundled all 198 photos locally so nothing depends on the old server',
      'Wrote smoke tests for public pages and booking flows',
    ],
    architecture: [
      {
        layer: 'Templates',
        detail: 'Jinja templates for the site and the admin',
      },
      {
        layer: 'Views',
        detail: 'Flask blueprints for public pages, cart, authentication and admin',
      },
      {
        layer: 'Data',
        detail:
          'SQLite tables for listings, rooms, reviews, bookings, booking items, posts, users and more',
      },
      {
        layer: 'Integrations',
        detail: 'WordPress REST API importer and SMTP booking emails',
      },
      {
        layer: 'Deploy',
        detail: 'Gunicorn entry point in wsgi.py',
      },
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
    stack: ['WordPress', 'Elementor', 'PHP', 'Python', 'Flask', 'SQLite'],
    alt: 'SiargaoHotels.ph homepage with hotel search',
    caption: 'Homepage, search',
    outcome: 'Hotel, tour and rental search with filters, sorting and pagination',
    related: ['avalon-events-center', 'hillsbrook-farm'],
    feature: 5,
  },
  {
    slug: 'alagamind',
    tones: ['#7ea2ff', '#2fe0c8'],
    title: 'AlagaMind',
    category: 'Mental wellness app · Thesis',
    kind: 'Applications',
    status: 'Thesis · Domain unavailable',
    credit: 'University of Cebu · Team thesis',
    place: 'University of Cebu, Cebu City',
    period: '',
    url: 'https://alagamind.app/',
    linkState: 'offline',
    intro:
      'I built multilingual check-ins and conversation screens and tested the three language flows with my university thesis team.',
    problem:
      'People in the Visayas and Mindanao often have to translate how they feel into English before an app can help.',
    role: [
      'Built the responsive conversation screens in all three languages',
      'Built the daily mood tracking screens and the crisis-resource links',
      'Ran functional and usability testing across every workflow, in all three languages',
    ],
    steps: ['I tested the conversation and mood screens as part of the thesis team'],
    architecture: [
      {
        layer: 'Client',
        detail: 'React + TypeScript screens',
      },
      {
        layer: 'Services',
        detail: 'Python services behind the companion and insights',
      },
    ],
    challenges: [
      {
        challenge: 'Three languages triple the testing surface.',
        solution: 'Every workflow was tested in Cebuano, Tagalog and English.',
      },
    ],
    stack: ['React', 'TypeScript', 'Python'],
    alt: 'AlagaMind dashboard',
    caption: 'Dashboard',
    outcome: 'AI companion in three languages',
    related: ['avalon-events-center', 'hillsbrook-farm'],
    feature: 0,
  },
  {
    slug: 'bhhs',
    tones: ['#e36bb5', '#ffb37c'],
    title: 'Berkshire Hathaway HomeServices',
    category: 'National real estate website',
    kind: 'Websites',
    status: 'Published study · Site access limited',
    credit: 'Front-end contribution · National site',
    place: 'United States',
    period: '',
    url: 'https://www.bhhs.com/',
    linkState: 'challenge',
    intro:
      'I contributed to the national homepage interface, including search tabs for homes, agents, offices and rentals.',
    problem:
      'Buyers, sellers and agents across a national network need a common starting point to search homes, find an agent or office and read local market reports.',
    role: [
      'Front-end work on the national homepage and its search experience',
      'Tabbed search for homes, agents, offices and rentals, with bedroom and bathroom filters',
      'Account interface for sign in, saved properties and saved searches',
      'Currency and language switching',
    ],
    steps: [
      'Built inside an established national brand system',
      'Components shared across buying, selling and research pages',
    ],
    architecture: [
      {
        layer: 'Interface',
        detail: 'Client-side templates render account data (name, saved items) after sign-in',
      },
      {
        layer: 'Search',
        detail: 'Location search with tabs and filters',
      },
      {
        layer: 'Content',
        detail: 'Blog, market reports and luxury collection',
      },
      {
        layer: 'Edge',
        detail: 'Cloudflare security verification in front of the site',
      },
      {
        layer: 'Insight',
        detail: 'Google Tag Manager and Microsoft Clarity',
      },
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
    stack: ['JavaScript', 'Cloudflare', 'Google Tag Manager', 'Microsoft Clarity'],
    alt: 'Berkshire Hathaway HomeServices homepage',
    caption: 'Homepage',
    outcome: 'Search tabs for homes, agents, offices and rentals',
    related: ['northern-plains-track', 'luna-xpress'],
    feature: 0,
  },
  {
    slug: 'northern-plains-track',
    tones: ['#cdea3a', '#5ba0ff'],
    title: 'Northern Plains Track',
    category: 'B2B catalog and dealer portal',
    kind: 'Websites',
    status: 'Live website',
    credit: 'Website development',
    place: 'North America',
    period: '',
    url: 'https://www.northernplainstrack.com/',
    linkState: 'ok',
    intro:
      'I narrowed a parts catalogue one decision at a time, from machine type to the right track and wheel.',
    problem:
      'Farmers and dealers need the right track for one specific machine, ordered correctly the first time, and dealers need their own pricing and resources.',
    role: [
      'Built the five industry pages and the product catalog',
      'Built the Easy Track & Wheel Finder with filters for type, brand, model, year, application and usage',
      'Set up the dealer login, dashboard and announcements on WooCommerce with B2BKing',
      'Added the English and French switch, the dealer locator and the product-number contact form',
    ],
    steps: [
      'Organised the catalog by industry first, then machine',
      'Separated public pages from the dealer area',
    ],
    architecture: [
      {
        layer: 'Theme',
        detail: 'Astra with a custom "northern-plains-track" child theme',
      },
      {
        layer: 'Commerce',
        detail: 'WooCommerce catalog and B2BKing for dealer accounts and pricing',
      },
      {
        layer: 'Finder',
        detail: 'Cascading filters let visitors pick a brand first, then model and year',
      },
      {
        layer: 'Language',
        detail: 'GTranslate English and French',
      },
      {
        layer: 'Compliance',
        detail: 'Osano consent banner and reCAPTCHA on forms',
      },
    ],
    challenges: [
      {
        challenge: 'Thousands of machine and track combinations.',
        solution: 'Choosing type and brand limits later choices to matching models and years.',
      },
      {
        challenge: 'Two audiences, public buyers and dealers.',
        solution: 'B2BKing keeps dealer pricing and announcements behind a dealer login.',
      },
    ],
    stack: ['WordPress', 'Elementor Pro', 'WooCommerce', 'B2BKing', 'GTranslate'],
    alt: 'Northern Plains Track homepage',
    caption: 'Homepage',
    outcome: 'A catalog spanning agriculture, construction, powersports, defense, turf',
    related: ['bank-forward', 'bhhs'],
    feature: 0,
  },
  {
    slug: 'bank-forward',
    tones: ['#7aa5f0', '#ffbd93'],
    title: 'Bank Forward',
    category: 'Community bank website',
    kind: 'Websites',
    status: 'Live website',
    credit: 'Website development',
    place: 'North Dakota and Minnesota',
    period: '',
    url: 'https://bankforward.com/',
    linkState: 'ok',
    intro: 'I gave branch staff a single record for opening hours, service numbers and location details.',
    problem:
      'Many branches, each with its own hours and a different phone number for every service, plus banking rules about what has to be disclosed where.',
    role: [
      'Built the "Select Location" panel with lobby and drive-up hours and per-service phone numbers',
      'Built location pages from structured branch data with JetEngine',
      'Built the Learning Center with online banking user guides and video tutorials',
      'Built contact and newsletter forms with reCAPTCHA and CleanTalk',
    ],
    steps: [
      'Modelled each branch once, displayed it everywhere',
      'Placed regulatory text next to the products it applies to',
    ],
    architecture: [
      {
        layer: 'Data',
        detail: 'Branches as structured JetEngine records',
      },
      {
        layer: 'Filtering',
        detail: 'JetSmartFilters on lists',
      },
      {
        layer: 'Support',
        detail: 'Glia live chat',
      },
      {
        layer: 'Accessibility',
        detail: 'Screen-reader mode toggle (Alt+1)',
      },
      {
        layer: 'Careers',
        detail: 'HireClick job portal',
      },
    ],
    challenges: [
      {
        challenge: 'Every branch offers a different mix of services.',
        solution:
          'Structured branch records, so each card shows only that branch’s services and numbers.',
      },
      {
        challenge: 'Insurance and deposits have different legal rules.',
        solution: 'Site-wide FDIC notice and "not FDIC insured" disclaimers on every insurance slide.',
      },
    ],
    stack: ['WordPress', 'Elementor Pro', 'JetEngine', 'JetSmartFilters'],
    alt: 'Bank Forward homepage',
    caption: 'Homepage',
    outcome: 'Location selector with hours and Bank, Insure, Invest and Tax numbers per branch',
    related: ['stylesafe', 'northern-plains-track'],
    feature: 0,
  },
  {
    slug: 'stylesafe',
    tones: ['#58c8ff', '#ffcf8f'],
    title: 'StyleSafe Bath & Shower',
    category: 'Remodeling lead-generation website',
    kind: 'Websites',
    status: 'Live website',
    credit: 'Website development',
    place: 'Fargo, North Dakota',
    period: '',
    url: 'https://www.stylesafefargo.com/',
    linkState: 'ok',
    intro:
      'I connected bath and mobility service pages to a quote request that keeps the selected services together.',
    problem:
      'Homeowners compare several remodelers. The site had to explain many similar services and turn interest into quote requests.',
    role: [
      'Built the Bath & Shower and Accessibility & Mobility service categories and their service pages',
      'Built quote forms with service checkboxes',
      'Built the Design Resources page linking three bath designer tools',
      'Built testimonials, gallery, recent projects, team, service areas, FAQs and blog',
    ],
    steps: [
      'Grouped services into two families before building pages',
      'One template for every service so updates stay consistent',
    ],
    architecture: [
      {
        layer: 'Pages',
        detail: 'One reusable service template with a trust strip, process, testimonials, quote form',
      },
      {
        layer: 'Forms',
        detail: 'Elementor forms with CleanTalk spam protection',
      },
      {
        layer: 'Speed',
        detail: 'WP Rocket caching and EWWW images on Kinsta',
      },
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
    stack: ['WordPress', 'Elementor Pro', 'WP Rocket', 'Kinsta'],
    alt: 'StyleSafe Bath & Shower homepage',
    caption: 'Homepage',
    outcome: 'Hero quote form',
    related: ['eyes-on-45th', 'bank-forward'],
    feature: 0,
  },
  {
    slug: 'eyes-on-45th',
    tones: ['#ffb890', '#ff6f7d'],
    title: 'Eyes on 45th',
    category: 'Eye clinic website',
    kind: 'Websites',
    status: 'Live website',
    credit: 'Website development',
    place: 'Fargo, North Dakota',
    period: '',
    url: 'https://eyeson45th.com/',
    linkState: 'ok',
    intro:
      'I organized the clinic’s service pages around common questions and kept appointment requests in reach.',
    problem: 'Patients needed a way to find specialty eye care and request an appointment.',
    role: [
      'Built the services hub for routine, preventive and medical eye care',
      'Built specialty clinic pages for dry eye, myopia management, contact lenses, macular degeneration, glaucoma',
      'Built the doctors page and the careers page with an employment application',
      'Added appointment requests and click-to-call on every page',
    ],
    steps: ['One structure for every condition so patients know where to look'],
    architecture: [
      {
        layer: 'Build',
        detail: 'Custom JavaScript with assets served from Replit',
      },
      {
        layer: 'Content',
        detail: 'Condition pages with descriptions, signs, treatments and FAQs',
      },
      {
        layer: 'Tracking',
        detail: 'Google Tag Manager and Google Ads conversions',
      },
    ],
    challenges: [
      {
        challenge: 'Medical topics are hard to read.',
        solution:
          'Each page starts with a definition and moves through signs, treatments and common questions.',
      },
      {
        challenge: 'Most patients browse on phones.',
        solution: 'Call and appointment buttons stay one tap away.',
      },
    ],
    stack: ['Custom JavaScript site', 'Replit', 'Google Tag Manager', 'Google Ads'],
    alt: 'Eyes on 45th homepage',
    caption: 'Homepage',
    outcome: 'Request an Appointment and Call Now on every page',
    related: ['avalon-events-center', 'stylesafe'],
    feature: 0,
  },
  {
    slug: 'vanna-vans',
    tones: ['#ffca62', '#38d6e8'],
    detail: [
      'Who rides and who sleeps?',
      'A van can seat more people than it sleeps. I put both counts in the menu for all eight models so buyers can narrow the list before opening a configuration form.',
    ],
    title: 'Vanna Vans',
    category: 'Camper van builder and rental website',
    kind: 'Websites',
    status: 'Live website',
    credit: 'Freelance · Web Hive PH',
    place: 'West Fargo, North Dakota',
    period: '',
    url: 'https://vannavans.com/',
    linkState: 'ok',
    intro:
      'I built model comparisons and configuration forms so customers could send the exact van options they wanted.',
    problem:
      'Buyers need to compare eight layouts and configure options. Renters need rates and rules. Both need to get to a conversation with the builder.',
    role: [
      'Built eight model pages (SK1, MK1, MK2, MK4, MK4-DH, EK4, EK4-D, EKW) with drive and sleep counts',
      'Built option forms on each model page with Formidable Forms',
      'Built Build a Custom Van, chassis specifications, gallery and recent projects',
      'Built rentals, rental information and rental testimonials',
    ],
    steps: ['Started from the model lineup, then built rentals and custom builds around it'],
    architecture: [
      {
        layer: 'Models',
        detail: 'Model pages with shared layout',
      },
      {
        layer: 'Forms',
        detail: 'Formidable Pro forms per model for options',
      },
      {
        layer: 'Media',
        detail: 'YouTube embeds and Elfsight widgets',
      },
      {
        layer: 'Tracking',
        detail: 'GTM, Meta Pixel, Google Ads',
      },
    ],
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
    stack: ['WordPress', 'Elementor Pro', 'JetEngine', 'Formidable Forms'],
    alt: 'Vanna Vans homepage',
    caption: 'Homepage',
    outcome: 'Mega menu of eight models with Drive/Sleep counts',
    related: ['christensen-law', 'avalon-events-center'],
    feature: 4,
  },
  {
    slug: 'christensen-law',
    tones: ['#ff6b70', '#4cc6dc'],
    title: 'Christensen Law PLLC',
    category: 'Law firm website',
    kind: 'Websites',
    status: 'Live website',
    credit: 'Website development',
    place: 'Minneapolis, Minnesota',
    period: '',
    url: 'https://christensen-law.com/',
    linkState: 'ok',
    intro:
      'I organized the firm’s services by legal issue and linked each area to attorney profiles and consultation options.',
    problem:
      'A firm with many practice areas needed each one easy to find, and a fast path to a free consultation.',
    role: [
      'Built the practice area pages, including Consumer Law sub-pages for EFTA, FCRA, FDCPA and foreclosure defense',
      'Built attorney bio pages',
      'Built the blog, contact page with map, and Call Now actions',
      'Added the BBB seal, social links and search verification',
    ],
    steps: ['Structured navigation by practice area, with sub-pages where cases are most specific'],
    architecture: [
      {
        layer: 'CMS',
        detail: 'WordPress with Elementor',
      },
      {
        layer: 'Contact',
        detail: 'Elementor popup, map embed, click-to-call',
      },
    ],
    challenges: [
      {
        challenge: 'Consumer law covers several federal statutes.',
        solution: 'A sub-page for each statute (EFTA, FCRA, FDCPA) so clients find their exact issue.',
      },
    ],
    stack: ['WordPress', 'Elementor Pro', 'Google Maps'],
    alt: 'Christensen Law PLLC homepage',
    caption: 'Homepage',
    outcome: 'Ten practice areas with consumer-law sub-pages',
    related: ['renue-health', 'vanna-vans'],
    feature: 0,
  },
  {
    slug: 'renue-health',
    tones: ['#3fc3ff', '#ffb28c'],
    title: 'ReNue Health',
    category: 'Hormone therapy clinic website',
    kind: 'Websites',
    status: 'Published study · Site access limited',
    credit: 'Website development',
    place: 'United States (with telemedicine)',
    period: '',
    url: 'https://www.renuehealth.com/',
    linkState: 'challenge',
    intro: 'I built a guided intake form and carried existing page addresses forward through redirects.',
    problem:
      'Patients research sensitive treatments privately online. The site had to explain each therapy and let people request a consultation or start telemedicine.',
    role: [
      'Built treatment pages for testosterone, menopause, thyroid, cardio-metabolic health, HGH, sexual health, regenerative therapies',
      'Built the telemedicine page with an intake form and the VIP programs questionnaire in Gravity Forms',
      'Built consultation forms with reCAPTCHA and FAQ sections',
      'Set up redirects for old URLs and Meta Pixel tracking',
    ],
    steps: ['Used a shared layout for descriptions, FAQs and consultation requests'],
    architecture: [
      {
        layer: 'Theme',
        detail: 'Avada with a custom Renue-Health child theme',
      },
      {
        layer: 'Forms',
        detail: 'Gravity Forms intake and questionnaires',
      },
      {
        layer: 'Redirects',
        detail: 'Quick Page/Post Redirect for old URLs',
      },
      {
        layer: 'Tracking',
        detail: 'PixelYourSite, GA, GTM',
      },
    ],
    challenges: [
      {
        challenge: 'Sensitive topics and long forms.',
        solution: 'Step-by-step Gravity Forms intake with spam protection.',
      },
      {
        challenge: 'Old URLs had to keep working.',
        solution: 'Redirects from previous page addresses.',
      },
    ],
    stack: ['WordPress', 'Avada', 'Gravity Forms', 'Slider Revolution'],
    alt: 'ReNue Health homepage',
    caption: 'Homepage',
    outcome: 'Telemedicine with intake form',
    related: ['luna-xpress', 'christensen-law'],
    feature: 0,
  },
  {
    slug: 'luna-xpress',
    tones: ['#45cfe3', '#ffe93f'],
    title: 'Luna Xpress',
    category: 'Courier and logistics website',
    kind: 'Websites',
    status: 'Live website',
    credit: 'Website development',
    place: 'Philippines',
    period: '',
    url: 'https://luna-xpress.com/',
    linkState: 'ok',
    intro:
      'I put routes and published rates within reach of senders and gave prospective franchisees a separate inquiry path.',
    problem:
      'Senders want rates before they call, and the company wanted provincial partners to join as franchise hubs.',
    role: [
      'Built the homepage with air, sea, land and last-mile services',
      'Built the Shipping Rates and Domestic Mail & Air Cargo Rates pages',
      'Built the Franchising page for provincial hub partners',
      'Built the contact form with reCAPTCHA and click-to-call',
    ],
    steps: ['Put the information people call about (rates) on its own pages'],
    architecture: [
      {
        layer: 'Theme',
        detail: 'Hello Elementor with a custom Luna-Xpress child theme',
      },
      {
        layer: 'Forms',
        detail: 'Elementor forms with reCAPTCHA',
      },
      {
        layer: 'SEO',
        detail: 'All in One SEO',
      },
    ],
    challenges: [
      {
        challenge: 'Rate questions tie up the phone line.',
        solution: 'Rates published on dedicated pages.',
      },
    ],
    stack: ['WordPress', 'Elementor Pro', 'Ultimate Addons', 'All in One SEO'],
    alt: 'Luna Xpress homepage',
    caption: 'Homepage',
    outcome: 'Delivery by air, sea, land, last mile',
    related: ['bhhs', 'renue-health'],
    feature: 0,
  },
]
export const repos = [
  {
    name: 'siargaohotels',
    href: 'https://github.com/edrianqt/siargaohotels',
    what: 'Flask rebuild of a booking site, with admin, importer and tests',
    stack: ['Python', 'Flask', 'SQLite'],
  },
  {
    name: 'soemco-website',
    href: 'https://github.com/edrianqt/soemco-website',
    what: 'Django cooperative site with accounts, applications, staff dashboard',
    stack: ['Django', 'PostgreSQL', 'Docker', 'Caddy'],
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
]
