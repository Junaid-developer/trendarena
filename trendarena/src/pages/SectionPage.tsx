import { useState } from 'react';
import {
  AMERICAN_SPORTS_CATEGORIES,
  ENTERTAINMENT_CATEGORIES,
  INTERNATIONAL_SPORTS_CATEGORIES,
} from '../shared/categories.ts';
import type { AdConfig, Article, FixtureItem, ProfileItem, SectionId } from '../shared/types.ts';
import { usePageSeo } from '../lib/seo.ts';
import { Link } from '../lib/router.tsx';
import { Breadcrumbs } from '../components/Breadcrumbs.tsx';
import { ArticleCard } from '../components/ArticleCard.tsx';
import { AdSlot } from '../components/AdSlot.tsx';

interface SectionPageProps {
  section: SectionId;
  articles: Article[];
  fixtures: FixtureItem[];
  profiles: ProfileItem[];
  adConfig: AdConfig | null;
}

export function SectionPage({ section, articles, fixtures, profiles, adConfig }: SectionPageProps) {
  const isSports = section === 'sports';
  const [regionFilter, setRegionFilter] = useState<'all' | 'american' | 'international'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  usePageSeo({
    title: isSports
      ? 'Sports – American & International Coverage – TrendArena'
      : 'Entertainment – Hollywood, Movies, TV & Music – TrendArena',
    description: isSports
      ? 'Read NFL, NBA, MLB, NHL, NASCAR, UFC, Cricket, Football, Tennis, Formula 1, Golf, and Rugby coverage on TrendArena.'
      : 'Follow Celebrity News, Hollywood, Movies, TV Shows & Streaming, Music, Red Carpet Events, and Interviews on TrendArena.',
    canonicalPath: isSports ? '/sports' : '/entertainment',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: isSports ? 'TrendArena Sports' : 'TrendArena Entertainment',
      description: isSports
        ? 'International and North American sports news, schedules, previews, and analysis.'
        : 'Global entertainment news covering cinema, streaming, music, and culture.',
    },
  });

  const sectionArticles = articles.filter((a) => a.section === section);
  const americanSet = new Set(AMERICAN_SPORTS_CATEGORIES.map((c) => c.slug));
  const intlSet = new Set(INTERNATIONAL_SPORTS_CATEGORIES.map((c) => c.slug));

  const visibleCategories = isSports
    ? regionFilter === 'american'
      ? AMERICAN_SPORTS_CATEGORIES
      : regionFilter === 'international'
        ? INTERNATIONAL_SPORTS_CATEGORIES
        : [...AMERICAN_SPORTS_CATEGORIES, ...INTERNATIONAL_SPORTS_CATEGORIES]
    : ENTERTAINMENT_CATEGORIES;

  const filteredArticles = sectionArticles.filter((a) => {
    if (selectedCategory !== 'all') return a.categorySlug === selectedCategory;
    if (isSports && regionFilter === 'american') return americanSet.has(a.categorySlug);
    if (isSports && regionFilter === 'international') return intlSet.has(a.categorySlug);
    return true;
  });

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: isSports ? 'Sports' : 'Entertainment' },
        ]}
      />

      <div className="rounded-sm bg-[#0B1B36] p-7 text-white sm:p-10">
        <p className="font-mono-tabular text-[11px] font-semibold tracking-wider text-[#F97316]">
          {isSports ? 'GLOBAL SPORTS DESK' : 'ENTERTAINMENT & CULTURE DESK'}
        </p>
        <h1 className="font-display headline-balance mt-2 text-3xl font-semibold text-white sm:text-5xl">
          {isSports ? 'Sports Coverage Worldwide' : 'Entertainment, Film & Music'}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
          {isSports
            ? 'Dedicated hubs for American and international leagues featuring match previews, fixture templates, team and player profiles, tournament guides, and tactical commentary.'
            : 'Coverage spanning Hollywood studio slates, theatrical releases, streaming series, global music touring, red carpet calendars, and thoughtful interviews.'}
        </p>
      </div>

      {/* Interactive Region / Category Filter Controls */}
      <div className="mt-7 flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        {isSports ? (
          <div className="inline-flex w-fit items-center gap-1 rounded bg-slate-200/80 p-1">
            {(
              [
                ['all', 'All Sports'],
                ['american', 'American Sports'],
                ['international', 'International Sports'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setRegionFilter(key);
                  setSelectedCategory('all');
                }}
                className={`rounded px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  regionFilter === key
                    ? 'bg-[#0B1B36] text-white'
                    : 'text-slate-700 hover:text-[#0B1B36]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-xs font-medium text-slate-600">
            Browse all {ENTERTAINMENT_CATEGORIES.length} entertainment desks below
          </p>
        )}

        <p className="font-mono-tabular text-xs text-slate-500">
          {filteredArticles.length} {filteredArticles.length === 1 ? 'article' : 'articles'}
        </p>
      </div>

      {/* Category Directory Bar */}
      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`rounded border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
            selectedCategory === 'all'
              ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
              : 'border-slate-300 bg-white text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
          }`}
        >
          All Categories
        </button>
        {visibleCategories.map((cat) => (
          <Link
            key={cat.slug}
            to={`/category/${cat.slug}`}
            className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors hover:border-[#F97316] hover:text-[#EA580C]"
          >
            {cat.shortName}
          </Link>
        ))}
      </div>

      {/* Articles Grid */}
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredArticles.map((art) => (
          <ArticleCard key={art.id} article={art} />
        ))}
      </div>

      <AdSlot placementId="between-listings" adConfig={adConfig} className="my-10" />

      {/* Sports-only Fixtures & Profile Templates */}
      {isSports && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-sm border border-slate-200 bg-white p-6 lg:col-span-7">
            <h2 className="font-display text-2xl font-semibold text-[#0B1B36]">
              Fixtures &amp; Schedules Calendar
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Sample upcoming fixture templates — replace with verified season schedules via Admin CMS.
            </p>
            <div className="mt-5 divide-y divide-slate-100">
              {fixtures.map((f) => (
                <div key={f.id} className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#1D4ED8]">
                      {f.competition}
                    </p>
                    <p className="text-sm font-medium text-[#0B1B36]">{f.matchup}</p>
                    <p className="text-xs text-slate-500">{f.venue}</p>
                  </div>
                  <div className="font-mono-tabular text-xs text-slate-600 sm:text-right whitespace-nowrap">
                    <p>{f.dateLabel}</p>
                    <p className="text-[#EA580C] font-semibold">{f.kickoffUtc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-sm border border-slate-200 bg-white p-6 lg:col-span-5">
            <h2 className="font-display text-2xl font-semibold text-[#0B1B36]">
              Team &amp; Player Profiles
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Structured dossier templates across major sports desks.
            </p>
            <div className="mt-5 divide-y divide-slate-100">
              {profiles.map((p) => (
                <div key={p.id} className="py-4 first:pt-0 last:pb-0">
                  <p className="text-xs font-medium text-slate-500">
                    {p.type === 'team' ? 'Team Profile' : 'Player Profile'} · {p.region}
                  </p>
                  <h3 className="font-display mt-1 text-lg font-semibold text-[#0B1B36]">{p.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{p.overview}</p>
                  <p className="mt-2 text-[11px] font-medium text-[#1D4ED8]">
                    Focus: {p.keyFocus.join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
