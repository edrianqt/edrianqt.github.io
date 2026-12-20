/** V6 content schema: one record per study, independent of any presentation code. */

export type Need = 'booking' | 'brand' | 'services' | 'apps' | 'interactive';
export type Tech = 'react' | 'wordpress' | 'python' | 'three' | 'cloudflare';
export type Demo = 'booking' | 'language' | 'story';

export type MediaRef = {
  /** Key into media.json */
  name: string;
  alt: string;
  caption: string;
};

export type Link = { href: string; label: string };

export type Story = {
  heading: string;
  constraint: string;
  options?: string[];
  choice: string;
  evidence: string;
};

export type Study = {
  slug: string;
  n: number;
  title: string;
  category: string;
  place: string;
  /** Agency or date attribution, only where documented. */
  attribution?: string;
  status: string;
  /** Who made it: solo build, team, or agency client work. */
  credit: string;
  live?: Link;
  repo?: Link;
  stack: string[];
  needs: Need[];
  techs: Tech[];
  summary: string;
  problem: string;
  role: string[];
  features: string[];
  architecture: { layer: string; detail: string }[];
  story: Story;
  outcomes: string[];
  note: string;
  media: MediaRef[];
  related: string[];
  flagship: boolean;
  demo?: Demo;
  compare: { decision?: string; detail?: string; outcome?: string };
};

export type Repo = { name: string; href: string; what: string; stack: string[]; kind: string };

export type TimelineItem = {
  period: string;
  title: string;
  org: string;
  place: string;
  detail: string;
  work?: { label: string; to: string };
};
