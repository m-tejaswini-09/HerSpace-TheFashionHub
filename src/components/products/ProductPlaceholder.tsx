import React from 'react';

interface ProductPlaceholderProps {
  brandName: string;
  subcategory: string;
  categorySlug: string;
  productName?: string;
  activeShadeHex?: string;
  activeShadeName?: string;
  finish?: string;
  size?: 'card' | 'detail';
  compact?: boolean;
}

const PALETTES: Record<string, { bg: string; accent: string; soft: string }> = {
  skincare: { bg: 'from-[#F9F4F0] via-[#F2E9E2] to-[#EADED4]', accent: '#6B243B', soft: '#D8C3B8' },
  makeup: { bg: 'from-[#FAF1F3] via-[#F3E5E9] to-[#ECD9E0]', accent: '#7A233E', soft: '#DFC5CE' },
  haircare: { bg: 'from-[#F6F2ED] via-[#EDE6DD] to-[#E3D9CD]', accent: '#5C4332', soft: '#D4C5B4' },
  fashion: { bg: 'from-[#F5F1EC] via-[#ECE5DC] to-[#E1D7CD]', accent: '#4A3B36', soft: '#CFC2B6' },
  'personal-care': { bg: 'from-[#F2F5F1] via-[#E7EDE6] to-[#DDE5DB]', accent: '#3F5947', soft: '#C2D1C6' },
  'innerwear-sleepwear': { bg: 'from-[#F6F2F8] via-[#ECE5F2] to-[#E2DAE9]', accent: '#594469', soft: '#CEC2D9' },
  activewear: { bg: 'from-[#EFF2F0] via-[#E4EAE6] to-[#D8E1DC]', accent: '#3B4E44', soft: '#BFD0C7' },
  'beauty-tools': { bg: 'from-[#F7F1ED] via-[#EDE3DD] to-[#E4D7CF]', accent: '#6B483E', soft: '#D8C5BC' },
};

