import type { Coupon, HerSpaceDB, Product } from './types';

/**
 * 1. Adds 6 dedicated luxury Accessories products requested by the user:
 *    Hair clips, Hair bands, Scrunchies, Wallets, Belts, Fashion accessories (Silk Scarf)
 *    using freshly generated bespoke studio photography.
 * 2. Resolves every remaining duplicate primary image URL across Skincare & Haircare
 *    so 100% of catalog products display a unique, product-relevant photograph.
 * 3. Syncs the requested promotional Coupons & Offers catalog (valid + expired demo).
 */

const DEDUP_IMAGE_MAP: Record<string, string> = {
  // Minimalist Serums (keeping HS-BRD-001 on the original Niacinamide 10% bottle)
  'HS-SK-2506': '/assets/curated-dedup/minimalist_vitc_10.jpg',
  'HS-SK-2507': '/assets/curated-dedup/minimalist_hyaluronic_2.jpg',
  'HS-SK-2508': '/assets/curated-dedup/minimalist_salicylic_2.jpg',
  'HS-SK-2509': '/assets/curated-dedup/minimalist_retinoid_2.jpg',
  'HS-SK-3283': '/assets/curated-dedup/minimalist_vitc_3283.jpg',

  // CeraVe duplicate cluster
  'HS-FW-2003': '/assets/curated-dedup/cerave_hydrating_cleanser.jpg',

  // OGX / Redken / Soulflower cluster (keeping OGX on original golden Argan Oil bottle)
  'HS-CUR-HC-CD-REDKEN-ALL-SOFT': '/assets/curated-dedup/redken_all_soft_cond.jpg',
  'HS-CUR-HC-OIL-SOULFLOWER-ROSEMARY': '/assets/curated-dedup/soulflower_rosemary_oil.jpg',

  // L'Oreal / Kerastase mask cluster
  'HS-CUR-HC-MK-KERASTASE-MASQUINTENSE': '/assets/curated-dedup/kerastase_masquintense.jpg',

  // Ordinary / L'Oreal hair serum cluster
  'HS-CUR-HC-GROWTH-ORDINARY-MULTIPEPTIDE': '/assets/curated-dedup/ordinary_multipeptide_hair.jpg',

  // Minimalist moisturizer / eye cream clusters
  'HS-SK-2502': '/assets/curated-dedup/minimalist_sepicalm_moist.jpg',
  'HS-SKX-003': '/assets/curated-dedup/minimalist_vitk_eye.jpg',

  // Cetaphil family cluster (clean individual bottle crops + serum shot)
  'HS-SK-2510': '/assets/curated-dedup/cetaphil_moisturising_cream.jpg',
  'HS-SK-2513': '/assets/curated-dedup/cetaphil_spf50_gel.jpg',
  'HS-SK-2515': '/assets/curated-dedup/cetaphil_hydration_serum.jpg',
  // Leave HS-SK-2514 on the full family image or give daily advance crop so zero dup:
  'HS-SK-2514': '/assets/curated-dedup/cetaphil_daily_advance.jpg',

  // WishCare & Minimalist shampoo/conditioner cluster
  'HS-CUR-HC-SH-MINIMALIST-ANTIHAIRFALL': '/assets/curated-dedup/minimalist_antihairfall_sh.jpg',
  'HS-CUR-HC-SH-WISHCARE-RICE': '/assets/curated-dedup/wishcare_shampoo.jpg',
  'HS-CUR-HC-CD-WISHCARE-RICE': '/assets/curated-dedup/wishcare_conditioner.jpg',

  // Plum / MaxCare cluster
  'HS-CUR-HC-OIL-MAXCARE-COCONUT': '/assets/curated-dedup/maxcare_coconut_oil.jpg',

  // Dove conditioner / mask cluster
  'HS-CUR-HC-MK-DOVE-INTENSE-REPAIR': '/assets/curated-dedup/dove_intense_mask.jpg',
};

