import { SITE_URL, person } from '../content/site';
import { studyBySlug } from '../content/studies';
import { paths, type Route } from './router';

export type Meta = { title: string; description: string; path: string; image: string; noindex?: boolean };

const DEFAULT_DESC = 'Edrian Nathaniel is a full-stack developer specializing in frontend and UI/UX. Booking tools, interactive websites and the systems behind them.';

export function metaFor(route: Route): Meta {
  switch (route.name) {
    case 'home':
      return { title: 'Edrian Nathaniel — Full-stack developer, frontend and UI/UX', description: DEFAULT_DESC, path: paths.home, image: '/og/home.png' };
    case 'work':
      return {
        title: 'Work — Edrian Nathaniel',
        description: 'Fifteen studies: SiargaoHotels.ph, AlagaMind, Hillsbrook Farm and client websites, each with what I personally built.',
        path: paths.work,
        image: '/og/home.png',
      };
    case 'study': {
      const s = studyBySlug(route.slug);
      if (!s) return notFound();
      return { title: `${s.title} — Edrian Nathaniel`, description: `${s.problem}`.slice(0, 200), path: paths.study(s.slug), image: `/og/${s.slug}.png` };
    }
    case 'about':
      return {
        title: 'About — Edrian Nathaniel',
        description: 'From IT support in Socorro to freelance web development with Web Hive PH and a BS in Computer Science from the University of Cebu.',
        path: paths.about,
        image: '/og/home.png',
      };
    case 'lab':
      return { title: 'Lab — Edrian Nathaniel', description: 'Small studies to handle: type fit, a paper fold, focus order and a material proof.', path: paths.lab, image: '/og/home.png' };
    case 'contact':
      return { title: 'Contact — Edrian Nathaniel', description: `Write to ${person.email} about a role, a website or web app, or an interactive project.`, path: paths.contact, image: '/og/home.png' };
    default:
      return notFound();
  }
}

const notFound = (): Meta => ({ title: 'Page not found — Edrian Nathaniel', description: DEFAULT_DESC, path: '/404', image: '/og/home.png', noindex: true });

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function headHtml(m: Meta): string {
  const url = SITE_URL + m.path;
  const tags = [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}">`,
    m.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="Edrian Nathaniel">`,
    `<meta property="og:title" content="${esc(m.title)}">`,
    `<meta property="og:description" content="${esc(m.description)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${SITE_URL}${m.image}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta name="twitter:card" content="summary_large_image">`,
  ];
  return tags.join('\n    ');
}

/** Keep the document head in step after client-side navigation. */
export function applyMeta(m: Meta) {
  document.title = m.title;
  const set = (sel: string, attr: string, val: string) => document.head.querySelector(sel)?.setAttribute(attr, val);
  set('meta[name="description"]', 'content', m.description);
  set('link[rel="canonical"]', 'href', SITE_URL + m.path);
  set('meta[property="og:title"]', 'content', m.title);
  set('meta[property="og:description"]', 'content', m.description);
  set('meta[property="og:url"]', 'content', SITE_URL + m.path);
  set('meta[property="og:image"]', 'content', SITE_URL + m.image);
}
