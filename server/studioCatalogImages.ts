import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import type { Brand, Product } from './types';

export type PackagingType =
  | 'pump-bottle'
  | 'squeeze-tube'
  | 'serum-dropper'
  | 'jar'
  | 'compact'
  | 'lipstick-tube'
  | 'lip-gloss'
  | 'foundation-bottle'
  | 'mascara-liner'
  | 'toner-bottle'
  | 'shampoo-bottle'
  | 'hair-oil'
  | 'fragrance-bottle'
  | 'body-lotion'
  | 'handbag'
  | 'footwear'
  | 'jewellery'
  | 'watch'
  | 'sunglasses'
  | 'dress'
  | 'ethnic'
  | 'sleepwear'
  | 'activewear'
  | 'beauty-tool';

interface BaseShot {
  file: string;
  allowFlip: boolean;
}

const PACKAGING_BASES: Record<PackagingType, BaseShot[]> = {
  'pump-bottle': [
    { file: 'studio_pump_clinical_1797924163883.jpg', allowFlip: true },
    { file: 'skincare_cleanser_pump_1797914010333.jpg', allowFlip: true },
    { file: 'promo_skincare_packaging_1797923524346.jpg', allowFlip: false },
  ],
  'squeeze-tube': [
    { file: 'studio_tube_facewash_1797924163766.jpg', allowFlip: true },
    { file: 'skincare_sunscreen_tube_1797914009071.jpg', allowFlip: true },
    { file: 'skincare_eyecream_tube_1797914428041.jpg', allowFlip: true },
    { file: 'skincare_hand_cream_tube_1797916081322.jpg', allowFlip: true },
  ],
  'serum-dropper': [
    { file: 'skincare_serum_dropper_1797914009041.jpg', allowFlip: true },
    { file: 'skincare_single_serum_dark_1797916062337.jpg', allowFlip: true },
    { file: 'product_skincare_serum_1797912955862.jpg', allowFlip: true },
    { file: 'promo_serum_drops_1797923523186.jpg', allowFlip: false },
    { file: 'promo_water_splash_1797923523654.jpg', allowFlip: false },
  ],
  jar: [
    { file: 'skincare_moisturizer_jar_1797914008828.jpg', allowFlip: true },
    { file: 'skincare_sleeping_mask_1797914011232.jpg', allowFlip: true },
    { file: 'skincare_cleansing_balm_lip_1797915307306.jpg', allowFlip: true },
    { file: 'haircare_mask_scrub_jar_1797915307898.jpg', allowFlip: true },
    { file: 'promo_cream_swirl_1797923521656.jpg', allowFlip: false },
  ],
  compact: [
    { file: 'studio_compact_blush_1797924169775.jpg', allowFlip: true },
    { file: 'makeup_brushes_blush_highlighter_1797915306657.jpg', allowFlip: true },
    { file: 'makeup_eyeshadow_mascara_1797914428353.jpg', allowFlip: true },
  ],
  'lipstick-tube': [
    { file: 'studio_lipstick_solo_1797924169350.jpg', allowFlip: false },
    { file: 'makeup_matte_lipstick_duo_1797916083612.jpg', allowFlip: true },
    { file: 'product_makeup_lipstick_1797912956870.jpg', allowFlip: true },
  ],
  'lip-gloss': [
    { file: 'makeup_lip_gloss_tubes_1797915306804.jpg', allowFlip: true },
    { file: 'studio_lipstick_solo_1797924169350.jpg', allowFlip: false },
  ],
  'foundation-bottle': [
    { file: 'makeup_foundation_concealer_1797914429252.jpg', allowFlip: true },
    { file: 'skincare_cleanser_pump_1797914010333.jpg', allowFlip: true },
  ],
  'mascara-liner': [
    { file: 'makeup_eyeshadow_mascara_1797914428353.jpg', allowFlip: true },
    { file: 'makeup_lip_gloss_tubes_1797915306804.jpg', allowFlip: true },
  ],
  'toner-bottle': [
    { file: 'skincare_toner_bottle_1797914009351.jpg', allowFlip: true },
    { file: 'skincare_kbeauty_trio_1797915639807.jpg', allowFlip: true },
  ],
  'shampoo-bottle': [
    { file: 'haircare_shampoo_conditioner_1797914430103.jpg', allowFlip: true },
    { file: 'product_haircare_elixir_1797912956259.jpg', allowFlip: true },
  ],
  'hair-oil': [
    { file: 'product_haircare_elixir_1797912956259.jpg', allowFlip: true },
    { file: 'skincare_serum_dropper_1797914009041.jpg', allowFlip: true },
  ],
  'fragrance-bottle': [
    { file: 'perfume_designer_collection_1797915641268.jpg', allowFlip: true },
    { file: 'product_fragrance_bottle_1797912957386.jpg', allowFlip: true },
    { file: 'body_mist_spray_solo_1797916061695.jpg', allowFlip: true },
  ],
  'body-lotion': [
    { file: 'personalcare_body_wash_scrub_1797915307735.jpg', allowFlip: true },
    { file: 'personalcare_body_butter_1797914430762.jpg', allowFlip: true },
    { file: 'deodorant_rollon_clean_1797916083681.jpg', allowFlip: true },
  ],
  handbag: [
    { file: 'handbag_quilted_luxury_1797916059648.jpg', allowFlip: true },
    { file: 'fashion_designer_tote_heels_1797914429821.jpg', allowFlip: true },
  ],
  footwear: [
    { file: 'fashion_strappy_heels_1797915307100.jpg', allowFlip: true },
    { file: 'footwear_sandals_flats_1797916083701.jpg', allowFlip: true },
    { file: 'footwear_sneakers_loafers_1797915641810.jpg', allowFlip: true },
    { file: 'footwear_white_sneakers_solo_1797916061924.jpg', allowFlip: true },
  ],
  jewellery: [
    { file: 'campaign_gold_jewellery_1797914965827.jpg', allowFlip: true },
    { file: 'studio_sunglasses_jewel_1797924168930.jpg', allowFlip: true },
  ],
  watch: [
    { file: 'watch_rosegold_solo_1797916060432.jpg', allowFlip: true },
    { file: 'campaign_sunglasses_watch_1797914967528.jpg', allowFlip: true },
  ],
  sunglasses: [
    { file: 'studio_sunglasses_jewel_1797924168930.jpg', allowFlip: true },
    { file: 'campaign_sunglasses_watch_1797914967528.jpg', allowFlip: true },
  ],
  dress: [
    { file: 'campaign_flowing_dress_1797914966137.jpg', allowFlip: true },
    { file: 'campaign_western_party_1797914966019.jpg', allowFlip: true },
  ],
  ethnic: [
    { file: 'campaign_saree_ethnic_1797914966232.jpg', allowFlip: true },
    { file: 'campaign_flowing_dress_1797914966137.jpg', allowFlip: true },
  ],
  sleepwear: [
    { file: 'innerwear_lounge_sleepwear_1797915637714.jpg', allowFlip: true },
  ],
  activewear: [
    { file: 'activewear_gym_set_1797915639396.jpg', allowFlip: true },
    { file: 'cat_activewear_editorial_1797917179588.jpg', allowFlip: true },
  ],
  'beauty-tool': [
    { file: 'beauty_tools_hair_styler_1797915639747.jpg', allowFlip: true },
    { file: 'hair_brush_paddle_solo_1797916061865.jpg', allowFlip: true },
    { file: 'makeup_brushes_blush_highlighter_1797915306657.jpg', allowFlip: true },
  ],
};

