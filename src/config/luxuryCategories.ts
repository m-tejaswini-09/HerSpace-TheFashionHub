export type LuxuryCategorySlug =
  | 'skincare'
  | 'haircare'
  | 'makeup'
  | 'jewellery'
  | 'fashion'
  | 'footwear'
  | 'handbags'
  | 'bath-body'
  | 'personal-care'
  | 'accessories';

export interface SubcategoryTab {
  label: string;
  key: string;
  /** DB subcategory values (case-insensitive exact match) or keyword fallback */
  matchSubcategories: string[];
  matchKeywords?: string[];
  /** Optional dedicated showcase photo for visual subcategory cards */
  imageUrl?: string;
}

export interface CategoryPromoOffer {
  offerText: string;
  couponCode: string;
  ctaLabel: string;
}

export interface LuxuryCategoryConfig {
  slug: LuxuryCategorySlug;
  path: `/${LuxuryCategorySlug}`;
  title: string;
  caption: string;
  description: string;
  tileImage: string;
  posterImage: string;
  bannerImage: string;
  videoUrl: string;
  queryCategory: string;
  /** Empty means include all subcategories in queryCategory */
  allowedSubcategories: string[];
  subcategoryTabs: SubcategoryTab[];
  concernLabel: string;
  concerns: string[];
  eyebrow: string;
  promoOffer: CategoryPromoOffer;
}

