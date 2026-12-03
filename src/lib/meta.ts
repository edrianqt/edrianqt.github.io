import { clientProjects, projectBySlug, projects } from '../data/projects';
import { person, siteUrl } from '../data/site';
import { href, type Route } from './router';

export type Head = { title: string; description: string; canonical: string; image: string; jsonld: object };

const origin = 'https://edrianqt.github.io';
const ogImage = siteUrl + 'images/og.png';

const personLd = {
  '@type': 'Person',
  name: person.name,
  jobTitle: 'Software Developer',
  email: `mailto:${person.email}`,
  url: siteUrl,
  telephone: '+63 963 926 1461',
  sameAs: [person.github, person.facebook],
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Socorro',
    addressRegion: 'Surigao del Norte',
    addressCountry: 'PH',
  },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'University of Cebu' },
  knowsLanguage: person.languages,
};

export function headFor(route: Route): Head {
  if (route.name === 'work') {
    const p = projectBySlug(route.slug);
    if (p) {
      return {
        title: `${p.title}: ${p.category} | Edrian Sangco`,
        description: `${p.overview} Case study by ${person.name}: ${p.stack.join(', ')}.`,
        canonical: origin + href(route),
        image: siteUrl + p.image + '.jpg',
        jsonld: {
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: p.title,
          about: p.category,
          description: p.overview,
          url: p.live?.href,
          creator: personLd,
          keywords: p.stack.join(', '),
        },
      };
    }
  }
  if (route.name === 'playground') {
    return {
      title: 'Playground: real-time graphics experiments | Edrian Sangco',
      description:
        'Five WebGL experiments by Edrian Nathaniel Sangco: GPU particles, procedural geometry, a shader lab, a data graph and material studies.',
      canonical: origin + href(route),
      image: ogImage,
      jsonld: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Playground',
        author: personLd,
      },
    };
  }
  if (route.name === 'notfound') {
    return {
      title: 'Page not found | Edrian Sangco',
      description: 'This page does not exist.',
      canonical: siteUrl,
      image: ogImage,
      jsonld: {},
    };
  }
  return {
    title: 'Edrian Nathaniel Sangco | Software Developer, Full-Stack and Creative Frontend',
    description: `${person.statement} Selected work: ${projects.map((p) => p.title).join(', ')}, plus ${clientProjects.length} client websites.`,
    canonical: siteUrl,
    image: ogImage,
    jsonld: { '@context': 'https://schema.org', ...personLd },
  };
}

export function applyHead(h: Head) {
  document.title = h.title;
  const set = (sel: string, attr: string, val: string) =>
    document.querySelector(sel)?.setAttribute(attr, val);
  set('meta[name="description"]', 'content', h.description);
  set('link[rel="canonical"]', 'href', h.canonical);
  set('meta[property="og:title"]', 'content', h.title);
  set('meta[property="og:description"]', 'content', h.description);
  set('meta[property="og:url"]', 'content', h.canonical);
  set('meta[property="og:image"]', 'content', h.image);
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Head tags for prerendering. */
export function headHtml(h: Head) {
  return [
    `<title>${esc(h.title)}</title>`,
    `<meta name="description" content="${esc(h.description)}">`,
    `<link rel="canonical" href="${esc(h.canonical)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="Edrian Sangco">`,
    `<meta property="og:title" content="${esc(h.title)}">`,
    `<meta property="og:description" content="${esc(h.description)}">`,
    `<meta property="og:url" content="${esc(h.canonical)}">`,
    `<meta property="og:image" content="${esc(h.image)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(h.title)}">`,
    `<meta name="twitter:description" content="${esc(h.description)}">`,
    `<meta name="twitter:image" content="${esc(h.image)}">`,
    Object.keys(h.jsonld).length
      ? `<script type="application/ld+json">${JSON.stringify(h.jsonld).replace(/</g, '\\u003c')}</script>`
      : '',
  ].join('\n    ');
}