const BRAND_COLORS: Record<string, string> = {
  cetaphil: '#5B9BC0',
  cerave: '#2368A2',
  minimalist: '#3C3E42',
  'the-derma-co': '#2D5DA8',
  plum: '#7D3B68',
  'dot-key': '#E594A2',
  mamaearth: '#5B9A68',
  foxtale: '#DE856B',
  aqualogica: '#5CB2C4',
  himalaya: '#2C7A65',
  'clean-clear': '#3F9AB8',
  biotique: '#4C7F4E',
  bioderma: '#D46E8A',
  'la-roche-posay': '#2F82C4',
  neutrogena: '#4B82A4',
  cosrx: '#7B746C',
  'the-face-shop': '#D8B7AA',
  garnier: '#D69B38',
  'loreal-paris': '#C69E5D',
  'l-oreal-paris': '#C69E5D',
  simple: '#6DB081',
  ponds: '#D689A0',
  nivea: '#2A5FA8',
  deconstruct: '#6E7F91',
  're-equil': '#507D9E',
  suganda: '#768B6B',
  'earth-rhythm': '#A87464',
  'dr-sheth-s': '#536A7E',
  'conscious-chemist': '#9C6886',
  'chemist-at-play': '#D67C4E',
  'good-vibes': '#C69362',
  lakme: '#8F2D46',
  'forest-essentials': '#BA893E',
  pilgrim: '#8D5878',
  mcaffeine: '#6E4E3D',
  'just-herbs': '#798E5C',
  'lotus-herbals': '#C97B7E',
  'kama-ayurveda': '#9C6A42',
  'kaya-clinic': '#5D879E',
  'm-a-c': '#7A1C2C',
  'mac-cosmetics': '#7A1C2C',
  maybelline: '#B52D52',
  'kay-beauty': '#CF8892',
  'sugar-cosmetics': '#9A254B',
  'charlotte-tilbury': '#BF7A7C',
  'huda-beauty': '#A45E6A',
  'fenty-beauty': '#B47E5B',
  nyx: '#5F2B42',
  colorbar: '#9A4D5A',
  'faces-canada': '#A83B52',
  'swiss-beauty': '#B8475C',
  elf: '#3E4246',
  'renee-cosmetics': '#9C3B58',
  'mars-cosmetics': '#A63A48',
};

