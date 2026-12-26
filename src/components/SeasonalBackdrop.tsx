import React from 'react';

const SNOWFLAKES = [
  { left: '4%', size: 3.5, duration: '14s', delay: '-2s', drift: '16px', opacity: 0.48 },
  { left: '11%', size: 2.5, duration: '17s', delay: '-8s', drift: '-12px', opacity: 0.36 },
  { left: '19%', size: 3, duration: '16s', delay: '-7s', drift: '-14px', opacity: 0.38 },
  { left: '26%', size: 4.5, duration: '13.5s', delay: '-1s', drift: '18px', opacity: 0.46 },
  { left: '33%', size: 4, duration: '15s', delay: '-4s', drift: '18px', opacity: 0.48 },
  { left: '41%', size: 2.5, duration: '18.5s', delay: '-11s', drift: '-16px', opacity: 0.34 },
  { left: '49%', size: 3.5, duration: '15.5s', delay: '-6s', drift: '14px', opacity: 0.42 },
  { left: '57%', size: 3, duration: '17.5s', delay: '-9s', drift: '-14px', opacity: 0.36 },
  { left: '64%', size: 4, duration: '14.5s', delay: '-5s', drift: '16px', opacity: 0.45 },
  { left: '72%', size: 3, duration: '16.5s', delay: '-9s', drift: '-15px', opacity: 0.36 },
  { left: '80%', size: 4.5, duration: '13s', delay: '-3s', drift: '20px', opacity: 0.48 },
  { left: '88%', size: 3, duration: '16s', delay: '-12s', drift: '-12px', opacity: 0.38 },
  { left: '95%', size: 3.5, duration: '15s', delay: '-6s', drift: '-14px', opacity: 0.42 },
];

const SNOW_CRYSTALS = [
  { left: '8%', size: 13, duration: '18s', delay: '-3s', drift: '22px', opacity: 0.42 },
  { left: '22%', size: 10, duration: '21s', delay: '-11s', drift: '-18px', opacity: 0.34 },
  { left: '38%', size: 12, duration: '19s', delay: '-6s', drift: '20px', opacity: 0.38 },
  { left: '54%', size: 14, duration: '17s', delay: '-14s', drift: '-22px', opacity: 0.4 },
  { left: '70%', size: 11, duration: '20s', delay: '-5s', drift: '18px', opacity: 0.35 },
  { left: '84%', size: 13, duration: '18.5s', delay: '-9s', drift: '-20px', opacity: 0.44 },
  { left: '93%', size: 10, duration: '22s', delay: '-15s', drift: '16px', opacity: 0.32 },
];

const SKY_STARS = [
  { left: '7%', top: '12%', size: 2, duration: '3.2s', delay: '-0.5s' },
  { left: '15%', top: '24%', size: 2.5, duration: '4.1s', delay: '-1.8s' },
  { left: '24%', top: '9%', size: 2, duration: '3.6s', delay: '-2.4s' },
  { left: '35%', top: '18%', size: 3, duration: '4.5s', delay: '-0.9s' },
  { left: '46%', top: '11%', size: 2, duration: '3.4s', delay: '-2.1s' },
  { left: '58%', top: '22%', size: 2.5, duration: '4.2s', delay: '-1.1s' },
  { left: '68%', top: '8%', size: 2, duration: '3.9s', delay: '-2.9s' },
  { left: '77%', top: '19%', size: 3, duration: '4.0s', delay: '-0.4s' },
  { left: '86%', top: '14%', size: 2, duration: '3.5s', delay: '-1.5s' },
  { left: '92%', top: '26%', size: 2.5, duration: '4.4s', delay: '-2.6s' },
  { left: '12%', top: '38%', size: 2, duration: '3.7s', delay: '-1.3s' },
  { left: '89%', top: '42%', size: 2, duration: '4.0s', delay: '-2.0s' },
];

const FOREST_LIGHTS = [
  { cx: 88, cy: 138, color: '#facc15', delay: '0s' },
  { cx: 146, cy: 148, color: '#ef4444', delay: '-0.9s' },
  { cx: 222, cy: 132, color: '#38bdf8', delay: '-1.7s' },
  { cx: 294, cy: 158, color: '#22c55e', delay: '-0.4s' },
  { cx: 374, cy: 134, color: '#facc15', delay: '-2.1s' },
  { cx: 462, cy: 162, color: '#ef4444', delay: '-1.2s' },
  { cx: 548, cy: 146, color: '#38bdf8', delay: '-0.6s' },
  { cx: 642, cy: 164, color: '#facc15', delay: '-1.9s' },
  { cx: 740, cy: 148, color: '#ef4444', delay: '-0.3s' },
  { cx: 836, cy: 132, color: '#22c55e', delay: '-1.4s' },
  { cx: 930, cy: 156, color: '#facc15', delay: '-2.3s' },
  { cx: 1026, cy: 136, color: '#38bdf8', delay: '-0.8s' },
  { cx: 1120, cy: 156, color: '#ef4444', delay: '-1.6s' },
  { cx: 1212, cy: 126, color: '#facc15', delay: '-0.5s' },
  { cx: 1304, cy: 148, color: '#22c55e', delay: '-2.0s' },
  { cx: 1396, cy: 142, color: '#ef4444', delay: '-1.1s' },
];

