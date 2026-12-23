import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { LuxuryCategoryConfig } from '../../config/luxuryCategories';
import { resolveAssetUrl } from '../../utils/assetUrl';

interface LuxuryCategoryTileProps {
  category: LuxuryCategoryConfig;
  count?: number;
  onSelect: (category: LuxuryCategoryConfig) => void;
}

export const LuxuryCategoryTile: React.FC<LuxuryCategoryTileProps> = ({
  category,
  count,
  onSelect,
}) => {
  return (
    <button
      type="button"
      onClick={() => onSelect(category)}
      aria-label={`Explore ${category.title}`}
      className="group relative text-left flex flex-col w-full rounded-[24px] p-2 bg-gradient-to-br from-[#FFFDFC]/95 via-[#FDF3F5]/90 to-[#F5EFF9]/92 backdrop-blur-md border border-[#EBDAD0]/90 shadow-[0_12px_28px_-16px_rgba(107,36,59,0.16),0_4px_12px_-4px_rgba(200,169,126,0.18),inset_0_1px_0_rgba(255,255,255,0.95)] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-[#C8A97E]/85 hover:shadow-[0_24px_44px_-18px_rgba(107,36,59,0.22),0_10px_24px_-10px_rgba(200,169,126,0.28),inset_0_1px_0_rgba(255,255,255,1)] focus-visible:outline-2 focus-visible:outline-[#6B243B]"
    >
      {/* Subtle top specular glass rim along the outer frame */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent opacity-90"
      />

      {/* Consistent 4:3 Glossy Image Container (r_inner = 24px - 8px = 16px) */}
      <div className="relative w-full aspect-[4/3] rounded-[16px] overflow-hidden bg-gradient-to-br from-[#FCEEF2] via-[#FDF5EC] to-[#F4EEF8] ring-1 ring-inset ring-white/70">
        <img
          src={resolveAssetUrl(category.tileImage)}
          alt={`${category.title} luxury product collection`}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center brightness-[1.03] contrast-[1.04] saturate-[1.08] transition-transform duration-700 ease-out group-hover:scale-[1.05]"
        />

        {/* Soft diagonal glass reflection & top-edge specular highlight */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(132deg,rgba(255,255,255,0.34)_0%,rgba(255,248,246,0.12)_26%,rgba(255,255,255,0)_46%,rgba(247,232,238,0.10)_100%)] opacity-80 group-hover:opacity-100 transition-opacity duration-300"
        />

        {/* Whisper-soft satin light sweep on hover (non-glittery luxury sheen) */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-2/3 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent blur-[2px] transition-transform duration-700 ease-out group-hover:translate-x-[340%]"
        />

        {/* Delicate inner glass edge */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[16px] shadow-[inset_0_1px_1px_rgba(255,255,255,0.65),inset_0_-1px_1px_rgba(200,169,126,0.18)]"
        />
      </div>

      {/* Card Label & Frosted Micro-Affordance */}
      <div className="pt-3 pb-1.5 px-2 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-serif text-[19px] sm:text-[21px] font-semibold text-[#231C1E] group-hover:text-[#6B243B] transition-colors leading-tight truncate">
            {category.title}
          </h3>
          <p className="text-[11px] sm:text-xs text-[#5C5053] mt-0.5 line-clamp-1">
            {category.caption}
          </p>
        </div>
        <span className="inline-flex items-center gap-1 shrink-0">
          {typeof count === 'number' && count > 0 && (
            <span className="text-[11px] text-[#8A7D80] tabular-nums pr-0.5">{count}</span>
          )}
          <span className="w-7 h-7 rounded-full bg-white/80 backdrop-blur-sm border border-[#EBDAD0] text-[#6B243B] flex items-center justify-center shadow-[0_2px_6px_-2px_rgba(107,36,59,0.12),inset_0_1px_0_rgba(255,255,255,0.9)] transition-all duration-300 group-hover:bg-[#6B243B] group-hover:border-[#6B243B] group-hover:text-white group-hover:translate-x-0.5">
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </span>
      </div>
    </button>
  );
};
