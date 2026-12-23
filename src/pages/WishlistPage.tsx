import React from 'react';
import { ArrowRight, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { formatINR } from '../services/api';
import { resolveAssetUrl } from '../utils/assetUrl';
import { useStore } from '../context/StoreContext';
import { BackButton } from '../components/common/BackButton';
import { ProductPlaceholder } from '../components/products/ProductPlaceholder';

export const WishlistPage: React.FC = () => {
  const {
    wishlistItems,
    addToCart,
    buyNow,
    removeFromWishlist,
    navigate,
  } = useStore();

  const buildVariantMeta = (w: (typeof wishlistItems)[number]) => ({
    variantId: w.variantId,
    variantSku: w.variantSku,
    variantLabel: w.variantLabel,
    variantOptions: w.variantOptions,
    variantImageUrl: w.variantImageUrl,
    variantShadeHex: w.variantShadeHex,
  });

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <BackButton label="Back" currentPageLabel="Wishlist" />

      <div className="pb-6 border-b border-[#E8E1DC] flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-serif text-4xl font-semibold text-[#231C1E]">Wishlist</h1>
          <p className="text-sm text-[#5C5053]">
            All the things you love, saved in one place ({wishlistItems.length}{' '}
            {wishlistItems.length === 1 ? 'item' : 'items'}).
          </p>
        </div>

        {wishlistItems.length > 0 && (
          <button
            type="button"
            onClick={() => navigate({ page: 'catalog', category: 'all' })}
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#E8E1DC] text-xs font-medium text-[#231C1E] hover:border-[#6B243B] hover:text-[#6B243B] transition-colors"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {wishlistItems.length === 0 ? (
        <div className="py-20 px-6 text-center bg-white border border-[#E8E1DC] space-y-4">
          <Heart className="w-8 h-8 mx-auto text-[#8A7D80]" strokeWidth={1.5} />
          <div className="space-y-1">
            <h2 className="font-serif text-2xl font-semibold text-[#231C1E]">Your wishlist is currently empty</h2>
            <p className="text-sm text-[#5C5053]">
              Tap the heart icon on any product to save it here for later.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'catalog', category: 'all' })}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#6B243B] text-white text-sm font-medium hover:bg-[#541B2D] transition-colors"
          >
            <span>Browse Collection</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlistItems.map((w) => {
            const p = w.product;
            const displayImage = w.variantImageUrl || p.images?.[0];
            const displayPrice = typeof w.unitPrice === 'number' ? w.unitPrice : p.price;
            const displayVariant = w.variantLabel || p.variants?.[0] || 'Standard';
            const isPortrait =
              displayImage?.includes('campaign_saree_ethnic') ||
              displayImage?.includes('campaign_western_party') ||
              displayImage?.includes('campaign_flowing_dress');

            return (
              <article
                key={`${w.productId}-${w.id}`}
                className="group flex flex-col bg-white border border-[#E8E1DC] rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-16px_rgba(35,28,30,0.16)]"
              >
                <div
                  onClick={() => navigate({ page: 'product', id: p.slug })}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-[#F4F0ED] cursor-pointer"
                >
                  {displayImage ? (
                    <img
                      src={resolveAssetUrl(displayImage)}
                      alt={`${p.name} - ${displayVariant}`}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover ${isPortrait ? 'object-[50%_20%]' : 'object-center'} transition-transform duration-500 group-hover:scale-[1.04]`}
                    />
                  ) : (
                    <ProductPlaceholder
                      brandName={p.brandName}
                      subcategory={p.subcategory}
                      categorySlug={p.categorySlug}
                      productName={p.name}
                      activeShadeHex={w.variantShadeHex}
                      activeShadeName={displayVariant}
                    />
                  )}
                </div>

                <div className="flex flex-col flex-1 p-4 sm:p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs text-[#5C5053] truncate">
                        {p.brandName} · {p.subcategory}
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate({ page: 'product', id: p.slug })}
                        className="mt-1 font-serif text-lg font-semibold text-[#231C1E] hover:text-[#6B243B] transition-colors text-left leading-snug line-clamp-2 block"
                      >
                        {p.name}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(w.productId)}
                      aria-label={`Remove ${p.name} from wishlist`}
                      className="p-1.5 text-[#8A7D80] hover:text-[#6B243B] transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Selected Variant */}
                  <div className="inline-flex items-center gap-2 self-start px-2.5 py-1 rounded-md bg-[#FCFBF9] border border-[#E8E1DC] text-xs text-[#231C1E]">
                    {w.variantShadeHex && (
                      <span
                        className="w-3 h-3 rounded-full border border-[#231C1E]/20 shrink-0"
                        style={{ backgroundColor: w.variantShadeHex }}
                      />
                    )}
                    <span className="text-[#5C5053]">Variant:</span>
                    <span className="font-medium">{displayVariant}</span>
                  </div>

                  {/* Price */}
                  <div className="flex items-baseline gap-2 tabular-nums">
                    <span className="text-base font-semibold text-[#231C1E]">{formatINR(displayPrice)}</span>
                    {p.originalPrice > displayPrice && (
                      <>
                        <span className="text-xs text-[#8A7D80] line-through">{formatINR(p.originalPrice)}</span>
                        <span className="text-xs font-medium text-[#6B243B]">
                          {Math.round(((p.originalPrice - displayPrice) / p.originalPrice) * 100)}% off
                        </span>
                      </>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="mt-auto pt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => addToCart(p, displayVariant, 1, buildVariantMeta(w))}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D] transition-colors whitespace-nowrap"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                      <span>Add to Cart</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => buyNow(p, displayVariant, buildVariantMeta(w))}
                      className="flex-1 inline-flex items-center justify-center px-3 py-2.5 rounded-full border border-[#E8E1DC] bg-white text-[#231C1E] text-xs font-medium hover:border-[#6B243B] hover:text-[#6B243B] transition-colors whitespace-nowrap"
                    >
                      <span>Buy Now</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
