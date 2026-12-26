import React, { useEffect, useRef, useState } from 'react';
import { Check, Gem, Gamepad2, Tv, Scissors, Snowflake, Send, MessageSquare } from 'lucide-react';
import type { CatalogTab } from '../types/store.ts';
import { IMAGES } from '../config/images.ts';
import { useI18n } from '../i18n.tsx';
import { SnowCap } from './SnowCap.tsx';

export type SocialBrand = 'all' | 'netflix' | 'capcut';
export type PlatformSelection = 'freefire' | 'roblox' | 'telegram' | 'discord' | 'netflix' | 'capcut';

interface GameSelectorProps {
  activeTab: CatalogTab;
  socialBrand: SocialBrand;
  onSelectGame: (selection: PlatformSelection) => void;
}

const TileImage: React.FC<{
  src: string;
  fallbackSrc?: string;
  alt: string;
  fallback: React.ReactNode;
}> = ({ src, fallbackSrc, alt, fallback }) => {
  const [attempt, setAttempt] = useState(0);
  const [usingFallbackSrc, setUsingFallbackSrc] = useState(false);
  const [failed, setFailed] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setAttempt(0);
    setUsingFallbackSrc(false);
    setFailed(false);
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [src, fallbackSrc]);

  if (failed) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#0a1428]">
        {fallback}
      </div>
    );
  }

  const baseSrc = usingFallbackSrc && fallbackSrc ? fallbackSrc : src;
  const activeSrc =
    attempt > 0 ? `${baseSrc}${baseSrc.includes('?') ? '&' : '?'}_tile_r=${attempt}` : baseSrc;

  const handleError = () => {
    if (!usingFallbackSrc && attempt === 0) {
      timerRef.current = window.setTimeout(() => setAttempt(1), 450);
      return;
    }
    if (!usingFallbackSrc && fallbackSrc && fallbackSrc !== src) {
      setUsingFallbackSrc(true);
      setAttempt(0);
      return;
    }
    if (attempt < 2) {
      timerRef.current = window.setTimeout(() => setAttempt((prev) => prev + 1), 650);
      return;
    }
    setFailed(true);
  };

  return (
    <img
      key={activeSrc}
      src={activeSrc}
      alt={alt}
      width={56}
      height={56}
      loading="eager"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={handleError}
      className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
    />
  );
};

