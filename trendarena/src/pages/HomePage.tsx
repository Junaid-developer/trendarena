import {
  AMERICAN_SPORTS_CATEGORIES,
  ENTERTAINMENT_CATEGORIES,
  INTERNATIONAL_SPORTS_CATEGORIES,
} from '../shared/categories.ts';
import type { AdConfig, Article, FixtureItem } from '../shared/types.ts';
import { usePageSeo } from '../lib/seo.ts';
import { Link } from '../lib/router.tsx';
import { ArticleCard } from '../components/ArticleCard.tsx';
import { AdSlot } from '../components/AdSlot.tsx';
import { NewsletterBand } from '../components/NewsletterBand.tsx';

interface HomePageProps {
  articles: Article[];
  fixtures: FixtureItem[];
  adConfig: AdConfig | null;
}

export function HomePage({ articles, fixtures, adConfig }: HomePageProps) {
  usePageSeo({
    title: 'TrendArena – Global Sports & Entertainment News',
    description:
      'TrendArena delivers global coverage of NFL, NBA, Cricket, Football, Formula 1, Hollywood, movies, TV streaming, and music with analysis and schedules.',
    canonicalPath: '/',
    ogType: 'website',
    ogImage: '/src/assets/images/hero_stadium_night_1798531418790.jpg',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'TrendArena',
      description: 'International English-language digital media platform covering Sports and Entertainment.',
    },
  });

  const featured = articles.filter((a) => a.featured);
  const leadStory = featured[0] ?? articles[0];
  const secondaryFeatured = (featured.length > 1 ? featured.slice(1, 4) : articles.slice(1, 4)).filter(
    (a) => a && a.id !== leadStory?.id
  );

  const americanSlugs = new Set(AMERICAN_SPORTS_CATEGORIES.map((c) => c.slug));
  const intlSlugs = new Set(INTERNATIONAL_SPORTS_CATEGORIES.map((c) => c.slug));

  const latestSports = articles.filter((a) => a.section === 'sports' && a.id !== leadStory?.id).slice(0, 4);
  const americanHighlights = articles.filter((a) => americanSlugs.has(a.categorySlug)).slice(0, 3);
  const internationalHighlights = articles.filter((a) => intlSlugs.has(a.categorySlug)).slice(0, 3);

  const entertainmentArticles = articles.filter((a) => a.section === 'entertainment');
  const latestEntertainment = entertainmentArticles.slice(0, 4);
  const celebrityAndMovies = entertainmentArticles
    .filter((a) =>
      ['celebrity-news', 'movies', 'hollywood', 'red-carpet-events', 'celebrity-interviews'].includes(
        a.categorySlug
      )
    )
    .slice(0, 3);

  const trendingList = articles.filter((a) => a.trending).slice(0, 5);
  const popularList = [...articles].slice(0, 5);

  if (!leadStory) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-semibold text-[#0B1B36]">TrendArena Edition</h1>
        <p className="mt-3 text-sm text-slate-600">
          No published articles yet. Visit the Admin CMS to publish your first editorial feature.
        </p>
        <Link
          to="/admin"
          className="mt-6 inline-flex rounded bg-[#F97316] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#EA580C]"
        >
          Open Admin CMS
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Header Advertisement Slot */}
      <div className="mx-auto max-w-[1280px] px-4 pt-5 sm:px-6 lg:px-8">
        <AdSlot placementId="header-banner" adConfig={adConfig} />
      </div>

      {/* Hero: 3-Tier Editorial Front Page */}
      <section aria-label="Featured stories" className="mx-auto max-w-[1280px] px-4 py-7 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <ArticleCard article={leadStory} variant="lead" priority />
          </div>
          <div className="flex flex-col rounded-sm border border-slate-200 bg-white p-5 lg:col-span-4">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="font-mono-tabular text-xs font-semibold tracking-wider text-[#EA580C]">
                FEATURED PICKS
              </h2>
              <Link to="/search" className="text-xs font-medium text-[#1D4ED8] hover:underline">
                View all
              </Link>
            </div>
            <div className="flex flex-1 flex-col justify-between divide-y divide-slate-100">
              {secondaryFeatured.map((item) => (
                <div key={item.id} className="py-3 first:pt-0 last:pb-0">
                  <ArticleCard article={item} variant="compact" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Below Featured Ad Slot */}
      <div className="mx-auto max-w-[1280px] px-4 pb-8 sm:px-6 lg:px-8">
        <AdSlot placementId="below-featured" adConfig={adConfig} />
      </div>

      {/* Latest Sports + Trending & Most Popular Sidebar */}
      <section className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Main Sports Column */}
          <div className="lg:col-span-8">
            <div className="mb-6 flex items-baseline justify-between border-b-2 border-[#0B1B36] pb-3">
              <h2 className="font-display text-2xl font-semibold text-[#0B1B36] sm:text-3xl">
                Latest Sports News
              </h2>
              <Link
                to="/sports"
                className="text-xs font-semibold text-[#1D4ED8] whitespace-nowrap hover:text-[#EA580C]"
              >
                Sports Homepage →
              </Link>
            </div>
            <div className="divide-y divide-slate-200">
              {latestSports.map((art) => (
                <ArticleCard key={art.id} article={art} variant="horizontal" />
              ))}
            </div>

            {/* Fixtures Preview Table */}
            <div className="mt-10 rounded-sm border border-slate-200 bg-white p-5 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#0B1B36]">
                    Upcoming Fixture Slots
                  </h3>
                  <p className="text-xs text-slate-500">
                    Sample schedule template displaying UTC kickoff times
                  </p>
                </div>
                <Link to="/sports" className="text-xs font-semibold text-[#1D4ED8] hover:underline">
                  Full calendar
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-4 font-semibold">League</th>
                      <th className="py-2 pr-4 font-semibold">Matchup Template</th>
                      <th className="py-2 pr-4 font-semibold">Window</th>
                      <th className="py-2 font-semibold text-right">UTC</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {fixtures.slice(0, 5).map((fix) => (
                      <tr key={fix.id} className="hover:bg-slate-50/80">
                        <td className="py-3 pr-4 font-semibold text-[#1D4ED8] whitespace-nowrap">
                          <Link to={`/category/${fix.categorySlug}`} className="hover:underline">
                            {fix.categorySlug.toUpperCase().replace('-', ' ')}
                          </Link>
                        </td>
                        <td className="py-3 pr-4 font-medium text-[#0B1B36]">{fix.matchup}</td>
                        <td className="py-3 pr-4 text-slate-600 whitespace-nowrap">{fix.dateLabel}</td>
                        <td className="py-3 font-mono-tabular text-right text-slate-700 whitespace-nowrap">
                          {fix.kickoffUtc}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right Editorial Sidebar */}
          <aside className="space-y-8 lg:col-span-4">
            <div className="rounded-sm border border-slate-200 bg-white p-5">
              <h2 className="font-mono-tabular mb-4 border-b border-slate-200 pb-3 text-xs font-semibold tracking-wider text-[#EA580C]">
                TRENDING ARTICLES
              </h2>
              <ol className="divide-y divide-slate-100">
                {trendingList.map((art, i) => (
                  <li key={art.id} className="py-3 first:pt-0 last:pb-0">
                    <Link to={`/article/${art.slug}`} className="group flex items-start gap-3">
                      <span className="font-mono-tabular text-lg font-semibold leading-none text-slate-300 group-hover:text-[#F97316]">
                        0{i + 1}
                      </span>
                      <span className="font-display text-[15px] font-semibold leading-snug text-[#0B1B36] group-hover:text-[#1D4ED8]">
                        {art.title}
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>

            <AdSlot placementId="sidebar-unit" adConfig={adConfig} />

            <div className="rounded-sm border border-slate-200 bg-white p-5">
              <h2 className="font-mono-tabular mb-4 border-b border-slate-200 pb-3 text-xs font-semibold tracking-wider text-[#0B1B36]">
                MOST POPULAR
              </h2>
              <div className="divide-y divide-slate-100">
                {popularList.map((art) => (
                  <ArticleCard key={art.id} article={art} variant="compact" />
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* American Sports Highlights Band */}
      <section className="border-y border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-tabular text-[11px] font-semibold tracking-wider text-[#EA580C]">
                NORTH AMERICA
              </p>
              <h2 className="font-display mt-1 text-2xl font-semibold text-[#0B1B36] sm:text-3xl">
                American Sports Highlights
              </h2>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-600">
              {AMERICAN_SPORTS_CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  to={`/category/${cat.slug}`}
                  className="hover:text-[#EA580C] whitespace-nowrap"
                >
                  {cat.shortName}
                </Link>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {americanHighlights.map((art) => (
              <ArticleCard key={art.id} article={art} />
            ))}
          </div>
        </div>
      </section>

      {/* International Sports Highlights Band */}
      <section className="py-12">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-tabular text-[11px] font-semibold tracking-wider text-[#1D4ED8]">
                WORLDWIDE DESK
              </p>
              <h2 className="font-display mt-1 text-2xl font-semibold text-[#0B1B36] sm:text-3xl">
                International Sports Highlights
              </h2>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-600">
              {INTERNATIONAL_SPORTS_CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  to={`/category/${cat.slug}`}
                  className="hover:text-[#1D4ED8] whitespace-nowrap"
                >
                  {cat.shortName}
                </Link>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {internationalHighlights.map((art) => (
              <ArticleCard key={art.id} article={art} />
            ))}
          </div>
        </div>
      </section>

      {/* Between Listings Ad Slot */}
      <div className="mx-auto max-w-[1280px] px-4 pb-10 sm:px-6 lg:px-8">
        <AdSlot placementId="between-listings" adConfig={adConfig} />
      </div>

      {/* Latest Entertainment News & Celebrity/Movie Spotlights */}
      <section className="border-t border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col justify-between gap-4 border-b-2 border-[#0B1B36] pb-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-tabular text-[11px] font-semibold tracking-wider text-[#EA580C]">
                CULTURE &amp; SCREEN
              </p>
              <h2 className="font-display mt-1 text-2xl font-semibold text-[#0B1B36] sm:text-3xl">
                Latest Entertainment News
              </h2>
            </div>
            <Link
              to="/entertainment"
              className="text-xs font-semibold text-[#1D4ED8] whitespace-nowrap hover:text-[#EA580C]"
            >
              Entertainment Homepage →
            </Link>
          </div>

          <div className="mb-6 flex flex-wrap gap-x-6 gap-y-2 border-b border-slate-100 pb-4 text-xs font-medium text-slate-600">
            {ENTERTAINMENT_CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                to={`/category/${cat.slug}`}
                className="hover:text-[#EA580C] whitespace-nowrap"
              >
                {cat.shortName}
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {latestEntertainment.map((art) => (
              <ArticleCard key={art.id} article={art} />
            ))}
          </div>

          {/* Celebrity & Movie Updates */}
          <div className="mt-12 border-t border-slate-200 pt-8">
            <div className="mb-5 flex items-baseline justify-between">
              <h3 className="font-display text-xl font-semibold text-[#0B1B36] sm:text-2xl">
                Celebrity, Hollywood &amp; Movie Updates
              </h3>
              <Link
                to="/category/movies"
                className="text-xs font-semibold text-[#1D4ED8] hover:underline"
              >
                Explore Movies →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {celebrityAndMovies.map((art) => (
                <ArticleCard key={art.id} article={art} variant="compact" />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Band */}
      <NewsletterBand />

      {/* Pre-Footer Ad Slot */}
      <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
        <AdSlot placementId="footer-banner" adConfig={adConfig} />
      </div>
    </div>
  );
}
