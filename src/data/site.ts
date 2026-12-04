/** Verified identity and journey. Sources are listed in docs/CONTENT_INVENTORY.md. */

export const person = {
  name: 'Edrian Nathaniel Sangco',
  shortName: 'Edrian Sangco',
  role: 'Software Developer',
  disciplines: ['Full-Stack Development', 'Creative Frontend Engineering'],
  location: 'Socorro, Surigao del Norte, Philippines',
  timezone: 'Asia/Manila',
  email: 'edriansangco23@gmail.com',
  phone: '0963 926 1461',
  phoneHref: 'tel:+639639261461',
  facebook: 'https://www.facebook.com/edrian.sangco23/',
  github: 'https://github.com/edrianqt',
  agency: 'https://webhiveph.com/our-work/',
  resume: 'documents/Edrian_Sangco_Resume.pdf',
  portrait: 'images/edrian-jacket.webp',
  portraitHd: 'images/edrian-jacket-hd.webp',
  languages: ['English', 'Tagalog', 'Cebuano'],
  tagline: 'Building systems. Engineering experiences.',
  statement:
    'I turn complicated requirements into software people can actually use, from booking systems and government sites to explorable 3D websites. Computer Science graduate, University of Cebu.',
} as const;

export const siteUrl = 'https://edrian.dev/';

export type JourneyItem = {
  period: string;
  title: string;
  org: string;
  place: string;
  detail: string;
  kind: 'work' | 'education' | 'internship';
};

export const journey: JourneyItem[] = [
  {
    period: '2018 – 2020',
    title: 'IT Support & Network Technician',
    org: 'Independent',
    place: 'Socorro, Surigao del Norte',
    detail:
      'Maintained local networks and routing, and fixed hardware, operating system and connectivity problems for clients. Where the habit of building for weak signals started.',
    kind: 'work',
  },
  {
    period: '2022 – 2026',
    title: 'BS Computer Science',
    org: 'University of Cebu',
    place: 'Cebu City',
    detail:
      'Data structures and algorithms, object-oriented programming, database systems and software engineering. Thesis team: AlagaMind.',
    kind: 'education',
  },
  {
    period: '2022 – 2026',
    title: 'Freelance Web Developer',
    org: 'Web Hive PH',
    place: 'Remote',
    detail:
      'Designed, built and launched mobile-responsive sites for small businesses and local institutions, from requirements through launch and editor training. Bookings, payments, inventory, live chat, SEO, Analytics and SSL.',
    kind: 'work',
  },
  {
    period: '2025',
    title: 'SAP ABAP Developer Intern (OJT)',
    org: 'Accenture Philippines, Accenture Training Academy',
    place: 'Cebu City',
    detail:
      'Built a Material Master report for SAP MM with selection screens, input validation, modular processing and SALV output, with hotspot navigation to MM03, in object-oriented ABAP.',
    kind: 'internship',
  },
];

export const chapters = [
  { id: 'entrance', n: '01', label: 'Entrance' },
  { id: 'work', n: '02', label: 'Selected Work' },
  { id: 'engineer', n: '03', label: 'The Engineer' },
  { id: 'journey', n: '04', label: 'Journey' },
  { id: 'systems', n: '05', label: 'Engineering Systems' },
  { id: 'capabilities', n: '06', label: 'Capabilities' },
  { id: 'lab', n: '07', label: 'Laboratory' },
  { id: 'contact', n: '08', label: 'Contact' },
] as const;

export type ChapterId = (typeof chapters)[number]['id'];