export const GameSelector: React.FC<GameSelectorProps> = ({
  activeTab,
  socialBrand,
  onSelectGame,
}) => {
  const { t } = useI18n();
  const tablistRef = useRef<HTMLDivElement | null>(null);
  const activeKey: PlatformSelection =
    activeTab === 'social'
      ? socialBrand === 'capcut'
        ? 'capcut'
        : 'netflix'
      : activeTab === 'roblox' || activeTab === 'telegram' || activeTab === 'discord'
      ? activeTab
      : 'freefire';

  useEffect(() => {
    const container = tablistRef.current;
    if (!container || container.scrollWidth <= container.clientWidth) return;
    const el = container.querySelector<HTMLElement>(`[data-platform="${activeKey}"]`);
    if (!el) return;

    const cRect = container.getBoundingClientRect();
    const eRect = el.getBoundingClientRect();
    if (eRect.width === 0) return;

    const isClippedLeft = eRect.left < cRect.left + 8;
    const isClippedRight = eRect.right > cRect.right - 8;

    if (isClippedLeft || isClippedRight) {
      const targetLeft =
        container.scrollLeft + (eRect.left - cRect.left) - (cRect.width - eRect.width) / 2;
      container.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'auto'
          : 'smooth',
      });
    }
  }, [activeKey]);

  const items: Array<{
    id: PlatformSelection;
    label: string;
    src: string;
    fallbackSrc?: string;
    fallback: React.ReactNode;
    isActive: boolean;
  }> = [
    {
      id: 'freefire',
      label: 'Free Fire',
      src: IMAGES.freefireLogo,
      fallbackSrc: IMAGES.diamondPacks['ff-110'],
      fallback: <Gem className="w-5 h-5 text-sky-300" />,
      isActive: activeTab === 'freefire',
    },
    {
      id: 'roblox',
      label: 'Roblox',
      src: IMAGES.robloxLogo,
      fallbackSrc: IMAGES.robux,
      fallback: <Gamepad2 className="w-5 h-5 text-amber-300" />,
      isActive: activeTab === 'roblox',
    },
    {
      id: 'telegram',
      label: 'Telegram',
      src: IMAGES.telegramLogo,
      fallbackSrc: IMAGES.telegramStars,
      fallback: <Send className="w-5 h-5 text-sky-300" />,
      isActive: activeTab === 'telegram',
    },
    {
      id: 'discord',
      label: 'Discord',
      src: IMAGES.discordLogo,
      fallback: <MessageSquare className="w-5 h-5 text-indigo-300" />,
      isActive: activeTab === 'discord',
    },
    {
      id: 'netflix',
      label: 'Netflix',
      src: IMAGES.netflix,
      fallbackSrc: '/images/netflix.webp',
      fallback: <Tv className="w-5 h-5 text-rose-400" />,
      isActive: activeTab === 'social' && (socialBrand === 'netflix' || socialBrand === 'all'),
    },
    {
      id: 'capcut',
      label: 'CapCut',
      src: IMAGES.capcut,
      fallbackSrc: '/images/capcut.webp',
      fallback: <Scissors className="w-5 h-5 text-sky-300" />,
      isActive: activeTab === 'social' && (socialBrand === 'capcut' || socialBrand === 'all'),
    },
  ];

  return (
    <div className="relative liquid-glass rounded-[22px] sm:rounded-[24px] p-3 sm:px-5 sm:py-3.5 space-y-2">
      <SnowCap variant="wide" />
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-2.5">
          <h2 className="font-display text-sm sm:text-base font-bold text-white tracking-tight">
            {t('Selección de Juego')}
          </h2>
          <p className="text-[11px] sm:text-xs text-slate-400 leading-tight">
            {t('Elige la plataforma que deseas recargar')}
          </p>
        </div>
        <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold text-sky-300/90 shrink-0">
          <Snowflake className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
          <span>{t('Temporada Navideña')}</span>
        </span>
      </div>

      {/* Carrusel horizontal deslizable en móvil y 6 columnas equilibradas en PC */}
      <div className="relative">
        <div
          ref={tablistRef}
          role="tablist"
          aria-label={t('Selector de categoría')}
          className="relative flex flex-nowrap items-start gap-2.5 overflow-x-auto no-scrollbar px-1 pt-1.5 pb-0.5 sm:grid sm:grid-cols-3 lg:grid-cols-6 sm:overflow-visible sm:px-0 sm:pt-0.5 sm:pb-0 sm:gap-2.5"
        >
          {items.map((item) => (
            <button
              key={item.id}
              data-platform={item.id}
              type="button"
              role="tab"
              aria-selected={item.isActive}
              onClick={() => onSelectGame(item.id)}
              className={`group shrink-0 snap-start w-[60px] flex flex-col items-center gap-1 cursor-pointer transition-all duration-150 hover:-translate-y-0.5 active:scale-95 focus-visible:outline-none sm:w-full sm:flex-row sm:justify-start sm:gap-2.5 sm:px-2.5 sm:py-2 sm:rounded-[15px] sm:border ${
                item.isActive
                  ? 'sm:bg-sky-500/[0.16] sm:border-sky-400/75 sm:shadow-[0_6px_18px_rgba(14,165,233,0.22)]'
                  : 'sm:bg-white/[0.04] sm:border-white/[0.1] sm:hover:bg-white/[0.08] sm:hover:border-white/25'
              }`}
            >
              <div className="relative shrink-0">
                <div
                  className={`relative w-[52px] h-[52px] sm:w-9 sm:h-9 rounded-[15px] sm:rounded-[11px] overflow-hidden transition-all duration-150 ${
                    item.isActive
                      ? 'border-2 border-sky-400 shadow-[0_6px_18px_rgba(56,189,248,0.38)] sm:shadow-none bg-[#0b1730] ring-2 ring-sky-400/25 sm:ring-0'
                      : 'border border-white/[0.18] bg-[#081124] opacity-88 group-hover:opacity-100 group-hover:border-white/35 shadow-[0_4px_12px_rgba(2,6,18,0.4)] sm:shadow-none'
                  }`}
                >
                  <TileImage
                    src={item.src}
                    fallbackSrc={item.fallbackSrc}
                    alt={item.label}
                    fallback={item.fallback}
                  />

                  {/* Reflejo sutil superior estilo ícono iOS */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-1 top-0.5 h-3 rounded-t-[12px] bg-gradient-to-b from-white/25 to-transparent"
                  />
                </div>

                {item.isActive && (
                  <span
                    className="sm:hidden pointer-events-none absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-sky-400 text-slate-950 border-2 border-[#0b152a] shadow-md flex items-center justify-center"
                    aria-hidden="true"
                  >
                    <Check className="w-3 h-3 stroke-[3.5]" />
                  </span>
                )}
              </div>

              <span
                className={`text-[11px] sm:text-xs leading-tight text-center sm:text-left whitespace-nowrap transition-colors truncate ${
                  item.isActive
                    ? 'font-bold text-sky-300 sm:text-white'
                    : 'font-medium text-slate-300 group-hover:text-white'
                }`}
              >
                {item.label}
              </span>

              {item.isActive && (
                <span
                  className="hidden sm:flex ml-auto w-4 h-4 rounded-full bg-sky-400 text-slate-950 items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <Check className="w-2.5 h-2.5 stroke-[3.5]" />
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
