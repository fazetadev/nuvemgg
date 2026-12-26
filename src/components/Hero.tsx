import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { CatalogTab, DiamondPackage, GameId } from '../types/store.ts';
import type { RouteMeta } from '../config/routes.ts';
import { getPackageLabel } from '../utils/rechargeLogic.ts';
import { useI18n } from '../i18n.tsx';
import { BannerCarousel } from './BannerCarousel.tsx';
import { GameSelector, type PlatformSelection, type SocialBrand } from './GameSelector.tsx';
import { PackagesGrid } from './PackagesGrid.tsx';
import { ServiceCatalogGrid } from './ServiceCatalog.tsx';
import { SnowCap } from './SnowCap.tsx';

interface HeroProps {
  routeMeta: RouteMeta;
  activeTab: CatalogTab;
  socialBrand: SocialBrand;
  game: GameId | 'telegram';
  selectedPackage: DiamondPackage | null;
  finalPriceCOP: number | null;
  finalPriceUSD?: number;
  onSelectGame: (selection: PlatformSelection) => void;
  onSelectPackage: (pkg: DiamondPackage) => void;
  onStartCheckout: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  routeMeta,
  activeTab,
  socialBrand,
  game,
  selectedPackage,
  finalPriceCOP,
  finalPriceUSD,
  onSelectGame,
  onSelectPackage,
  onStartCheckout,
}) => {
  const { lang, t, formatPrice } = useI18n();
  const isSocialTab = activeTab === 'social';
  const isDiscordTab = activeTab === 'discord';
  const isTelegramTab = activeTab === 'telegram';
  const titleLines = lang === 'en' ? routeMeta.heroTitleEn : routeMeta.heroTitleEs;
  const subtitle = lang === 'en' ? routeMeta.heroSubtitleEn : routeMeta.heroSubtitleEs;

  const activePlatformLabel =
    activeTab === 'social'
      ? socialBrand === 'netflix'
        ? 'Netflix'
        : socialBrand === 'capcut'
        ? 'CapCut'
        : 'Social'
      : activeTab === 'roblox'
      ? 'Roblox'
      : isTelegramTab
      ? 'Estrellas Telegram'
      : isDiscordTab
      ? 'Discord'
      : 'Free Fire';

  return (
    <section className="relative pt-2.5 sm:pt-4 pb-6 sm:pb-8">
      <div className="max-w-5xl mx-auto px-3 sm:px-6 space-y-2.5 sm:space-y-3.5">
        <h1 className="sr-only">
          {titleLines[0]} {titleLines[1]} — {subtitle}
        </h1>

        {/* Banner promocional principal */}
        <BannerCarousel />

        {/* Selección de juego compacta */}
        <GameSelector
          activeTab={activeTab}
          socialBrand={socialBrand}
          onSelectGame={onSelectGame}
        />

        {/* Catálogo interactivo de recargas */}
        <div id="recargas" className="relative liquid-glass rounded-[22px] sm:rounded-[24px] p-3 sm:p-5 space-y-2.5 sm:space-y-3.5">
            <SnowCap variant="wide" />
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-sm sm:text-base font-bold text-white">
                  {isSocialTab
                    ? t('Elige tu plan social')
                    : isDiscordTab
                    ? t('Elige tu servicio Discord')
                    : t('Elige tu recarga')}
                </h2>
                <p className="text-[11px] sm:text-xs text-slate-400">
                  {t('Selecciona un paquete para continuar')}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-semibold text-sky-300 tabular-nums shrink-0">
                  {activePlatformLabel}
                </span>
              </div>
            </div>

            <div key={`${activeTab}-${socialBrand}`}>
              {isSocialTab ? (
                <ServiceCatalogGrid
                  category="social"
                  selectedPackage={selectedPackage}
                  onSelectPackage={onSelectPackage}
                  brandFilter={socialBrand}
                />
              ) : isDiscordTab ? (
                <ServiceCatalogGrid
                  category="discord"
                  selectedPackage={selectedPackage}
                  onSelectPackage={onSelectPackage}
                />
              ) : (
                <PackagesGrid
                  game={game}
                  selectedPackage={selectedPackage}
                  onSelectPackage={onSelectPackage}
                />
              )}
            </div>

            {/* Barra resumen + botón continuar */}
            <div className="pt-2.5 border-t border-white/[0.1] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="min-w-0">
                {selectedPackage && finalPriceCOP !== null ? (
                  <div className="flex items-baseline gap-2.5 flex-wrap">
                    <span className="text-xs sm:text-sm font-bold text-white">
                      {getPackageLabel(selectedPackage, activeTab)}
                    </span>
                    <span className="font-display text-base sm:text-lg font-extrabold text-sky-300 tabular-nums whitespace-nowrap">
                      {formatPrice(finalPriceCOP, finalPriceUSD)}
                    </span>
                  </div>
                ) : (
                  <span className="text-xs text-slate-400">{t('Selecciona un paquete')}</span>
                )}
              </div>

              <button
                type="button"
                onClick={onStartCheckout}
                disabled={!selectedPackage}
                className="group min-h-[46px] px-5 py-2.5 rounded-full btn-primary-nuvem text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>{t('Continuar al pago')}</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
        </div>
      </div>
    </section>
  );
};
