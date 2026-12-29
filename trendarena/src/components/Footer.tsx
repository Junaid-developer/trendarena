import {
  AMERICAN_SPORTS_CATEGORIES,
  ENTERTAINMENT_CATEGORIES,
  INTERNATIONAL_SPORTS_CATEGORIES,
  LEGAL_PAGES,
} from '../shared/categories.ts';
import { Link } from '../lib/router.tsx';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#1D3A68] bg-[#0B1B36] text-slate-200">
      <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Summary */}
          <div className="lg:col-span-4">
            <Link to="/" className="font-display text-3xl font-bold tracking-tight text-white">
              Trend<span className="text-[#F97316]">Arena</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300">
              An international English-language digital media platform delivering balanced sports and entertainment journalism for readers across the USA, UK, Canada, Australia, India, Pakistan, Europe, and worldwide.
            </p>
            <div className="mt-5 flex flex-wrap gap-4 text-xs text-slate-400">
              <a href="/sitemap.xml" className="hover:text-white underline underline-offset-4">
                XML Sitemap
              </a>
              <a href="/robots.txt" className="hover:text-white underline underline-offset-4">
                Robots.txt
              </a>
              <Link to="/admin" className="hover:text-[#F97316] underline underline-offset-4">
                Editorial CMS
              </Link>
            </div>
          </div>

          {/* Sports Links */}
          <div className="lg:col-span-3">
            <p className="font-mono-tabular text-[11px] font-semibold tracking-wider text-[#F97316]">
              AMERICAN &amp; GLOBAL SPORTS
            </p>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-slate-300">
              {[...AMERICAN_SPORTS_CATEGORIES, ...INTERNATIONAL_SPORTS_CATEGORIES].map((cat) => (
                <li key={cat.slug}>
                  <Link to={`/category/${cat.slug}`} className="hover:text-white">
                    {cat.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Entertainment Links */}
          <div className="lg:col-span-3">
            <p className="font-mono-tabular text-[11px] font-semibold tracking-wider text-[#60A5FA]">
              ENTERTAINMENT
            </p>
            <ul className="mt-4 space-y-2 text-xs text-slate-300">
              {ENTERTAINMENT_CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link to={`/category/${cat.slug}`} className="hover:text-white">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company & Legal */}
          <div className="lg:col-span-2">
            <p className="font-mono-tabular text-[11px] font-semibold tracking-wider text-slate-300">
              PUBLICATION
            </p>
            <ul className="mt-4 space-y-2 text-xs text-slate-300">
              {LEGAL_PAGES.map((page) => (
                <li key={page.slug}>
                  <Link to={page.path} className="hover:text-white">
                    {page.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>© {year} TrendArena Media. Sample articles are clearly labeled for demonstration.</p>
          <p>Prepared for global SEO and future approved Adsterra &amp; Monetag integrations.</p>
        </div>
      </div>
    </footer>
  );
}
