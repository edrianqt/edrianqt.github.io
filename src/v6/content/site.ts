/** Identity, contact destinations and timeline for V6. Verified against Edrian_Sangco_CV.pdf (Dec 2026) and the live edrian.dev. */
import { person as legacy, journey } from '../../data/site';
import type { TimelineItem } from './schema';

export const SITE_URL = 'https://edrian.dev';

export const person = {
  name: 'Edrian Nathaniel',
  fullName: 'Edrian Nathaniel R. Sangco',
  role: 'Full-stack developer specializing in frontend and UI/UX.',
  line: 'I build booking tools, interactive websites and the systems behind them.',
  location: legacy.location,
  email: legacy.email,
  phone: legacy.phone,
  phoneHref: legacy.phoneHref,
  sms: legacy.phoneHref.replace('tel:', 'sms:'),
  messenger: 'https://m.me/edrian.sangco23',
  facebook: legacy.facebook,
  github: legacy.github,
  agency: legacy.agency,
  resume: '/documents/Edrian_Nathaniel_Resume.pdf',
  languages: ['English', 'Tagalog', 'Cebuano'],
  source: 'https://github.com/edrianqt/edrianqt.github.io',
};

const WORK_LINK: Record<string, TimelineItem['work']> = {
  'IT Support & Network Technician': undefined,
  'BS Computer Science': { label: 'AlagaMind, the thesis project', to: '/work/alagamind/' },
  'Freelance Web Developer': { label: 'SiargaoHotels.ph and other client sites', to: '/work/' },
  'SAP ABAP Developer Intern (OJT)': undefined,
};

export const timeline: TimelineItem[] = journey.map((j) => ({
  period: j.period,
  title: j.title,
  org: j.org,
  place: j.place,
  detail: j.detail,
  work: WORK_LINK[j.title],
}));
