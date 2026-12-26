import React, { useEffect, useRef, useState } from 'react';
import { Gem, MessageSquare, Star } from 'lucide-react';

interface ProductImageProps {
  src?: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  eager?: boolean;
}

const MAX_IMAGE_RETRIES = 2;

function buildRetryUrl(src: string, retryCount: number): string {
  if (retryCount <= 0) return src;
  const sep = src.includes('?') ? '&' : '?';
  return `${src}${sep}_img_r=${retryCount}`;
}

const RobuxCoinFallback: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-7 h-7" aria-hidden="true">
    <polygon
      points="32,4 56,18 56,46 32,60 8,46 8,18"
      fill="#fbbf24"
      stroke="#fde68a"
      strokeWidth="3"
    />
    <polygon
      points="32,10 50,20.5 50,43.5 32,54 14,43.5 14,20.5"
      fill="#d97706"
    />
    <rect x="24" y="24" width="16" height="16" rx="2" fill="#fef3c7" />
    <rect x="29" y="29" width="6" height="6" rx="1" fill="#b45309" />
  </svg>
);

export const ProductImage: React.FC<ProductImageProps> = ({
  src,
  alt,
  width,
  height,
  className = '',
  eager = false,
}) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);
  const retryTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (retryTimerRef.current !== null) {
      window.clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
    setRetryCount(0);
    setErrored(false);

    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }

    return () => {
      if (retryTimerRef.current !== null) {
        window.clearTimeout(retryTimerRef.current);
        retryTimerRef.current = null;
      }
    };
  }, [src]);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [retryCount]);

  if (!src || errored) {
    const lowerAlt = alt.toLowerCase();
    const isRobux = lowerAlt.includes('robux');
    const isTelegram = lowerAlt.includes('estrella') || lowerAlt.includes('telegram');
    const isDiscord = lowerAlt.includes('discord');
    return (
      <div
        className={`flex items-center justify-center rounded-xl border ${
          isRobux || isTelegram
            ? 'bg-gradient-to-br from-amber-900/40 to-amber-950/30 border-amber-400/30 text-amber-300'
            : isDiscord
            ? 'bg-gradient-to-br from-indigo-900/40 to-blue-950/30 border-indigo-400/30 text-indigo-300'
            : 'bg-gradient-to-br from-blue-900/40 to-sky-950/30 border-blue-400/20 text-sky-300'
        } ${className}`}
        style={{ width, height }}
        aria-label={alt}
      >
        {isRobux ? (
          <RobuxCoinFallback />
        ) : isTelegram ? (
          <Star className="w-6 h-6 fill-amber-300/30" />
        ) : isDiscord ? (
          <MessageSquare className="w-6 h-6" />
        ) : (
          <Gem className="w-6 h-6" />
        )}
      </div>
    );
  }

  const activeSrc = buildRetryUrl(src, retryCount);

  const handleError = () => {
    if (retryCount < MAX_IMAGE_RETRIES) {
      const delay = retryCount === 0 ? 400 : 1100;
      retryTimerRef.current = window.setTimeout(() => {
        setRetryCount((prev) => prev + 1);
      }, delay);
      return;
    }
    setErrored(true);
  };

  return (
    <div className="relative flex items-center justify-center" style={{ width, height }}>
      {!loaded && <div className="absolute inset-1 rounded-xl skeleton-box" aria-hidden="true" />}
      <img
        key={activeSrc}
        ref={imgRef}
        src={activeSrc}
        alt={alt}
        width={width}
        height={height}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={handleError}
        className={`relative z-10 w-full h-full object-contain transition-opacity duration-150 ${
          loaded || eager ? 'opacity-100' : 'opacity-0'
        } ${className}`}
      />
    </div>
  );
};

