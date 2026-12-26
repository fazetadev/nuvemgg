import React, { useEffect, useRef, useState } from 'react';
import { Award, Check, ChevronDown, MapPin } from 'lucide-react';
import { IMAGES } from '../config/images.ts';
import { COUNTRY_OPTIONS, useI18n } from '../i18n.tsx';
import type { CountryCode } from '../types/store.ts';

interface HeaderProps {
  onGoHome: () => void;
  onOpenProgram: () => void;
  isProgramActive: boolean;
}

const GARLAND_BULBS = [
  { x: 64, y: 11, color: '#ef4444', delay: '0s', duration: '2.8s' },
  { x: 184, y: 14, color: '#facc15', delay: '-0.8s', duration: '3.2s' },
  { x: 304, y: 10, color: '#38bdf8', delay: '-1.4s', duration: '2.6s' },
  { x: 424, y: 14, color: '#22c55e', delay: '-0.4s', duration: '3.0s' },
  { x: 544, y: 10, color: '#f43f5e', delay: '-1.9s', duration: '2.9s' },
  { x: 664, y: 14, color: '#fbbf24', delay: '-1.1s', duration: '3.1s' },
  { x: 784, y: 10, color: '#38bdf8', delay: '-0.3s', duration: '2.7s' },
  { x: 904, y: 14, color: '#10b981', delay: '-1.6s', duration: '2.9s' },
  { x: 1024, y: 10, color: '#ef4444', delay: '-0.7s', duration: '3.2s' },
  { x: 1144, y: 14, color: '#facc15', delay: '-2.1s', duration: '2.7s' },
  { x: 1264, y: 10, color: '#38bdf8', delay: '-1.2s', duration: '3.0s' },
  { x: 1368, y: 14, color: '#22c55e', delay: '-0.5s', duration: '2.6s' },
];

const CountryFlagIcon: React.FC<{ code: CountryCode; size?: 'sm' | 'md' }> = ({
  code,
  size = 'md',
}) => {
  const cls =
    size === 'sm'
      ? 'w-5 h-3.5 rounded-[3px] overflow-hidden shrink-0 shadow-sm ring-1 ring-white/15'
      : 'w-5 h-3.5 rounded-[3px] overflow-hidden shrink-0 shadow-sm ring-1 ring-white/20';

  if (code === 'CO') {
    return (
      <svg viewBox="0 0 24 16" className={cls} aria-hidden="true">
        <rect width="24" height="8" fill="#FCD116" />
        <rect y="8" width="24" height="4" fill="#003893" />
        <rect y="12" width="24" height="4" fill="#CE1126" />
      </svg>
    );
  }

  if (code === 'MX') {
    return (
      <svg viewBox="0 0 24 16" className={cls} aria-hidden="true">
        <rect width="8" height="16" fill="#006847" />
        <rect x="8" width="8" height="16" fill="#FFFFFF" />
        <rect x="16" width="8" height="16" fill="#CE1126" />
        <circle cx="12" cy="8" r="2.2" fill="#9A6B2F" />
        <path d="M9.6 9.8a2.8 2.8 0 0 0 4.8 0" fill="none" stroke="#1E7D32" strokeWidth="0.8" />
      </svg>
    );
  }

  return (
    <span className="w-5 h-4 flex items-center justify-center shrink-0" aria-hidden="true">
      <MapPin className="w-4 h-4 text-rose-400" />
    </span>
  );
};

