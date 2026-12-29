import { useCallback, useEffect, useState } from 'react';
import { LEGAL_PAGES } from './shared/categories.ts';
import type { AdConfig, Article, FixtureItem, ProfileItem } from './shared/types.ts';
import { RouterProvider, useRouter, Link } from './lib/router.tsx';
import { Header } from './components/Header.tsx';
import { BreakingTicker } from './components/BreakingTicker.tsx';
import { Footer } from './components/Footer.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { SectionPage } from './pages/SectionPage.tsx';
import { CategoryPage } from './pages/CategoryPage.tsx';
import { ArticlePage } from './pages/ArticlePage.tsx';
import { SearchPage } from './pages/SearchPage.tsx';
import { LegalPage } from './pages/LegalPage.tsx';
import { AdminPage } from './pages/AdminPage.tsx';

function TrendArenaShell() {
  const { pathname } = useRouter();
  const [articles, setArticles] = useState<Article[]>([]);
  const [fixtures, setFixtures] = useState<FixtureItem[]>([]);
  const [profiles, setProfiles] = useState<ProfileItem[]>([]);
  const [adConfig, setAdConfig] = useState<AdConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPublicContent = useCallback(async () => {
    try {
      const [artRes, fixRes, profRes, adRes] = await Promise.all([
        fetch('/api/articles'),
        fetch('/api/fixtures'),
        fetch('/api/profiles'),
        fetch('/api/ad-config'),
      ]);
      if (!artRes.ok) throw new Error('Unable to fetch articles.');
      const [artData, fixData, profData, adData] = await Promise.all([
        artRes.json(),
        fixRes.json(),
        profRes.json(),
        adRes.json(),
      ]);
      setArticles(artData.articles || []);
      setFixtures(fixData.fixtures || []);
      setProfiles(profData.profiles || []);
      setAdConfig(adData.adConfig || null);
      setError(null);
    } catch {
      setError('Unable to load the latest TrendArena edition. Please retry.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPublicContent();
  }, [loadPublicContent]);

  const legalMatch = LEGAL_PAGES.find((p) => p.path === pathname);

  const renderRoute = () => {
    if (pathname === '/admin') {
      return <AdminPage onContentChange={loadPublicContent} />;
    }

    if (legalMatch) {
      return <LegalPage slug={legalMatch.slug} />;
    }

    if (loading) {
      return (
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="h-[380px] animate-pulse rounded-sm bg-slate-200 lg:col-span-8" />
            <div className="h-[380px] animate-pulse rounded-sm bg-slate-200 lg:col-span-4" />
          </div>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div className="h-64 animate-pulse rounded-sm bg-slate-200" />
            <div className="h-64 animate-pulse rounded-sm bg-slate-200" />
            <div className="h-64 animate-pulse rounded-sm bg-slate-200" />
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="mx-auto max-w-[1280px] px-4 py-20 text-center sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-semibold text-[#0B1B36]">
            Connection Interrupted
          </h1>
          <p className="mt-2 text-sm text-slate-600">{error}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              loadPublicContent();
            }}
            className="mt-5 rounded bg-[#0B1B36] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
          >
            Retry Loading
          </button>
        </div>
      );
    }

    if (pathname === '/' || pathname === '') {
      return <HomePage articles={articles} fixtures={fixtures} adConfig={adConfig} />;
    }

    if (pathname === '/sports') {
      return (
        <SectionPage
          section="sports"
          articles={articles}
          fixtures={fixtures}
          profiles={profiles}
          adConfig={adConfig}
        />
      );
    }

    if (pathname === '/entertainment') {
      return (
        <SectionPage
          section="entertainment"
          articles={articles}
          fixtures={fixtures}
          profiles={profiles}
          adConfig={adConfig}
        />
      );
    }

    if (pathname.startsWith('/category/')) {
      const slug = decodeURIComponent(pathname.replace('/category/', '').split('/')[0]);
      return (
        <CategoryPage
          slug={slug}
          articles={articles}
          fixtures={fixtures}
          profiles={profiles}
          adConfig={adConfig}
        />
      );
    }

    if (pathname.startsWith('/article/')) {
      const slug = decodeURIComponent(pathname.replace('/article/', '').split('/')[0]);
      return <ArticlePage slug={slug} adConfig={adConfig} />;
    }

    if (pathname === '/search') {
      return <SearchPage articles={articles} />;
    }

    return (
      <div className="mx-auto max-w-[1280px] px-4 py-20 text-center sm:px-6 lg:px-8">
        <p className="font-mono-tabular text-xs font-semibold tracking-wider text-[#EA580C]">
          404 · PAGE NOT FOUND
        </p>
        <h1 className="font-display mt-2 text-4xl font-semibold text-[#0B1B36]">
          We couldn’t find that page
        </h1>
        <p className="mt-3 text-sm text-slate-600">
          Explore the latest global sports and entertainment stories from the TrendArena homepage.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded-sm bg-[#0B1B36] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
        >
          Go to Homepage
        </Link>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F6F9] text-[#0B1B36]">
      <Header />
      {pathname !== '/admin' && articles.length > 0 && <BreakingTicker articles={articles} />}
      <main className="flex-1">{renderRoute()}</main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <TrendArenaShell />
    </RouterProvider>
  );
}
