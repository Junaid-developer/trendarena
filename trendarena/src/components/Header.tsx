import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Menu, Search, X } from 'lucide-react';
import {
  AMERICAN_SPORTS_CATEGORIES,
  ENTERTAINMENT_CATEGORIES,
  INTERNATIONAL_SPORTS_CATEGORIES,
} from '../shared/categories.ts';
import { Link, useRouter } from '../lib/router.tsx';

export function Header() {
  const { pathname, navigate } = useRouter();
  const [openMenu, setOpenMenu] = useState<'sports' | 'entertainment' | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
        setSearchOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      navigate('/search');
      return;
    }
    navigate(`/search?q=${encodeURIComponent(q)}`);
    setSearchOpen(false);
    setMobileOpen(false);
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-[#1D3A68]/60 bg-[#0B1B36] text-white"
    >
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          to="/"
          className="font-display text-2xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
        >
          Trend<span className="text-[#F97316]">Arena</span>
        </Link>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7 text-sm font-medium">
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === 'sports' ? null : 'sports'))}
              aria-expanded={openMenu === 'sports'}
              className={`inline-flex items-center gap-1 py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                pathname === '/sports' || openMenu === 'sports'
                  ? 'text-[#F97316]'
                  : 'text-slate-100 hover:text-[#F97316]'
              }`}
            >
              Sports
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === 'entertainment' ? null : 'entertainment'))}
              aria-expanded={openMenu === 'entertainment'}
              className={`inline-flex items-center gap-1 py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                pathname === '/entertainment' || openMenu === 'entertainment'
                  ? 'text-[#F97316]'
                  : 'text-slate-100 hover:text-[#F97316]'
              }`}
            >
              Entertainment
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <Link
            to="/search"
            className={`py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#F97316] ${
              pathname === '/search' ? 'text-[#F97316]' : 'text-slate-100'
            }`}
          >
            Search
          </Link>

          <Link
            to="/about"
            className={`py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#F97316] ${
              pathname === '/about' ? 'text-[#F97316]' : 'text-slate-100'
            }`}
          >
            About
          </Link>

          <button
            type="button"
            onClick={() => setSearchOpen((s) => !s)}
            aria-label="Toggle quick search"
            className="inline-flex h-9 w-9 items-center justify-center rounded text-slate-200 hover:bg-white/10 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/admin"
            className="hidden sm:inline-flex items-center rounded bg-[#F97316] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#EA580C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Admin CMS
          </Link>
          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((o) => !o)}
            className="inline-flex h-10 w-10 items-center justify-center rounded text-white hover:bg-white/10 md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Quick Search Bar */}
      {searchOpen && (
        <div className="border-t border-white/10 bg-[#060F1F]">
          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto flex max-w-[1280px] items-center gap-3 px-4 py-3 sm:px-6 lg:px-8"
          >
            <Search className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search NFL, Cricket, Formula 1, Hollywood, Movies, Music..."
              autoFocus
              className="w-full bg-transparent text-sm text-white placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded bg-[#2563EB] px-4 py-1.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:bg-[#1D4ED8] cursor-pointer"
            >
              Find Articles
            </button>
          </form>
        </div>
      )}

      {/* Desktop Mega-Menu Dropdowns */}
      {openMenu === 'sports' && (
        <div className="hidden md:block border-t border-white/10 bg-white text-[#0B1B36] shadow-xl">
          <div className="mx-auto grid max-w-[1280px] grid-cols-12 gap-8 px-6 py-7 lg:px-8">
            <div className="col-span-3 flex flex-col justify-between border-r border-slate-200 pr-6">
              <div>
                <p className="font-mono-tabular text-[11px] font-medium tracking-wider text-slate-500">
                  SPORTS DESK
                </p>
                <h3 className="font-display mt-2 text-2xl font-semibold text-[#0B1B36]">
                  Global Athletics Coverage
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  Match previews, schedules, profiles, and tactical essays spanning North American and worldwide leagues.
                </p>
              </div>
              <Link
                to="/sports"
                className="mt-4 inline-flex items-center text-xs font-semibold text-[#1D4ED8] hover:text-[#EA580C]"
              >
                Open Sports Homepage →
              </Link>
            </div>
            <div className="col-span-4">
              <p className="font-mono-tabular mb-3 text-[11px] font-semibold tracking-wider text-[#EA580C]">
                AMERICAN SPORTS
              </p>
              <ul className="grid grid-cols-1 gap-2">
                {AMERICAN_SPORTS_CATEGORIES.map((cat) => (
                  <li key={cat.slug}>
                    <Link
                      to={`/category/${cat.slug}`}
                      className="block py-1 text-sm font-medium text-[#0B1B36] hover:text-[#1D4ED8]"
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="col-span-5">
              <p className="font-mono-tabular mb-3 text-[11px] font-semibold tracking-wider text-[#1D4ED8]">
                INTERNATIONAL SPORTS
              </p>
              <ul className="grid grid-cols-2 gap-x-6 gap-y-2">
                {INTERNATIONAL_SPORTS_CATEGORIES.map((cat) => (
                  <li key={cat.slug}>
                    <Link
                      to={`/category/${cat.slug}`}
                      className="block py-1 text-sm font-medium text-[#0B1B36] hover:text-[#1D4ED8]"
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {openMenu === 'entertainment' && (
        <div className="hidden md:block border-t border-white/10 bg-white text-[#0B1B36] shadow-xl">
          <div className="mx-auto grid max-w-[1280px] grid-cols-12 gap-8 px-6 py-7 lg:px-8">
            <div className="col-span-4 flex flex-col justify-between border-r border-slate-200 pr-6">
              <div>
                <p className="font-mono-tabular text-[11px] font-medium tracking-wider text-slate-500">
                  ENTERTAINMENT DESK
                </p>
                <h3 className="font-display mt-2 text-2xl font-semibold text-[#0B1B36]">
                  Cinema, Music &amp; Culture
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  Verified studio updates, festival premieres, streaming guides, touring coverage, and long-form conversations.
                </p>
              </div>
              <Link
                to="/entertainment"
                className="mt-4 inline-flex items-center text-xs font-semibold text-[#1D4ED8] hover:text-[#EA580C]"
              >
                Open Entertainment Homepage →
              </Link>
            </div>
            <div className="col-span-8">
              <p className="font-mono-tabular mb-3 text-[11px] font-semibold tracking-wider text-[#EA580C]">
                ALL ENTERTAINMENT SECTIONS
              </p>
              <ul className="grid grid-cols-2 gap-x-8 gap-y-2.5">
                {ENTERTAINMENT_CATEGORIES.map((cat) => (
                  <li key={cat.slug}>
                    <Link
                      to={`/category/${cat.slug}`}
                      className="block py-1 text-sm font-medium text-[#0B1B36] hover:text-[#1D4ED8]"
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="max-h-[78vh] overflow-y-auto border-t border-white/10 bg-[#060F1F] px-4 py-5 md:hidden">
          <form onSubmit={handleSearchSubmit} className="mb-5 flex gap-2">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles..."
              className="w-full rounded border border-white/15 bg-[#0B1B36] px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:border-[#F97316] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0"
            >
              Go
            </button>
          </form>

          <div className="space-y-5 text-sm">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono-tabular text-[11px] tracking-wider text-[#F97316]">SPORTS</span>
                <Link to="/sports" className="text-xs text-slate-300 underline">
                  All Sports
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[...AMERICAN_SPORTS_CATEGORIES, ...INTERNATIONAL_SPORTS_CATEGORIES].map((cat) => (
                  <Link
                    key={cat.slug}
                    to={`/category/${cat.slug}`}
                    className="py-1.5 text-slate-200 hover:text-white"
                  >
                    {cat.shortName}
                  </Link>
                ))}
              </div>
            </div>

            <div className="border-t border-white/10 pt-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono-tabular text-[11px] tracking-wider text-[#60A5FA]">ENTERTAINMENT</span>
                <Link to="/entertainment" className="text-xs text-slate-300 underline">
                  All Culture
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {ENTERTAINMENT_CATEGORIES.map((cat) => (
                  <Link
                    key={cat.slug}
                    to={`/category/${cat.slug}`}
                    className="py-1.5 text-slate-200 hover:text-white"
                  >
                    {cat.shortName}
                  </Link>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 border-t border-white/10 pt-4">
              <Link to="/about" className="text-slate-300 hover:text-white">
                About
              </Link>
              <Link to="/contact" className="text-slate-300 hover:text-white">
                Contact
              </Link>
              <Link
                to="/admin"
                className="ml-auto rounded bg-[#F97316] px-4 py-2 text-xs font-semibold text-white"
              >
                Admin CMS
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
