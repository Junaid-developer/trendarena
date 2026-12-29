export type SectionId = 'sports' | 'entertainment';

export type SportRegion = 'american' | 'international';

export type ArticleFormat =
  | 'news'
  | 'preview'
  | 'result'
  | 'schedule'
  | 'team-profile'
  | 'player-profile'
  | 'tournament'
  | 'analysis'
  | 'interview'
  | 'feature';

export type ArticleStatus = 'published' | 'draft';

export interface CategoryDef {
  slug: string;
  name: string;
  shortName: string;
  section: SectionId;
  region?: SportRegion;
  description: string;
  seoTitle: string;
  seoDescription: string;
  accentTone: 'navy' | 'electric' | 'orange';
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string[]; // array of paragraphs / structured blocks (## heading supported)
  section: SectionId;
  categorySlug: string;
  format: ArticleFormat;
  author: string;
  authorRole: string;
  publishedAt: string; // ISO string
  updatedAt: string;
  readTimeMinutes: number;
  imageUrl: string;
  imageAlt: string;
  imageCaption?: string;
  tags: string[];
  seoTitle: string;
  seoDescription: string;
  canonicalUrl?: string;
  status: ArticleStatus;
  featured: boolean;
  trending: boolean;
  isSample: boolean;
  views: number;
}

export interface FixtureItem {
  id: string;
  categorySlug: string;
  competition: string;
  matchup: string;
  venue: string;
  dateLabel: string;
  kickoffUtc: string;
  status: 'upcoming' | 'sample-recap' | 'tbd';
  summary: string;
  isSample: boolean;
}

export interface ProfileItem {
  id: string;
  categorySlug: string;
  type: 'team' | 'player';
  name: string;
  subtitle: string;
  region: string;
  overview: string;
  keyFocus: string[];
  isSample: boolean;
}

export type AdPlacementId =
  | 'header-banner'
  | 'below-featured'
  | 'between-listings'
  | 'article-content'
  | 'sidebar-unit'
  | 'footer-banner';

export type AdNetwork = 'none' | 'adsterra' | 'monetag';

export interface AdSlotConfig {
  id: AdPlacementId;
  label: string;
  dimensions: string;
  network: AdNetwork;
  enabled: boolean;
  zoneIdPlaceholder: string;
  scriptSnippetNote: string;
}

export interface AdConfig {
  globalAdsEnabled: boolean;
  adsterraPublisherNote: string;
  monetagPublisherNote: string;
  adsTxtReady: boolean;
  slots: Record<AdPlacementId, AdSlotConfig>;
}

export interface SubscriberRecord {
  id: string;
  email: string;
  preferences: string[];
  createdAt: string;
}

export interface ContactMessageRecord {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface AdminAuthStatus {
  configured: boolean;
  envManaged: boolean;
  needsSetup: boolean;
}
