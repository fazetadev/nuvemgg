import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { IMAGES } from '../config/images.ts';
import { useI18n } from '../i18n.tsx';

export const BannerCarousel: React.FC = () => {
  const { t } = useI18n();
  const slides = IMAGES.banners;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 5200);
    return () => window.clearInterval(id);
  }, [paused, slides.length]);

  const goPrev = () => setIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setIndex((prev) => (prev + 1) % slides.length);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null || slides.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 36) return;
    if (delta < 0) goNext();
    else goPrev();
  };

  return (
    <div
      className="group relative rounded-[24px] sm:rounded-[28px] overflow-hidden border border-white/[0.16] ring-1 ring-inset ring-white/10 bg-[#050d1d] shadow-[0_18px_42px_rgba(2,6,23,0.72)]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      role="region"
      aria-roledescription="carousel"
      aria-label={t('Banners promocionales')}
    >
      {/* Contenedor exacto a la proporción natural del banner activo: 100% visible, sin recortes ni bordes */}
      <div className="relative w-full overflow-hidden bg-[#050d1d]">
        {slides.map((slide, idx) => {
          const active = idx === index;
          return (
            <div
              key={slide.id}
              aria-hidden={!active}
              className={
                active
                  ? 'relative z-10 w-full opacity-100 transition-opacity duration-300 ease-out'
                  : 'absolute inset-x-0 top-0 z-0 w-full opacity-0 pointer-events-none transition-opacity duration-300 ease-out'
              }
            >
              <img
                src={slide.src}
                alt={slide.alt}
                loading={idx === 0 ? 'eager' : 'lazy'}
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-auto block select-none"
              />
            </div>
          );
        })}

        {/* Controles laterales en escritorio */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label={t('Banner anterior')}
              className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full bg-[#050a14]/80 hover:bg-blue-600/80 hover:scale-110 active:scale-95 border border-white/20 text-white items-center justify-center opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-all cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label={t('Siguiente banner')}
              className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full bg-[#050a14]/80 hover:bg-blue-600/80 hover:scale-110 active:scale-95 border border-white/20 text-white items-center justify-center opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-all cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>

            {/* Indicadores discretos (abajo-derecha en móvil para no tapar texto, centrado en PC) */}
            <div className="absolute bottom-1.5 right-2 sm:bottom-2.5 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 z-30 flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#050a14]/70 border border-white/15">
              {slides.map((slide, idx) => {
                const active = idx === index;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setIndex(idx)}
                    aria-label={t('Ver banner {n}', { n: idx + 1 })}
                    aria-current={active ? 'true' : undefined}
                    className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                      active ? 'w-4 bg-sky-400' : 'w-1.5 bg-white/45 hover:bg-white/75'
                    }`}
                  />
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
