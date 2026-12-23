import React, { useEffect, useState } from 'react';
import { AlertCircle, ExternalLink, Heart, Loader2, MapPin, ShoppingBag, Star, Truck, Zap } from 'lucide-react';
import { apiRequest, formatINR } from '../services/api';
import { resolveAssetUrl } from '../utils/assetUrl';
import { getVariantPricing } from '../utils/variantPricing';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/products/ProductCard';
import { BackButton } from '../components/common/BackButton';
import { ProductPlaceholder } from '../components/products/ProductPlaceholder';
import { VariantSelector } from '../components/products/VariantSelector';
import { SizeGuideModal } from '../components/products/SizeGuideModal';
import type { Product, ProductReview, ProductVariant } from '../types';

export const ProductDetailPage: React.FC = () => {
  const {
    route,
    navigate,
    addToCart,
    buyNow,
    wishlistIds,
    toggleWishlist,
    user,
    notify,
    openChatWithPrompt,
    activeLocation,
    deliveryServiceability,
    checkingDelivery,
    selectDeliveryLocation,
    openLocationModal,
  } = useStore();
  const productId = route.page === 'product' ? route.id : '';

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [similar, setSimilar] = useState<Product[]>([]);
  const [paired, setPaired] = useState<Product[]>([]);
  const [activeImage, setActiveImage] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState('');
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [pinInput, setPinInput] = useState(activeLocation?.postalCode || '');

  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');
  const [submittingRev, setSubmittingRev] = useState(false);

  useEffect(() => {
    setPinInput(activeLocation?.postalCode || '');
  }, [activeLocation?.postalCode]);

  const loadProduct = async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{
        product: Product;
        reviews: ProductReview[];
        similar: Product[];
        frequentlyBoughtTogether: Product[];
      }>(`/products/${productId}`);
      setProduct(res.product);
      setReviews(res.reviews);
      setSimilar(res.similar);
      setPaired(res.frequentlyBoughtTogether);
      setActiveImage(0);
      setImgFailed(false);
      const firstAvail =
        res.product.productVariants?.find((v) => v.availability === 'IN_STOCK' && v.stockQuantity > 0) ||
        res.product.productVariants?.[0];
      if (firstAvail) {
        setSelectedOptions({ ...firstAvail.options });
        setSelectedVariant(firstAvail.label);
      } else {
        setSelectedOptions({});
        setSelectedVariant(res.product.variants[0] || 'Standard');
      }
    } catch {
      setProduct(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (productId) loadProduct();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      notify('Please sign in to share a review.', 'info');
      navigate({ page: 'auth', mode: 'login' });
      return;
    }
    if (!product) return;
    setSubmittingRev(true);
    try {
      await apiRequest(`/products/${product.id}/reviews`, {
        method: 'POST',
        body: JSON.stringify({ rating: revRating, title: revTitle, comment: revComment }),
      });
      setRevTitle('');
      setRevComment('');
      notify('Thank you for sharing your review.');
      await loadProduct();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to post review.', 'error');
    } finally {
      setSubmittingRev(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="h-[480px] bg-[#F4F0ED] border border-[#E8E1DC]" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <BackButton label="Back" currentPageLabel="Not Found" />
        <div className="py-12 text-center space-y-4">
          <h1 className="font-serif text-3xl text-[#231C1E]">Product not found</h1>
          <button
            type="button"
            onClick={() => navigate({ page: 'catalog', category: 'all' })}
            className="px-5 py-2.5 bg-[#6B243B] text-white text-sm"
          >
            Browse Catalog
          </button>
        </div>
      </div>
    );
  }

  const isSaved = wishlistIds.includes(product.id);
  const optDefs = product.optionDefinitions || [];
  const allVariants: ProductVariant[] = product.productVariants || [];
  const hasStructuredVariants = optDefs.length > 0 && allVariants.length > 0;

  const missingRequiredOptions = hasStructuredVariants
    ? optDefs.filter((o) => o.required && !selectedOptions[o.key])
    : [];

  const matchedVariant: ProductVariant | undefined = hasStructuredVariants
    ? allVariants.find((v) =>
        optDefs.every((o) => {
          const chosen = selectedOptions[o.key];
          if (!chosen) return !o.required;
          return v.options[o.key] === chosen;
        }),
      )
    : undefined;

  const activeFinish = matchedVariant?.finish || product.finish;
  const activeShadeHex = matchedVariant?.shadeHex;
  const activeShadeLabel = selectedOptions.shade || (matchedVariant?.shadeHex ? matchedVariant.label : undefined);
  const cartVariantLabel = matchedVariant ? matchedVariant.label : selectedVariant;

  const fallbackPricing = getVariantPricing(
    product.price,
    product.originalPrice,
    product.variants,
    selectedVariant,
  );
  const activePrice = matchedVariant ? matchedVariant.price : fallbackPricing.price;
  const activeOriginalPrice = matchedVariant ? matchedVariant.originalPrice : fallbackPricing.originalPrice;
  const activeDiscountPercent =
    activeOriginalPrice > activePrice
      ? Math.round(((activeOriginalPrice - activePrice) / activeOriginalPrice) * 100)
      : 0;

  const activeStock = matchedVariant ? matchedVariant.stockQuantity : product.stockQuantity;
  const activeSku = matchedVariant ? matchedVariant.sku : product.sku;
  const isAvailable = matchedVariant
    ? matchedVariant.availability === 'IN_STOCK' && matchedVariant.stockQuantity > 0
    : product.inStock;

  const galleryImages =
    matchedVariant && matchedVariant.images && matchedVariant.images.length > 0
      ? matchedVariant.images
      : product.images;
  const activeGallerySrc = galleryImages[activeImage] || galleryImages[0] || product.images[0];

  const handleSelectOption = (key: string, value: string) => {
    setSelectedOptions((prev) => ({ ...prev, [key]: value }));
    setActiveImage(0);
    setImgFailed(false);
  };

  const buildCurrentVariantMeta = () => ({
    variantId: matchedVariant?.id,
    variantSku: matchedVariant?.sku,
    variantLabel: cartVariantLabel,
    variantOptions: matchedVariant?.options || (Object.keys(selectedOptions).length > 0 ? selectedOptions : undefined),
    variantImageUrl: activeGallerySrc || product.images[0],
    variantShadeHex: matchedVariant?.shadeHex,
  });

  const handleAddToBag = () => {
    if (missingRequiredOptions.length > 0) {
      notify(`Please select ${missingRequiredOptions.map((o) => o.label).join(', ')} first.`, 'info');
      return;
    }
    if (!isAvailable) {
      notify('This variant is currently unavailable.', 'error');
      return;
    }
    addToCart(product, cartVariantLabel, 1, buildCurrentVariantMeta());
  };

  const handleBuyNow = () => {
    if (missingRequiredOptions.length > 0) {
      notify(`Please select ${missingRequiredOptions.map((o) => o.label).join(', ')} first.`, 'info');
      return;
    }
    if (!isAvailable) {
      notify('This variant is currently unavailable.', 'error');
      return;
    }
    buyNow(product, cartVariantLabel, buildCurrentVariantMeta());
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-14">
      <BackButton label="Back" currentPageLabel={product.name} />

      {/* Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-[4/3] bg-[#F4F0ED] border border-[#E8E1DC] rounded-2xl overflow-hidden">
            {product.imageStatus === 'VERIFIED' && Boolean(activeGallerySrc) && !imgFailed ? (
              <>
                <img
                  src={resolveAssetUrl(activeGallerySrc)}
                  alt={matchedVariant ? `${product.name} - ${matchedVariant.label}` : product.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className={`w-full h-full object-contain bg-[#FAF8F6] ${
                    (activeGallerySrc || '').includes('campaign_saree_ethnic') ||
                    (activeGallerySrc || '').includes('campaign_western_party') ||
                    (activeGallerySrc || '').includes('campaign_flowing_dress')
                      ? 'object-cover object-[50%_20%]'
                      : 'object-center'
                  }`}
                />
                {activeShadeHex && (
                  <div className="absolute bottom-3.5 left-3.5 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-sm text-xs font-medium text-[#231C1E] shadow-sm border border-[#E8E1DC]">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-[#231C1E]/20 shrink-0"
                      style={{ backgroundColor: activeShadeHex }}
                    />
                    <span>
                      {activeShadeLabel || matchedVariant?.label}
                      {matchedVariant?.undertone ? ` · ${matchedVariant.undertone}` : activeFinish ? ` · ${activeFinish}` : ''}
                    </span>
                  </div>
                )}
              </>
            ) : (
              <ProductPlaceholder
                brandName={product.brandName}
                subcategory={product.subcategory}
                categorySlug={product.categorySlug}
                productName={product.name}
                activeShadeHex={activeShadeHex}
                activeShadeName={activeShadeLabel}
                finish={activeFinish}
                size="detail"
              />
            )}
          </div>
          {product.imageStatus === 'VERIFIED' && galleryImages.length > 1 && (
            <div className="flex flex-wrap gap-3">
              {galleryImages.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => {
                    setActiveImage(i);
                    setImgFailed(false);
                  }}
                  className={`w-24 aspect-[4/3] overflow-hidden rounded-lg border ${
                    activeImage === i ? 'border-[#6B243B]' : 'border-[#E8E1DC]'
                  }`}
                >
                  <img src={resolveAssetUrl(img)} alt={`${product.name} view ${i + 1}`} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Purchase Details */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          <div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5C5053]">
              <span>
                {product.brandName} · {product.categoryName} · {product.subcategory}
                {activeFinish ? ` · ${activeFinish} Finish` : product.spfRating ? ` · ${product.spfRating}` : ''}
              </span>
              {product.brandOfficialUrl && (
                <a
                  href={product.brandOfficialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#6B243B] hover:underline font-medium"
                >
                  <span>Official {product.brandName} Site</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {product.imageSearchUrl && (
                <a
                  href={product.imageSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#6B243B] hover:underline font-medium"
                >
                  <span>Find Official Packshot</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#231C1E] mt-2 leading-tight">
              {product.name}
            </h1>
            <div className="flex items-center gap-2 mt-3 text-xs text-[#5C5053]">
              <span className="inline-flex items-center gap-1 text-[#231C1E] font-medium tabular-nums">
                <Star className="w-3.5 h-3.5 text-[#B78478]" fill="currentColor" />
                {product.ratingAvg.toFixed(1)}
              </span>
              <span>·</span>
              <span>{product.reviewCount} reviews</span>
              <span>·</span>
              <span className={isAvailable ? 'text-[#231C1E]' : 'text-[#6B243B]'}>
                {missingRequiredOptions.length > 0
                  ? 'Select options'
                  : isAvailable
                    ? `In stock (${activeStock} left)`
                    : matchedVariant?.availability === 'DISCONTINUED'
                      ? 'Discontinued'
                      : 'Out of stock'}
              </span>
              <span>·</span>
              <span className="font-mono text-[11px] text-[#8A7D80]">SKU: {activeSku}</span>
            </div>
            {matchedVariant?.dimensions && (
              <p className="text-xs text-[#5C5053] mt-1.5">Dimensions / Spec: {matchedVariant.dimensions}</p>
            )}
          </div>

          <div className="flex items-baseline gap-3 pb-5 border-b border-[#E8E1DC] tabular-nums">
            <span className="text-2xl font-semibold text-[#231C1E]">{formatINR(activePrice)}</span>
            {activeOriginalPrice > activePrice && (
              <>
                <span className="text-sm text-[#8A7D80] line-through">{formatINR(activeOriginalPrice)}</span>
                <span className="text-sm font-medium text-[#6B243B]">{activeDiscountPercent}% off</span>
              </>
            )}
          </div>

          <p className="text-sm text-[#5C5053] leading-relaxed">{product.description}</p>

          {/* Universal Multi-Option Variant Selector */}
          {hasStructuredVariants ? (
            <VariantSelector
              optionDefinitions={optDefs}
              productVariants={allVariants}
              selectedOptions={selectedOptions}
              onSelectOption={handleSelectOption}
              hasSizeGuide={Boolean(product.sizeChartKey || product.resolvedSizeChart || product.customSizeChart)}
              onOpenSizeGuide={() => setSizeGuideOpen(true)}
            />
          ) : (
            product.variants.length > 0 && (
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#231C1E]">Select Variant: {selectedVariant}</p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`px-4 py-2 text-xs font-medium border transition-colors ${
                        selectedVariant === variant
                          ? 'border-[#6B243B] bg-[#6B243B] text-white'
                          : 'border-[#E8E1DC] bg-white text-[#231C1E] hover:border-[#6B243B]'
                      }`}
                    >
                      {variant}
                    </button>
                  ))}
                </div>
              </div>
            )
          )}

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              disabled={!isAvailable && missingRequiredOptions.length === 0}
              onClick={handleAddToBag}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-4 bg-[#6B243B] text-white text-sm font-medium hover:bg-[#541B2D] disabled:bg-[#D4C9C2] transition-colors whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span>
                {missingRequiredOptions.length > 0
                  ? `Select ${missingRequiredOptions[0].label}`
                  : isAvailable
                    ? 'Add to Cart'
                    : matchedVariant?.availability === 'DISCONTINUED'
                      ? 'Discontinued'
                      : 'Out of Stock'}
              </span>
            </button>
            <button
              type="button"
              disabled={!isAvailable && missingRequiredOptions.length === 0}
              onClick={handleBuyNow}
              className="inline-flex items-center justify-center gap-1.5 py-3.5 px-5 border border-[#C8A97E] bg-[#F7EFE4]/80 text-[#231C1E] text-sm font-medium hover:border-[#6B243B] hover:text-[#6B243B] disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <Zap className="w-4 h-4 text-[#9A7A4E] shrink-0" />
              <span>Buy Now</span>
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(product, buildCurrentVariantMeta())}
              aria-label={isSaved ? 'Remove from wishlist' : 'Add to wishlist'}
              className={`p-3.5 border transition-colors ${
                isSaved
                  ? 'border-[#6B243B] text-[#6B243B] bg-[#FDF5F7]'
                  : 'border-[#E8E1DC] bg-white text-[#231C1E] hover:border-[#6B243B]'
              }`}
            >
              <Heart className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              openChatWithPrompt(`Explain the ingredients and how ${product.name} pairs with other HerSpace items.`)
            }
            className="text-xs font-medium text-[#6B243B] hover:underline"
          >
            Ask HerSpace Muse how to layer this product →
          </button>

          {/* Live Delivery Availability & Estimated Dates */}
          <div className="rounded-2xl border border-[#E8E1DC] bg-[#FDF5F7]/45 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#231C1E]">
                <MapPin className="w-4 h-4 text-[#6B243B] shrink-0" />
                <span>
                  {activeLocation
                    ? `Deliver to ${activeLocation.city || activeLocation.area}${activeLocation.postalCode ? ` - ${activeLocation.postalCode}` : ''}`
                    : 'Check Delivery Availability'}
                </span>
              </div>
              <button
                type="button"
                onClick={openLocationModal}
                className="text-[11px] font-medium text-[#6B243B] hover:underline shrink-0"
              >
                {activeLocation ? 'Change Location' : 'Detect / Search'}
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const clean = pinInput.trim();
                if (!clean) {
                  openLocationModal();
                  return;
                }
                await selectDeliveryLocation({
                  area: '',
                  city: '',
                  state: '',
                  postalCode: clean,
                  country: 'India',
                  source: 'pin',
                });
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                maxLength={10}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Enter 6-digit PIN code"
                aria-label="Delivery PIN code"
                className="flex-1 px-3 py-2 rounded-lg border border-[#E8E1DC] bg-white text-xs font-mono text-[#231C1E] focus:border-[#6B243B] focus:outline-none"
              />
              <button
                type="submit"
                disabled={checkingDelivery}
                className="px-4 py-2 rounded-lg bg-[#231C1E] text-white text-xs font-medium hover:bg-[#6B243B] disabled:bg-[#D4C9C2] transition-colors shrink-0"
              >
                {checkingDelivery ? 'Checking...' : 'Check'}
              </button>
            </form>

            {checkingDelivery ? (
              <div className="flex items-center gap-2 text-xs text-[#5C5053]">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#6B243B]" />
                <span>Verifying courier availability...</span>
              </div>
            ) : deliveryServiceability ? (
              <div
                className={`flex items-start gap-2 rounded-xl px-3 py-2.5 text-xs ${
                  deliveryServiceability.serviceable
                    ? 'bg-[#F1F7F4] text-[#2C6B4E] border border-[#2C6B4E]/15'
                    : 'bg-white text-[#8B2E3C] border border-[#8B2E3C]/25'
                }`}
              >
                {deliveryServiceability.serviceable ? (
                  <Truck className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <div className="space-y-0.5">
                  <p className="font-medium">{deliveryServiceability.message}</p>
                  {deliveryServiceability.serviceable && (
                    <p className="text-[11px] opacity-90">
                      Estimated arrival: <span className="font-semibold">{deliveryServiceability.estimatedDeliveryRange}</span> ·{' '}
                      {deliveryServiceability.codAvailable ? 'Cash on Delivery available' : 'Prepaid orders only'}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-[11px] text-[#5C5053]">
                Enter your PIN code or click Detect / Search above to see exact estimated delivery dates.
              </p>
            )}
          </div>

          {/* Details Breakdown */}
          <div className="border-t border-[#E8E1DC] pt-6 space-y-5 text-sm">
            <div>
              <h2 className="font-sans text-xs font-semibold text-[#231C1E]">Key Benefits</h2>
              <ul className="mt-2 space-y-1 text-[#5C5053] text-xs">
                {product.benefits.map((b) => (
                  <li key={b}>· {b}</li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="font-sans text-xs font-semibold text-[#231C1E]">How to Use</h2>
              <p className="mt-1.5 text-xs text-[#5C5053] leading-relaxed">{product.howToUse}</p>
            </div>
            <div>
              <h2 className="font-sans text-xs font-semibold text-[#231C1E]">Ingredients / Materials</h2>
              <p className="mt-1.5 text-xs text-[#5C5053] leading-relaxed">{product.ingredients}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="pt-12 border-t border-[#E8E1DC] grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-serif text-3xl font-semibold text-[#231C1E]">Customer Reviews</h2>
          <form onSubmit={handleReviewSubmit} className="bg-white border border-[#E8E1DC] p-6 space-y-4">
            <h3 className="font-sans text-sm font-semibold text-[#231C1E]">Share Your Experience</h3>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRevRating(star)}
                  className="text-[#B78478]"
                  aria-label={`Rate ${star} stars`}
                >
                  <Star className="w-5 h-5" fill={star <= revRating ? 'currentColor' : 'none'} />
                </button>
              ))}
            </div>
            <input
              type="text"
              required
              value={revTitle}
              onChange={(e) => setRevTitle(e.target.value)}
              placeholder="Headline"
              className="w-full px-3 py-2 border border-[#E8E1DC] text-sm focus:border-[#6B243B] focus:outline-none"
            />
            <textarea
              required
              rows={3}
              value={revComment}
              onChange={(e) => setRevComment(e.target.value)}
              placeholder="What stood out about texture, finish, or scent?"
              className="w-full px-3 py-2 border border-[#E8E1DC] text-sm focus:border-[#6B243B] focus:outline-none"
            />
            <button
              type="submit"
              disabled={submittingRev}
              className="px-5 py-2.5 bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D]"
            >
              {submittingRev ? 'Submitting...' : 'Post Review'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {reviews.length === 0 ? (
            <p className="text-sm text-[#5C5053]">No reviews yet. Be the first to leave a reflection.</p>
          ) : (
            reviews.map((r) => (
              <article key={r.id} className="bg-white border border-[#E8E1DC] p-5 space-y-2">
                <div className="flex items-center justify-between text-xs text-[#5C5053]">
                  <span className="font-medium text-[#231C1E]">
                    {r.reviewerName} {r.isVerifiedPurchase ? '· Verified Purchase' : ''}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[#B78478]">
                    {Array.from({ length: r.rating }).map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5" fill="currentColor" />
                    ))}
                  </span>
                </div>
                <h3 className="font-serif text-lg font-semibold text-[#231C1E]">{r.title}</h3>
                <p className="text-sm text-[#5C5053] leading-relaxed">{r.comment}</p>
              </article>
            ))
          )}
        </div>
      </section>

      {/* Similar & Paired Products */}
      {similar.length > 0 && (
        <section className="pt-12 border-t border-[#E8E1DC] space-y-6">
          <h2 className="font-serif text-3xl font-semibold text-[#231C1E]">Similar Picks</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {similar.map((p) => (
              <ProductCard key={p.id} product={p} compact />
            ))}
          </div>
        </section>
      )}

      {paired.length > 0 && (
        <section className="pt-12 border-t border-[#E8E1DC] space-y-6">
          <h2 className="font-serif text-3xl font-semibold text-[#231C1E]">Frequently Paired Together</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {paired.map((p) => (
              <ProductCard key={p.id} product={p} compact />
            ))}
          </div>
        </section>
      )}
      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        initialChart={product.resolvedSizeChart || product.customSizeChart}
        initialKey={product.sizeChartKey}
      />
    </div>
  );
};
