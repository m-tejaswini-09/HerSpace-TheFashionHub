import React from 'react';

type BalloonTone = 'blush' | 'champagne' | 'ivory' | 'peach';

interface EdgeBalloonConfig {
  id: string;
  tone: BalloonTone;
  size: number;
  positionClass: string;
  duration: string;
  delay: string;
  driftX: string;
  driftY: string;
  tiltStart: string;
  tiltEnd: string;
  zIndex?: number;
  opacityClass?: string;
}

const TONE_PALETTE: Record<
  BalloonTone,
  {
    core: string;
    mid: string;
    edge: string;
    rim: string;
    ribbon: string;
  }
> = {
  blush: {
    core: '#FFF6F8',
    mid: '#F2C1CE',
    edge: '#CE879B',
    rim: '#FCE2E8',
    ribbon: '#C7929F',
  },
  champagne: {
    core: '#FFFDF7',
    mid: '#EAD0A8',
    edge: '#BE9863',
    rim: '#FAF0DD',
    ribbon: '#B89460',
  },
  ivory: {
    core: '#FFFFFF',
    mid: '#F6EFE8',
    edge: '#D7C9BC',
    rim: '#FFFBF7',
    ribbon: '#C4B3A4',
  },
  peach: {
    core: '#FFF7F2',
    mid: '#F6C9B3',
    edge: '#D29478',
    rim: '#FDE8DC',
    ribbon: '#C58D75',
  },
};

const EDGE_BALLOONS: EdgeBalloonConfig[] = [
  // Left corner cluster (intro margins)
  {
    id: 'left-blush-primary',
    tone: 'blush',
    size: 56,
    positionClass: 'left-1 sm:left-5 lg:left-10 xl:left-16 top-1 sm:top-2 opacity-90',
    duration: '6.8s',
    delay: '0s',
    driftX: '4px',
    driftY: '-10px',
    tiltStart: '-3deg',
    tiltEnd: '1.5deg',
    zIndex: 2,
  },
  {
    id: 'left-ivory-inner',
    tone: 'ivory',
    size: 46,
    positionClass: 'hidden sm:block sm:left-14 lg:left-24 xl:left-32 top-5 sm:top-6 opacity-85',
    duration: '7.6s',
    delay: '-1.8s',
    driftX: '-4px',
    driftY: '-8px',
    tiltStart: '2deg',
    tiltEnd: '-2deg',
    zIndex: 1,
  },
  {
    id: 'left-champagne-low',
    tone: 'champagne',
    size: 42,
    positionClass: 'hidden md:block md:left-7 lg:left-14 xl:left-20 top-14 opacity-85',
    duration: '8.2s',
    delay: '-3.1s',
    driftX: '5px',
    driftY: '-7px',
    tiltStart: '-1.5deg',
    tiltEnd: '2.5deg',
    zIndex: 3,
  },

  // Right corner cluster (intro margins)
  {
    id: 'right-peach-primary',
    tone: 'peach',
    size: 54,
    positionClass: 'right-1 sm:right-5 lg:right-10 xl:right-16 top-1.5 sm:top-2 opacity-90',
    duration: '7.2s',
    delay: '-0.9s',
    driftX: '-5px',
    driftY: '-10px',
    tiltStart: '2.5deg',
    tiltEnd: '-1.5deg',
    zIndex: 2,
  },
  {
    id: 'right-champagne-inner',
    tone: 'champagne',
    size: 46,
    positionClass: 'hidden sm:block sm:right-14 lg:right-24 xl:right-32 top-5 sm:top-6 opacity-88',
    duration: '7.9s',
    delay: '-2.6s',
    driftX: '4px',
    driftY: '-8px',
    tiltStart: '-2deg',
    tiltEnd: '2deg',
    zIndex: 1,
  },
  {
    id: 'right-blush-low',
    tone: 'blush',
    size: 40,
    positionClass: 'hidden md:block md:right-7 lg:right-14 xl:right-20 top-14 opacity-85',
    duration: '6.5s',
    delay: '-4.2s',
    driftX: '-4px',
    driftY: '-7px',
    tiltStart: '1.5deg',
    tiltEnd: '-2.5deg',
    zIndex: 3,
  },
];