export const SeasonalBackdrop: React.FC = () => {
  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      style={{ contain: 'strict' }}
      aria-hidden="true"
    >
      {/* Resplandor invernal / aurora boreal azul + sutil calidez navideña en bordes */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(85% 52% at 50% -6%, rgba(37, 99, 235, 0.30) 0%, rgba(56, 189, 248, 0.11) 42%, rgba(16, 185, 129, 0.04) 68%, transparent 100%), radial-gradient(45% 32% at 10% 95%, rgba(16, 185, 129, 0.08) 0%, transparent 72%), radial-gradient(45% 32% at 90% 95%, rgba(239, 68, 68, 0.07) 0%, transparent 72%)',
        }}
      />

      {/* Estrellas invernales parpadeando en el cielo */}
      {SKY_STARS.map((star, idx) => (
        <span
          key={idx}
          className="xmas-star absolute rounded-full bg-sky-100"
          style={
            {
              left: star.left,
              top: star.top,
              width: `${star.size}px`,
              height: `${star.size}px`,
              '--star-duration': star.duration,
              '--star-delay': star.delay,
              '--star-min': '0.2',
              '--star-max': '0.85',
            } as React.CSSProperties
          }
        />
      ))}

      {/* Estrella polar navideña sutil arriba a la derecha */}
      <svg
        viewBox="0 0 64 64"
        className="xmas-star hidden sm:block absolute top-20 right-[8%] w-9 h-9 opacity-60"
        style={{ '--star-duration': '4.6s', '--star-min': '0.45', '--star-max': '0.88' } as React.CSSProperties}
      >
        <path
          d="M32 6 L35.5 27.5 L56 32 L35.5 36.5 L32 58 L28.5 36.5 L8 32 L28.5 27.5 Z"
          fill="#e0f2fe"
          opacity="0.85"
        />
        <circle cx="32" cy="32" r="4" fill="#fef08a" />
      </svg>

      {/* Ramas de pino navideño con esferas colgantes en las esquinas superiores (detrás del contenido) */}
      <svg
        viewBox="0 0 260 180"
        className="hidden md:block absolute top-12 left-0 w-44 lg:w-56 h-auto opacity-75"
      >
        {/* Rama de pino */}
        <path
          d="M-8,12 C48,18 98,32 152,58 C110,50 62,40 -8,38 Z"
          fill="#0f3d2e"
        />
        <path
          d="M-4,4 C54,8 124,20 188,44 C132,36 74,26 -4,24 Z"
          fill="#14532d"
        />
        <path
          d="M12,18 L34,48 M38,16 L62,48 M68,20 L92,50 M96,26 L118,54 M124,33 L144,58"
          stroke="#166534"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Bayas navideñas */}
        <circle cx="48" cy="24" r="3.5" fill="#ef4444" />
        <circle cx="56" cy="28" r="3" fill="#dc2626" />
        <circle cx="112" cy="34" r="3" fill="#ef4444" />

        {/* Esfera dorada colgante */}
        <g className="xmas-ornament-sway" style={{ '--sway-duration': '5.8s' } as React.CSSProperties}>
          <line x1="64" y1="30" x2="64" y2="74" stroke="#94a3b8" strokeWidth="1.2" opacity="0.7" />
          <rect x="60" y="72" width="8" height="4" rx="1" fill="#eab308" />
          <circle cx="64" cy="88" r="13" fill="#f59e0b" />
          <circle cx="60" cy="83" r="4" fill="#fef3c7" opacity="0.65" />
        </g>

        {/* Esfera roja colgante */}
        <g className="xmas-ornament-sway" style={{ '--sway-duration': '6.4s', '--sway-delay': '-1.6s' } as React.CSSProperties}>
          <line x1="126" y1="44" x2="126" y2="96" stroke="#94a3b8" strokeWidth="1.2" opacity="0.7" />
          <rect x="122" y="94" width="8" height="4" rx="1" fill="#eab308" />
          <circle cx="126" cy="112" r="15" fill="#dc2626" />
          <circle cx="121" cy="106" r="4.5" fill="#fecaca" opacity="0.6" />
        </g>
      </svg>

      <svg
        viewBox="0 0 260 180"
        className="hidden md:block absolute top-12 right-0 w-44 lg:w-56 h-auto opacity-75 -scale-x-100"
      >
        <path
          d="M-8,12 C48,18 98,32 152,58 C110,50 62,40 -8,38 Z"
          fill="#0f3d2e"
        />
        <path
          d="M-4,4 C54,8 124,20 188,44 C132,36 74,26 -4,24 Z"
          fill="#14532d"
        />
        <path
          d="M12,18 L34,48 M38,16 L62,48 M68,20 L92,50 M96,26 L118,54 M124,33 L144,58"
          stroke="#166534"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="52" cy="24" r="3.5" fill="#ef4444" />
        <circle cx="108" cy="34" r="3" fill="#ef4444" />

        {/* Esfera azul hielo */}
        <g className="xmas-ornament-sway" style={{ '--sway-duration': '6.1s', '--sway-delay': '-0.9s' } as React.CSSProperties}>
          <line x1="66" y1="30" x2="66" y2="76" stroke="#94a3b8" strokeWidth="1.2" opacity="0.7" />
          <rect x="62" y="74" width="8" height="4" rx="1" fill="#eab308" />
          <circle cx="66" cy="90" r="13" fill="#0284c7" />
          <circle cx="61" cy="84" r="4" fill="#e0f2fe" opacity="0.7" />
        </g>

        {/* Esfera dorada */}
        <g className="xmas-ornament-sway" style={{ '--sway-duration': '5.4s', '--sway-delay': '-2.2s' } as React.CSSProperties}>
          <line x1="128" y1="44" x2="128" y2="94" stroke="#94a3b8" strokeWidth="1.2" opacity="0.7" />
          <rect x="124" y="92" width="8" height="4" rx="1" fill="#eab308" />
          <circle cx="128" cy="109" r="14" fill="#eab308" />
          <circle cx="123" cy="103" r="4" fill="#fef9c3" opacity="0.7" />
        </g>
      </svg>

      {/* Silueta invernal de pinos nevados con luces navideñas y colinas de nieve al fondo */}
      <svg
        viewBox="0 0 1440 240"
        preserveAspectRatio="none"
        className="absolute bottom-0 inset-x-0 w-full h-40 sm:h-56 opacity-[0.42]"
      >
        <defs>
          <linearGradient id="winterForestBackGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e3a8a" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#030710" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="winterForestFrontGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#064e3b" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#030710" stopOpacity="0.98" />
          </linearGradient>
          <linearGradient id="snowHillGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#050a14" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        {/* Capa trasera de pinos azules */}
        <path
          d="M0,240 L0,165 L40,104 L76,154 L118,86 L156,148 L200,98 L244,160 L292,102 L340,156 L388,92 L438,158 L488,108 L536,166 L588,96 L640,154 L692,110 L744,166 L796,98 L848,156 L902,106 L952,162 L1006,94 L1058,154 L1112,104 L1164,160 L1218,88 L1272,152 L1326,102 L1380,158 L1440,108 L1440,240 Z"
          fill="url(#winterForestBackGrad)"
        />

        {/* Capa delantera de pinos navideños */}
        <path
          d="M0,240 L0,188 L32,144 L56,174 L88,112 L120,170 L148,136 L184,182 L220,122 L256,178 L292,148 L330,190 L374,126 L416,184 L460,152 L502,194 L548,138 L592,188 L640,158 L690,196 L740,142 L788,190 L836,124 L884,182 L930,148 L978,192 L1026,130 L1074,184 L1120,150 L1166,190 L1212,118 L1258,178 L1304,140 L1352,184 L1398,134 L1440,178 L1440,240 Z"
          fill="url(#winterForestFrontGrad)"
        />

        {/* Colinas suaves de nieve en la base */}
        <path
          d="M0,214 Q260,188 540,210 T1080,206 T1440,212 L1440,240 L0,240 Z"
          fill="url(#snowHillGrad)"
        />

        {/* Luces navideñas titilando entre los pinos */}
        {FOREST_LIGHTS.map((light, idx) => (
          <g
            key={idx}
            className="xmas-bulb"
            style={{ '--bulb-delay': light.delay, '--bulb-duration': '3.2s' } as React.CSSProperties}
          >
            <circle cx={light.cx} cy={light.cy} r="5.5" fill={light.color} opacity="0.22" />
            <circle cx={light.cx} cy={light.cy} r="2.1" fill={light.color} opacity="0.9" />
          </g>
        ))}
      </svg>

      {/* Copos de nieve suaves */}
      {SNOWFLAKES.map((flake, i) => (
        <span
          key={`dot-${i}`}
          className="snowflake-particle"
          style={
            {
              left: flake.left,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              '--snow-duration': flake.duration,
              '--snow-delay': flake.delay,
              '--snow-drift': flake.drift,
              '--snow-opacity': flake.opacity,
            } as React.CSSProperties
          }
        />
      ))}

      {/* Cristales de nieve de 6 puntas */}
      {SNOW_CRYSTALS.map((crystal, i) => (
        <svg
          key={`crystal-${i}`}
          viewBox="0 0 24 24"
          className="snowflake-crystal"
          style={
            {
              left: crystal.left,
              width: `${crystal.size}px`,
              height: `${crystal.size}px`,
              '--snow-duration': crystal.duration,
              '--snow-delay': crystal.delay,
              '--snow-drift': crystal.drift,
              '--snow-opacity': crystal.opacity,
            } as React.CSSProperties
          }
        >
          <path
            d="M12 2V22M3.34 7L20.66 17M20.66 7L3.34 17M10 4.5L12 6.5L14 4.5M10 19.5L12 17.5L14 19.5M4.5 9.8L7 10.2L6.2 7.5M19.5 14.2L17 13.8L17.8 16.5M17.8 7.5L17 10.2L19.5 9.8M6.2 16.5L7 13.8L4.5 14.2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      ))}
    </div>
  );
};