export const LUXURY_CATEGORIES: LuxuryCategoryConfig[] = [
  {
    slug: 'skincare',
    path: '/skincare',
    title: 'Skincare',
    caption: 'Serums, creams, cleansers & SPF',
    description:
      'Barrier-loving cleansers, targeted clinical serums, cloud-soft moisturizers, and weightless sun protection crafted for calm, luminous skin.',
    tileImage: '/assets/category-tiles/skincare.jpg',
    posterImage: '/assets/category-tiles/skincare.jpg',
    bannerImage: '/src/assets/images/banner_promo_skincare_glow_1798034804849.jpg',
    videoUrl: '/assets/category-videos/skincare.mp4',
    queryCategory: 'skincare',
    allowedSubcategories: [],
    eyebrow: 'Clinical & Ritual Skincare',
    promoOffer: {
      offerText: 'Flat 15% Off Skincare Rituals',
      couponCode: 'BEAUTY15',
      ctaLabel: 'Shop Skincare',
    },
    concernLabel: 'Skin Type & Concern',
    concerns: ['Hydration', 'Brightening', 'Acne', 'Sensitive', 'Dry', 'Oily', 'Combination', 'Barrier'],
    subcategoryTabs: [
      { label: 'All Skincare', key: 'all', matchSubcategories: [] },
      { label: 'Face Wash / Cleanser', key: 'face-wash', matchSubcategories: ['Face washes'] },
      { label: 'Toner', key: 'toner', matchSubcategories: ['Toners'] },
      { label: 'Serum', key: 'serum', matchSubcategories: ['Serums'] },
      { label: 'Moisturizer', key: 'moisturizer', matchSubcategories: ['Moisturizers'] },
      { label: 'Sunscreen', key: 'sunscreen', matchSubcategories: ['Sunscreens'] },
      { label: 'Face Mask', key: 'face-mask', matchSubcategories: ['Face masks'] },
      { label: 'Exfoliator', key: 'exfoliator', matchSubcategories: ['Exfoliants'] },
      { label: 'Eye Cream', key: 'eye-cream', matchSubcategories: ['Under-eye creams'] },
      { label: 'Lip Care', key: 'lip-care', matchSubcategories: ['Lip care'] },
    ],
  },
  {
    slug: 'haircare',
    path: '/haircare',
    title: 'Haircare',
    caption: 'Shampoos, masks, oils & serums',
    description:
      'Targeted shampoos, smoothing conditioners, restorative masks, nourishing botanical oils, hair growth serums, and heat-protective styling elixirs.',
    tileImage: '/assets/category-tiles/haircare.jpg',
    posterImage: '/assets/category-tiles/haircare.jpg',
    bannerImage: '/src/assets/images/banner_promo_haircare_ritual_1798034804899.jpg',
    videoUrl: '/assets/category-videos/haircare.mp4',
    queryCategory: 'haircare',
    allowedSubcategories: [],
    eyebrow: 'Ritual Haircare Studio',
    promoOffer: {
      offerText: 'Flat 15% Off Shampoos, Masks & Serums',
      couponCode: 'BEAUTY15',
      ctaLabel: 'Shop Haircare',
    },
    concernLabel: 'Hair Type & Concern',
    concerns: ['Dry', 'Frizzy', 'Damaged', 'Fine', 'Curly', 'Hair Fall', 'Heat Protection', 'Shine'],
    subcategoryTabs: [
      { label: 'All Haircare', key: 'all', matchSubcategories: [] },
      { label: 'Shampoo', key: 'shampoo', matchSubcategories: ['Shampoos'] },
      { label: 'Conditioner', key: 'conditioner', matchSubcategories: ['Conditioners'] },
      { label: 'Hair Mask', key: 'hair-mask', matchSubcategories: ['Hair masks'] },
      { label: 'Hair Oil', key: 'hair-oil', matchSubcategories: ['Hair oils'] },
      { label: 'Hair Growth Serums', key: 'hair-growth-serums', matchSubcategories: ['Hair growth serums'] },
      { label: 'Hair Serums & Styling', key: 'hair-serums-styling', matchSubcategories: ['Hair serums & styling'] },
    ],
  },
  {
    slug: 'makeup',
    path: '/makeup',
    title: 'Makeup',
    caption: 'Lipsticks, complexion & eye edits',
    description:
      'Velvet matte lipsticks, satin complexion formulas, luminous blushes, and precision eye essentials in refined neutral and rose-tinted palettes.',
    tileImage: '/assets/category-tiles/makeup.jpg',
    posterImage: '/assets/category-tiles/makeup.jpg',
    bannerImage: '/src/assets/images/banner_promo_makeup_atelier_1798034803814.jpg',
    videoUrl: '/assets/category-videos/makeup.mp4',
    queryCategory: 'makeup',
    allowedSubcategories: [],
    eyebrow: 'Atelier Color Cosmetics',
    promoOffer: {
      offerText: 'Flat 15% Off Lipsticks & Complexion',
      couponCode: 'BEAUTY15',
      ctaLabel: 'Shop Makeup',
    },
    concernLabel: 'Finish & Skin Tone',
    concerns: ['Matte', 'Satin', 'Glossy', 'Creamy', 'Hydrating', 'Long-Wear', 'Luminous'],
    subcategoryTabs: [
      { label: 'All Makeup', key: 'all', matchSubcategories: [] },
      { label: 'Primer', key: 'primer', matchSubcategories: ['Primer'], matchKeywords: ['primer'] },
      { label: 'Foundation', key: 'foundation', matchSubcategories: ['Foundation'], matchKeywords: ['foundation'] },
      { label: 'Concealer', key: 'concealer', matchSubcategories: ['Concealer'], matchKeywords: ['concealer'] },
      { label: 'Compact', key: 'compact', matchSubcategories: ['Compact & Setting Powder'], matchKeywords: ['compact', 'powder'] },
      { label: 'Blush', key: 'blush', matchSubcategories: ['Blush'], matchKeywords: ['blush'] },
      { label: 'Highlighter', key: 'highlighter', matchSubcategories: ['Highlighters'], matchKeywords: ['highlighter'] },
      { label: 'Lipstick', key: 'lipstick', matchSubcategories: ['Lipsticks'], matchKeywords: ['lipstick'] },
      { label: 'Lip Balm', key: 'lip-balm', matchSubcategories: [], matchKeywords: ['lip balm', 'balm'] },
      { label: 'Eyeliner', key: 'eyeliner', matchSubcategories: ['Eyeliners'], matchKeywords: ['eyeliner', 'liner'] },
      { label: 'Kajal', key: 'kajal', matchSubcategories: [], matchKeywords: ['kajal', 'kohl'] },
      { label: 'Mascara', key: 'mascara', matchSubcategories: ['Mascara'], matchKeywords: ['mascara'] },
      { label: 'Eyeshadow', key: 'eyeshadow', matchSubcategories: ['Eyeshadow'], matchKeywords: ['eyeshadow', 'palette'] },
      { label: 'Makeup Remover', key: 'remover', matchSubcategories: [], matchKeywords: ['remover', 'cleansing'] },
    ],
  },
  {
    slug: 'jewellery',
    path: '/jewellery',
    title: 'Jewellery',
    caption: 'Gold necklaces, earrings & rings',
    description:
      'Delicate layered chains, sculptural gold cuffs, diamond studs, and heirloom-inspired rings finished in warm luminous tones for every occasion.',
    tileImage: '/assets/category-tiles/jewellery.jpg?v=2',
    posterImage: '/assets/category-tiles/jewellery.jpg?v=2',
    bannerImage: '/assets/category-tiles/jewellery.jpg?v=2',
    videoUrl: '/assets/category-videos/jewellery.mp4',
    queryCategory: 'fashion',
    allowedSubcategories: ['Jewellery'],
    eyebrow: 'Fine & Demi-Fine Jewellery',
    promoOffer: {
      offerText: 'Up to 25% Off Orders Above ₹2,999',
      couponCode: 'LUXURY25',
      ctaLabel: 'Shop Jewellery',
    },
    concernLabel: 'Occasion & Style',
    concerns: ['Everyday', 'Wedding', 'Party', 'Festive', 'Gold', 'Pearl', 'Diamond', 'Minimal'],
    subcategoryTabs: [
      { label: 'All Jewellery', key: 'all', matchSubcategories: [] },
      { label: 'Necklaces', key: 'necklaces', matchSubcategories: [], matchKeywords: ['necklace', 'choker', 'lariat', 'pendant'] },
      { label: 'Earrings', key: 'earrings', matchSubcategories: [], matchKeywords: ['earring', 'hoop', 'stud'] },
      { label: 'Bracelets', key: 'bracelets', matchSubcategories: [], matchKeywords: ['bracelet', 'bangle', 'cuff'] },
      { label: 'Rings', key: 'rings', matchSubcategories: [], matchKeywords: ['ring'] },
    ],
  },
  {
    slug: 'fashion',
    path: '/fashion',
    title: 'Fashion',
    caption: 'Dresses, silk separates & ethnic wear',
    description:
      'Thoughtfully tailored silhouettes, fluid silk slip dresses, soft linen separates, and contemporary ethnic ensembles in an understated palette.',
    tileImage: '/assets/category-tiles/fashion.jpg?v=2',
    posterImage: '/assets/category-tiles/fashion.jpg?v=2',
    bannerImage: '/assets/category-tiles/fashion.jpg?v=2',
    videoUrl: '/assets/category-videos/fashion.mp4',
    queryCategory: 'fashion',
    allowedSubcategories: ['Dresses', 'Tops', 'Ethnic wear'],
    eyebrow: 'Curated Womenswear Wardrobe',
    promoOffer: {
      offerText: 'Flat 20% Off Silk Dresses & Separates',
      couponCode: 'FASHION20',
      ctaLabel: 'Shop Fashion',
    },
    concernLabel: 'Occasion & Mood',
    concerns: ['Casual', 'Office', 'Party', 'Brunch', 'Wedding', 'Festive', 'Evening'],
    subcategoryTabs: [
      { label: 'All Fashion', key: 'all', matchSubcategories: [] },
      { label: 'Dresses', key: 'dresses', matchSubcategories: ['Dresses'], matchKeywords: ['dress'] },
      { label: 'Tops', key: 'tops', matchSubcategories: ['Tops'], matchKeywords: ['top', 'blouse', 'shirt'] },
      { label: 'Ethnic Wear', key: 'ethnic', matchSubcategories: ['Ethnic wear'], matchKeywords: ['saree', 'kurta', 'lehenga', 'anarkali', 'ethnic'] },
      { label: 'Party & Evening', key: 'party', matchSubcategories: [], matchKeywords: ['party', 'satin', 'silk', 'cocktail', 'evening'] },
      { label: 'Workwear', key: 'workwear', matchSubcategories: [], matchKeywords: ['linen', 'blazer', 'office', 'shirt'] },
    ],
  },
  {
    slug: 'footwear',
    path: '/footwear',
    title: 'Footwear',
    caption: 'Heels, sandals, flats & sneakers',
    description:
      'Refined strappy block heels, supple leather sandals, minimalist court sneakers, and effortless flats engineered for poise from morning to evening.',
    tileImage: '/assets/category-tiles/footwear.jpg?v=2',
    posterImage: '/assets/category-tiles/footwear.jpg?v=2',
    bannerImage: '/assets/category-tiles/footwear.jpg?v=2',
    videoUrl: '/assets/category-videos/footwear.mp4',
    queryCategory: 'fashion',
    allowedSubcategories: ['Footwear'],
    eyebrow: 'Signature Footwear Edit',
    promoOffer: {
      offerText: 'Flat 20% Off Heels, Flats & Sneakers',
      couponCode: 'FASHION20',
      ctaLabel: 'Shop Footwear',
    },
    concernLabel: 'Occasion & Silhouette',
    concerns: ['Party', 'Casual', 'Office', 'Wedding', 'Travel', 'Comfort'],
    subcategoryTabs: [
      { label: 'All Footwear', key: 'all', matchSubcategories: [] },
      { label: 'Heels', key: 'heels', matchSubcategories: [], matchKeywords: ['heel', 'stiletto', 'pump', 'block'] },
      { label: 'Sandals', key: 'sandals', matchSubcategories: [], matchKeywords: ['sandal', 'strap'] },
      { label: 'Flats & Loafers', key: 'flats', matchSubcategories: [], matchKeywords: ['flat', 'loafer', 'mule', 'ballet', 'jutti'] },
      { label: 'Sneakers', key: 'sneakers', matchSubcategories: [], matchKeywords: ['sneaker', 'trainer', 'shoe'] },
    ],
  },
  {
    slug: 'handbags',
    path: '/handbags',
    title: 'Handbags',
    caption: 'Totes, shoulder bags & clutches',
    description:
      'Structured quilted leather silhouettes, everyday totes, soft shoulder bags, and satin evening clutches crafted with subtle champagne hardware.',
    tileImage: '/assets/category-tiles/handbags.jpg?v=2',
    posterImage: '/assets/category-tiles/handbags.jpg?v=2',
    bannerImage: '/assets/category-tiles/handbags.jpg?v=2',
    videoUrl: '/assets/category-videos/handbags.mp4',
    queryCategory: 'fashion',
    allowedSubcategories: ['Handbags'],
    eyebrow: 'Leather Goods & Carryalls',
    promoOffer: {
      offerText: 'Flat 20% Off Totes, Crossbodies & Clutches',
      couponCode: 'FASHION20',
      ctaLabel: 'Shop Handbags',
    },
    concernLabel: 'Style & Occasion',
    concerns: ['Office', 'Everyday', 'Party', 'Travel', 'Evening', 'Minimal'],
    subcategoryTabs: [
      { label: 'All Handbags', key: 'all', matchSubcategories: [] },
      { label: 'Totes', key: 'totes', matchSubcategories: [], matchKeywords: ['tote', 'shopper'] },
      { label: 'Shoulder Bags', key: 'shoulder', matchSubcategories: [], matchKeywords: ['shoulder', 'hobo', 'baguette'] },
      { label: 'Crossbody & Sling', key: 'crossbody', matchSubcategories: [], matchKeywords: ['crossbody', 'sling', 'satchel'] },
      { label: 'Clutches', key: 'clutches', matchSubcategories: [], matchKeywords: ['clutch', 'evening', 'mini'] },
    ],
  },
  {
    slug: 'bath-body',
    path: '/bath-body',
    title: 'Bath & Body',
    caption: 'Body washes, scrubs & butters',
    description:
      'Whipped botanical body butters, mineral smoothing scrubs, aromatic washes, and silky hand creams designed to turn daily care into a sanctuary.',
    tileImage: '/assets/category-tiles/bath-body.jpg?v=2',
    posterImage: '/assets/category-tiles/bath-body.jpg?v=2',
    bannerImage: '/assets/category-tiles/bath-body.jpg?v=2',
    videoUrl: '/assets/category-videos/bath-body.mp4',
    queryCategory: 'personal-care',
    allowedSubcategories: ['Body lotions', 'Body washes', 'Body scrubs', 'Hand creams', 'Bath products'],
    eyebrow: 'Spa & Body Rituals',
    promoOffer: {
      offerText: 'Complimentary Shipping Above ₹999',
      couponCode: 'FREESHIP',
      ctaLabel: 'Shop Bath & Body',
    },
    concernLabel: 'Skin Need & Texture',
    concerns: ['Dry', 'Hydrating', 'Smoothing', 'Exfoliating', 'Soothing', 'Sensitive', 'Glow'],
    subcategoryTabs: [
      { label: 'All Bath & Body', key: 'all', matchSubcategories: [] },
      { label: 'Body Lotions', key: 'lotions', matchSubcategories: ['Body lotions'], matchKeywords: ['lotion', 'butter', 'cream'] },
      { label: 'Body Washes', key: 'washes', matchSubcategories: ['Body washes'], matchKeywords: ['wash', 'gel'] },
      { label: 'Body Scrubs', key: 'scrubs', matchSubcategories: ['Body scrubs'], matchKeywords: ['scrub', 'polish'] },
      { label: 'Hand Creams', key: 'hand-creams', matchSubcategories: ['Hand creams'], matchKeywords: ['hand'] },
      { label: 'Bath Rituals', key: 'bath', matchSubcategories: ['Bath products'], matchKeywords: ['bath', 'salt', 'oil', 'soap'] },
    ],
  },
  {
    slug: 'personal-care',
    path: '/personal-care',
    title: 'Personal Care',
    caption: 'Fine fragrances, mists & daily essentials',
    description:
      'Layered eaux de parfum, sunlit botanical body mists, gentle daily deodorants, and refined self-care staples curated for effortless grace.',
    tileImage: '/assets/category-tiles/personal-care.jpg?v=2',
    posterImage: '/assets/category-tiles/personal-care.jpg?v=2',
    bannerImage: '/assets/category-tiles/personal-care.jpg?v=2',
    videoUrl: '/assets/category-videos/personal-care.mp4',
    queryCategory: 'personal-care',
    allowedSubcategories: [],
    eyebrow: 'Fragrance & Daily Care',
    promoOffer: {
      offerText: 'Extra 10% Off First Order Above ₹799',
      couponCode: 'HERSPACE10',
      ctaLabel: 'Shop Personal Care',
    },
    concernLabel: 'Scent & Benefit',
    concerns: ['Floral', 'Vanilla', 'Woody', 'Fresh', 'Long-Lasting', 'Gentle', 'Hydrating'],
    subcategoryTabs: [
      { label: 'All Personal Care', key: 'all', matchSubcategories: [] },
      {
        label: 'Fragrances',
        key: 'fragrances',
        matchSubcategories: ['Fragrances'],
        matchKeywords: ['perfume', 'edp', 'eau de'],
        imageUrl: '/src/assets/images/perfume_dior_jadore_1798011767890.jpg',
      },
      {
        label: 'Body Mist',
        key: 'mists',
        matchSubcategories: ['Body mists'],
        matchKeywords: ['mist'],
        imageUrl: '/src/assets/images/pc_mist_bbw_1798011718477.jpg',
      },
      {
        label: 'Deodorants',
        key: 'deodorants',
        matchSubcategories: ['Deodorants'],
        matchKeywords: ['deodorant', 'roll'],
        imageUrl: '/src/assets/images/deodorant_rollon_clean_1797916083681.jpg',
      },
      {
        label: 'Body Lotion',
        key: 'lotions',
        matchSubcategories: ['Body lotions'],
        matchKeywords: ['lotion', 'butter'],
        imageUrl: '/src/assets/images/personalcare_body_butter_1797914430762.jpg',
      },
      {
        label: 'Body Wash',
        key: 'washes',
        matchSubcategories: ['Body washes'],
        matchKeywords: ['wash', 'shower'],
        imageUrl: '/assets/aistudio/5cc0f443eb8b4c441836d07384f27167_90b8dc41.jpg',
      },
      {
        label: 'Hand Care',
        key: 'hand-care',
        matchSubcategories: ['Hand creams'],
        matchKeywords: ['hand'],
        imageUrl: '/assets/aistudio/cf54f651a75143c83aa6910d9511f7df_e4210d3f.jpg',
      },
    ],
  },
  {
    slug: 'accessories',
    path: '/accessories',
    title: 'Accessories',
    caption: 'Watches, sunglasses, hair clips & leather goods',
    description:
      'Refined gold, silver, and rose-gold timepieces, sculpted eyewear, pearl hair clips, velvet headbands, silk scrunchies, leather wallets, belts, and printed silk scarves.',
    tileImage: '/assets/category-tiles/accessories.jpg?v=2',
    posterImage: '/assets/category-tiles/accessories.jpg?v=2',
    bannerImage: '/src/assets/images/banner_promo_accessories_edit_1798034805338.jpg',
    videoUrl: '/assets/category-videos/accessories.mp4',
    queryCategory: 'fashion',
    allowedSubcategories: [
      'Watches',
      'Sunglasses',
      'Hair clips',
      'Hair bands',
      'Scrunchies',
      'Wallets',
      'Belts',
      'Fashion accessories',
    ],
    eyebrow: 'Timepieces, Eyewear & Finishing Pieces',
    promoOffer: {
      offerText: 'Extra 10% Off Watches, Eyewear & Accents',
      couponCode: 'ACCESSORY10',
      ctaLabel: 'Shop Accessories',
    },
    concernLabel: 'Style & Finish',
    concerns: ['Rose Gold', 'Gold', 'Silver', 'Silk', 'Leather', 'Minimal', 'Statement', 'Everyday'],
    subcategoryTabs: [
      { label: 'All Accessories', key: 'all', matchSubcategories: [] },
      {
        label: 'Watches',
        key: 'watches',
        matchSubcategories: ['Watches'],
        matchKeywords: ['watch', 'timepiece'],
        imageUrl: '/src/assets/images/watch_fossil_motherofpearl_1798011690379.jpg',
      },
      {
        label: 'Sunglasses',
        key: 'sunglasses',
        matchSubcategories: ['Sunglasses'],
        matchKeywords: ['sunglass', 'eyewear', 'cat-eye', 'aviator'],
        imageUrl: '/src/assets/images/sunglass_burberry_square_1798011691470.jpg',
      },
      {
        label: 'Hair Clips',
        key: 'hair-clips',
        matchSubcategories: ['Hair clips'],
        matchKeywords: ['clip', 'claw'],
        imageUrl: '/src/assets/images/acc_hair_clips_pearl_1798027373602.jpg',
      },
      {
        label: 'Hair Bands',
        key: 'hair-bands',
        matchSubcategories: ['Hair bands'],
        matchKeywords: ['headband', 'hair band'],
        imageUrl: '/src/assets/images/acc_hair_band_velvet_1798027377280.jpg',
      },
      {
        label: 'Scrunchies',
        key: 'scrunchies',
        matchSubcategories: ['Scrunchies'],
        matchKeywords: ['scrunchie'],
        imageUrl: '/src/assets/images/acc_scrunchies_silk_1798027376352.jpg',
      },
      {
        label: 'Wallets',
        key: 'wallets',
        matchSubcategories: ['Wallets'],
        matchKeywords: ['wallet', 'card'],
        imageUrl: '/src/assets/images/acc_wallet_leather_burgundy_1798027377262.jpg',
      },
      {
        label: 'Belts',
        key: 'belts',
        matchSubcategories: ['Belts'],
        matchKeywords: ['belt'],
        imageUrl: '/src/assets/images/acc_belt_gold_buckle_1798027378556.jpg',
      },
      {
        label: 'Fashion Accessories',
        key: 'fashion-accessories',
        matchSubcategories: ['Fashion accessories'],
        matchKeywords: ['scarf', 'ring'],
        imageUrl: '/src/assets/images/acc_silk_scarf_editorial_1798027378365.jpg',
      },
    ],
  },
];

export const LUXURY_CATEGORY_MAP: Record<string, LuxuryCategoryConfig> = Object.fromEntries(
  LUXURY_CATEGORIES.map((c) => [c.slug, c]),
);

export function getLuxuryCategory(slug?: string | null): LuxuryCategoryConfig | undefined {
  if (!slug) return undefined;
  return LUXURY_CATEGORY_MAP[slug.toLowerCase()];
}

export function isLuxuryCategorySlug(slug?: string | null): slug is LuxuryCategorySlug {
  return Boolean(slug && LUXURY_CATEGORY_MAP[slug.toLowerCase()]);
}