const GlossyBalloonSvg: React.FC<{ id: string; tone: BalloonTone; size: number }> = ({
  id,
  tone,
  size,
}) => {
  const palette = TONE_PALETTE[tone];
  const gradId = `hs-balloon-grad-${id}`;
  const glossId = `hs-balloon-gloss-${id}`;
  const blurId = `hs-balloon-blur-${id}`;

  return (
    <svg
      width={size}
      height={Math.round(size * 1.95)}
      viewBox="0 0 80 156"
      className="w-full h-auto overflow-visible drop-shadow-[0_12px_20px_rgba(107,36,59,0.13)]"
    >
      <defs>
        {/* 3D Pearlescent Radial Shading */}
        <radialGradient id={gradId} cx="35%" cy="28%" r="68%" fx="32%" fy="24%">
          <stop offset="0%" stopColor={palette.core} />
          <stop offset="46%" stopColor={palette.mid} />
          <stop offset="86%" stopColor={palette.edge} />
          <stop offset="100%" stopColor={palette.rim} stopOpacity="0.96" />
        </radialGradient>

        {/* Soft Studio Window Specular Reflection */}
        <linearGradient id={glossId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
          <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        <filter id={blurId} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
      </defs>

      {/* Delicate silk ribbon tail */}
      <path
        d="M40 94 C36 107 45 118 39 131 C35 140 41 148 39 154"
        fill="none"
        stroke={palette.ribbon}
        strokeOpacity="0.58"
        strokeWidth="1.15"
        strokeLinecap="round"
      />

      {/* Balloon knot */}
      <path
        d="M36.5 92.5 Q40 88.5 43.5 92.5 L42.2 95.5 Q40 96.5 37.8 95.5 Z"
        fill={palette.edge}
      />

      {/* Realistic rounded-teardrop balloon dome */}
      <path
        d="M40 4 C19 4 6 20 6 41 C6 63 22 81 37.5 89.5 C39 90.4 41 90.4 42.5 89.5 C58 81 74 63 74 41 C74 20 61 4 40 4 Z"
        fill={`url(#${gradId})`}
      />

      {/* Soft glossy specular highlight streak */}
      <path
        d="M23 16 C15 24 13 38 17 51 C18.5 55 23 54 22 49 C19 38 21 27 28 20 C31 17 26 13 23 16 Z"
        fill={`url(#${glossId})`}
        filter={`url(#${blurId})`}
      />

      {/* Crisp bright studio pinpoint catchlight */}
      <ellipse
        cx="27"
        cy="20"
        rx="4.2"
        ry="7.5"
        transform="rotate(-24 27 20)"
        fill="#FFFFFF"
        fillOpacity="0.62"
      />

      {/* Subtle warm bottom rim bounce light */}
      <path
        d="M52 75 C59 69 65 59 67 48"
        fill="none"
        stroke={palette.core}
        strokeOpacity="0.45"
        strokeWidth="2.2"
        strokeLinecap="round"
        filter={`url(#${blurId})`}
      />
    </svg>
  );
};

export const EntryBalloons: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden"
    >
      {EDGE_BALLOONS.map((b) => (
        <div
          key={b.id}
          className={`animate-balloon-bob absolute ${b.positionClass}`}
          style={
            {
              width: `${b.size}px`,
              zIndex: b.zIndex ?? 1,
              animationDuration: b.duration,
              animationDelay: b.delay,
              '--drift-x': b.driftX,
              '--drift-y': b.driftY,
              '--tilt-start': b.tiltStart,
              '--tilt-end': b.tiltEnd,
            } as React.CSSProperties
          }
        >
          <GlossyBalloonSvg id={b.id} tone={b.tone} size={b.size} />
        </div>
      ))}
    </div>
  );
};