export const Header: React.FC<HeaderProps> = ({
  onGoHome,
  onOpenProgram,
  isProgramActive,
}) => {
  const { lang, setLang, country, setCountry, t } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const activeOption =
    COUNTRY_OPTIONS.find((opt) => opt.code === country) || COUNTRY_OPTIONS[0];

  return (
    <header className="sticky top-0 z-40 ios-header-glass">
      <div className="max-w-5xl mx-auto px-3 sm:px-6 h-12 sm:h-14 flex items-center justify-between gap-2 sm:gap-3">
        {/* Zona 1: Marca NUVEM SHOP */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onGoHome();
          }}
          className="flex items-center gap-2 whitespace-nowrap shrink-0 min-h-[38px]"
        >
          <span className="relative inline-flex shrink-0">
            <img
              src={IMAGES.logo}
              alt="NUVEM SHOP"
              width={28}
              height={28}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-[9px] object-contain bg-white/[0.08] border border-white/20 p-0.5"
            />
          </span>

          <span className="font-display text-sm sm:text-base font-extrabold text-white tracking-tight uppercase">
            NUVEM
          </span>
        </a>

        {/* Zona 2: Selector compacto con banderas / pin y Programa */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              data-testid="country-selector-btn"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={menuOpen}
              aria-label={`${t('Seleccionar país')}: ${t(activeOption.label)}`}
              className="min-h-[36px] sm:min-h-[38px] px-2.5 sm:px-3 rounded-full border border-white/[0.16] bg-white/[0.07] hover:bg-white/[0.13] hover:border-white/30 text-slate-100 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <CountryFlagIcon code={country} />
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-300 transition-transform duration-150 ${
                  menuOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {menuOpen && (
              <div
                role="listbox"
                aria-label={t('Seleccionar país')}
                data-testid="country-selector-menu"
                className="absolute right-0 top-full mt-2 w-52 rounded-[18px] bg-[#0b162c]/95 backdrop-blur-xl border border-white/[0.16] shadow-[0_18px_40px_rgba(0,0,0,0.55)] p-1.5 z-50 space-y-1"
              >
                {COUNTRY_OPTIONS.map((opt) => {
                  const selected = opt.code === country;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      data-testid={`country-option-${opt.code}`}
                      onClick={() => {
                        setCountry(opt.code);
                        setMenuOpen(false);
                      }}
                      className={`w-full px-3 py-2.5 rounded-[12px] text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        selected
                          ? 'bg-sky-500/20 text-white border border-sky-400/40'
                          : 'text-slate-200 hover:bg-white/[0.08] border border-transparent'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5 min-w-0">
                        <CountryFlagIcon code={opt.code} size="sm" />
                        <span className="truncate">{t(opt.label)}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 shrink-0">
                        <span className="text-[10px] font-bold text-sky-300">
                          {opt.currency}
                        </span>
                        {selected && (
                          <Check className="w-3.5 h-3.5 text-sky-300 shrink-0" aria-hidden="true" />
                        )}
                      </span>
                    </button>
                  );
                })}

                <div className="pt-1.5 mt-1 border-t border-white/[0.1] px-2 pb-1 flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    {t('Idioma')}
                  </span>
                  <div className="inline-flex items-center rounded-full bg-white/[0.06] border border-white/[0.12] p-0.5">
                    {(['es', 'en'] as const).map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setLang(code)}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase cursor-pointer transition-colors ${
                          lang === code
                            ? 'bg-sky-400 text-slate-950'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {code}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <a
            href="/programa"
            onClick={(e) => {
              e.preventDefault();
              onOpenProgram();
            }}
            data-testid="header-program-btn"
            aria-current={isProgramActive ? 'page' : undefined}
            className={`inline-flex min-h-[36px] sm:min-h-[38px] px-3 sm:px-3.5 rounded-full text-[11px] sm:text-xs font-bold items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              isProgramActive
                ? 'bg-sky-500/25 border border-sky-400/60 text-white'
                : 'btn-primary-nuvem'
            }`}
          >
            <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t('Programa')}</span>
          </a>
        </div>
      </div>

      {/* Guirnalda navideña compacta y ligera con toque de pino y luces */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-x-0 top-full -mt-px h-4 overflow-hidden"
      >
        <svg
          viewBox="0 0 1408 22"
          preserveAspectRatio="xMidYMin slice"
          className="w-full h-full block"
        >
          <path
            d="M0,1 Q70,11 140,1 T280,1 T420,1 T560,1 T700,1 T840,1 T980,1 T1120,1 T1260,1 T1408,1"
            fill="none"
            stroke="rgba(34,197,94,0.45)"
            strokeWidth="2.2"
          />
          <path
            d="M0,1 Q70,11 140,1 T280,1 T420,1 T560,1 T700,1 T840,1 T980,1 T1120,1 T1260,1 T1408,1"
            fill="none"
            stroke="rgba(187,247,208,0.22)"
            strokeWidth="0.9"
          />
          {GARLAND_BULBS.map((bulb, i) => (
            <g
              key={i}
              className="xmas-bulb"
              style={
                {
                  '--bulb-delay': bulb.delay,
                  '--bulb-duration': bulb.duration,
                } as React.CSSProperties
              }
            >
              <line
                x1={bulb.x}
                y1={5}
                x2={bulb.x}
                y2={bulb.y - 2}
                stroke="rgba(148,163,184,0.5)"
                strokeWidth="1"
              />
              <circle cx={bulb.x} cy={bulb.y + 1} r="5.5" fill={bulb.color} opacity="0.28" />
              <ellipse cx={bulb.x} cy={bulb.y + 1} rx="2.6" ry="3.3" fill={bulb.color} />
              <circle cx={bulb.x - 0.6} cy={bulb.y} r="0.85" fill="#ffffff" opacity="0.9" />
            </g>
          ))}
        </svg>
      </div>
    </header>
  );
};