const PALETTE_POOL = [
  '#D8A7B1',
  '#C9A97E',
  '#7BA39B',
  '#6E8EA8',
  '#9E83A8',
  '#CA8D78',
  '#678572',
  '#B89585',
  '#8C4A5E',
  '#5A7288',
  '#B28268',
  '#8E9E84',
];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function resolvePackagingType(product: Product): PackagingType {
  const sub = (product.subcategory || '').toLowerCase();
  const name = (product.name || '').toLowerCase();

  if (sub.includes('lipstick')) return 'lipstick-tube';
  if (sub.includes('lip gloss')) return 'lip-gloss';
  if (sub.includes('lip care')) return 'squeeze-tube';
  if (sub.includes('blush') || sub.includes('compact') || sub.includes('eyeshadow') || sub.includes('highlighter')) {
    return 'compact';
  }
  if (sub.includes('foundation') || sub.includes('concealer') || sub.includes('primer')) {
    return 'foundation-bottle';
  }
  if (sub.includes('mascara') || sub.includes('eyeliner')) return 'mascara-liner';

  if (sub.includes('face wash') || sub.includes('cleanser')) {
    if (
      name.includes('pump') ||
      name.includes('foam') ||
      name.includes('gentle skin') ||
      name.includes('hydrating facial') ||
      name.includes('moussant') ||
      name.includes('blemish control') ||
      name.includes('micellar') ||
      name.includes('amino') ||
      name.includes('toleriane') ||
      name.includes('effaclar')
    ) {
      return 'pump-bottle';
    }
    return 'squeeze-tube';
  }

  if (sub.includes('serum') && product.categoryId !== 3) return 'serum-dropper';
  if (sub.includes('essence') || sub.includes('acne-care')) return 'serum-dropper';
  if (sub.includes('sunscreen')) {
    if (name.includes('mist') || name.includes('spray') || name.includes('fluid')) return 'pump-bottle';
    return 'squeeze-tube';
  }
  if (sub.includes('eye cream') || sub.includes('under-eye') || sub.includes('hand cream') || sub.includes('exfoliant')) {
    return 'squeeze-tube';
  }
  if (sub.includes('moistur')) {
    if (name.includes('lotion') || name.includes('milk')) return 'pump-bottle';
    if (name.includes('oil-free') && !name.includes('gel')) return 'squeeze-tube';
    return 'jar';
  }
  if (sub.includes('face mask') || sub.includes('cleansing balm') || sub.includes('hair mask') || sub.includes('body scrub') || sub.includes('bath')) {
    return 'jar';
  }
  if (sub.includes('toner')) return 'toner-bottle';

  if (sub.includes('hair oil') || sub.includes('hair serum')) return 'hair-oil';
  if (sub.includes('shampoo') || sub.includes('conditioner') || sub.includes('leave-in') || sub.includes('heat') || sub.includes('hair styling') || sub.includes('scalp')) {
    return 'shampoo-bottle';
  }

  if (sub.includes('fragrance') || sub.includes('body mist')) return 'fragrance-bottle';
  if (sub.includes('body lotion') || sub.includes('body wash') || sub.includes('deodorant')) return 'body-lotion';

  if (sub.includes('handbag')) return 'handbag';
  if (sub.includes('footwear')) return 'footwear';
  if (sub.includes('jewellery')) return 'jewellery';
  if (sub.includes('watch')) return 'watch';
  if (sub.includes('sunglass')) return 'sunglasses';
  if (sub.includes('ethnic')) return 'ethnic';
  if (sub.includes('dress') || sub.includes('top')) return 'dress';
  if (sub.includes('sleepwear') || sub.includes('lingerie') || sub.includes('loungewear') || sub.includes('seamless')) return 'sleepwear';
  if (sub.includes('legging') || sub.includes('sports bra') || sub.includes('co-ord') || sub.includes('gym')) return 'activewear';
  if (sub.includes('styler') || sub.includes('brush') || sub.includes('tool')) return 'beauty-tool';

  if (product.categoryId === 1) return 'serum-dropper';
  if (product.categoryId === 2) return 'compact';
  if (product.categoryId === 3) return 'shampoo-bottle';
  if (product.categoryId === 5) return 'fragrance-bottle';
  if (product.categoryId === 6) return 'sleepwear';
  if (product.categoryId === 7) return 'activewear';
  if (product.categoryId === 8) return 'beauty-tool';
  return 'dress';
}

