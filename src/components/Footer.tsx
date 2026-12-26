import React from 'react';
import { ArrowUp, Mail, ShieldCheck } from 'lucide-react';
import { IMAGES } from '../config/images.ts';
import type { CatalogTab } from '../types/store.ts';
import { getSupportMailtoLink, safeExternalHref } from '../utils/rechargeLogic.ts';
import { useI18n } from '../i18n.tsx';
import { SnowCap } from './SnowCap.tsx';

import type { SocialBrand } from './GameSelector.tsx';

interface FooterProps {
  onSelectTab: (tab: CatalogTab, socialBrand?: SocialBrand) => void;
  onOpenProgram: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onSelectTab, onOpenProgram }) => {
  const { t } = useI18n();

  const handleRouteClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    tab: CatalogTab,
    brand?: SocialBrand
  ) => {
    e.preventDefault();
    onSelectTab(tab, brand);
    window.setTimeout(() => {
      document.getElementById('recargas')?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'start',
      });
    }, 50);
  };

  const handleScrollTop = () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  };

  return (
    <footer className="relative border-t border-blue-400/15 bg-[#030710]/95 text-slate-300 pb-24 sm:pb-8">
      <SnowCap variant="wide" />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-7 sm:py-8 grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2.5">
            <span className="relative inline-flex shrink-0">
              <img
                src={IMAGES.logo}
                alt="NUVEM SHOP"
                width={32}
                height={32}
                loading="lazy"
                className="w-8 h-8 rounded-lg object-contain bg-blue-500/10 border border-blue-400/25 p-0.5"
              />
            </span>
            <span className="font-display text-base font-extrabold text-white uppercase tracking-tight">
              NUVEM
            </span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            {t('Recargas digitales rápidas y sin contraseñas para Colombia, México y todo LATAM.')}
          </p>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-sky-300/90">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
              <span>Nequi · Bancolombia · Binance Pay (USDT / Cripto)</span>
            </span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="inline-flex items-center gap-1 text-emerald-300/90">
              <span className="apple-emoji text-xs" aria-hidden="true">🎄</span>
              <span>{t('Temporada Navideña')}</span>
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="font-display text-xs font-bold uppercase tracking-wider text-white">
            {t('Tienda')}
          </div>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
            <li>
              <a
                href="/diamantes-free-fire"
                onClick={(e) => handleRouteClick(e, 'freefire')}
                className="text-slate-400 hover:text-cyan-300 transition-colors"
              >
                Diamantes Free Fire
              </a>
            </li>
            <li>
              <a
                href="/robux-roblox"
                onClick={(e) => handleRouteClick(e, 'roblox')}
                className="text-slate-400 hover:text-cyan-300 transition-colors"
              >
                Robux Roblox
              </a>
            </li>
            <li>
              <a
                href="/telegram"
                onClick={(e) => handleRouteClick(e, 'telegram')}
                className="text-slate-400 hover:text-cyan-300 transition-colors"
              >
                Estrellas Telegram
              </a>
            </li>
            <li>
              <a
                href="/discord"
                onClick={(e) => handleRouteClick(e, 'discord')}
                className="text-slate-400 hover:text-cyan-300 transition-colors"
              >
                Discord
              </a>
            </li>
            <li>
              <a
                href="/netflix"
                onClick={(e) => handleRouteClick(e, 'social', 'netflix')}
                className="text-slate-400 hover:text-cyan-300 transition-colors"
              >
                Netflix
              </a>
            </li>
            <li>
              <a
                href="/capcut"
                onClick={(e) => handleRouteClick(e, 'social', 'capcut')}
                className="text-slate-400 hover:text-cyan-300 transition-colors"
              >
                CapCut
              </a>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <div className="font-display text-xs font-bold uppercase tracking-wider text-white">
            {t('¿Necesitas ayuda?')}
          </div>
          <p className="text-xs text-slate-400">
            {t('Atención directa por WhatsApp y correo electrónico todos los días.')}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={safeExternalHref(getSupportMailtoLink('Soporte Nuvem Shop'))}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-blue-500/15 border border-sky-400/35 text-sky-200 hover:bg-blue-500/25 text-[11px] font-bold transition-colors"
            >
              <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t('Correo de soporte')}</span>
            </a>
            <a
              href="/programa"
              onClick={(e) => {
                e.preventDefault();
                onOpenProgram();
              }}
              className="text-[11px] font-semibold text-slate-300 hover:text-sky-300 transition-colors cursor-pointer"
            >
              {t('Programa')}
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 px-4 sm:px-6 max-w-5xl mx-auto space-y-2 text-[11px] text-slate-400">
        <p>
          {t('Nuvem Shop es una tienda independiente y no pertenece a Garena Free Fire, Roblox, Telegram, Discord, Netflix ni CapCut.')}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2 text-slate-500">
          <span>© {new Date().getFullYear()} NUVEM SHOP. {t('Todos los derechos reservados.')}</span>
          <div className="flex items-center gap-3">
            <span>https://nuvemgg.shop</span>
            <button
              type="button"
              onClick={handleScrollTop}
              className="btn-interactive inline-flex items-center gap-1 text-[11px] font-semibold text-sky-300 hover:text-sky-200 cursor-pointer"
            >
              <ArrowUp className="w-3 h-3" aria-hidden="true" />
              <span>{t('Volver arriba')}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