const NEW_ACCESSORY_ITEMS: Array<Omit<Product, 'id' | 'brandId' | 'createdAt'>> = [
  {
    sku: 'HS-ACC-CLIP-01',
    name: 'Pearl & Tortoiseshell Acetate Hair Claw Clip Set',
    slug: 'pearl-tortoiseshell-hair-claw-clip-set',
    categoryId: 4,
    subcategory: 'Hair clips',
    price: 799,
    originalPrice: 1099,
    description:
      'Hand-finished cellulose acetate hair claws inlaid with lustrous freshwater-inspired pearls and reinforced gold-tone springs for effortless all-day hold.',
    ingredients: 'Cellulose Acetate, Simulated Pearl Beads, Brass Tension Spring',
    benefits: ['No-slip grip for thick or fine hair', 'Gentle snag-free teeth', 'Set of 5 versatile sizes'],
    howToUse: 'Twist hair neatly upward and secure at the crown or nape with the matching claw size.',
    variants: ['Tortoiseshell Pearl', 'Champagne Ivory', 'Warm Espresso'],
    skinTypes: [],
    hairTypes: ['all'],
    occasions: ['everyday', 'office', 'brunch', 'party'],
    tags: ['accessories', 'hair-clips', 'gift-worthy'],
    images: ['/src/assets/images/acc_hair_clips_pearl_1798027373602.jpg'],
    stockQuantity: 42,
    lowStockThreshold: 8,
    ratingAvg: 4.8,
    reviewCount: 64,
    isTrending: true,
    isBestseller: true,
    isNewArrival: true,
    isAiRecommended: true,
    isActive: true,
    customImage: true,
    imageStatus: 'VERIFIED',
  },
  {
    sku: 'HS-ACC-BAND-01',
    name: 'Champagne Velvet Pearl-Trim Knotted Headband',
    slug: 'champagne-velvet-pearl-knotted-headband',
    categoryId: 4,
    subcategory: 'Hair bands',
    price: 949,
    originalPrice: 1299,
    description:
      'Plush padded velvet headband adorned with delicate hand-sewn seed pearls along a sculpted center knot. Flexible satin-lined band prevents pressure headaches.',
    ingredients: 'Silk-Blend Velvet, Faux Seed Pearls, Satin-Wrapped Flex Core',
    benefits: ['Pinch-free flexible comfort', 'Hand-beaded pearl trim', 'Elevates everyday or festive hair'],
    howToUse: 'Slide smoothly 1–2 inches behind the hairline over loose waves or a sleek low bun.',
    variants: ['Champagne Ivory', 'Dusty Rose', 'Deep Burgundy'],
    skinTypes: [],
    hairTypes: ['all'],
    occasions: ['wedding', 'party', 'brunch', 'everyday'],
    tags: ['accessories', 'hair-bands', 'bridal-edit'],
    images: ['/src/assets/images/acc_hair_band_velvet_1798027377280.jpg'],
    stockQuantity: 28,
    lowStockThreshold: 6,
    ratingAvg: 4.9,
    reviewCount: 41,
    isTrending: true,
    isBestseller: false,
    isNewArrival: true,
    isAiRecommended: true,
    isActive: true,
    customImage: true,
    imageStatus: 'VERIFIED',
  },
  {
    sku: 'HS-ACC-SCRN-01',
    name: 'Pure Mulberry Silk Scrunchie Trio (22 Momme)',
    slug: 'pure-mulberry-silk-scrunchie-trio',
    categoryId: 4,
    subcategory: 'Scrunchies',
    price: 1199,
    originalPrice: 1599,
    description:
      'Curated set of three ultra-soft 22-momme mulberry silk scrunchies in Dusty Rose, Champagne Gold, and Deep Burgundy to prevent creases, frizz, and breakage.',
    ingredients: '100% Grade 6A Mulberry Silk (22 Momme), Soft Braided Elastic Core',
    benefits: ['Zero hair pulling or breakage', 'Smooths frizz overnight', '3 timeless luxury shades'],
    howToUse: 'Wrap gently around ponytails, messy buns, or sleep braids without over-tightening.',
    variants: ['Rose / Gold / Burgundy Trio', 'Champagne / Ivory Trio', 'Espresso / Noir Trio'],
    skinTypes: [],
    hairTypes: ['all', 'curly', 'frizzy', 'damaged'],
    occasions: ['everyday', 'travel', 'sleepwear'],
    tags: ['accessories', 'scrunchies', 'silk', 'gift-worthy'],
    images: ['/src/assets/images/acc_scrunchies_silk_1798027376352.jpg'],
    stockQuantity: 55,
    lowStockThreshold: 10,
    ratingAvg: 4.9,
    reviewCount: 112,
    isTrending: true,
    isBestseller: true,
    isNewArrival: true,
    isAiRecommended: true,
    isActive: true,
    customImage: true,
    imageStatus: 'VERIFIED',
  },
  {
    sku: 'HS-ACC-WALT-01',
    name: 'Serein Burgundy Pebbled Leather Continental Wallet',
    slug: 'serein-burgundy-pebbled-leather-wallet',
    categoryId: 4,
    subcategory: 'Wallets',
    price: 2899,
    originalPrice: 3699,
    description:
      'Structured full-grain pebbled vegan-leather zip wallet finished with a brushed champagne turn-lock tab, 12 card slots, zipped coin pouch, and RFID lining.',
    ingredients: 'Pebbled Grained Leather, Brushed Brass-Tone Hardware, Suede-Touch Lining',
    benefits: ['RFID-protected card sleeves', 'Spacious phone-ready gusset', 'Timeless burgundy finish'],
    howToUse: 'Store essentials neatly inside totes or carry solo for quick café errands.',
    variants: ['Deep Burgundy', 'Warm Taupe', 'Classic Noir'],
    skinTypes: [],
    hairTypes: [],
    occasions: ['office', 'everyday', 'travel', 'gift-worthy'],
    tags: ['accessories', 'wallets', 'leather', 'luxury'],
    images: ['/src/assets/images/acc_wallet_leather_burgundy_1798027377262.jpg'],
    stockQuantity: 24,
    lowStockThreshold: 5,
    ratingAvg: 4.8,
    reviewCount: 53,
    isTrending: false,
    isBestseller: true,
    isNewArrival: true,
    isAiRecommended: true,
    isActive: true,
    customImage: true,
    imageStatus: 'VERIFIED',
  },
  {
    sku: 'HS-ACC-BELT-01',
    name: 'Caramel Full-Grain Leather Sculpted Oval Buckle Belt',
    slug: 'caramel-leather-sculpted-oval-buckle-belt',
    categoryId: 4,
    subcategory: 'Belts',
    price: 1899,
    originalPrice: 2499,
    description:
      'Supple Italian-inspired caramel tan belt featuring tonal saddle stitching and a minimalist brushed gold oval buckle designed for tailored trousers, blazers, and dresses.',
    ingredients: 'Full-Grain Smooth Leather, Brushed Antique Gold-Tone Alloy Buckle',
    benefits: ['Reversible loop keeper', 'Pairs seamlessly with denim or dresses', 'Scratch-resistant finish'],
    howToUse: 'Cinch over high-waist trousers, linen blazers, or flowing midi dresses for refined proportion.',
    variants: ['28 in (S)', '30 in (M)', '32 in (L)', '34 in (XL)'],
    skinTypes: [],
    hairTypes: [],
    occasions: ['office', 'everyday', 'brunch', 'travel'],
    tags: ['accessories', 'belts', 'classic'],
    images: ['/src/assets/images/acc_belt_gold_buckle_1798027378556.jpg'],
    stockQuantity: 34,
    lowStockThreshold: 7,
    ratingAvg: 4.7,
    reviewCount: 38,
    isTrending: true,
    isBestseller: false,
    isNewArrival: true,
    isAiRecommended: true,
    isActive: true,
    customImage: true,
    imageStatus: 'VERIFIED',
  },
  {
    sku: 'HS-ACC-SCARF-01',
    name: 'Botanical Twill Silk Square Scarf with Gold Ring',
    slug: 'botanical-twill-silk-square-scarf-gold-ring',
    categoryId: 4,
    subcategory: 'Fashion accessories',
    price: 2199,
    originalPrice: 2799,
    description:
      'Luminous hand-rolled silk twill square scarf printed with ivory, muted rose, gold, and burgundy botanical motifs, presented with a sculpted brushed gold scarf ring.',
    ingredients: '100% Printed Silk Twill (70 × 70 cm), Brushed Gold-Tone Alloy Ring',
    benefits: ['Multi-way styling (neck, bag, hair)', 'Hand-rolled luxury edges', 'Gift-ready with scarf ring'],
    howToUse: 'Knot loosely at the collar with the ring, tie onto a structured handbag handle, or wear as a headscarf.',
    variants: ['Ivory & Burgundy (70cm)', 'Rose & Champagne (70cm)'],
    skinTypes: [],
    hairTypes: [],
    occasions: ['office', 'brunch', 'party', 'travel'],
    tags: ['accessories', 'fashion-accessories', 'scarf', 'luxury', 'gift-worthy'],
    images: ['/src/assets/images/acc_silk_scarf_editorial_1798027378365.jpg'],
    stockQuantity: 19,
    lowStockThreshold: 5,
    ratingAvg: 4.9,
    reviewCount: 47,
    isTrending: true,
    isBestseller: true,
    isNewArrival: true,
    isAiRecommended: true,
    isActive: true,
    customImage: true,
    imageStatus: 'VERIFIED',
  },
];