export function resolveBrandPalette(brandSlug: string): string {
  const normalized = (brandSlug || '').toLowerCase().trim();
  if (BRAND_COLORS[normalized]) return BRAND_COLORS[normalized];
  const idx = hashString(normalized) % PALETTE_POOL.length;
  return PALETTE_POOL[idx];
}

export function getStudioImagePublicPath(slug: string): string {
  return `/assets/studio-products/${slug}.jpg`;
}

/**
 * Generates packaging-matched, brand-tinted studio images into /public/assets/studio-products/<slug>.jpg
 * for every product lacking an explicit/custom image, ensuring no two adjacent products look identical.
 */
export function ensureStudioProductImagesOnDisk(products: Product[], brands: Brand[]): number {
  const outDir = path.resolve(process.cwd(), 'public/assets/studio-products');
  const srcDir = path.resolve(process.cwd(), 'src/assets/images');
  const cacheDir = '/tmp/herspace_base_cache';

  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir, { recursive: true });

  const brandById = new Map(brands.map((b) => [b.id, b]));
  const missing = products.filter((p) => {
    if (p.customImage) return false;
    const targetFile = path.join(outDir, `${p.slug}.jpg`);
    return !fs.existsSync(targetFile);
  });

  if (missing.length === 0) return 0;

  let generated = 0;
  for (let i = 0; i < missing.length; i++) {
    const prod = missing[i];
    const brand = brandById.get(prod.brandId);
    const brandSlug = brand?.slug || prod.sku.toLowerCase();
    const pkg = resolvePackagingType(prod);
    const basePool = PACKAGING_BASES[pkg] || PACKAGING_BASES['pump-bottle'];

    // Pick base rotating cleanly by product index & hash so adjacent items alternate angle/packaging shot
    const h = hashString(`${prod.slug}:${prod.id}`);
    const base = basePool[(prod.id + h) % basePool.length];
    const srcFile = path.join(srcDir, base.file);
    const cachedBase = path.join(cacheDir, base.file);
    const outFile = path.join(outDir, `${prod.slug}.jpg`);

    if (!fs.existsSync(srcFile)) continue;

    // Pre-scale base image once to 780x585 for ultra-fast batch processing
    if (!fs.existsSync(cachedBase)) {
      execFileSync('convert', [
        srcFile,
        '-resize', '780x585^',
        '-gravity', 'center',
        '-extent', '780x585',
        '-quality', '92',
        cachedBase,
      ]);
    }

    const paletteHex = resolveBrandPalette(brandSlug);
    const flip = base.allowFlip && ((prod.id + h) % 2 === 1);
    const cropSizes = ['740x555', '760x570', '720x540', '750x562'];
    const cropDim = cropSizes[(prod.id + h) % cropSizes.length];
    const gravities = ['center', 'north', 'south', 'west', 'east'];
    const gravity = gravities[(prod.id * 3 + h) % gravities.length];

    const brightness = 98 + ((prod.id + h) % 7); // 98..104
    const saturation = 94 + ((prod.id * 5 + h) % 16); // 94..109
    const hue = 96 + ((h + prod.brandId) % 9); // 96..104 subtle hue shift
    const tintPct = 4 + ((prod.id + prod.brandId) % 6); // 4%..9% brand color atmosphere

    const args: string[] = [cachedBase];
    if (flip) args.push('-flop');
    args.push(
      '-gravity', gravity,
      '-crop', `${cropDim}+0+0`,
      '+repage',
      '-resize', '720x540!',
      '-modulate', `${brightness},${saturation},${hue}`,
      '-fill', paletteHex,
      '-colorize', `${tintPct}%`,
      '-quality', '84',
      outFile
    );

    execFileSync('convert', args);
    generated++;
  }

  return generated;
}
