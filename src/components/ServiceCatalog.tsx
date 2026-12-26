import React from 'react';
import { Check, Sparkles } from 'lucide-react';
import type { DiamondPackage } from '../types/store.ts';
import { DISCORD_PACKAGES, SOCIAL_PACKAGES } from '../utils/rechargeLogic.ts';
import { ProductImage } from './ProductImage.tsx';
import { useI18n } from '../i18n.tsx';

import type { SocialBrand } from './GameSelector.tsx';

interface ServiceCatalogGridProps {
  category?: 'social' | 'discord';
  selectedPackage: DiamondPackage | null;
  onSelectPackage: (pkg: DiamondPackage) => void;
  brandFilter?: SocialBrand;
}

export const ServiceCatalogGrid: React.FC<ServiceCatalogGridProps> = ({
  category = 'social',
  selectedPackage,
  onSelectPackage,
  brandFilter = 'all',
}) => {
  const { formatPrice } = useI18n();
  const isDiscord = category === 'discord';
  const plans = isDiscord
    ? DISCORD_PACKAGES
    : brandFilter === 'netflix'
    ? SOCIAL_PACKAGES.filter((p) => p.id.startsWith('netflix'))
    : brandFilter === 'capcut'
    ? SOCIAL_PACKAGES.filter((p) => p.id.startsWith('capcut'))
    : SOCIAL_PACKAGES;

  const gridClass = 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5';

  return (
    <div className={gridClass}>
      {plans.map((plan) => {
        const selected = selectedPackage?.id === plan.id;
        const isNetflix = plan.id.startsWith('netflix');

        return (
          <button
            key={plan.id}
            type="button"
            onClick={() => onSelectPackage(plan)}
            aria-pressed={selected}
            aria-label={`${plan.displayName} ${formatPrice(plan.priceCOP)}`}
            className={`group winter-card-frost relative rounded-[16px] px-2.5 pt-2.5 pb-2 sm:px-2.5 sm:pt-3 sm:pb-2.5 flex flex-col items-center text-center justify-between transition-colors duration-150 active:scale-[0.98] cursor-pointer overflow-hidden ${
              selected
                ? 'is-selected-card bg-sky-500/[0.18] border border-sky-400/90 shadow-[0_10px_26px_rgba(14,165,233,0.24),inset_0_1px_0_rgba(255,255,255,0.26)]'
                : plan.highlight
                ? 'liquid-glass-soft border-sky-400/35 hover:border-sky-300/60 hover:bg-white/[0.07]'
                : 'liquid-glass-soft hover:border-white/25 hover:bg-white/[0.06]'
            }`}
          >
            {/* Resplandor superior especular */}
            <div
              className="pointer-events-none absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/50 to-transparent opacity-75"
              aria-hidden="true"
            />

            {selected && (
              <span className="absolute top-2 right-2 z-20 w-4 h-4 rounded-full bg-sky-400 text-slate-950 flex items-center justify-center shrink-0">
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </span>
            )}

            <div
              className={`pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 w-14 h-14 rounded-full transition-opacity duration-200 ${
                selected ? 'opacity-85' : 'opacity-35 group-hover:opacity-70'
              }`}
              style={{
                background: isDiscord
                  ? 'radial-gradient(circle, rgba(99, 102, 241, 0.34) 0%, rgba(56, 189, 248, 0.12) 55%, transparent 75%)'
                  : isNetflix
                  ? 'radial-gradient(circle, rgba(239, 68, 68, 0.34) 0%, rgba(37, 99, 235, 0.1) 55%, transparent 75%)'
                  : 'radial-gradient(circle, rgba(56, 189, 248, 0.34) 0%, rgba(59, 130, 246, 0.12) 55%, transparent 75%)',
              }}
              aria-hidden="true"
            />

            <div className="relative z-10 flex items-center justify-center gap-1 min-h-[16px] mb-1">
              <span className="inline-flex items-center gap-1 text-[9px] font-bold tracking-wide text-sky-300">
                <Sparkles className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                <span className="leading-none">{plan.tag}</span>
              </span>
            </div>

            <div className="relative z-10 flex justify-center py-0.5">
              <div className="relative inline-flex">
                <ProductImage
                  src={plan.image}
                  alt={plan.displayName || plan.tag || 'Servicio'}
                  width={38}
                  height={38}
                  eager
                  className="rounded-[10px]"
                />
              </div>
            </div>

            <div className="relative z-10 mt-1 space-y-0.5 w-full">
              <div className="font-display text-xs sm:text-sm font-extrabold text-white leading-tight">
                {plan.displayName}
              </div>
              <div className="text-[10px] text-slate-300/85 leading-tight">
                {plan.incentive || plan.subtitle}
              </div>
            </div>

            <div className="relative z-10 w-full mt-2 pt-2 pb-1.5 px-2 rounded-[11px] bg-white/[0.045] border border-white/[0.08]">
              <div className="font-display text-[15px] sm:text-base font-extrabold tracking-tight text-sky-200 tabular-nums whitespace-nowrap leading-none py-0.5">
                {formatPrice(plan.priceCOP)}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};
