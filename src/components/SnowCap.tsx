import React from 'react';

interface SnowCapProps {
  variant?: 'wide' | 'compact';
  className?: string;
}

/**
 * Borde superior decorativo con nieve acumulada estilo navideño.
 * Siempre pointer-events-none y aria-hidden para no interferir con clics ni accesibilidad.
 */
export const SnowCap: React.FC<SnowCapProps> = ({ variant = 'wide', className = '' }) => {
  if (variant === 'compact') {
    return (
      <svg
        viewBox="0 0 320 14"
        preserveAspectRatio="none"
        aria-hidden="true"
        className={`pointer-events-none select-none absolute -top-[5px] inset-x-3 h-[11px] w-[calc(100%-1.5rem)] z-20 drop-shadow-[0_2px_4px_rgba(56,189,248,0.28)] ${className}`}
      >
        <defs>
          <linearGradient id="snowGradCompact" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
            <stop offset="70%" stopColor="#e0f2fe" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.72" />
          </linearGradient>
        </defs>
        <path
          d="M6,7 C24,2 42,2 62,6 C82,9 102,3 128,5 C154,7 174,11 198,6 C222,2 248,3 274,6 C292,8 306,4 314,7 C317,8 317,11 312,11 C295,12 276,9 258,11 C238,13 216,9 194,12 C170,14 148,10 124,11 C100,12 80,14 58,11 C36,8 18,12 6,10 C2,9 2,8 6,7 Z"
          fill="url(#snowGradCompact)"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 900 18"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`pointer-events-none select-none absolute -top-[6px] inset-x-4 h-[13px] w-[calc(100%-2rem)] z-20 drop-shadow-[0_2px_6px_rgba(56,189,248,0.25)] ${className}`}
    >
      <defs>
        <linearGradient id="snowGradWide" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="68%" stopColor="#e0f2fe" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#93c5fd" stopOpacity="0.65" />
        </linearGradient>
      </defs>
      <path
        d="M8,8 C42,2 78,3 114,8 C148,13 184,4 224,6 C264,8 296,13 338,7 C382,1 426,4 468,9 C510,14 552,4 596,6 C640,8 678,13 722,7 C766,2 812,4 854,8 C872,10 886,6 894,8 C898,9 898,13 891,13 C862,14 824,11 784,14 C742,17 704,11 660,14 C614,17 572,11 528,15 C484,18 442,11 398,14 C354,17 312,11 268,14 C222,17 180,11 136,14 C94,17 52,11 12,13 C4,13 3,9 8,8 Z"
        fill="url(#snowGradWide)"
      />
    </svg>
  );
};
