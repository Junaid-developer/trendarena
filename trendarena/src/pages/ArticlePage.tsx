import { useEffect, useState } from 'react';
import { Check, Share2, Send, Loader2 } from 'lucide-react';
import { FORMAT_LABELS, getCategoryBySlug } from '../shared/categories.ts';
import type { AdConfig, Article } from '../shared/types.ts';
import { usePageSeo } from '../lib/seo.ts';
import { formatEditorialDate } from '../lib/format.ts';
import { Link } from '../lib/router.tsx';
import { Breadcrumbs } from '../components/Breadcrumbs.tsx';
import { MediaVisual } from '../components/MediaVisual.tsx';
import { AdSlot } from '../components/AdSlot.tsx';
import { ArticleCard } from '../components/ArticleCard.tsx';

interface ArticlePageProps {
  slug: string;
  adConfig: AdConfig | null;
}

export function ArticlePage({ slug, adConfig }: ArticlePageProps) {
  const [article, setArticle] = useState<Article | null>(null);
  const [related, setRelated] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Reader Deep Analysis Q&A (powered by server-side Gemini)
  const [question, setQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setAiAnswer(null);
    setAiError(null);
    setQuestion('');

    fetch(`/api/articles/${encodeURIComponent(slug)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error(res.status === 404 ? 'Article not found' : 'Failed to load article');
        return res.json();
      })
      .then((data) => {
        if (!active) return;
        setArticle(data.article);
        setRelated(data.related || []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load article.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const category = article ? getCategoryBySlug(article.categorySlug) : undefined;
  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  usePageSeo({
    title: article ? article.seoTitle || `${article.title} – TrendArena` : 'Reading Article – TrendArena',
    description: article ? article.seoDescription || article.excerpt : 'Global sports and entertainment article on TrendArena.',
    canonicalPath: article ? `/article/${article.slug}` : `/article/${slug}`,
    ogType: 'article',
    noindex: article ? article.isSample : true,
    ogImage: article?.imageUrl || undefined,
    jsonLd: article
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'NewsArticle',
            headline: article.title,
            description: article.excerpt,
            datePublished: article.publishedAt,
            dateModified: article.updatedAt || article.publishedAt,
            author: { '@type': 'Organization', name: article.author },
            publisher: { '@type': 'Organization', name: 'TrendArena' },
            mainEntityOfPage: `${origin}/article/${article.slug}`,
            articleSection: category?.name ?? article.section,
            keywords: article.tags.join(', '),
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
              {
                '@type': 'ListItem',
                position: 2,
                name: article.section === 'sports' ? 'Sports' : 'Entertainment',
                item: `${origin}/${article.section}`,
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: category?.name ?? article.categorySlug,
                item: `${origin}/category/${article.categorySlug}`,
              },
              {
                '@type': 'ListItem',
                position: 4,
                name: article.title,
                item: `${origin}/article/${article.slug}`,
              },
            ],
          },
        ]
      : undefined,
  });

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleAskAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!article || question.trim().length < 5) return;
    setAiLoading(true);
    setAiError(null);
    setAiAnswer(null);
    try {
      const res = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: question.trim(),
          articleTitle: article.title,
          articleContext: article.excerpt + ' ' + article.content.slice(0, 2).join(' '),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data.error || 'Could not generate editorial analysis.');
      } else {
        setAiAnswer(data.answer);
      }
    } catch {
      setAiError('Network error while contacting the editorial analyst.');
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="h-4 w-40 animate-pulse rounded bg-slate-200" />
        <div className="mt-6 h-12 max-w-2xl animate-pulse rounded bg-slate-200" />
        <div className="mt-6 aspect-[16/9] max-w-4xl animate-pulse rounded bg-slate-200" />
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-semibold text-[#0B1B36]">
          {error || 'Article Not Found'}
        </h1>
        <p className="mt-3 text-sm text-slate-600">
          This article may have been moved, drafted, or removed from publication.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded bg-[#0B1B36] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
        >
          Return Home
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Thin Reading Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed left-0 top-16 z-30 h-[3px] bg-[#F97316] transition-[width] duration-75"
        style={{ width: `${scrollProgress}%` }}
      />

      <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            {
              label: article.section === 'sports' ? 'Sports' : 'Entertainment',
              to: article.section === 'sports' ? '/sports' : '/entertainment',
            },
            { label: category?.shortName ?? article.categorySlug, to: `/category/${article.categorySlug}` },
            { label: article.title },
          ]}
        />

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Main Editorial Article Column */}
          <article className="lg:col-span-8">
            <header className="border-b border-slate-200 pb-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <Link
                  to={`/category/${article.categorySlug}`}
                  className={`font-semibold hover:underline ${
                    article.section === 'entertainment' ? 'text-[#EA580C]' : 'text-[#1D4ED8]'
                  }`}
                >
                  {category?.name ?? article.categorySlug}
                </Link>
                <span aria-hidden="true">·</span>
                <span>{FORMAT_LABELS[article.format] ?? 'Article'}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">{formatEditorialDate(article.publishedAt)}</span>
                <span aria-hidden="true">·</span>
                <span>{article.readTimeMinutes} min read</span>
              </div>

              <h1 className="font-display headline-balance mt-3 text-3xl font-semibold leading-tight text-[#0B1B36] sm:text-4xl lg:text-[2.75rem]">
                {article.title}
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                {article.excerpt}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs text-slate-600">
                  <span className="font-semibold text-[#0B1B36]">{article.author}</span>
                  <span aria-hidden="true" className="mx-2 text-slate-300">·</span>
                  <span>{article.authorRole}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#0B1B36] hover:border-[#1D4ED8] hover:text-[#1D4ED8] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      Copied link
                    </>
                  ) : (
                    <>
                      <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Share article
                    </>
                  )}
                </button>
              </div>
            </header>

            {article.isSample && (
              <div className="mt-5 rounded-sm border border-slate-200 bg-white px-4 py-3 text-xs leading-relaxed text-slate-600">
                <span className="font-semibold text-[#0B1B36]">Sample Editorial Content:</span>{' '}
                This article demonstrates TrendArena’s publishing layout, metadata, and SEO structure. Replace or publish verified original articles from the{' '}
                <Link to="/admin" className="text-[#1D4ED8] underline hover:text-[#EA580C]">
                  Admin CMS
                </Link>
                .
              </div>
            )}

            {/* Featured Media */}
            <figure className="mt-6">
              <div className="overflow-hidden rounded-sm">
                <MediaVisual
                  imageUrl={article.imageUrl}
                  alt={article.imageAlt}
                  categorySlug={article.categorySlug}
                  section={article.section}
                  aspectClass="aspect-[16/9]"
                  priority
                />
              </div>
              {article.imageCaption && (
                <figcaption className="mt-2 font-display text-xs italic text-slate-500">
                  {article.imageCaption}
                </figcaption>
              )}
            </figure>

            {/* Body Prose (optimal 65-75ch reading measure) */}
            <div className="mt-8 max-w-2xl space-y-6 text-[16px] leading-[1.78] text-slate-800">
              {article.content.map((block, idx) => {
                const isHeading = block.startsWith('## ');
                return (
                  <div key={idx}>
                    {isHeading ? (
                      <h2 className="font-display pt-3 text-2xl font-semibold leading-snug text-[#0B1B36]">
                        {block.replace(/^##\s+/, '')}
                      </h2>
                    ) : (
                      <p className={idx === 0 ? 'editorial-dropcap' : ''}>{block}</p>
                    )}

                    {/* Mid-article Adsterra / Monetag placement */}
                    {idx === 1 && (
                      <div className="my-8">
                        <AdSlot placementId="article-content" adConfig={adConfig} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Inline Unboxed Tags */}
            {article.tags.length > 0 && (
              <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-5 text-xs text-slate-600">
                <span className="font-semibold text-[#0B1B36]">Topics:</span>
                {article.tags.map((tag, i) => (
                  <span key={tag} className="inline-flex items-center gap-2">
                    <Link
                      to={`/search?q=${encodeURIComponent(tag)}`}
                      className="hover:text-[#1D4ED8] hover:underline"
                    >
                      {tag}
                    </Link>
                    {i < article.tags.length - 1 && (
                      <span aria-hidden="true" className="text-slate-300">·</span>
                    )}
                  </span>
                ))}
              </div>
            )}

            {/* Editorial Analytical Q&A (Server-side Gemini) */}
            <section
              aria-labelledby="analysis-heading"
              className="mt-10 rounded-sm border border-slate-200 bg-white p-6"
            >
              <p className="font-mono-tabular text-[11px] font-semibold tracking-wider text-[#1D4ED8]">
                CONTEXT &amp; BACKGROUND
              </p>
              <h2
                id="analysis-heading"
                className="font-display mt-1 text-2xl font-semibold text-[#0B1B36]"
              >
                Ask for Deeper Analysis
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Submit a complex question about this sport, tournament structure, or industry topic to receive structured background context.
              </p>
              <form onSubmit={handleAskAnalysis} className="mt-4 flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Example: How does midweek fixture rotation affect pressing tactics?"
                  maxLength={600}
                  className="flex-1 rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1B36] focus:border-[#1D4ED8] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={aiLoading || question.trim().length < 5}
                  className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#0B1B36] px-5 py-2.5 text-xs font-semibold text-white whitespace-nowrap hover:bg-[#1D4ED8] disabled:opacity-50 cursor-pointer"
                >
                  {aiLoading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      Ask Analyst
                    </>
                  )}
                </button>
              </form>
              {aiError && (
                <p role="alert" className="mt-3 text-xs font-medium text-[#EA580C]">
                  {aiError}
                </p>
              )}
              {aiAnswer && (
                <div className="mt-4 border-t border-slate-200 pt-4 text-sm leading-relaxed text-slate-800 whitespace-pre-line">
                  {aiAnswer}
                </div>
              )}
            </section>
          </article>

          {/* Sidebar */}
          <aside className="space-y-8 lg:col-span-4">
            <div className="lg:sticky lg:top-24 space-y-8">
              <AdSlot placementId="sidebar-unit" adConfig={adConfig} />

              {related.length > 0 && (
                <div className="rounded-sm border border-slate-200 bg-white p-5">
                  <h2 className="font-mono-tabular mb-4 border-b border-slate-200 pb-2 text-xs font-semibold tracking-wider text-[#EA580C]">
                    RELATED COVERAGE
                  </h2>
                  <div className="divide-y divide-slate-100">
                    {related.map((rel) => (
                      <ArticleCard key={rel.id} article={rel} variant="compact" />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