const CURATED_COUPONS: Coupon[] = [
  {
    id: 101,
    code: 'HERSPACE10',
    title: 'First Order Welcome',
    description: 'Get 10% OFF on your first HerSpace order across all categories (up to ₹500).',
    discountType: 'PERCENTAGE',
    discountValue: 10,
    minOrderAmount: 499,
    maxDiscountAmount: 500,
    firstOrderOnly: true,
    validFrom: '2026-01-01',
    validUntil: '2027-12-31',
    usedCount: 0,
    isActive: true,
  },
  {
    id: 102,
    code: 'BEAUTY15',
    title: 'Beauty Edit Privilege',
    description: 'Get 15% OFF on Skincare, Haircare & Makeup products (max ₹650).',
    discountType: 'PERCENTAGE',
    discountValue: 15,
    minOrderAmount: 999,
    maxDiscountAmount: 650,
    applicableCategorySlugs: ['skincare', 'haircare', 'makeup', 'beauty-tools'],
    firstOrderOnly: false,
    validFrom: '2026-01-01',
    validUntil: '2027-12-31',
    usedCount: 0,
    isActive: true,
  },
  {
    id: 103,
    code: 'FASHION20',
    title: 'Fashion Wardrobe Edit',
    description: 'Get 20% OFF on Dresses, Tops, Ethnic Wear, Handbags, Footwear & Jewellery (max ₹1,200).',
    discountType: 'PERCENTAGE',
    discountValue: 20,
    minOrderAmount: 1999,
    maxDiscountAmount: 1200,
    applicableCategorySlugs: ['fashion'],
    applicableSubcategories: ['Dresses', 'Tops', 'Ethnic wear', 'Handbags', 'Footwear', 'Jewellery'],
    firstOrderOnly: false,
    validFrom: '2026-01-01',
    validUntil: '2027-12-31',
    usedCount: 0,
    isActive: true,
  },
  {
    id: 104,
    code: 'ACCESSORY10',
    title: 'Accessories Finishing Touch',
    description: 'Get 10% OFF on Watches, Sunglasses, Hair Clips, Headbands, Scrunchies, Wallets & Belts.',
    discountType: 'PERCENTAGE',
    discountValue: 10,
    minOrderAmount: 799,
    maxDiscountAmount: 600,
    applicableSubcategories: [
      'Watches',
      'Sunglasses',
      'Hair clips',
      'Hair bands',
      'Scrunchies',
      'Wallets',
      'Belts',
      'Fashion accessories',
    ],
    firstOrderOnly: false,
    validFrom: '2026-01-01',
    validUntil: '2027-12-31',
    usedCount: 0,
    isActive: true,
  },
  {
    id: 105,
    code: 'FREESHIP',
    title: 'Complimentary Shipping',
    description: 'Free standard delivery on eligible orders above ₹499 (saves ₹79).',
    discountType: 'FREE_SHIPPING',
    discountValue: 0,
    minOrderAmount: 499,
    maxDiscountAmount: 79,
    firstOrderOnly: false,
    validFrom: '2026-01-01',
    validUntil: '2027-12-31',
    usedCount: 0,
    isActive: true,
  },
  {
    id: 106,
    code: 'LUXURY25',
    title: 'Luxury Icons Private Offer',
    description: 'Get 25% OFF on selected luxury items & orders above ₹3,499 (max ₹1,500).',
    discountType: 'PERCENTAGE',
    discountValue: 25,
    minOrderAmount: 3499,
    maxDiscountAmount: 1500,
    firstOrderOnly: false,
    validFrom: '2026-01-01',
    validUntil: '2027-12-31',
    usedCount: 0,
    isActive: true,
  },
  {
    id: 107,
    code: 'SUMMER15',
    title: 'Summer Glow Preview (Expired)',
    description: 'Seasonal archive offer — 15% off summer skincare essentials.',
    discountType: 'PERCENTAGE',
    discountValue: 15,
    minOrderAmount: 999,
    maxDiscountAmount: 400,
    firstOrderOnly: false,
    validFrom: '2026-04-01',
    validUntil: '2026-08-31',
    usedCount: 142,
    isActive: true,
  },
];