const renderArtwork = (
  categorySlug: string,
  subcategory: string,
  productName: string,
  accent: string,
  shadeHex?: string,
  finish?: string
) => {
  const hay = `${subcategory} ${productName}`.toLowerCase();

  // Lipstick / Lip Gloss / Lip Tint
  if (hay.includes('lipstick') || hay.includes('lip gloss') || hay.includes('lip tint') || hay.includes('matte ink') || hay.includes('crayon')) {
    const bulletColor = shadeHex || '#A8263C';
    const isGlossy = finish === 'Glossy' || hay.includes('gloss');
    const isSatin = finish === 'Satin' || finish === 'Creamy';

    return (
      <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id="lip-gold" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#B89365" />
            <stop offset="45%" stopColor="#E9D3B0" />
            <stop offset="100%" stopColor="#9E7B4F" />
          </linearGradient>
          <linearGradient id="lip-case" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1D1719" />
            <stop offset="40%" stopColor="#3B3135" />
            <stop offset="100%" stopColor="#181315" />
          </linearGradient>
        </defs>
        {/* Base shadow */}
        <ellipse cx="60" cy="108" rx="22" ry="4" fill="#231C1E" fillOpacity="0.1" />
        {/* Lower obsidian barrel */}
        <rect x="47" y="70" width="26" height="36" rx="2" fill="url(#lip-case)" />
        {/* Metallic collar */}
        <rect x="49" y="50" width="22" height="22" rx="1" fill="url(#lip-gold)" />
        <line x1="49" y1="68" x2="71" y2="68" stroke="#8C6B41" strokeWidth="1" />
        {/* Lipstick bullet */}
        <path
          d="M51.5 50 V28 C51.5 23 55 18 65.5 14 C67.5 13.3 68.5 14.5 68.5 17 V50 Z"
          fill={bulletColor}
        />
        {/* Sculpted cut bevel */}
        <path
          d="M51.5 28 C53.5 31 64 25 68.5 17 C67.5 13.5 65.5 13.5 64 14 C56 17.5 52 22.5 51.5 28 Z"
          fill="#FFFFFF"
          fillOpacity={isGlossy ? 0.38 : isSatin ? 0.24 : 0.12}
        />
        {isGlossy && (
          <path d="M55 31 V47" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.55" />
        )}
        {isSatin && (
          <path d="M55 32 V46" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.3" />
        )}
      </svg>
    );
  }

  // Face Wash / Cleanser / Body Wash
  if (
    hay.includes('face wash') ||
    hay.includes('cleanser') ||
    hay.includes('moussant') ||
    hay.includes('gel wash') ||
    hay.includes('micellar') ||
    hay.includes('body wash')
  ) {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id="cleanser-body" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
            <stop offset="60%" stopColor="#F5EFEA" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#E3D8CF" stopOpacity="0.96" />
          </linearGradient>
        </defs>
        <ellipse cx="60" cy="108" rx="24" ry="4" fill="#231C1E" fillOpacity="0.1" />
        {/* Pump spout & neck */}
        <path d="M55 24 H73 L75 27 H55 Z" fill="#231C1E" />
        <rect x="57" y="27" width="6" height="8" fill="#231C1E" />
        <rect x="52" y="34" width="16" height="6" rx="1.5" fill={accent} />
        {/* Sleek rounded bottle */}
        <rect x="40" y="40" width="40" height="66" rx="10" fill="url(#cleanser-body)" stroke="#D4C7BE" strokeWidth="1.4" />
        {/* Minimal botanical / clinical label band */}
        <rect x="45" y="54" width="30" height="32" rx="3" fill="#FAF7F4" stroke={accent} strokeOpacity="0.28" strokeWidth="1" />
        <line x1="50" y1="64" x2="70" y2="64" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        <line x1="52" y1="70" x2="68" y2="70" stroke="#8A7D80" strokeWidth="1.3" strokeLinecap="round" />
        <line x1="54" y1="76" x2="66" y2="76" stroke="#B78478" strokeWidth="1.3" strokeLinecap="round" />
        {/* Glass reflection */}
        <path d="M45 46 V98" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.65" />
      </svg>
    );
  }

  // Serums / Drops / Essences / Hair Oils
  if (hay.includes('serum') || hay.includes('oil') || hay.includes('essence') || hay.includes('ampoule')) {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
        <ellipse cx="60" cy="108" rx="20" ry="4" fill="#231C1E" fillOpacity="0.1" />
        {/* Dropper bulb */}
        <path d="M55 18 C55 14 65 14 65 18 L66 30 H54 Z" fill="#231C1E" />
        <rect x="52" y="30" width="16" height="7" rx="1.5" fill="#C9A878" />
        {/* Shoulder & glass bottle */}
        <path d="M54 37 H66 L76 48 V100 C76 104 73 106 69 106 H51 C47 106 44 104 44 100 V48 Z" fill="#F4DFCC" stroke="#CFAF8E" strokeWidth="1.4" />
        <rect x="44" y="62" width="32" height="30" fill="#FFFFFF" fillOpacity="0.72" />
        <line x1="51" y1="72" x2="69" y2="72" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        <line x1="53" y1="79" x2="67" y2="79" stroke="#8A7D80" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }

  // Creams / Moisturizers / Masks
  if (hay.includes('cream') || hay.includes('moistur') || hay.includes('mask') || hay.includes('gel') || hay.includes('butter')) {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
        <ellipse cx="60" cy="104" rx="28" ry="4" fill="#231C1E" fillOpacity="0.1" />
        <rect x="33" y="48" width="54" height="12" rx="4" fill="#231C1E" />
        <rect x="31" y="60" width="58" height="40" rx="10" fill="#FFFFFF" stroke="#D7CBC2" strokeWidth="1.4" />
        <rect x="39" y="69" width="42" height="22" rx="3" fill="#FAF6F2" stroke={accent} strokeOpacity="0.25" />
        <line x1="47" y1="77" x2="73" y2="77" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        <line x1="51" y1="83" x2="69" y2="83" stroke="#8A7D80" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }

  // Blush / Compact / Eyeshadow / Palette / Powder
  if (hay.includes('blush') || hay.includes('compact') || hay.includes('palette') || hay.includes('highlighter') || hay.includes('powder')) {
    const panColor = shadeHex || '#D77D84';
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
        <ellipse cx="60" cy="104" rx="28" ry="4" fill="#231C1E" fillOpacity="0.1" />
        <circle cx="60" cy="60" r="34" fill="#231C1E" />
        <circle cx="60" cy="60" r="29" fill="#E6D2B8" />
        <circle cx="60" cy="60" r="24" fill={panColor} />
        <path d="M44 48 C50 40 62 39 70 43" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.35" fill="none" />
      </svg>
    );
  }

  // Foundation / Sunscreen / Primer / Toner / Lotion / Shampoo
  if (
    categorySlug === 'skincare' ||
    categorySlug === 'haircare' ||
    categorySlug === 'personal-care' ||
    hay.includes('foundation') ||
    hay.includes('concealer') ||
    hay.includes('sunscreen') ||
    hay.includes('shampoo') ||
    hay.includes('conditioner')
  ) {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
        <ellipse cx="60" cy="108" rx="22" ry="4" fill="#231C1E" fillOpacity="0.1" />
        <rect x="49" y="22" width="22" height="16" rx="2" fill="#231C1E" />
        <rect x="41" y="38" width="38" height="68" rx="6" fill="#FFFFFF" stroke="#D5C8BF" strokeWidth="1.4" />
        <rect x="41" y="54" width="38" height="34" fill={accent} fillOpacity="0.09" />
        <line x1="49" y1="67" x2="71" y2="67" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        <line x1="52" y1="74" x2="68" y2="74" stroke="#8A7D80" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }

  // Handbags
  if (hay.includes('bag') || hay.includes('tote') || hay.includes('clutch') || hay.includes('satchel')) {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
        <ellipse cx="60" cy="106" rx="28" ry="4" fill="#231C1E" fillOpacity="0.1" />
        <path d="M44 46 V35 C44 25 76 25 76 35 V46" fill="none" stroke="#231C1E" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M30 46 H90 L84 100 H36 Z" fill="#FFFFFF" stroke="#231C1E" strokeWidth="2" />
        <rect x="55" y="64" width="10" height="8" rx="1.5" fill="#C9A878" />
      </svg>
    );
  }

  // Jewellery
  if (hay.includes('earring') || hay.includes('necklace') || hay.includes('ring') || hay.includes('bracelet') || hay.includes('jewel')) {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
        <circle cx="60" cy="54" r="24" fill="none" stroke="#C9A878" strokeWidth="3" />
        <polygon points="60,72 68,84 60,96 52,84" fill={accent} fillOpacity="0.82" stroke="#C9A878" strokeWidth="1.5" />
      </svg>
    );
  }

  // Dresses / Fashion / Footwear / Default Couture Icon
  return (
    <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
      <ellipse cx="60" cy="107" rx="26" ry="4" fill="#231C1E" fillOpacity="0.1" />
      <path d="M46 24 L53 34 L67 34 L74 24 L79 31 L71 46 L86 100 H34 L49 46 L41 31 Z" fill="#FFFFFF" stroke={accent} strokeWidth="1.8" strokeLinejoin="round" />
      <line x1="49" y1="48" x2="71" y2="48" stroke="#B78478" strokeWidth="1.6" />
    </svg>
  );
};

