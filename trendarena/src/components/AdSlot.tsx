import type { AdConfig, AdPlacementId } from '../shared/types.ts';
import { Link } from '../lib/router.tsx';

interface AdSlotProps {
  placementId: AdPlacementId;
  adConfig?: AdConfig | null;
  className?: string;
}

const SLOT_DEFAULTS: Record<AdPlacementId, { label: string; sizeHint: string; minH: string }> = {
  'header-banner': {
    label: 'Header Display Placement',
    sizeHint: '728 × 90 Responsive',
    minH: 'min-h-[76px]',
  },
  'below-featured': {
    label: 'Below Featured Banner',
    sizeHint: '970 × 250 / Native Responsive',
    minH: 'min-h-[96px]',
  },
  'between-listings': {
    label: 'In-Feed Editorial Sponsor Slot',
    sizeHint: 'Responsive Native Unit',
    minH: 'min-h-[88px]',
  },
  'article-content': {
    label: 'In-Article Display Placement',
    sizeHint: '336 × 280 Responsive',
    minH: 'min-h-[120px]',
  },
  'sidebar-unit': {
    label: 'Sidebar Display Unit',
    sizeHint: '300 × 250 / 300 × 600',
    minH: 'min-h-[220px]',
  },
  'footer-banner': {
    label: 'Pre-Footer Banner Placement',
    sizeHint: '728 × 90 Responsive',
    minH: 'min-h-[80px]',
  },
};

export function AdSlot({ placementId, adConfig, className = '' }: AdSlotProps) {
  if (adConfig && (!adConfig.globalAdsEnabled || !adConfig.slots[placementId]?.enabled)) {
    return null;
  }

  const slot = adConfig?.slots[placementId];
  const fallback = SLOT_DEFAULTS[placementId];
  const networkLabel =
    slot?.network === 'adsterra'
      ? 'Adsterra Ready'
      : slot?.network === 'monetag'
        ? 'Monetag Ready'
        : 'Adsterra / Monetag Ready';

  // Safe integration placeholder: never injects fabricated IDs or fake impressions.
  // Genuine scripts load only after publisher approval and environment/server deployment.
  return (
    <aside
      aria-label="Advertisement placement"
      data-ad-placement={placementId}
      className={`w-full ${className}`}
    >
      <div
        className={`flex w-full flex-col items-center justify-center rounded-sm border border-dashed border-slate-300 bg-white/75 px-4 py-4 text-center ${fallback.minH}`}
      >
        <p className="font-mono-tabular text-[11px] font-medium tracking-wider text-slate-500">
          ADVERTISEMENT · {networkLabel.toUpperCase()}
        </p>
        <p className="mt-1 text-xs font-medium text-slate-700">
          {slot?.label ?? fallback.label} — {slot?.dimensions ?? fallback.sizeHint}
        </p>
        <p className="mt-1 max-w-md text-[11px] leading-relaxed text-slate-500">
          {slot?.zoneIdPlaceholder
            ? `Configured reference: ${slot.zoneIdPlaceholder}. Live script loads only after network approval.`
            : 'Placeholder reserved for approved publisher scripts. '}
          {!slot?.zoneIdPlaceholder && (
            <Link to="/admin" className="text-[#1D4ED8] underline underline-offset-2 hover:text-[#EA580C]">
              Manage placements
            </Link>
          )}
        </p>
      </div>
    </aside>
  );
}