export function applyCuratedAccessoriesAndDedup(db: HerSpaceDB, now: string): boolean {
  let changed = false;

  // Ensure brand Serein Atelier (id: 4) exists for the 6 curated accessory pieces
  const sereinBrand = db.brands.find((b) => b.slug === 'serein-atelier') || db.brands.find((b) => b.id === 4) || db.brands[0];
  const brandId = sereinBrand ? sereinBrand.id : 4;

  // 1. Add the 6 new Accessories products idempotently
  let maxId = db.products.length === 0 ? 1 : Math.max(...db.products.map((p) => p.id));
  for (const item of NEW_ACCESSORY_ITEMS) {
    const existing = db.products.find((p) => p.sku === item.sku || p.slug === item.slug);
    if (!existing) {
      maxId += 1;
      db.products.push({
        ...item,
        id: maxId,
        brandId,
        createdAt: now,
      });
      changed = true;
    } else {
      if (existing.images[0] !== item.images[0] || existing.subcategory !== item.subcategory || !existing.customImage) {
        existing.images = [...item.images];
        existing.subcategory = item.subcategory;
        existing.customImage = true;
        existing.imageStatus = 'VERIFIED';
        changed = true;
      }
    }
  }

  // Ensure Fashion & Accessories category lists all new accessory subcategories
  const fashionCat = db.categories.find((c) => c.slug === 'fashion');
  if (fashionCat) {
    const requiredSubs = [
      'Dresses',
      'Tops',
      'Ethnic wear',
      'Handbags',
      'Jewellery',
      'Watches',
      'Sunglasses',
      'Hair clips',
      'Hair bands',
      'Scrunchies',
      'Wallets',
      'Belts',
      'Fashion accessories',
      'Footwear',
    ];
    for (const sub of requiredSubs) {
      if (!fashionCat.subcategories.includes(sub)) {
        fashionCat.subcategories.push(sub);
        changed = true;
      }
    }
  }

  // 2. Deduplicate remaining 11 Skincare/Haircare clusters
  for (const prod of db.products) {
    const dedupUrl = DEDUP_IMAGE_MAP[prod.sku];
    if (dedupUrl && (prod.images[0] !== dedupUrl || !prod.customImage || prod.imageStatus !== 'VERIFIED')) {
      prod.images = [dedupUrl];
      prod.customImage = true;
      prod.imageStatus = 'VERIFIED';
      changed = true;
    }
  }

  // 3. Ensure requested demo Coupons exist (preserving existing usage counts & admin-added coupons)
  for (const template of CURATED_COUPONS) {
    const existing = db.coupons.find((c) => c.code.toUpperCase() === template.code);
    if (!existing) {
      db.coupons.push({ ...template });
      changed = true;
    } else {
      const needsSync =
        existing.title !== template.title ||
        existing.description !== template.description ||
        existing.discountType !== template.discountType ||
        existing.discountValue !== template.discountValue ||
        existing.minOrderAmount !== template.minOrderAmount ||
        existing.maxDiscountAmount !== template.maxDiscountAmount ||
        JSON.stringify(existing.applicableCategorySlugs || []) !== JSON.stringify(template.applicableCategorySlugs || []) ||
        JSON.stringify(existing.applicableSubcategories || []) !== JSON.stringify(template.applicableSubcategories || []);
      if (needsSync) {
        existing.title = template.title;
        existing.description = template.description;
        existing.discountType = template.discountType;
        existing.discountValue = template.discountValue;
        existing.minOrderAmount = template.minOrderAmount;
        existing.maxDiscountAmount = template.maxDiscountAmount;
        existing.applicableCategorySlugs = template.applicableCategorySlugs;
        existing.applicableSubcategories = template.applicableSubcategories;
        existing.firstOrderOnly = template.firstOrderOnly;
        existing.validFrom = template.validFrom;
        existing.validUntil = template.validUntil;
        changed = true;
      }
    }
  }

  // Ensure banners highlight HERSPACE10 & FASHION20 cleanly
  if (Array.isArray(db.promoBanners)) {
    const b0 = db.promoBanners[0];
    if (b0 && b0.couponCode === 'WELCOME15') {
      b0.couponCode = 'HERSPACE10';
      b0.subtitle = b0.subtitle.replace('WELCOME15', 'HERSPACE10');
      changed = true;
    }
  }

  return changed;
}
