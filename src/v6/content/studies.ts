/**
 * Adapter: maps the verified records in src/data/projects.ts (plain data, no UI) into the V6 schema.
 * Editorial fields added here (needs, stories, compare rows, media captions) are drawn from those
 * records, the public repositories and the live sites. Sources: docs/CONTENT_INVENTORY.md and
 * docs/v6/HANDOFF.md.
 */
import { allProjects, repos as legacyRepos, type Project } from '../../data/projects';
import type { MediaRef, Need, Repo, Story, Study, Tech } from './schema';

type Extra = {
  needs: Need[];
  media: MediaRef[];
  credit: string;
  status?: string;
  attribution?: string;
  story?: Story;
  compare?: Study['compare'];
  demo?: Study['demo'];
  flagship?: boolean;
  summary?: string;
  related?: string[];
};

const shot = (name: string, alt: string, caption: string): MediaRef => ({ name, alt, caption });

const EXTRA: Record<string, Extra> = {
  siargaohotels: {
    flagship: true,
    demo: 'booking',
    needs: ['booking', 'apps'],
    credit: 'Built through Web Hive PH (live WordPress site) · Flask rebuild in my public repository',
    attribution: 'Web Hive PH, 2022–26',
    status: 'Live on WordPress · Flask rebuild in a public repository',
    media: [
      shot('siargao', 'SiargaoHotels.ph homepage: a hotel search form over a beach photograph, with tabs for hotels, tours and rentals', 'The live WordPress homepage, with the search tabs guests start from.'),
    ],
    story: {
      heading: 'Leaving WordPress without breaking a single link',
      constraint:
        'The owner wanted to stop depending on WordPress, but the site’s listings, blog posts and photos already ranked in search and had been shared for years.',
      options: [
        'Move to a new platform and redirect old URLs to new ones',
        'Rebuild the application so that every existing URL keeps working as it is',
      ],
      choice:
        'I rebuilt it in Flask and kept the WordPress URL scheme (/st_hotel/<slug>/ and the rest). A REST importer pulls posts and pages from WordPress, and a bundling script copies all 198 photos locally so nothing depends on the old server.',
      evidence:
        'The repository includes the importer, the media bundler and a pytest suite that covers public pages, filters, the booking flow, CSRF, pricing rules and photos. The live site still runs on WordPress; the rebuild lives in the public repository.',
    },
    compare: {
      decision: 'Keep every WordPress URL instead of redirecting, so rankings and shared links carry over.',
      detail: 'The cart re-prices every line from the database at checkout and never trusts a stored price.',
      outcome: 'The WordPress site is live at siargaohotels.ph; the Flask rebuild is public on GitHub.',
    },
  },
  alagamind: {
    flagship: true,
    demo: 'language',
    needs: ['apps'],
    credit: 'University of Cebu thesis team · my contributions are listed below',
    status: 'Team thesis project',
    media: [
      shot('alaga-ai-companion', 'AlagaMind conversation screen with an AI companion message and a reply field', 'Conversation screen, one of the screens I built.'),
      shot('alaga-dashboard', 'AlagaMind dashboard with a greeting, mood summary and shortcuts to the journal and exercises', 'Dashboard.'),
      shot('alaga-insights', 'AlagaMind insights page with mood charts over a week', 'Mood insights.'),
      shot('alaga-smart-journal', 'AlagaMind smart journal with an entry editor', 'Smart journal.'),
    ],
    story: {
      heading: 'Three languages triple the testing surface',
      constraint:
        'People in the Visayas and Mindanao often have to translate how they feel into English before an app can help. Supporting Cebuano and Tagalog meant every screen had to hold longer words without hiding the important controls.',
      choice:
        'My part was the responsive conversation screens, the daily mood-tracking screens and the links to crisis resources, and I ran functional and usability testing of every workflow in Cebuano, Tagalog and English.',
      evidence:
        'Team project: only my own contributions are listed. The study on the home page is a labelled text-expansion test, not the app’s translations.',
    },
    compare: {
      decision: 'Test every workflow in all three languages rather than in English only.',
      detail: 'Conversation and mood screens built in React and TypeScript, with Python services behind the companion.',
    },
  },
  'hillsbrook-farm': {
    flagship: true,
    demo: 'story',
    needs: ['interactive', 'brand'],
    credit: 'Designed and built by me for the Hillsbrook family farm',
    media: [
      shot('hillsbrook', 'Hillsbrook Farm homepage with the 3D farm scene: low-poly hills, a cow shed and the sea', 'The live homepage and its explorable 3D farm.'),
      shot('hb-milking', 'Holstein Friesian cows at the feeding trough in the Hillsbrook cow shed, with two farmers in front', 'Photograph from the farm, used in step two of the story.'),
      shot('hb-processing', 'The 100-litre processing line rendered in the site’s 3D scene: pasteurizer, homogenizer and cooling tank', 'Still from the site’s 3D scene, step three.'),
    ],
    story: {
      heading: 'One story, two ways to read it',
      constraint:
        'The farm’s customers in Siargao and Bucas Grande are often on island mobile data. A 3D scene is the most memorable way to show the farm, and the heaviest.',
      options: ['Ship only the 3D experience', 'Ship only a lightweight page', 'Build both from the same five steps'],
      choice:
        'The five-step Farm to You story is written once and presented two ways: a React Three Fiber scene driven by scroll, or picture cards with optimized AVIF and WebP images when 3D is unavailable or motion is reduced. Every path ends at the same one-tap Messenger order.',
      evidence:
        'Live at hillsbrook.farm in English, Bisaya and Filipino. Visitors who prefer reduced motion, or whose device cannot run the scene, get the picture-card version of the same five steps.',
    },
    compare: {
      decision: 'Write the story once and present it as 3D or as picture cards, depending on the device.',
      detail: 'Ordering is a Messenger deep link, matching how buyers already order.',
      outcome: 'Live at hillsbrook.farm in three languages.',
    },
  },
  'zung-zung-sangco': {
    needs: ['brand', 'interactive', 'booking'],
    credit: 'Designed and built by me',
    media: [shot('zung', 'Zung Zung Sangco homepage with a cream background, a serif wordmark and a 3D silk-and-pearl hero', 'The live homepage and its silk hero.')],
    compare: {
      decision: 'Slow, soft cloth motion and a restrained palette, so the 3D reads as fabric rather than a tech demo.',
      detail: 'Previewed on a staging Worker before moving to the live domain on Cloudflare Workers.',
    },
  },
  'avalon-events-center': {
    needs: ['booking', 'services'],
    credit: 'Client website',
    media: [shot('avalon', 'Avalon Events Center homepage with a ballroom photograph and a Plan your event button', 'The live homepage.')],
  },
  'post-meridiem-spirits': {
    needs: ['brand'],
    credit: 'Client website built through Web Hive PH',
    attribution: 'Web Hive PH, 2022–26',
    media: [shot('postmeridiem', 'Post Meridiem Spirits homepage with a full-width video still of canned cocktails', 'The live homepage and its video hero.')],
  },
  bhhs: {
    needs: ['apps', 'services'],
    credit: 'Front-end work on a national brand site',
    media: [shot('bhhs', 'Berkshire Hathaway HomeServices homepage with a home search for homes, agents, offices and rentals', 'The national homepage and its search.')],
  },
  'northern-plains-track': {
    needs: ['apps', 'brand'],
    credit: 'Client website',
    media: [shot('northernplains', 'Northern Plains Track homepage with rubber track products and industry links', 'The live homepage.')],
  },
  'bank-forward': {
    needs: ['services'],
    credit: 'Client website',
    media: [shot('bankforward', 'Bank Forward homepage with a location selector and business lines for Bank, Insure, Invest and Tax', 'The live homepage.')],
  },
  stylesafe: {
    needs: ['services', 'booking'],
    credit: 'Client website',
    media: [shot('stylesafe', 'StyleSafe Bath & Shower homepage with a bathroom photograph and a free quote form', 'The live homepage and its quote form.')],
  },
  'eyes-on-45th': {
    needs: ['services', 'booking'],
    credit: 'Client website',
    media: [shot('eyeson45th', 'Eyes on 45th homepage with appointment and call buttons', 'The live homepage.')],
  },
  'vanna-vans': {
    needs: ['brand', 'booking'],
    credit: 'Client website built through Web Hive PH',
    media: [shot('vannavans', 'Vanna Vans homepage with a camper van photograph and model menu', 'The live homepage.')],
  },
  'christensen-law': {
    needs: ['services'],
    credit: 'Client website',
    media: [shot('christensen', 'Christensen Law PLLC homepage with practice areas and a Call Now button', 'The live homepage.')],
  },
  'renue-health': {
    needs: ['services', 'booking'],
    credit: 'Client website',
    media: [shot('renue', 'ReNue Health homepage with treatment links and a consultation button', 'The live homepage.')],
  },
  'luna-xpress': {
    needs: ['services'],
    credit: 'Client website',
    media: [shot('lunaxpress', 'Luna Xpress homepage with courier services and published rates', 'The live homepage.')],
  },
};

