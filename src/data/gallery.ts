const accents: Readonly<Record<string, string>> = {
  'hillsbrook-farm': '#a2c887',
  'zung-zung-sangco': '#ecacc3',
  'avalon-events-center': '#82c1e9',
  'post-meridiem-spirits': '#f7ad68',
  siargaohotels: '#7ad1c7',
  alagamind: '#b9abf4',
};

export const galleryAccent = (slug: string) => accents[slug] ?? '#FF5A36';