export const ProductPlaceholder: React.FC<ProductPlaceholderProps> = ({
  brandName,
  subcategory,
  categorySlug,
  productName = '',
  activeShadeHex,
  activeShadeName,
  finish,
  size = 'card',
  compact = false,
}) => {
  const theme = PALETTES[categorySlug] || PALETTES.skincare;
  const isDetail = size === 'detail';

  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-between bg-gradient-to-br ${theme.bg} text-center select-none relative overflow-hidden ${
        isDetail ? 'px-8 py-9' : compact ? 'px-3.5 py-3.5' : 'px-5 py-4'
      }`}
    >
      {/* Subtle inner editorial hairline frame */}
      <div
        aria-hidden="true"
        className={`absolute pointer-events-none border border-[#231C1E]/8 ${
          isDetail ? 'inset-5 rounded-2xl' : 'inset-2.5 rounded-xl'
        }`}
      />

      {/* Clean category / brand header */}
      <div className="relative z-10 w-full flex items-center justify-between text-[10px] tracking-[0.14em] uppercase text-[#5C5053] font-medium">
        <span className="truncate">{brandName}</span>
        {finish && <span className="text-[#6B243B] font-semibold shrink-0">{finish}</span>}
      </div>

      {/* Category-matched SVG product illustration */}
      <div
        className={`relative z-10 flex items-center justify-center ${
          isDetail ? 'w-44 h-44 sm:w-56 sm:h-56' : compact ? 'w-24 h-24' : 'w-28 h-28 sm:w-32 sm:h-32'
        }`}
      >
        {renderArtwork(categorySlug, subcategory, productName, theme.accent, activeShadeHex, finish)}
      </div>

      {/* Clean bottom descriptor */}
      <div className="relative z-10 w-full flex items-center justify-center gap-2 text-[10px] text-[#5C5053] tracking-wide">
        {activeShadeHex && (
          <span
            className="w-2.5 h-2.5 rounded-full border border-white shadow-sm shrink-0"
            style={{ backgroundColor: activeShadeHex }}
          />
        )}
        <span className="truncate font-medium">
          {activeShadeName ? `${activeShadeName} · ${subcategory}` : subcategory}
        </span>
      </div>
    </div>
  );
};
