import type { Article } from '../shared/types.ts';
import { getCategoryBySlug } from '../shared/categories.ts';
import { Link } from '../lib/router.tsx';

interface BreakingTickerProps {
  articles: Article[];
}

export function BreakingTicker({ articles }: BreakingTickerProps) {
  const trending = articles.filter((a) => a.trending).slice(0, 6);
  if (trending.length === 0) return null;

  const loopItems = [...trending, ...trending];

  return (
    <div
      aria-label="Trending editorial stories"
      className="border-b border-slate-200 bg-white"
    >
      <div className="mx-auto flex h-10 max-w-[1280px] items-center gap-4 px-4 sm:px-6 lg:px-8">
        <span className="font-mono-tabular shrink-0 text-[11px] font-semibold tracking-wider text-[#EA580C]">
          TRENDING
        </span>
        <span aria-hidden="true" className="h-3.5 w-px bg-slate-300 shrink-0" />
        <div className="relative flex-1 overflow-hidden">
          <div className="ticker-track items-center gap-8">
            {loopItems.map((item, idx) => {
              const cat = getCategoryBySlug(item.categorySlug);
              return (
                <Link
                  key={`${item.id}-${idx}`}
                  to={`/article/${item.slug}`}
                  className="inline-flex items-center gap-2 whitespace-nowrap text-xs font-medium text-[#0B1B36] hover:text-[#1D4ED8] transition-colors"
                >
                  <span className="text-slate-400">{cat?.shortName ?? item.section}</span>
                  <span aria-hidden="true" className="text-slate-300">
                    /
                  </span>
                  <span>{item.title}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