const TECH_MATCH: [Tech, RegExp][] = [
  ['react', /^react\b/i],
  ['wordpress', /wordpress|elementor|woocommerce|avada/i],
  ['python', /python|flask|django/i],
  ['three', /three\.js|react three fiber|^3d$/i],
  ['cloudflare', /cloudflare/i],
];

export const NEEDS: { id: Need; label: string }[] = [
  { id: 'booking', label: 'Booking & inquiries' },
  { id: 'brand', label: 'Brand & product sites' },
  { id: 'services', label: 'Service businesses' },
  { id: 'apps', label: 'Applications & portals' },
  { id: 'interactive', label: 'Interactive & 3D' },
];

export const TECHS: { id: Tech; label: string }[] = [
  { id: 'react', label: 'React' },
  { id: 'wordpress', label: 'WordPress' },
  { id: 'python', label: 'Python' },
  { id: 'three', label: 'Three.js / 3D' },
  { id: 'cloudflare', label: 'Cloudflare' },
];

/** Order: three flagships, then the other featured studies, then client sites. */
const ORDER = [
  'siargaohotels', 'alagamind', 'hillsbrook-farm', 'zung-zung-sangco', 'avalon-events-center', 'post-meridiem-spirits',
  'bhhs', 'northern-plains-track', 'bank-forward', 'stylesafe', 'eyes-on-45th', 'vanna-vans', 'christensen-law',
  'renue-health', 'luna-xpress',
];

