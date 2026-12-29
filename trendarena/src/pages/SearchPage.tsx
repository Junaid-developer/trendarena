import { useMemo, useState, useEffect } from 'react';
import { Search as SearchIcon } from 'lucide-react';
import { CATEGORIES, FORMAT_LABELS } from '../shared/categories.ts';
import type { Article, ArticleFormat } from '../shared/types.ts';
import { usePageSeo } from '../lib/seo.ts';
import { useRouter } from '../lib/router.tsx';
import { Breadcrumbs } from '../components/Breadcrumbs.tsx';
import { ArticleCard } from '../components/ArticleCard.tsx';

interface SearchPageProps {
  articles: Article[];
}

export function SearchPage({ articles }: SearchPageProps) {
  const { search, navigate } = useRouter();
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const initialQ = params.get('q') || '';
  const initialSection = (params.get('section') as 'all' | 'sports' | 'entertainment') || 'all';

  const [query, setQuery] = useState(initialQ);
  const [section, setSection] = useState<'all' | 'sports' | 'entertainment'>(initialSection);
  const [category, setCategory] = useState('all');
  const [format, setFormat] = useState<'all' | ArticleFormat>('all');

  useEffect(() => {
    setQuery(initialQ);
  }, [initialQ]);

  usePageSeo({
    title: query.trim() ? `Search: ${query.trim()} – TrendArena` : 'Search Articles – TrendArena',
    description: 'Search TrendArena sports and entertainment articles, previews, schedules, profiles, and analysis.',
    canonicalPath: '/search',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      if (section !== 'all' && a.section !== section) return false;
      if (category !== 'all' && a.categorySlug !== category) return false;
      if (format !== 'all' && a.format !== format) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q)) ||
        a.categorySlug.toLowerCase().includes(q)
      );
    });
  }, [articles, query, section, category, format]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams();
    if (query.trim()) next.set('q', query.trim());
    if (section !== 'all') next.set('section', section);
    navigate(`/search${next.toString() ? `?${next.toString()}` : ''}`, { replace: true });
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Search' }]} />

      <header className="mb-8 border-b border-slate-200 pb-6">
        <h1 className="font-display text-3xl font-semibold text-[#0B1B36] sm:text-4xl">
          Search TrendArena
        </h1>
        <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <SearchIcon
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search headlines, leagues, topics, tags..."
              className="w-full rounded-sm border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-[#0B1B36] focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>

          <select
            value={section}
            onChange={(e) => {
              setSection(e.target.value as 'all' | 'sports' | 'entertainment');
              setCategory('all');
            }}
            aria-label="Filter by section"
            className="rounded-sm border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#0B1B36] focus:border-[#1D4ED8] focus:outline-none md:col-span-2"
          >
            <option value="all">All Sections</option>
            <option value="sports">Sports</option>
            <option value="entertainment">Entertainment</option>
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
            className="rounded-sm border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#0B1B36] focus:border-[#1D4ED8] focus:outline-none md:col-span-3"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.filter((c) => section === 'all' || c.section === section).map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as 'all' | ArticleFormat)}
            aria-label="Filter by format"
            className="rounded-sm border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#0B1B36] focus:border-[#1D4ED8] focus:outline-none md:col-span-2"
          >
            <option value="all">All Formats</option>
            {(Object.entries(FORMAT_LABELS) as Array<[ArticleFormat, string]>).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </form>
      </header>

      <div className="mb-5 flex items-center justify-between text-xs text-slate-600">
        <p className="font-mono-tabular">
          Showing {filtered.length} {filtered.length === 1 ? 'result' : 'results'}
          {query.trim() ? ` for "${query.trim()}"` : ''}
        </p>
        {(query || section !== 'all' || category !== 'all' || format !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSection('all');
              setCategory('all');
              setFormat('all');
              navigate('/search', { replace: true });
            }}
            className="font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
          >
            Clear filters
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-sm border border-slate-200 bg-white p-12 text-center">
          <p className="font-display text-xl font-semibold text-[#0B1B36]">
            No matching articles found
          </p>
          <p className="mt-2 text-sm text-slate-600">
            Try broadening your search terms or clearing active category filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((art) => (
            <ArticleCard key={art.id} article={art} />
          ))}
        </div>
      )}
    </div>
  );
}
