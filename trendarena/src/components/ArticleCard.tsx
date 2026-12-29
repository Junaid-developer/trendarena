import type { Article } from '../shared/types.ts';
import { FORMAT_LABELS, getCategoryBySlug } from '../shared/categories.ts';
import { formatEditorialDate } from '../lib/format.ts';
import { Link } from '../lib/router.tsx';
import { MediaVisual } from './MediaVisual.tsx';

interface ArticleCardProps {
  article: Article;
  variant?: 'standard' | 'horizontal' | 'compact' | 'lead';
  priority?: boolean;
}

export function ArticleCard({
  article,
  variant = 'standard',
  priority = false,
}: ArticleCardProps) {
  const category = getCategoryBySlug(article.categorySlug);
  const categoryLabel = category?.shortName ?? article.categorySlug;
  const formatLabel = FORMAT_LABELS[article.format] ?? 'Article';

  if (variant === 'lead') {
    return (
      <article className="group flex h-full flex-col overflow-hidden rounded-sm bg-[#0B1B36] text-white">
        <Link to={`/article/${article.slug}`} className="relative block flex-1 overflow-hidden">
          <MediaVisual
            imageUrl={article.imageUrl}
            alt={article.imageAlt}
            categorySlug={article.categorySlug}
            section={article.section}
            aspectClass="aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[420px]"
            priority={priority}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060F1F]/95 via-[#060F1F]/55 to-transparent"
          />
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-200">
              <span className="font-semibold text-[#F97316]">{categoryLabel}</span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span>{formatLabel}</span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="font-mono-tabular">{formatEditorialDate(article.publishedAt)}</span>
              {article.isSample && (
                <>
                  <span aria-hidden="true" className="text-slate-400">·</span>
                  <span className="text-slate-300">Sample Content</span>
                </>
              )}
            </div>
            <h1 className="font-display headline-balance mt-3 max-w-3xl text-3xl font-semibold leading-tight text-white transition-colors group-hover:text-orange-200 sm:text-4xl lg:text-[2.65rem]">
              {article.title}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base line-clamp-2">
              {article.excerpt}
            </p>
            <p className="mt-4 text-xs text-slate-300">
              By {article.author}
              <span aria-hidden="true" className="mx-2 text-slate-500">·</span>
              {article.readTimeMinutes} min read
            </p>
          </div>
        </Link>
      </article>
    );
  }

  if (variant === 'horizontal') {
    return (
      <article className="group border-b border-slate-200 py-5 first:pt-0 last:border-b-0">
        <Link to={`/article/${article.slug}`} className="grid grid-cols-12 items-start gap-4">
          <div className="col-span-5 sm:col-span-4 overflow-hidden rounded-sm">
            <MediaVisual
              imageUrl={article.imageUrl}
              alt={article.imageAlt}
              categorySlug={article.categorySlug}
              section={article.section}
              aspectClass="aspect-[4/3]"
            />
          </div>
          <div className="col-span-7 sm:col-span-8 flex flex-col">
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
              <span className="font-semibold text-[#1D4ED8]">{categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{formatLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">{formatEditorialDate(article.publishedAt)}</span>
            </div>
            <h3 className="font-display headline-balance mt-1.5 text-lg font-semibold leading-snug text-[#0B1B36] transition-colors group-hover:text-[#1D4ED8]">
              {article.title}
            </h3>
            <p className="mt-1.5 hidden text-sm leading-relaxed text-slate-600 sm:line-clamp-2">
              {article.excerpt}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              {article.readTimeMinutes} min read
              {article.isSample && (
                <>
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span>Sample</span>
                </>
              )}
            </p>
          </div>
        </Link>
      </article>
    );
  }

  if (variant === 'compact') {
    return (
      <article className="group border-b border-slate-200 py-3.5 first:pt-0 last:border-b-0">
        <Link to={`/article/${article.slug}`} className="block">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span className={`font-semibold ${article.section === 'entertainment' ? 'text-[#EA580C]' : 'text-[#1D4ED8]'}`}>
              {categoryLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{formatEditorialDate(article.publishedAt)}</span>
          </div>
          <h3 className="font-display mt-1 text-[16px] font-semibold leading-snug text-[#0B1B36] transition-colors group-hover:text-[#1D4ED8]">
            {article.title}
          </h3>
        </Link>
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-sm border border-slate-200 bg-white transition-colors hover:border-slate-300">
      <Link to={`/article/${article.slug}`} className="block overflow-hidden">
        <MediaVisual
          imageUrl={article.imageUrl}
          alt={article.imageAlt}
          categorySlug={article.categorySlug}
          section={article.section}
          aspectClass="aspect-[4/3]"
        />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
          <Link
            to={`/category/${article.categorySlug}`}
            className={`font-semibold hover:underline ${
              article.section === 'entertainment' ? 'text-[#EA580C]' : 'text-[#1D4ED8]'
            }`}
          >
            {categoryLabel}
          </Link>
          <span aria-hidden="true">·</span>
          <span>{formatLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">{formatEditorialDate(article.publishedAt)}</span>
        </div>
        <h3 className="font-display headline-balance mt-2 text-xl font-semibold leading-snug text-[#0B1B36] transition-colors group-hover:text-[#1D4ED8]">
          <Link to={`/article/${article.slug}`}>{article.title}</Link>
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 line-clamp-2">
          {article.excerpt}
        </p>
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span>{article.readTimeMinutes} min read</span>
          {article.isSample && <span>Sample Editorial</span>}
        </div>
      </div>
    </article>
  );
}
