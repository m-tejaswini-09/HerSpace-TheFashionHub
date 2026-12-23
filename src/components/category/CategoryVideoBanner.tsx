import React from 'react';
import { ArrowLeft, ArrowRight, Check, Copy } from 'lucide-react';
import type { LuxuryCategoryConfig } from '../../config/luxuryCategories';
import { useStore } from '../../context/StoreContext';
import { resolveAssetUrl } from '../../utils/assetUrl';

interface CategoryVideoBannerProps {
  category: LuxuryCategoryConfig;
  productCount: number;
  onBack: () => void;
  onShopNow?: () => void;
}

export const CategoryVideoBanner: React.FC<CategoryVideoBannerProps> = ({
  category,
  productCount,
  onBack,
  onShopNow,
}) => {
  const { notify } = useStore();
  const [copied, setCopied] = React.useState(false);

  const handleCopyCode = () => {
    const code = category.promoOffer.couponCode;
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    notify(`Coupon ${code} copied. Apply it in your bag.`);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      aria-label={`${category.title} promotional banner`}
      className="relative w-full overflow-hidden bg-gradient-to-br from-[#FDF2F5] via-[#FAF2EE] to-[#F4EEF9] border-b border-[#E8E1DC]"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
        <div className="relative w-full aspect-[16/11] sm:aspect-[16/8] lg:aspect-[21/8] max-h-[470px] min-h-[300px] rounded-2xl sm:rounded-3xl overflow-hidden bg-[#FDF6F3] border border-[#EADAD0] shadow-[0_22px_48px_-24px_rgba(107,36,59,0.22),inset_0_1px_0_rgba(255,255,255,0.9)]">
          {/* Bright, sharp category-specific luxury product photography */}
          <img
            src={resolveAssetUrl(category.bannerImage)}
            alt={`${category.title} luxury promotional collection`}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center brightness-[1.03] contrast-[1.04] saturate-[1.07]"
          />

          {/* Subtle glossy optical reflection */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(128deg,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0)_38%)]"
          />

          {/* Measured directional scrim ensuring >4.5:1 legible contrast while keeping product colors vivid */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#1C1316]/84 via-[#1C1316]/44 to-[#1C1316]/12 sm:bg-gradient-to-r sm:from-[#1C1316]/82 sm:via-[#1C1316]/46 sm:to-transparent"
          />

          {/* Promotional Overlay Content */}
          <div className="relative z-10 h-full px-5 sm:px-10 lg:px-14 py-5 sm:py-8 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#FCFBF9] hover:text-white transition-colors bg-[#1C1416]/40 backdrop-blur-md border border-[#FCFBF9]/25 px-3.5 py-1.5 rounded-full whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Categories</span>
              </button>

              <span className="hidden sm:inline-flex items-center gap-2 text-xs font-medium text-[#F7ECEF] bg-[#1C1416]/40 backdrop-blur-md border border-[#FCFBF9]/20 px-3.5 py-1.5 rounded-full tabular-nums">
                {productCount} curated {productCount === 1 ? 'creation' : 'creations'}
              </span>
            </div>

            <div className="max-w-xl space-y-2.5 sm:space-y-3">
              <p className="text-[11px] sm:text-xs font-medium tracking-[0.16em] uppercase text-[#F3DADF]">
                {category.eyebrow}
              </p>
              <h1 className="font-serif text-3xl sm:text-5xl lg:text-[54px] font-semibold text-[#FCFBF9] leading-[1.04]">
                {category.title}
              </h1>
              <p className="text-xs sm:text-sm text-[#F7ECEF]/95 max-w-lg leading-relaxed line-clamp-2 sm:line-clamp-none">
                {category.description}
              </p>

              {/* Promotional Offer & Code Line */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-[13px] text-[#E6CFAF] font-medium pt-0.5">
                <span>{category.promoOffer.offerText}</span>
                <span aria-hidden="true" className="text-[#FCFBF9]/45">·</span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  aria-label={`Copy coupon code ${category.promoOffer.couponCode}`}
                  className="inline-flex items-center gap-1.5 font-mono text-xs text-[#FCFBF9] bg-[#FCFBF9]/15 hover:bg-[#FCFBF9]/25 border border-[#FCFBF9]/30 backdrop-blur-sm px-2.5 py-0.5 rounded-md transition-colors"
                >
                  <span>Code {category.promoOffer.couponCode}</span>
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>

              {/* Primary Promotional Action */}
              <div className="flex flex-wrap items-center gap-3 pt-1.5">
                <button
                  type="button"
                  onClick={onShopNow}
                  className="inline-flex items-center gap-2 px-6 py-2.5 sm:py-3 rounded-full bg-[#FCFBF9] text-[#231C1E] text-xs sm:text-sm font-semibold hover:bg-[#FCE8EE] transition-colors shadow-sm whitespace-nowrap shrink-0"
                >
                  <span>{category.promoOffer.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