function adapt(p: Project, n: number): Study {
  const x = EXTRA[p.slug];
  if (!x) throw new Error(`No V6 record for ${p.slug}`);
  const c = p.challenges[0];
  const story: Story = x.story ?? {
    heading: c ? c.challenge : 'The main constraint',
    constraint: c ? c.challenge : p.problem,
    choice: c ? c.solution : p.responsibilities[0] ?? '',
    evidence: p.outcomes.join('. ') + '.',
  };
  const techs = TECH_MATCH.filter(([, re]) => p.stack.some((s) => re.test(s))).map(([t]) => t);
  const arch = p.architecture[0];
  return {
    slug: p.slug,
    n,
    title: p.title,
    category: p.category,
    place: p.place,
    attribution: x.attribution,
    status: x.status ?? p.status,
    credit: x.credit,
    live: p.live,
    repo: p.repo,
    stack: p.stack,
    needs: x.needs,
    techs,
    summary: x.summary ?? p.overview,
    problem: p.problem,
    role: p.responsibilities,
    features: p.features,
    architecture: p.architecture,
    story,
    outcomes: p.outcomes,
    note: p.notes,
    media: x.media,
    related: x.related ?? p.related,
    flagship: !!x.flagship,
    demo: x.demo,
    compare: {
      decision: x.compare?.decision ?? (c ? c.solution : undefined),
      detail: x.compare?.detail ?? (arch ? `${arch.layer}: ${arch.detail}` : undefined),
      outcome: x.compare?.outcome ?? p.outcomes[0],
    },
  };
}

export const studies: Study[] = ORDER.map((slug, i) => {
  const p = allProjects.find((q) => q.slug === slug);
  if (!p) throw new Error(`Missing record ${slug}`);
  return adapt(p, i + 1);
});

export const studyBySlug = (slug: string) => studies.find((s) => s.slug === slug);
export const flagships = studies.filter((s) => s.flagship);

const REPO_KIND: Record<string, string> = {
  siargaohotels: 'Rebuild of a live client site',
  'soemco-website': 'Cooperative web application',
  'Merceditas-Store': 'Application',
  ParkingSystemFinal: 'Desktop application',
  'chat-server': 'Server',
  'DATA-STRUCTURES': 'Coursework exercises',
};

export const repos: Repo[] = legacyRepos.map((r) => ({ ...r, kind: REPO_KIND[r.name] ?? 'Repository' }));

export type Ongoing = { id: string; name: string; url: string; what: string; media: MediaRef };

/** Descriptions follow each site's own title and meta description, read 21 Dec 2026. */
export const ongoing: Ongoing[] = [
  {
    id: 'terra',
    name: 'TERRA',
    url: 'https://terra.edrian.dev/',
    what: 'Live earthquakes, storms and natural events from USGS, NASA and NOAA on a 3D globe, with every source and timestamp visible. Informational only, not a warning system.',
    media: shot('ongoing-terra', 'TERRA: a 3D globe of the Earth surrounded by panels of live earthquake, storm and satellite data', 'Captured 21 Dec 2026.'),
  },
  {
    id: 'discover-siargao',
    name: 'Discover Siargao',
    url: 'https://siargao.edrian.dev/',
    what: 'An independent editorial atlas of Siargao and Bucas Grande, with a 3D terrain view of the islands.',
    media: shot('ongoing-discover-siargao', 'Discover Siargao: a dark green page titled Beyond the waves beside a relief map of the islands', 'Captured 21 Dec 2026.'),
  },
  {
    id: 'aura',
    name: 'AURA',
    url: 'https://aura.edrian.dev/',
    what: 'A fragrance exhibition and demo storefront for a fictional perfume house.',
    media: shot('ongoing-aura', 'AURA: a copper-toned page with a perfume bottle under the words Beyond the senses', 'Captured 21 Dec 2026.'),
  },
];
