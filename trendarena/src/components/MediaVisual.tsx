import { useState } from 'react';
import { getCategoryBySlug } from '../shared/categories.ts';
import type { SectionId } from '../shared/types.ts';

interface MediaVisualProps {
  imageUrl?: string;
  alt: string;
  categorySlug: string;
  section: SectionId;
  className?: string;
  aspectClass?: string;
  priority?: boolean;
}

const ACCENT_PALETTES = {
  navy: {
    bg: 'from-[#0B1B36] via-[#13294D] to-[#1D3A68]',
    stroke: '#60A5FA',
    highlight: '#F97316',
  },
  electric: {
    bg: 'from-[#0E2448] via-[#163B7A] to-[#1D4ED8]',
    stroke: '#93C5FD',
    highlight: '#F97316',
  },
  orange: {
    bg: 'from-[#162138] via-[#27334F] to-[#46291D]',
    stroke: '#FDBA74',
    highlight: '#F97316',
  },
} as const;

export function MediaVisual({
  imageUrl,
  alt,
  categorySlug,
  section,
  className = '',
  aspectClass = 'aspect-[4/3]',
  priority = false,
}: MediaVisualProps) {
  const [failed, setFailed] = useState(false);
  const category = getCategoryBySlug(categorySlug);
  const tone = category?.accentTone ?? (section === 'sports' ? 'electric' : 'orange');
  const palette = ACCENT_PALETTES[tone];

  if (imageUrl && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#0B1B36] ${aspectClass} ${className}`}>
        <img
          src={imageUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  // Bespoke editorial graphic fallback for articles without dedicated photography
  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${palette.bg} ${aspectClass} ${className} flex items-end p-5`}
      role="img"
      aria-label={alt}
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
      >
        {section === 'sports' ? (
          <>
            <line x1="0" y1="150" x2="400" y2="150" stroke={palette.stroke} strokeWidth="1" />
            <circle cx="200" cy="150" r="56" fill="none" stroke={palette.stroke} strokeWidth="1.2" />
            <circle cx="200" cy="150" r="110" fill="none" stroke={palette.stroke} strokeWidth="0.7" strokeDasharray="4 6" />
            <rect x="24" y="24" width="352" height="252" fill="none" stroke={palette.stroke} strokeWidth="1" />
            <line x1="200" y1="24" x2="200" y2="276" stroke={palette.highlight} strokeWidth="1" />
          </>
        ) : (
          <>
            <circle cx="310" cy="95" r="90" fill="none" stroke={palette.stroke} strokeWidth="1" />
            <circle cx="310" cy="95" r="135" fill="none" stroke={palette.highlight} strokeWidth="0.8" strokeDasharray="5 7" />
            <line x1="30" y1="240" x2="370" y2="70" stroke={palette.stroke} strokeWidth="1" />
            <line x1="30" y1="265" x2="370" y2="95" stroke={palette.highlight} strokeWidth="0.7" />
          </>
        )}
      </svg>
      <div className="relative z-10 flex flex-col gap-1">
        <span className="font-mono-tabular text-[11px] font-medium tracking-wider text-white/75">
          {section === 'sports' ? 'SPORTS DESK' : 'CULTURE DESK'}
        </span>
        <span className="font-display text-2xl font-semibold leading-tight text-white">
          {category?.shortName ?? 'TrendArena'}
        </span>
      </div>
    </div>
  );
}
