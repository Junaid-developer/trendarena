import type { ArticleFormat, CategoryDef, AdConfig } from './types.ts';

export const CATEGORIES: CategoryDef[] = [
  // American Sports
  {
    slug: 'nfl',
    name: 'NFL – American Football',
    shortName: 'NFL',
    section: 'sports',
    region: 'american',
    description:
      'Comprehensive coverage of professional American football including game previews, tactical breakdowns, roster profiles, schedules, and postseason analysis.',
    seoTitle: 'NFL News, Previews, Schedules & Analysis – TrendArena',
    seoDescription:
      'Read NFL game previews, schedules, roster profiles, and tactical analysis on TrendArena.',
    accentTone: 'navy',
  },
  {
    slug: 'nba',
    name: 'NBA – Basketball',
    shortName: 'NBA',
    section: 'sports',
    region: 'american',
    description:
      'International basketball journalism covering matchup previews, playoff races, player profiles, coaching adjustments, and league-wide storylines.',
    seoTitle: 'NBA News, Matchups, Profiles & Analysis – TrendArena',
    seoDescription:
      'Follow NBA previews, schedules, player profiles, and basketball analysis on TrendArena.',
    accentTone: 'orange',
  },
  {
    slug: 'mlb',
    name: 'MLB – Baseball',
    shortName: 'MLB',
    section: 'sports',
    region: 'american',
    description:
      'Ballpark reports, series previews, pitching rotation breakdowns, team profiles, and analytical baseball commentary.',
    seoTitle: 'MLB Baseball News, Series Previews & Profiles – TrendArena',
    seoDescription:
      'Explore MLB series previews, schedules, rotation analysis, and team profiles on TrendArena.',
    accentTone: 'electric',
  },
  {
    slug: 'nhl',
    name: 'NHL – Ice Hockey',
    shortName: 'NHL',
    section: 'sports',
    region: 'american',
    description:
      'North American ice hockey coverage spanning divisional races, goaltending profiles, fixture calendars, and tactical special-teams analysis.',
    seoTitle: 'NHL Ice Hockey News, Schedules & Analysis – TrendArena',
    seoDescription:
      'Stay updated with NHL previews, fixtures, player profiles, and hockey commentary on TrendArena.',
    accentTone: 'navy',
  },
  {
    slug: 'nascar',
    name: 'NASCAR – Motor Racing',
    shortName: 'NASCAR',
    section: 'sports',
    region: 'american',
    description:
      'Stock-car racing previews, oval and road-course schedules, team profiles, pit-strategy breakdowns, and championship coverage.',
    seoTitle: 'NASCAR Racing Previews, Schedules & Profiles – TrendArena',
    seoDescription:
      'Track NASCAR race previews, calendars, team profiles, and strategy commentary on TrendArena.',
    accentTone: 'orange',
  },
  {
    slug: 'ufc-mma',
    name: 'UFC / MMA',
    shortName: 'UFC / MMA',
    section: 'sports',
    region: 'american',
    description:
      'Mixed martial arts coverage featuring fight-card previews, stylistic breakdowns, fighter profiles, division rankings watch, and post-event analysis.',
    seoTitle: 'UFC & MMA Fight Previews, Profiles & Analysis – TrendArena',
    seoDescription:
      'Read UFC and MMA card previews, stylistic analysis, and fighter profiles on TrendArena.',
    accentTone: 'electric',
  },

  // International Sports
  {
    slug: 'cricket',
    name: 'Cricket',
    shortName: 'Cricket',
    section: 'sports',
    region: 'international',
    description:
      'Global cricket reporting across Test, ODI, and T20 formats serving readers in India, Pakistan, the UK, Australia, and beyond.',
    seoTitle: 'Cricket News, Series Previews & Schedules – TrendArena',
    seoDescription:
      'Follow international Test, ODI, and T20 cricket previews, schedules, and analysis on TrendArena.',
    accentTone: 'electric',
  },
  {
    slug: 'football-soccer',
    name: 'Football / Soccer',
    shortName: 'Football',
    section: 'sports',
    region: 'international',
    description:
      'Worldwide football journalism covering European leagues, international tournaments, tactical essays, fixtures, and club profiles.',
    seoTitle: 'Football & Soccer News, Fixtures & Analysis – TrendArena',
    seoDescription:
      'Read global football and soccer match previews, schedules, club profiles, and tactical analysis.',
    accentTone: 'navy',
  },
  {
    slug: 'tennis',
    name: 'Tennis',
    shortName: 'Tennis',
    section: 'sports',
    region: 'international',
    description:
      'Grand Slam and tour-level coverage featuring surface-by-surface previews, player profiles, draw analysis, and tournament schedules.',
    seoTitle: 'Tennis News, Grand Slam Previews & Profiles – TrendArena',
    seoDescription:
      'Explore international tennis tournament previews, schedules, and player analysis on TrendArena.',
    accentTone: 'orange',
  },
  {
    slug: 'formula-1',
    name: 'Formula 1',
    shortName: 'Formula 1',
    section: 'sports',
    region: 'international',
    description:
      'Grand Prix weekend previews, technical regulation explainers, circuit guides, constructor profiles, and race strategy analysis.',
    seoTitle: 'Formula 1 News, Grand Prix Previews & Analysis – TrendArena',
    seoDescription:
      'Read Formula 1 race weekend guides, circuit calendars, and constructor profiles on TrendArena.',
    accentTone: 'orange',
  },
  {
    slug: 'golf',
    name: 'Golf',
    shortName: 'Golf',
    section: 'sports',
    region: 'international',
    description:
      'Major championship previews, course architecture breakdowns, tour schedules, player profiles, and weekend round analysis.',
    seoTitle: 'Golf News, Major Previews & Schedules – TrendArena',
    seoDescription:
      'Follow golf major previews, course guides, schedules, and player profiles on TrendArena.',
    accentTone: 'navy',
  },
  {
    slug: 'rugby',
    name: 'Rugby',
    shortName: 'Rugby',
    section: 'sports',
    region: 'international',
    description:
      'International Test rugby and domestic competition coverage spanning match previews, fixture calendars, squad profiles, and forward-pack analysis.',
    seoTitle: 'Rugby News, Match Previews & Profiles – TrendArena',
    seoDescription:
      'Read global rugby union and league previews, schedules, and analysis on TrendArena.',
    accentTone: 'electric',
  },

  // Entertainment
  {
    slug: 'celebrity-news',
    name: 'Celebrity News',
    shortName: 'Celebrity',
    section: 'entertainment',
    description:
      'Verified industry updates, casting announcements, creative milestones, and global cultural stories from entertainment capitals.',
    seoTitle: 'Celebrity News & Culture Updates – TrendArena',
    seoDescription:
      'Read international celebrity news, announcements, and cultural coverage on TrendArena.',
    accentTone: 'orange',
  },
  {
    slug: 'hollywood',
    name: 'Hollywood',
    shortName: 'Hollywood',
    section: 'entertainment',
    description:
      'Studio strategy, production slates, festival acquisitions, and business analysis across global cinema.',
    seoTitle: 'Hollywood News, Studios & Industry Analysis – TrendArena',
    seoDescription:
      'Explore Hollywood studio trends, festival coverage, and film industry analysis on TrendArena.',
    accentTone: 'navy',
  },
  {
    slug: 'movies',
    name: 'Movies',
    shortName: 'Movies',
    section: 'entertainment',
    description:
      'Theatrical release guides, director spotlights, box-office context, and critical film commentary from worldwide cinema.',
    seoTitle: 'Movie Releases, Reviews & Guides – TrendArena',
    seoDescription:
      'Discover movie release guides, cinema features, and editorial film analysis on TrendArena.',
    accentTone: 'electric',
  },
  {
    slug: 'tv-shows-streaming',
    name: 'TV Shows and Streaming',
    shortName: 'TV & Streaming',
    section: 'entertainment',
    description:
      'Series premieres, streaming platform trends, showrunner commentary, and viewing guides across television and digital platforms.',
    seoTitle: 'TV Shows & Streaming Guides – TrendArena',
    seoDescription:
      'Read TV show guides, streaming industry analysis, and series features on TrendArena.',
    accentTone: 'navy',
  },
  {
    slug: 'music',
    name: 'Music',
    shortName: 'Music',
    section: 'entertainment',
    description:
      'Album previews, arena touring calendars, festival lineups, production essays, and global music chart context.',
    seoTitle: 'Music News, Tours & Album Features – TrendArena',
    seoDescription:
      'Follow global music news, concert tour guides, and album commentary on TrendArena.',
    accentTone: 'orange',
  },
  {
    slug: 'entertainment-trends',
    name: 'Entertainment Trends',
    shortName: 'Trends',
    section: 'entertainment',
    description:
      'Cross-media analysis examining how streaming, global fandoms, short-form video, and live events reshape modern culture.',
    seoTitle: 'Entertainment Trends & Pop Culture Analysis – TrendArena',
    seoDescription:
      'Explore global entertainment trends and digital culture analysis on TrendArena.',
    accentTone: 'electric',
  },
  {
    slug: 'red-carpet-events',
    name: 'Red Carpet and Events',
    shortName: 'Red Carpet',
    section: 'entertainment',
    description:
      'International awards season calendars, film festival premieres, gala coverage, and fashion commentary from global stages.',
    seoTitle: 'Red Carpet & Awards Events – TrendArena',
    seoDescription:
      'Read red carpet coverage, awards season guides, and film festival spotlights on TrendArena.',
    accentTone: 'orange',
  },
  {
    slug: 'celebrity-interviews',
    name: 'Celebrity Interviews',
    shortName: 'Interviews',
    section: 'entertainment',
    description:
      'Long-form Q&A format templates and editorial conversation guides with filmmakers, musicians, athletes, and creators.',
    seoTitle: 'Celebrity Interviews & Conversations – TrendArena',
    seoDescription:
      'Read long-form interviews and profiles across film, television, and music on TrendArena.',
    accentTone: 'navy',
  },
];

