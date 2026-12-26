import React from 'react';
import { Check, Coins, Flame, Gift, Heart, Crown, Sparkles, Star } from 'lucide-react';
import type { DiamondPackage, GameId } from '../types/store.ts';
import {
  formatNumber,
  DIAMOND_PACKAGES as FREEFIRE,
  ROBLOX_PACKAGES as ROBLOX,
  TELEGRAM_PACKAGES as TELEGRAM,
} from '../utils/rechargeLogic.ts';
import { ProductImage } from './ProductImage.tsx';
import { useI18n } from '../i18n.tsx';

interface PackagesGridProps {
  game: GameId | 'telegram';
  selectedPackage: DiamondPackage | null;
  onSelectPackage: (pkg: DiamondPackage) => void;
}

const renderTagIcon = (tone?: DiamondPackage['tagTone']) => {
  if (tone === 'hot') return <Flame className="w-2.5 h-2.5" aria-hidden="true" />;
  if (tone === 'fav') return <Heart className="w-2.5 h-2.5" aria-hidden="true" />;
  if (tone === 'value') return <Crown className="w-2.5 h-2.5" aria-hidden="true" />;
  return <Sparkles className="w-2.5 h-2.5" aria-hidden="true" />;
};

export const PackagesGrid: React.FC<PackagesGridProps> = ({
  game,
  selectedPackage,
  onSelectPackage,
}) => {
  const { formatPrice, t } = useI18n();
  const isRoblox = game === 'roblox';
  const isTelegram = game === 'telegram';
  const packages = isRoblox ? ROBLOX : isTelegram ? TELEGRAM : FREEFIRE;

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5">
        {packages.map((pkg) => {
          const selected = selectedPackage?.id === pkg.id;
          const base = pkg.bonusDiamonds ? pkg.diamonds - pkg.bonusDiamonds : null;
          const isFeatured = Boolean(pkg.highlight);

          return (
            <button
              key={pkg.id}
              type="button"
              onClick={() => onSelectPackage(pkg)}
              aria-pressed={selected}
              className={`group winter-card-frost relative flex flex-col items-center text-center justify-between rounded-[16px] px-2.5 pt-2.5 pb-2 sm:px-2.5 sm:pt-3 sm:pb-2.5 transition-colors duration-150 cursor-pointer overflow-hidden active:scale-[0.98] ${
                selected
                  ? 'is-selected-card bg-sky-500/[0.18] border border-sky-400/90 shadow-[0_10px_26px_rgba(14,165,233,0.26),inset_0_1px_0_rgba(255,255,255,0.28)]'
                  : isFeatured
                  ? 'liquid-glass-soft border-sky-400/35 hover:border-sky-300/60 hover:bg-white/[0.07]'
                  : 'liquid-glass-soft hover:border-white/25 hover:bg-white/[0.06]'
              }`}
            >
              {/* Resplandor superior especular */}
              <div
                className="pointer-events-none absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/55 to-transparent opacity-80"
                aria-hidden="true"
              />

              {/* Check en esquina superior derecha */}
              {selected && (
                <span className="absolute top-2 right-2 z-20 w-4 h-4 rounded-full bg-sky-400 text-slate-950 flex items-center justify-center shadow-sm">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </span>
              )}

              {/* Halo radial sutil detrás de la imagen */}
              <div
                className={`pointer-events-none absolute top-5 left-1/2 -translate-x-1/2 w-16 h-16 rounded-full transition-opacity duration-150 ${
                  selected ? 'opacity-90' : isFeatured ? 'opacity-55 group-hover:opacity-80' : 'opacity-35 group-hover:opacity-70'
                }`}
                style={{
                  background:
                    isRoblox || isTelegram
                      ? 'radial-gradient(circle, rgba(250, 204, 21, 0.34) 0%, rgba(59, 130, 246, 0.12) 55%, transparent 75%)'
                      : 'radial-gradient(circle, rgba(56, 189, 248, 0.42) 0%, rgba(37, 99, 235, 0.14) 55%, transparent 75%)',
                }}
                aria-hidden="true"
              />

              {/* Etiqueta superior limpia centrada */}
              <div className="relative z-10 w-full flex items-center justify-center min-h-[16px] mb-1">
                {pkg.tag ? (
                  <span
                    className={`inline-flex items-center gap-1 text-[9px] font-bold tracking-wide ${
                      pkg.tagTone === 'hot'
                        ? 'text-sky-300'
                        : pkg.tagTone === 'value'
                        ? 'text-emerald-300'
                        : 'text-slate-300/90'
                    }`}
                  >
                    {renderTagIcon(pkg.tagTone)}
                    <span className="leading-none whitespace-nowrap">{pkg.tag}</span>
                  </span>
                ) : null}
              </div>

              {/* Imagen centrada compacta */}
              <div className="relative z-10 w-full min-h-[42px] flex items-center justify-center py-0.5">
                <div className="relative inline-flex items-center justify-center">
                  <ProductImage
                    src={pkg.image}
                    alt={
                      isRoblox
                        ? `${pkg.diamonds} Robux`
                        : isTelegram
                        ? `${pkg.diamonds} Estrellas Telegram`
                        : `${pkg.diamonds} diamantes`
                    }
                    width={isRoblox ? 34 : isTelegram ? 44 : 46}
                    height={isRoblox ? 34 : isTelegram ? 42 : 38}
                    eager
                  />
                </div>
              </div>

              {/* Cantidad y detalle centrados */}
              <div className="relative z-10 w-full mt-1 space-y-0.5">
                <div className="font-display text-base sm:text-[17px] font-extrabold text-white tabular-nums leading-tight tracking-tight">
                  {formatNumber(pkg.diamonds)}
                </div>

                {base ? (
                  <div className="inline-flex items-center justify-center gap-1 text-[10px] text-sky-200/85 tabular-nums leading-tight">
                    <Gift className="w-2.5 h-2.5 text-sky-400 shrink-0" aria-hidden="true" />
                    <span className="whitespace-nowrap">
                      {formatNumber(base)} + {formatNumber(pkg.bonusDiamonds || 0)} {t('bono')}
                    </span>
                  </div>
                ) : isTelegram ? (
                  <div className="inline-flex items-center justify-center gap-1 text-[10px] text-amber-200/90 leading-tight">
                    <Star className="w-2.5 h-2.5 text-amber-300 shrink-0" aria-hidden="true" />
                    <span className="whitespace-nowrap">{t('Estrellas Telegram')}</span>
                  </div>
                ) : isRoblox ? (
                  <div className="inline-flex items-center justify-center gap-1 text-[10px] text-amber-200/90 leading-tight">
                    <Coins className="w-2.5 h-2.5 text-amber-300 shrink-0" aria-hidden="true" />
                    <span className="whitespace-nowrap">{t('Robux +18 y -18')}</span>
                  </div>
                ) : (
                  <div className="text-[10px] text-slate-400 leading-tight">
                    {t('Recarga digital')}
                  </div>
                )}
              </div>

              {/* Bloque de precio normal limpio */}
              <div className="relative z-10 w-full mt-2 pt-2 pb-1.5 px-2 rounded-[11px] border bg-white/[0.045] border-white/[0.08]">
                <div className="font-display text-[15px] sm:text-base font-extrabold tracking-tight text-sky-200 tabular-nums whitespace-nowrap leading-none py-0.5">
                  {formatPrice(pkg.priceCOP, pkg.priceUSD)}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
