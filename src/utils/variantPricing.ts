export interface VariantPricingResult {
  price: number;
  originalPrice: number;
  discountPercent: number;
  multiplier: number;
}

const VOLUME_RE = /(\d+(?:\.\d+)?)\s*(ml|l|g|gm|gms|kg|oz|fl\.?\s*oz|patches?|capsules?|tabs?|tablets?|pcs?|pieces?)/i;

function parseSizeUnits(label: string): { value: number; kind: 'volume' | 'weight' | 'count' } | null {
  const match = label.match(VOLUME_RE);
  if (!match) return null;
  const raw = Number.parseFloat(match[1]);
  if (!Number.isFinite(raw) || raw <= 0) return null;
  const unit = match[2].toLowerCase().replace(/\s+/g, '');

  if (unit === 'l') return { value: raw * 1000, kind: 'volume' };
  if (unit === 'ml') return { value: raw, kind: 'volume' };
  if (unit === 'oz' || unit === 'fl.oz' || unit === 'floz') return { value: raw * 30, kind: 'volume' };
  if (unit === 'kg') return { value: raw * 1000, kind: 'weight' };
  if (unit === 'g' || unit === 'gm' || unit === 'gms') return { value: raw, kind: 'weight' };
  return { value: raw, kind: 'count' };
}

function roundRetailPrice(amount: number): number {
  if (amount < 100) return Math.round(amount);
  // Keep clean retail endings (multiples of ₹5) for scaled sizes
  return Math.max(1, Math.round(amount / 5) * 5);
}

/**
 * Computes consistent scaled unit pricing for size/volume variants.
 * Base variant (variants[0]) always returns exact basePrice / baseOriginalPrice.
 * Larger sizes scale sub-linearly (ratio^0.82) so total price clearly increases
 * while offering realistic larger-pack value.
 */
export function getVariantPricing(
  basePrice: number,
  baseOriginalPrice: number,
  variants: string[] | undefined,
  selectedVariant: string | undefined,
): VariantPricingResult {
  const safeBasePrice = Math.max(0, Number(basePrice) || 0);
  const safeBaseOriginal = Math.max(safeBasePrice, Number(baseOriginalPrice) || safeBasePrice);
  const baseDiscount =
    safeBaseOriginal > safeBasePrice
      ? Math.round(((safeBaseOriginal - safeBasePrice) / safeBaseOriginal) * 100)
      : 0;

  if (!variants || variants.length <= 1 || !selectedVariant) {
    return {
      price: safeBasePrice,
      originalPrice: safeBaseOriginal,
      discountPercent: baseDiscount,
      multiplier: 1,
    };
  }

  const baseLabel = variants[0];
  if (selectedVariant === baseLabel) {
    return {
      price: safeBasePrice,
      originalPrice: safeBaseOriginal,
      discountPercent: baseDiscount,
      multiplier: 1,
    };
  }

  const baseParsed = parseSizeUnits(baseLabel);
  const targetParsed = parseSizeUnits(selectedVariant);

  let multiplier = 1;
  if (baseParsed && targetParsed && baseParsed.kind === targetParsed.kind) {
    const ratio = targetParsed.value / baseParsed.value;
    multiplier = Math.pow(ratio, 0.82);
  } else {
    // Non-numeric option labels (e.g. shades/sizes like S/M/L or colors) keep base price
    return {
      price: safeBasePrice,
      originalPrice: safeBaseOriginal,
      discountPercent: baseDiscount,
      multiplier: 1,
    };
  }

  // Ensure strictly monotonic pricing for different numeric sizes
  let scaledPrice = roundRetailPrice(safeBasePrice * multiplier);
  if (targetParsed.value > baseParsed.value && scaledPrice <= safeBasePrice) {
    scaledPrice = safeBasePrice + Math.max(10, Math.round(safeBasePrice * 0.1));
  } else if (targetParsed.value < baseParsed.value && scaledPrice >= safeBasePrice) {
    scaledPrice = Math.max(1, safeBasePrice - Math.max(10, Math.round(safeBasePrice * 0.1)));
  }

  const scaledOriginal =
    safeBaseOriginal > safeBasePrice
      ? Math.max(scaledPrice, roundRetailPrice(safeBaseOriginal * multiplier))
      : scaledPrice;
  const discountPercent =
    scaledOriginal > scaledPrice
      ? Math.round(((scaledOriginal - scaledPrice) / scaledOriginal) * 100)
      : 0;

  return {
    price: scaledPrice,
    originalPrice: scaledOriginal,
    discountPercent,
    multiplier,
  };
}
