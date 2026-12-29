import { useState } from 'react';
import {
  AMERICAN_SPORTS_CATEGORIES,
  ENTERTAINMENT_CATEGORIES,
  INTERNATIONAL_SPORTS_CATEGORIES,
  getCategoryBySlug,
} from '../shared/categories.ts';
import type { AdConfig, Article, FixtureItem, ProfileItem } from '../shared/types.ts';
import { usePageSeo } from '../lib/seo.ts';
import { Link } from '../lib/router.tsx';
import { Breadcrumbs } from '../components/Breadcrumbs.tsx';
import { ArticleCard } from '../components/ArticleCard.tsx';
import { AdSlot } from '../components/AdSlot.tsx';

interface CategoryPageProps {
  slug: string;
  articles: Article[];
  fixtures: FixtureItem[];
  profiles: ProfileItem[];
  adConfig: AdConfig | null;
}

type SportsTab = 'all' | 'previews' | 'fixtures' | 'profiles' | 'analysis';

export function CategoryPage({ slug, articles, fixtures, profiles, adConfig }: CategoryPageProps) {
  const category = getCategoryBySlug(slug);
  const [tab, setTab] = useState<SportsTab>('all');

  usePageSeo({
    title: category?.seoTitle ?? 'Category Not Found – TrendArena',
    description: category?.seoDescription ?? 'Browse global sports and entertainment categories on TrendArena.',
    canonicalPath: `/category/${slug}`,
    jsonLd: category
      ? {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: category.name,
          description: category.description,
        }
      : undefined,
  });

  if (!category) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-semibold text-[#0B1B36]">Category Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">
          The requested TrendArena desk could not be located.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded bg-[#0B1B36] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
        >
          Back to Homepage
        </Link>
      </div>
    );
  }

  const isSports = category.section === 'sports';
  const catArticles = articles.filter((a) => a.categorySlug === slug);
  const relatedArticles = articles
    .filter((a) => a.section === category.section && a.categorySlug !== slug)
    .slice(0, 4);
  const catFixtures = fixtures.filter((f) => f.categorySlug === slug);
  const catProfiles = profiles.filter((p) => p.categorySlug === slug);

  const siblingCategories =
    category.section === 'entertainment'
      ? ENTERTAINMENT_CATEGORIES
      : category.region === 'american'
        ? AMERICAN_SPORTS_CATEGORIES
        : INTERNATIONAL_SPORTS_CATEGORIES;

  const displayedArticles =
    tab === 'previews'
      ? catArticles.filter((a) => ['preview', 'result', 'tournament'].includes(a.format))
      : tab === 'analysis'
        ? catArticles.filter((a) => ['analysis', 'feature', 'interview'].includes(a.format))
        : catArticles;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          {
            label: isSports ? 'Sports' : 'Entertainment',
            to: isSports ? '/sports' : '/entertainment',
          },
          { label: category.name },
        ]}
      />

      <header className="border-b-2 border-[#0B1B36] pb-6">
        <p className="font-mono-tabular text-[11px] font-semibold tracking-wider text-[#EA580C]">
          {isSports
            ? category.region === 'american'
              ? 'AMERICAN SPORTS'
              : 'INTERNATIONAL SPORTS'
            : 'ENTERTAINMENT DESK'}
        </p>
        <h1 className="font-display headline-balance mt-2 text-3xl font-semibold text-[#0B1B36] sm:text-5xl">
          {category.name}
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
          {category.description}
        </p>
      </header>

      {/* Sports Category Functional Tabs */}
      {isSports && (
        <div className="mt-6 flex flex-wrap gap-1 rounded bg-slate-200/80 p-1 w-fit">
          {(
            [
              ['all', 'Latest News'],
              ['previews', 'Previews & Results'],
              ['fixtures', 'Fixtures & Schedules'],
              ['profiles', 'Teams & Players'],
              ['analysis', 'Analysis & Opinion'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                tab === key
                  ? 'bg-[#0B1B36] text-white'
                  : 'text-slate-700 hover:text-[#0B1B36]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {tab === 'fixtures' ? (
            <div className="rounded-sm border border-slate-200 bg-white p-6">
              <h2 className="font-display text-2xl font-semibold text-[#0B1B36]">
                {category.shortName} Schedule &amp; Fixtures
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Sample schedule entries ready for verified official fixtures via Admin CMS.
              </p>
              {catFixtures.length === 0 ? (
                <p className="mt-6 text-sm text-slate-600">
                  No fixture templates added for {category.shortName} yet. Official schedules will appear here once published.
                </p>
              ) : (
                <div className="mt-5 divide-y divide-slate-100">
                  {catFixtures.map((f) => (
                    <div key={f.id} className="py-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-xs font-semibold text-[#1D4ED8]">{f.competition}</p>
                        <p className="text-sm font-medium text-[#0B1B36]">{f.matchup}</p>
                        <p className="text-xs text-slate-500">{f.venue} · {f.summary}</p>
                      </div>
                      <div className="font-mono-tabular text-xs text-slate-600 sm:text-right whitespace-nowrap">
                        <p>{f.dateLabel}</p>
                        <p className="font-semibold text-[#EA580C]">{f.kickoffUtc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : tab === 'profiles' ? (
            <div className="space-y-4">
              {catProfiles.length === 0 ? (
                <div className="rounded-sm border border-slate-200 bg-white p-6">
                  <p className="text-sm text-slate-600">
                    Team and player profile dossiers for {category.shortName} can be published directly through the TrendArena Admin CMS.
                  </p>
                </div>
              ) : (
                catProfiles.map((p) => (
                  <div key={p.id} className="rounded-sm border border-slate-200 bg-white p-6">
                    <p className="text-xs font-medium text-slate-500">
                      {p.type === 'team' ? 'Team Profile' : 'Player Profile'} · {p.region} · Sample Template
                    </p>
                    <h2 className="font-display mt-1 text-2xl font-semibold text-[#0B1B36]">{p.name}</h2>
                    <p className="mt-1 text-sm font-medium text-[#1D4ED8]">{p.subtitle}</p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">{p.overview}</p>
                    <p className="mt-3 text-xs text-slate-500">Key Focus: {p.keyFocus.join(' · ')}</p>
                  </div>
                ))
              )}
            </div>
          ) : displayedArticles.length === 0 ? (
            <div className="rounded-sm border border-slate-200 bg-white p-8 text-center">
              <p className="text-sm font-medium text-[#0B1B36]">
                No articles match this filter in {category.shortName} yet.
              </p>
              <button
                type="button"
                onClick={() => setTab('all')}
                className="mt-4 rounded bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Show all {category.shortName} articles
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {displayedArticles.map((art) => (
                <ArticleCard key={art.id} article={art} variant="horizontal" />
              ))}
            </div>
          )}

          <AdSlot placementId="between-listings" adConfig={adConfig} className="mt-8" />

          {/* More from this section */}
          {relatedArticles.length > 0 && (
            <div className="mt-10 border-t border-slate-200 pt-8">
              <h2 className="font-display mb-5 text-2xl font-semibold text-[#0B1B36]">
                More from {isSports ? 'Sports' : 'Entertainment'}
              </h2>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                {relatedArticles.map((art) => (
                  <ArticleCard key={art.id} article={art} />
                ))}
              </div>
            </div>
          )}
        </div>

        <aside className="space-y-8 lg:col-span-4">
          <div className="rounded-sm border border-slate-200 bg-white p-5">
            <h2 className="font-mono-tabular mb-3 border-b border-slate-200 pb-2 text-xs font-semibold tracking-wider text-[#0B1B36]">
              RELATED DESKS
            </h2>
            <ul className="space-y-2 text-sm">
              {siblingCategories.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    to={`/category/${cat.slug}`}
                    className={`block py-1 transition-colors ${
                      cat.slug === slug
                        ? 'font-semibold text-[#EA580C]'
                        : 'text-slate-700 hover:text-[#1D4ED8]'
                    }`}
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <AdSlot placementId="sidebar-unit" adConfig={adConfig} />
        </aside>
      </div>
    </div>
  );
}