export const AMERICAN_SPORTS_CATEGORIES = CATEGORIES.filter(
  (c) => c.section === 'sports' && c.region === 'american'
);

export const INTERNATIONAL_SPORTS_CATEGORIES = CATEGORIES.filter(
  (c) => c.section === 'sports' && c.region === 'international'
);

export const ENTERTAINMENT_CATEGORIES = CATEGORIES.filter(
  (c) => c.section === 'entertainment'
);

export function getCategoryBySlug(slug: string): CategoryDef | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export const FORMAT_LABELS: Record<ArticleFormat, string> = {
  news: 'News',
  preview: 'Match Preview',
  result: 'Result Recap',
  schedule: 'Schedule Guide',
  'team-profile': 'Team Profile',
  'player-profile': 'Player Profile',
  tournament: 'Tournament',
  analysis: 'Analysis & Opinion',
  interview: 'Interview',
  feature: 'Feature',
};

export const DEFAULT_AD_CONFIG: AdConfig = {
  globalAdsEnabled: true,
  adsterraPublisherNote: '',
  monetagPublisherNote: '',
  adsTxtReady: false,
  slots: {
    'header-banner': {
      id: 'header-banner',
      label: 'Header Leaderboard Banner',
      dimensions: '728 × 90 / Responsive',
      network: 'adsterra',
      enabled: true,
      zoneIdPlaceholder: '',
      scriptSnippetNote: 'Paste approved Adsterra or Monetag banner tag after account approval.',
    },
    'below-featured': {
      id: 'below-featured',
      label: 'Below Featured Stories',
      dimensions: '970 × 250 / Responsive Native',
      network: 'monetag',
      enabled: true,
      zoneIdPlaceholder: '',
      scriptSnippetNote: 'Reserved for approved native banner or responsive display unit.',
    },
    'between-listings': {
      id: 'between-listings',
      label: 'Between Article Listings',
      dimensions: 'Responsive In-Feed Unit',
      network: 'adsterra',
      enabled: true,
      zoneIdPlaceholder: '',
      scriptSnippetNote: 'Balanced mid-feed ad placement maintaining reading flow.',
    },
    'article-content': {
      id: 'article-content',
      label: 'In-Article Reading Placement',
      dimensions: '336 × 280 / Responsive',
      network: 'monetag',
      enabled: true,
      zoneIdPlaceholder: '',
      scriptSnippetNote: 'Positioned cleanly between long-form editorial paragraphs.',
    },
    'sidebar-unit': {
      id: 'sidebar-unit',
      label: 'Sidebar Sticky Advertisement',
      dimensions: '300 × 250 / 300 × 600',
      network: 'adsterra',
      enabled: true,
      zoneIdPlaceholder: '',
      scriptSnippetNote: 'Compact sidebar container for desktop viewports.',
    },
    'footer-banner': {
      id: 'footer-banner',
      label: 'Footer Display Banner',
      dimensions: '728 × 90 / Responsive',
      network: 'none',
      enabled: true,
      zoneIdPlaceholder: '',
      scriptSnippetNote: 'Optional pre-footer display slot ready for Adsterra or Monetag.',
    },
  },
};

export function isSafeHttpOrLocalUrl(value: string): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
}

export const LEGAL_PAGES = [
  { slug: 'about', path: '/about', label: 'About Us' },
  { slug: 'contact', path: '/contact', label: 'Contact Us' },
  { slug: 'editorial-policy', path: '/editorial-policy', label: 'Editorial Policy' },
  { slug: 'privacy-policy', path: '/privacy-policy', label: 'Privacy Policy' },
  { slug: 'terms', path: '/terms', label: 'Terms and Conditions' },
  { slug: 'disclaimer', path: '/disclaimer', label: 'Disclaimer' },
  { slug: 'cookie-policy', path: '/cookie-policy', label: 'Cookie Policy' },
] as const;
