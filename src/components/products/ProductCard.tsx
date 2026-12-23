import React, { useEffect, useState } from 'react';
import { Heart, Star, ShoppingBag } from 'lucide-react';
import { formatINR } from '../../services/api';
import { getVariantPricing } from '../../utils/variantPricing';
import { resolveAssetUrl } from '../../utils/assetUrl';
import { useStore } from '../../context/StoreContext';
import { ProductPlaceholder } from './ProductPlaceholder';
import type { Product } from '../../types';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, compact = false }) => {
  const { navigate, addToCart, wishlistIds, toggleWishlist } = useStore();
  const [imgFailed, setImgFailed] = useState(false);

  const shades = product.shades && product.shades.length > 0 ? product.shades : null;
  const variants = product.variants && product.variants.length > 0 ? product.variants : ['Standard'];
  const [selectedVariant, setSelectedVariant] = useState<string>(variants[0]);
  const [selectedShadeIndex, setSelectedShadeIndex] = useState(0);

  useEffect(() => {
    setSelectedVariant(product.variants?.[0] || 'Standard');
    setSelectedShadeIndex(0);
    setImgFailed(false);
  }, [product.id, product.variants]);

  const activeShade = shades ? shades[selectedShadeIndex] || shades[0] : undefined;
  const activeFinish = activeShade?.finish || product.finish;
  const matchedPV = product.productVariants?.find((pv) =>
    activeShade
      ? pv.options.shade === activeShade.name || pv.label.startsWith(activeShade.name)
      : pv.label === selectedVariant || pv.options.size === selectedVariant,
  );
  const cartVariantLabel = matchedPV
    ? matchedPV.label
    : activeShade
      ? `${activeShade.name}${activeFinish ? ` · ${activeFinish}` : ''}`
      : selectedVariant;
  const activePricing = matchedPV
    ? {
        price: matchedPV.price,
        originalPrice: matchedPV.originalPrice,
        discountPercent:
          matchedPV.originalPrice > matchedPV.price
            ? Math.round(((matchedPV.originalPrice - matchedPV.price) / matchedPV.originalPrice) * 100)
            : 0,
      }
    : getVariantPricing(
        product.price,
        product.originalPrice,
        product.variants,
        activeShade ? undefined : selectedVariant,
      );

  const isSaved = wishlistIds.includes(product.id);
  const imageUrl = matchedPV?.images?.[0] || activeShade?.imageUrl || product.images[0];
  const showVerifiedImage = product.imageStatus === 'VERIFIED' && Boolean(imageUrl) && !imgFailed;
  const isAvailable = matchedPV
    ? matchedPV.availability === 'IN_STOCK' && matchedPV.stockQuantity > 0
    : product.inStock && (activeShade ? activeShade.inStock !== false : true);

  const isPortrait =
    imageUrl?.includes('campaign_saree_ethnic') ||
    imageUrl?.includes('campaign_western_party') ||
    imageUrl?.includes('campaign_flowing_dress');

  return (
    <article className="group flex flex-col h-full bg-white border border-[#E8E1DC] rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_32px_-16px_rgba(35,28,30,0.18)]">
      <div
        onClick={() => navigate({ page: 'product', id: product.slug })}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#F4F0ED] cursor-pointer"
      >
        {showVerifiedImage ? (
          <>
            <img
              src={resolveAssetUrl(imageUrl)}
              alt={activeShade ? `${product.name} - ${activeShade.name}` : product.name}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className={`w-full h-full object-cover ${isPortrait ? 'object-[50%_20%]' : 'object-center'} transition-transform duration-500 ease-out group-hover:scale-[1.05]`}
            />
            {activeShade && (
              <div className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm text-[11px] font-medium text-[#231C1E] shadow-sm">
                <span
                  className="w-2.5 h-2.5 rounded-full border border-[#231C1E]/15 shrink-0"
                  style={{ backgroundColor: activeShade.hex }}
                />
                <span className="truncate max-w-[120px]">{activeShade.name}</span>
              </div>
            )}
          </>
        ) : (
          <ProductPlaceholder
            brandName={product.brandName}
            subcategory={product.subcategory}
            categorySlug={product.categorySlug}
            productName={product.name}
            activeShadeHex={activeShade?.hex}
            activeShadeName={activeShade?.name}
            finish={activeFinish}
            compact={compact}
          />
        )}
      </div>

      <div className={`flex flex-col flex-1 ${compact ? 'p-3.5' : 'p-4 sm:p-5'}`}>
        <div className="flex items-center justify-between gap-2 text-xs text-[#5C5053]">
          <span className="truncate">
            {product.brandName} · {product.subcategory}
            {activeFinish ? ` · ${activeFinish}` : product.spfRating ? ` · ${product.spfRating}` : ''}
          </span>
          <span className="inline-flex items-center gap-1 shrink-0 tabular-nums text-[#231C1E]">
            <Star className="w-3 h-3 text-[#B78478]" fill="currentColor" />
            {product.ratingAvg.toFixed(1)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => navigate({ page: 'product', id: product.slug })}
          className={`text-left font-serif font-semibold text-[#231C1E] hover:text-[#6B243B] transition-colors mt-1.5 leading-snug line-clamp-2 ${
            compact ? 'text-[16px]' : 'text-[19px]'
          }`}
        >
          {product.name}
        </button>

        {product.matchReason && (
          <p className="text-xs text-[#6B243B] mt-1">{product.matchReason}</p>
        )}

        {/* Selectable Lipstick Shades OR Volume / Size Options */}
        {shades ? (
          <div className="mt-3 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#5C5053] truncate">
                Shade: <span className="font-medium text-[#231C1E]">{activeShade?.name}</span>
              </span>
              {activeShade?.inStock === false && (
                <span className="text-[#8B2E3C] font-medium shrink-0">Sold out</span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={`Select shade for ${product.name}`}>
              {shades.slice(0, 8).map((shade, idx) => {
                const isSelected = idx === selectedShadeIndex;
                return (
                  <button
                    key={shade.name}
                    type="button"
                    title={`${shade.name}${shade.finish ? ` (${shade.finish})` : ''}`}
                    aria-label={`${shade.name}${shade.inStock === false ? ' (Sold out)' : ''}`}
                    onClick={() => {
                      setSelectedShadeIndex(idx);
                      setImgFailed(false);
                    }}
                    className={`relative w-5 h-5 rounded-full transition-transform ${
                      isSelected
                        ? 'ring-2 ring-[#6B243B] ring-offset-1 scale-110'
                        : 'ring-1 ring-[#231C1E]/20 hover:scale-105'
                    } ${shade.inStock === false ? 'opacity-45' : ''}`}
                    style={{ backgroundColor: shade.hex }}
                  />
                );
              })}
              {shades.length > 8 && (
                <button
                  type="button"
                  onClick={() => navigate({ page: 'product', id: product.slug })}
                  className="text-[11px] font-medium text-[#6B243B] hover:underline ml-0.5 whitespace-nowrap"
                >
                  +{shades.length - 8} shades
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-3">
            {variants.length <= 4 ? (
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={`Select size or volume for ${product.name}`}>
                {variants.map((variant) => {
                  const isSelected = selectedVariant === variant;
                  return (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`px-2 py-1 rounded-md text-[11px] font-medium border transition-colors whitespace-nowrap ${
                        isSelected
                          ? 'border-[#6B243B] bg-[#6B243B]/8 text-[#6B243B]'
                          : 'border-[#E8E1DC] bg-[#FCFBF9] text-[#5C5053] hover:border-[#B78478] hover:text-[#231C1E]'
                      }`}
                    >
                      {variant}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <label htmlFor={`variant-${product.id}`} className="text-[11px] text-[#5C5053] shrink-0">
                  Option:
                </label>
                <select
                  id={`variant-${product.id}`}
                  value={selectedVariant}
                  onChange={(e) => setSelectedVariant(e.target.value)}
                  className="flex-1 min-w-0 px-2.5 py-1 rounded-md text-[11px] font-medium border border-[#E8E1DC] bg-[#FCFBF9] text-[#231C1E] focus:border-[#6B243B] focus:outline-none"
                >
                  {variants.map((variant) => (
                    <option key={variant} value={variant}>
                      {variant}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        {/* Price Row */}
        <div className="mt-auto pt-3.5 flex items-baseline gap-2 tabular-nums">
          <span className="text-[15px] font-semibold text-[#231C1E]">{formatINR(activePricing.price)}</span>
          {activePricing.originalPrice > activePricing.price && (
            <span className="text-xs text-[#8A7D80] line-through">{formatINR(activePricing.originalPrice)}</span>
          )}
          {activePricing.discountPercent > 0 && (
            <span className="text-xs text-[#6B243B] font-medium">{activePricing.discountPercent}% off</span>
          )}
        </div>

        {/* Explicit Action Row: Add to Cart + Wishlist */}
        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            disabled={!isAvailable}
            onClick={() =>
              addToCart(product, cartVariantLabel, 1, {
                variantId: matchedPV?.id,
                variantSku: matchedPV?.sku,
                variantLabel: cartVariantLabel,
                variantOptions: matchedPV?.options,
                variantImageUrl: imageUrl || product.images[0],
                variantShadeHex: activeShade?.hex || matchedPV?.shadeHex,
              })
            }
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium bg-[#6B243B] text-white hover:bg-[#541B2D] disabled:bg-[#D4C9C2] transition-colors whitespace-nowrap"
          >
            <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
            <span>{isAvailable ? 'Add to Cart' : 'Sold Out'}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              toggleWishlist(product, {
                variantId: matchedPV?.id,
                variantSku: matchedPV?.sku,
                variantLabel: cartVariantLabel,
                variantOptions: matchedPV?.options,
                variantImageUrl: imageUrl || product.images[0],
                variantShadeHex: activeShade?.hex || matchedPV?.shadeHex,
              })
            }
            aria-label={isSaved ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              isSaved
                ? 'border-[#6B243B] bg-[#6B243B]/8 text-[#6B243B]'
                : 'border-[#E8E1DC] bg-white text-[#231C1E] hover:border-[#6B243B] hover:text-[#6B243B]'
            }`}
          >
            <Heart className="w-3.5 h-3.5 shrink-0" fill={isSaved ? 'currentColor' : 'none'} strokeWidth={1.7} />
            <span>{isSaved ? 'Saved' : 'Wishlist'}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
