import type { Brand, Category, Product } from './types';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export const ALL_NEW_CATEGORY_DEFS: Category[] = [
  {
    id: 6,
    name: 'Innerwear & Sleepwear',
    slug: 'innerwear-sleepwear',
    description: 'Breathable cotton-modal lingerie, seamless everyday essentials and champagne silk pyjama sets.',
    heroImageUrl: '/src/assets/images/innerwear_lounge_sleepwear_1797915637714.jpg',
    subcategories: ['Sleepwear', 'Lingerie', 'Loungewear', 'Seamless essentials'],
    displayOrder: 6,
  },
  {
    id: 7,
    name: 'Activewear',
    slug: 'activewear',
    description: 'Sculpting yoga leggings, breathable sports bras, studio co-ords and everyday gym essentials.',
    heroImageUrl: '/src/assets/images/activewear_gym_set_1797915639396.jpg',
    subcategories: ['Leggings', 'Sports bras', 'Co-ord sets', 'Gym essentials'],
    displayOrder: 7,
  },
  {
    id: 8,
    name: 'Beauty Tools',
    slug: 'beauty-tools',
    description: 'Ionic hair dryers, ceramic straighteners, detangling brushes, sponges and salon grooming tools.',
    heroImageUrl: '/src/assets/images/beauty_tools_hair_styler_1797915639747.jpg',
    subcategories: ['Hair stylers', 'Hair brushes', 'Makeup tools', 'Grooming tools'],
    displayOrder: 8,
  },
];

// Full photo pools matched strictly by category & subcategory
const PHOTO_POOLS = {
  skincareSerum: [
    '/src/assets/images/skincare_serum_dropper_1797914009041.jpg',
    '/src/assets/images/skincare_kbeauty_trio_1797915639807.jpg',
    '/src/assets/images/product_skincare_serum_1797912955862.jpg',
  ],
  skincareToner: [
    '/src/assets/images/skincare_toner_bottle_1797914009351.jpg',
    '/src/assets/images/skincare_kbeauty_trio_1797915639807.jpg',
  ],
  skincareMoisturizer: ['/src/assets/images/skincare_moisturizer_jar_1797914008828.jpg'],
  skincareSunscreen: ['/src/assets/images/skincare_sunscreen_tube_1797914009071.jpg'],
  skincareCleanser: ['/src/assets/images/skincare_cleanser_pump_1797914010333.jpg'],
  skincareEye: ['/src/assets/images/skincare_eyecream_tube_1797914428041.jpg'],
  skincareBalmLip: ['/src/assets/images/skincare_cleansing_balm_lip_1797915307306.jpg'],
  skincareMask: ['/src/assets/images/skincare_sleeping_mask_1797914011232.jpg'],

  makeupComplexion: ['/src/assets/images/makeup_foundation_concealer_1797914429252.jpg'],
  makeupEye: ['/src/assets/images/makeup_eyeshadow_mascara_1797914428353.jpg'],
  makeupLip: ['/src/assets/images/product_makeup_lipstick_1797912956870.jpg'],
  makeupGloss: ['/src/assets/images/makeup_lip_gloss_tubes_1797915306804.jpg'],
  makeupBrushesBlush: ['/src/assets/images/makeup_brushes_blush_highlighter_1797915306657.jpg'],

  hairShampoo: ['/src/assets/images/haircare_shampoo_conditioner_1797914430103.jpg'],
  hairMask: ['/src/assets/images/haircare_mask_scrub_jar_1797915307898.jpg'],
  hairOil: ['/src/assets/images/product_haircare_elixir_1797912956259.jpg'],

  fashionDress: [
    '/src/assets/images/campaign_flowing_dress_1797914966137.jpg',
    '/src/assets/images/campaign_western_party_1797914966019.jpg',
  ],
  fashionEthnic: ['/src/assets/images/campaign_saree_ethnic_1797914966232.jpg'],
  fashionBag: [
    '/src/assets/images/fashion_designer_tote_heels_1797914429821.jpg',
    '/src/assets/images/product_fashion_accessories_1797912957041.jpg',
  ],
  fashionJewellery: ['/src/assets/images/campaign_gold_jewellery_1797914965827.jpg'],
  fashionFootwear: [
    '/src/assets/images/fashion_strappy_heels_1797915307100.jpg',
    '/src/assets/images/footwear_sneakers_loafers_1797915641810.jpg',
  ],
  fashionWatches: [
    '/src/assets/images/product_fashion_accessories_1797912957041.jpg',
    '/src/assets/images/campaign_sunglasses_watch_1797914967528.jpg',
  ],
  fashionSunglasses: ['/src/assets/images/campaign_sunglasses_watch_1797914967528.jpg'],

  personalPerfume: [
    '/src/assets/images/perfume_designer_collection_1797915641268.jpg',
    '/src/assets/images/product_fragrance_bottle_1797912957386.jpg',
  ],
  personalBodyWash: ['/src/assets/images/personalcare_body_wash_scrub_1797915307735.jpg'],
  personalBodyButter: ['/src/assets/images/personalcare_body_butter_1797914430762.jpg'],

  innerwear: ['/src/assets/images/innerwear_lounge_sleepwear_1797915637714.jpg'],
  activewear: ['/src/assets/images/activewear_gym_set_1797915639396.jpg'],
  beautyTools: ['/src/assets/images/beauty_tools_hair_styler_1797915639747.jpg'],
};

/**
 * Ensures any single-size liquid, cream, perfume, haircare, or body-care product
 * exposes realistic selectable mL / g volume options right on the product card.
 */
export function expandVolumeVariants(categoryId: number, subcategory: string, current: string[]): string[] {
  if (current.length >= 2) return current;
  const s = subcategory.toLowerCase();
  const base = (current[0] || '').toLowerCase();

  if (categoryId === 1) {
    if (s.includes('eye')) return ['15 ml', '30 ml'];
    if (s.includes('lip')) return ['8 g', '15 g', '20 g'];
    if (s.includes('sunscreen')) return ['50 g', '80 g', '100 g'];
    if (s.includes('mask') || s.includes('balm')) return ['50 g', '100 g', '150 g'];
    if (s.includes('moisturizer')) return ['50 ml', '100 ml', '150 ml'];
    if (s.includes('face wash') || s.includes('toner') || s.includes('essence') || s.includes('exfoliant')) {
      return ['100 ml', '150 ml', '250 ml'];
    }
    if (base.includes('patch')) return ['24 Patches', '48 Patches', '72 Patches'];
    return ['30 ml', '50 ml', '100 ml'];
  }
  if (categoryId === 2) {
    if (s.includes('foundation')) return ['30 ml', '50 ml'];
    if (s.includes('primer')) return ['15 ml', '30 ml'];
    if (s.includes('gloss') || s.includes('mascara') || s.includes('eyeliner')) return ['6 ml', '10 ml'];
    return current;
  }
  if (categoryId === 3) {
    if (s.includes('oil') || s.includes('serum')) return ['50 ml', '100 ml', '200 ml'];
    if (s.includes('mask') || s.includes('scrub')) return ['150 g', '250 g', '500 g'];
    return ['200 ml', '350 ml', '500 ml'];
  }
  if (categoryId === 5) {
    if (s.includes('fragrance') || s.includes('perfume')) return ['30 ml', '50 ml', '100 ml'];
    if (s.includes('mist')) return ['100 ml', '150 ml', '250 ml'];
    if (s.includes('hand')) return ['30 ml', '75 ml', '150 ml'];
    if (s.includes('deodorant')) return ['50 ml', '100 ml'];
    if (s.includes('scrub')) return ['250 g', '500 g'];
    return ['200 ml', '350 ml', '500 ml'];
  }
  return current;
}

interface DeptBrandList {
  categoryId: number;
  subcategoryPool: string[];
  originDefault: string;
  tagline: string;
  priceRange: [number, number];
  variantsFor: (sub: string) => string[];
  productTitleFor: (brand: string, sub: string) => string;
  photoFor: (sub: string, idx: number) => string;
  brands: { name: string; origin?: string }[];
}

const DEPT_LISTS: DeptBrandList[] = [
  // 1. Haircare Brands (30)
  {
    categoryId: 3,
    subcategoryPool: ['Shampoos', 'Conditioners', 'Hair masks', 'Hair oils', 'Hair serums', 'Leave-in treatments'],
    originDefault: 'Global',
    tagline: 'Salon-Trusted Haircare',
    priceRange: [449, 2890],
    variantsFor: (sub) =>
      sub.includes('mask') ? ['150 g', '250 g', '500 g'] : sub.includes('oil') || sub.includes('serum') ? ['50 ml', '100 ml', '200 ml'] : ['200 ml', '350 ml', '500 ml'],
    productTitleFor: (brand, sub) => {
      if (sub === 'Shampoos') return `${brand} Bond Repair Nourishing Shampoo`;
      if (sub === 'Conditioners') return `${brand} Moisture Silk Smoothing Conditioner`;
      if (sub === 'Hair masks') return `${brand} Intense Keratin Deep Hair Mask`;
      if (sub === 'Hair oils') return `${brand} Botanical Shine Elixir Hair Oil`;
      if (sub === 'Hair serums') return `${brand} Anti-Frizz Glass Shine Hair Serum`;
      return `${brand} Velvet Detangling Leave-In Cream`;
    },
    photoFor: (sub, idx) =>
      sub.includes('mask') ? PHOTO_POOLS.hairMask[0] : sub.includes('Shampoo') || sub.includes('Conditioner') ? PHOTO_POOLS.hairShampoo[0] : PHOTO_POOLS.hairOil[idx % PHOTO_POOLS.hairOil.length],
    brands: [
      { name: 'Bare Anatomy', origin: 'India' }, { name: 'Minimalist', origin: 'India' }, { name: 'Plum', origin: 'India' },
      { name: 'Mamaearth', origin: 'India' }, { name: 'WishCare', origin: 'India' }, { name: 'Arata', origin: 'India' },
      { name: 'Fix My Curls', origin: 'India' }, { name: 'Indulekha', origin: 'India' }, { name: 'Vedix', origin: 'India' },
      { name: 'Pilgrim', origin: 'India' }, { name: 'Love Beauty & Planet', origin: 'Global' }, { name: 'Biotique', origin: 'India' },
      { name: 'Forest Essentials', origin: 'India' }, { name: 'Brillare', origin: 'India' }, { name: 'BBlunt', origin: 'India' },
      { name: 'Streax', origin: 'India' }, { name: "L'Oréal Paris", origin: 'France' }, { name: 'Kérastase', origin: 'Paris' },
      { name: 'Olaplex', origin: 'USA' }, { name: 'Schwarzkopf', origin: 'Germany' }, { name: 'Wella Professionals', origin: 'Germany' },
      { name: 'Matrix', origin: 'USA' }, { name: 'Moroccanoil', origin: 'Israel' }, { name: 'OGX', origin: 'USA' },
      { name: 'TRESemmé', origin: 'USA' }, { name: 'Pantene', origin: 'Switzerland' }, { name: 'Dove', origin: 'UK' },
      { name: 'Aveda', origin: 'USA' }, { name: 'Redken', origin: 'New York' }, { name: 'Tangle Teezer', origin: 'London' },
    ],
  },

  // 2. Dresses & Women's Clothing Brands (40)
  {
    categoryId: 4,
    subcategoryPool: ['Ethnic wear', 'Dresses', 'Tops'],
    originDefault: 'India',
    tagline: 'Contemporary & Ethnic Couture',
    priceRange: [1299, 4490],
    variantsFor: () => ['XS', 'S', 'M', 'L', 'XL'],
    productTitleFor: (brand, sub) =>
      sub === 'Ethnic wear' ? `${brand} Festive Embroidered Saree & Kurta Edit` : sub === 'Tops' ? `${brand} Soft Draped Satin Blouse` : `${brand} Signature Flowing Midi Dress`,
    photoFor: (sub, idx) =>
      sub === 'Ethnic wear' ? PHOTO_POOLS.fashionEthnic[0] : PHOTO_POOLS.fashionDress[idx % PHOTO_POOLS.fashionDress.length],
    brands: [
      { name: 'Biba', origin: 'India' }, { name: 'W for Woman', origin: 'India' }, { name: 'Aurelia', origin: 'India' },
      { name: 'Libas', origin: 'India' }, { name: 'Fabindia', origin: 'India' }, { name: 'Global Desi', origin: 'India' },
      { name: 'Soch', origin: 'India' }, { name: 'Manyavar Mohey', origin: 'India' }, { name: 'Anouk', origin: 'India' },
      { name: 'Rangriti', origin: 'India' }, { name: 'Indya', origin: 'India' }, { name: 'House of Masaba', origin: 'India' },
      { name: 'Suta', origin: 'India' }, { name: 'Aachho', origin: 'India' }, { name: 'Jaypore', origin: 'India' },
      { name: 'Koskii', origin: 'India' }, { name: 'Fashor', origin: 'India' }, { name: 'Melange', origin: 'India' },
      { name: 'Zara', origin: 'Spain' }, { name: 'H&M', origin: 'Sweden' }, { name: 'Mango', origin: 'Spain' },
      { name: 'Forever New', origin: 'Australia' }, { name: 'ONLY', origin: 'Denmark' }, { name: 'Vero Moda', origin: 'Denmark' },
      { name: 'AND', origin: 'India' }, { name: 'Allen Solly', origin: 'India' }, { name: 'Westside', origin: 'India' },
      { name: 'Marks & Spencer', origin: 'UK' }, { name: 'Urbanic', origin: 'UK' }, { name: 'Newme', origin: 'India' },
      { name: 'Freakins', origin: 'India' }, { name: 'Outcast', origin: 'India' }, { name: 'Sassafras', origin: 'India' },
      { name: 'Tokyo Talkies', origin: 'India' }, { name: 'DressBerry', origin: 'India' }, { name: 'Myntra FWD', origin: 'India' },
      { name: "Levi's", origin: 'USA' }, { name: 'GAP', origin: 'USA' }, { name: 'Superdry', origin: 'UK' },
      { name: 'Aritzia', origin: 'Canada' },
    ],
  },

  // 3. Handbag Brands (33)
  {
    categoryId: 4,
    subcategoryPool: ['Handbags'],
    originDefault: 'Global',
    tagline: 'Sculpted Handbags & Totes',
    priceRange: [1499, 4950],
    variantsFor: () => ['Mini', 'Medium', 'Large Tote'],
    productTitleFor: (brand) => `${brand} Structured Quilted Shoulder Tote`,
    photoFor: (_sub, idx) => PHOTO_POOLS.fashionBag[idx % PHOTO_POOLS.fashionBag.length],
    brands: [
      { name: 'Lavie', origin: 'India' }, { name: 'Baggit', origin: 'India' }, { name: 'Zouk', origin: 'India' },
      { name: 'Lino Perros', origin: 'India' }, { name: 'Caprese', origin: 'India' }, { name: 'Hidesign', origin: 'India' },
      { name: 'Esbeda', origin: 'India' }, { name: 'Miraggio', origin: 'India' }, { name: 'DailyObjects', origin: 'India' },
      { name: 'Mokobara', origin: 'India' }, { name: 'Chumbak', origin: 'India' }, { name: 'The House of Tara', origin: 'India' },
      { name: 'Accessorize London', origin: 'London' }, { name: 'LULU & SKY', origin: 'India' }, { name: 'Allen Solly', origin: 'India' },
      { name: 'Michael Kors', origin: 'New York' }, { name: 'Coach', origin: 'New York' }, { name: 'Kate Spade', origin: 'New York' },
      { name: 'Charles & Keith', origin: 'Singapore' }, { name: 'Guess', origin: 'USA' }, { name: 'Aldo', origin: 'Canada' },
      { name: 'Tory Burch', origin: 'New York' }, { name: 'Furla', origin: 'Italy' }, { name: 'Gucci', origin: 'Italy' },
      { name: 'Prada', origin: 'Italy' }, { name: 'Louis Vuitton', origin: 'France' }, { name: 'Dior', origin: 'France' },
      { name: 'Chanel', origin: 'France' }, { name: 'Coccinelle', origin: 'Italy' }, { name: 'Longchamp', origin: 'Paris' },
      { name: 'JW PEI', origin: 'Los Angeles' }, { name: 'Marc Jacobs', origin: 'New York' }, { name: 'Polène', origin: 'Paris' },
    ],
  },

  // 4. Jewellery Brands (27 unique)
  {
    categoryId: 4,
    subcategoryPool: ['Jewellery'],
    originDefault: 'India',
    tagline: 'Fine Gold, Silver & Pearl Craft',
    priceRange: [899, 4890],
    variantsFor: () => ['16 in Chain', '18 in Chain', 'Gift Box'],
    productTitleFor: (brand) => `${brand} Luminous Pearl & Gold Layered Necklace`,
    photoFor: () => PHOTO_POOLS.fashionJewellery[0],
    brands: [
      { name: 'GIVA', origin: 'India' }, { name: 'Tanishq', origin: 'India' }, { name: 'Mia by Tanishq', origin: 'India' },
      { name: 'CaratLane', origin: 'India' }, { name: 'Melorra', origin: 'India' }, { name: "Kushal's", origin: 'India' },
      { name: 'Voylla', origin: 'India' }, { name: 'Zaveri Pearls', origin: 'India' }, { name: 'Shaya by CaratLane', origin: 'India' },
      { name: 'Palmonas', origin: 'India' }, { name: 'Sukkhi', origin: 'India' }, { name: 'Tribe Amrapali', origin: 'India' },
      { name: 'Amrapali Jewels', origin: 'India' }, { name: 'Pipa Bella', origin: 'India' }, { name: 'Isharya', origin: 'India' },
      { name: 'Quirksmith', origin: 'India' }, { name: 'Rubans', origin: 'India' }, { name: 'Shyle', origin: 'India' },
      { name: 'Swarovski', origin: 'Austria' }, { name: 'Pandora', origin: 'Denmark' }, { name: 'Tiffany & Co.', origin: 'New York' },
      { name: 'Cartier', origin: 'Paris' }, { name: 'Bulgari', origin: 'Rome' }, { name: 'Swarovski Created Diamonds', origin: 'Austria' },
      { name: 'Mejuri', origin: 'Canada' }, { name: 'Monica Vinader', origin: 'UK' }, { name: 'Missoma', origin: 'London' },
    ],
  },

  // 5. Footwear Brands (24)
  {
    categoryId: 4,
    subcategoryPool: ['Footwear'],
    originDefault: 'Global',
    tagline: 'Heels, Loafers & Everyday Sneakers',
    priceRange: [1299, 4499],
    variantsFor: () => ['UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8'],
    productTitleFor: (brand, _s) =>
      ['Nike', 'Adidas', 'Puma', 'Skechers', 'Campus', 'Crocs', 'Birkenstock', "Neeman's", 'Solethreads'].includes(brand)
        ? `${brand} Cloud-Cushion Low-Top Sneakers`
        : `${brand} Strappy Evening Block Heels`,
    photoFor: (_s, idx) => PHOTO_POOLS.fashionFootwear[idx % PHOTO_POOLS.fashionFootwear.length],
    brands: [
      { name: 'Bata', origin: 'India' }, { name: 'Metro Shoes', origin: 'India' }, { name: 'Mochi', origin: 'India' },
      { name: 'Inc.5', origin: 'India' }, { name: 'Catwalk', origin: 'India' }, { name: 'Charles & Keith', origin: 'Singapore' },
      { name: 'Aldo', origin: 'Canada' }, { name: 'Steve Madden', origin: 'New York' }, { name: 'Clarks', origin: 'UK' },
      { name: 'Crocs', origin: 'USA' }, { name: 'Birkenstock', origin: 'Germany' }, { name: 'Nike', origin: 'USA' },
      { name: 'Adidas', origin: 'Germany' }, { name: 'Puma', origin: 'Germany' }, { name: 'Skechers', origin: 'USA' },
      { name: 'Campus', origin: 'India' }, { name: 'Fizzy Goblet', origin: 'India' }, { name: "Neeman's", origin: 'India' },
      { name: 'Solethreads', origin: 'India' }, { name: 'Tresmode', origin: 'India' }, { name: 'Dune London', origin: 'London' },
      { name: 'FitFlop', origin: 'UK' }, { name: 'Hush Puppies', origin: 'USA' }, { name: 'Melissa', origin: 'Brazil' },
    ],
  },

  // 6. Makeup Brands (25)
  {
    categoryId: 2,
    subcategoryPool: ['Foundation', 'Lipsticks', 'Lip gloss', 'Blush', 'Eyeshadow', 'Mascara'],
    originDefault: 'Global',
    tagline: 'Pro Pigment & Everyday Glam',
    priceRange: [349, 3600],
    variantsFor: (sub) =>
      sub === 'Foundation' ? ['30 ml', '50 ml'] : sub === 'Lip gloss' || sub === 'Mascara' ? ['6 ml', '10 ml'] : ['Soft Rose', 'Warm Nude', 'Berry Wine'],
    productTitleFor: (brand, sub) => `${brand} Velvet ${sub === 'Lipsticks' ? 'Matte Lipstick' : sub}`,
    photoFor: (sub) => {
      if (sub === 'Foundation') return PHOTO_POOLS.makeupComplexion[0];
      if (sub === 'Lip gloss') return PHOTO_POOLS.makeupGloss[0];
      if (sub === 'Blush') return PHOTO_POOLS.makeupBrushesBlush[0];
      if (sub === 'Eyeshadow' || sub === 'Mascara') return PHOTO_POOLS.makeupEye[0];
      return PHOTO_POOLS.makeupLip[0];
    },
    brands: [
      { name: 'MAC', origin: 'Toronto' }, { name: 'Maybelline', origin: 'New York' }, { name: 'Lakmé', origin: 'India' },
      { name: 'Huda Beauty', origin: 'Dubai' }, { name: 'Kay Beauty', origin: 'India' }, { name: 'Sugar Cosmetics', origin: 'India' },
      { name: 'Nykaa Cosmetics', origin: 'India' }, { name: 'Swiss Beauty', origin: 'India' }, { name: 'Colorbar', origin: 'India' },
      { name: 'Faces Canada', origin: 'Canada' }, { name: 'Charlotte Tilbury', origin: 'London' }, { name: 'Rare Beauty', origin: 'USA' },
      { name: 'Fenty Beauty', origin: 'USA' }, { name: 'NARS', origin: 'New York' }, { name: 'Too Faced', origin: 'USA' },
      { name: 'KIKO Milano', origin: 'Italy' }, { name: 'e.l.f. Cosmetics', origin: 'USA' }, { name: 'Makeup Revolution', origin: 'UK' },
      { name: 'PAC', origin: 'India' }, { name: 'MARS Cosmetics', origin: 'India' }, { name: 'Bobbi Brown', origin: 'New York' },
      { name: 'Benefit Cosmetics', origin: 'USA' }, { name: 'Anastasia Beverly Hills', origin: 'USA' }, { name: 'Milani', origin: 'USA' },
      { name: 'Urban Decay', origin: 'USA' },
    ],
  },

  // 8. Perfume & Fragrance Brands (25)
  {
    categoryId: 5,
    subcategoryPool: ['Fragrances'],
    originDefault: 'Paris',
    tagline: 'Signature Haute Parfumerie',
    priceRange: [599, 4950],
    variantsFor: () => ['30 ml', '50 ml', '100 ml'],
    productTitleFor: (brand) => `${brand} Luminous Eau de Parfum`,
    photoFor: (_s, idx) => PHOTO_POOLS.personalPerfume[idx % PHOTO_POOLS.personalPerfume.length],
    brands: [
      { name: 'Chanel', origin: 'France' }, { name: 'Dior', origin: 'France' }, { name: 'Gucci', origin: 'Italy' },
      { name: 'Versace', origin: 'Italy' }, { name: 'Carolina Herrera', origin: 'Spain' }, { name: 'YSL', origin: 'Paris' },
      { name: 'Burberry', origin: 'London' }, { name: 'Calvin Klein', origin: 'USA' }, { name: 'Armani', origin: 'Italy' },
      { name: 'Zara', origin: 'Spain' }, { name: 'Kayali', origin: 'Dubai' }, { name: "Victoria's Secret", origin: 'USA' },
      { name: 'Bath & Body Works', origin: 'USA' }, { name: 'Skinn by Titan', origin: 'India' }, { name: 'Ajmal', origin: 'UAE' },
      { name: 'Bella Vita', origin: 'India' }, { name: 'Renee', origin: 'India' }, { name: 'Plum', origin: 'India' },
      { name: 'Nykaa Moi', origin: 'India' }, { name: 'Sol de Janeiro', origin: 'Brazil' }, { name: 'Jo Malone London', origin: 'London' },
      { name: 'Lancôme', origin: 'France' }, { name: 'Narciso Rodriguez', origin: 'USA' }, { name: 'Maison Margiela', origin: 'Paris' },
      { name: 'Giorgio Armani', origin: 'Italy' },
    ],
  },

  // 9. Watches Brands (15)
  {
    categoryId: 4,
    subcategoryPool: ['Watches'],
    originDefault: 'Global',
    tagline: 'Refined Everyday Timepieces',
    priceRange: [1995, 4990],
    variantsFor: () => ['28 mm', '32 mm', '36 mm'],
    productTitleFor: (brand) => `${brand} Rose-Gold Mesh Analog Watch`,
    photoFor: (_s, idx) => PHOTO_POOLS.fashionWatches[idx % PHOTO_POOLS.fashionWatches.length],
    brands: [
      { name: 'Titan', origin: 'India' }, { name: 'Fastrack', origin: 'India' }, { name: 'Fossil', origin: 'USA' },
      { name: 'Casio', origin: 'Japan' }, { name: 'Michael Kors', origin: 'USA' }, { name: 'Daniel Wellington', origin: 'Sweden' },
      { name: 'Guess', origin: 'USA' }, { name: 'Tommy Hilfiger', origin: 'USA' }, { name: 'Emporio Armani', origin: 'Italy' },
      { name: 'Olivia Burton', origin: 'London' }, { name: 'Rado', origin: 'Switzerland' }, { name: 'Tissot', origin: 'Switzerland' },
      { name: 'Coach', origin: 'New York' }, { name: 'Citizen', origin: 'Japan' }, { name: 'Timex', origin: 'USA' },
    ],
  },

  // 10. Sunglasses & Eyewear Brands (15)
  {
    categoryId: 4,
    subcategoryPool: ['Sunglasses'],
    originDefault: 'Global',
    tagline: 'UV400 Sculpted Eyewear',
    priceRange: [1290, 4890],
    variantsFor: () => ['Tortoiseshell', 'Noir Black', 'Champagne Gold'],
    productTitleFor: (brand) => `${brand} Polarized Cat-Eye UV400 Sunglasses`,
    photoFor: () => PHOTO_POOLS.fashionSunglasses[0],
    brands: [
      { name: 'Lenskart', origin: 'India' }, { name: 'Vincent Chase', origin: 'India' }, { name: 'John Jacobs', origin: 'India' },
      { name: 'Ray-Ban', origin: 'Italy' }, { name: 'Oakley', origin: 'USA' }, { name: 'Prada', origin: 'Italy' },
      { name: 'Gucci', origin: 'Italy' }, { name: 'Vogue Eyewear', origin: 'Italy' }, { name: 'Polaroid', origin: 'USA' },
      { name: 'IDEE', origin: 'India' }, { name: 'Fastrack', origin: 'India' }, { name: 'Tommy Hilfiger', origin: 'USA' },
      { name: 'Carrera', origin: 'Austria' }, { name: 'Michael Kors', origin: 'USA' }, { name: 'Burberry', origin: 'London' },
    ],
  },

  // 11. Innerwear, Lingerie & Sleepwear Brands (15)
  {
    categoryId: 6,
    subcategoryPool: ['Sleepwear', 'Lingerie', 'Loungewear', 'Seamless essentials'],
    originDefault: 'India',
    tagline: 'Soft Breathable Everyday Comfort',
    priceRange: [699, 2899],
    variantsFor: () => ['XS', 'S', 'M', 'L', 'XL'],
    productTitleFor: (brand, sub) =>
      sub === 'Sleepwear' ? `${brand} Champagne Satin Pyjama Set` : sub === 'Lingerie' ? `${brand} Soft Cotton-Modal Bralette` : `${brand} Cloud Lounge Seamless Set`,
    photoFor: () => PHOTO_POOLS.innerwear[0],
    brands: [
      { name: 'Zivame', origin: 'India' }, { name: 'Clovia', origin: 'India' }, { name: 'Enamor', origin: 'India' },
      { name: 'Triumph', origin: 'Switzerland' }, { name: 'Jockey', origin: 'USA' }, { name: 'Amante', origin: 'India' },
      { name: 'Hunkemöller', origin: 'Netherlands' }, { name: "Victoria's Secret", origin: 'USA' }, { name: 'Marks & Spencer', origin: 'UK' },
      { name: 'PrettySecrets', origin: 'India' }, { name: 'Nykd by Nykaa', origin: 'India' }, { name: 'Da Intimo', origin: 'India' },
      { name: 'Shyaway', origin: 'India' }, { name: 'Soie', origin: 'India' }, { name: 'Under Armour', origin: 'USA' },
    ],
  },

  // 12. Activewear & Gym Wear Brands (15)
  {
    categoryId: 7,
    subcategoryPool: ['Leggings', 'Sports bras', 'Co-ord sets', 'Gym essentials'],
    originDefault: 'Global',
    tagline: 'Studio-Ready Active Silhouettes',
    priceRange: [999, 3990],
    variantsFor: () => ['XS', 'S', 'M', 'L', 'XL'],
    productTitleFor: (brand, sub) =>
      sub === 'Leggings' ? `${brand} High-Rise Ribbed Yoga Leggings` : sub === 'Sports bras' ? `${brand} Soft Support Studio Sports Bra` : `${brand} Sculpting Active Co-Ord Set`,
    photoFor: () => PHOTO_POOLS.activewear[0],
    brands: [
      { name: 'Nike', origin: 'USA' }, { name: 'Adidas', origin: 'Germany' }, { name: 'Puma', origin: 'Germany' },
      { name: 'HRX', origin: 'India' }, { name: 'Blissclub', origin: 'India' }, { name: 'Cultsport', origin: 'India' },
      { name: 'Decathlon', origin: 'France' }, { name: 'Under Armour', origin: 'USA' }, { name: 'Reebok', origin: 'USA' },
      { name: 'Skechers', origin: 'USA' }, { name: 'Fabletics', origin: 'USA' }, { name: 'Gymshark', origin: 'UK' },
      { name: 'Athleta', origin: 'USA' }, { name: 'Lululemon', origin: 'Canada' }, { name: 'Adidas Originals', origin: 'Germany' },
    ],
  },

  // 13. Beauty Tools & Accessories Brands (14 unique)
  {
    categoryId: 8,
    subcategoryPool: ['Hair stylers', 'Hair brushes', 'Makeup tools', 'Grooming tools'],
    originDefault: 'Global',
    tagline: 'Precision Salon Styling Tools',
    priceRange: [399, 4990],
    variantsFor: () => ['Standard', 'Pro Edition', 'Travel Size'],
    productTitleFor: (brand, sub) =>
      sub === 'Hair brushes' ? `${brand} Gentle Detangling Paddle Brush` : sub === 'Makeup tools' ? `${brand} Ultra-Soft Artistry Brush Kit` : `${brand} Ceramic Ionic Hair Styler & Dryer`,
    photoFor: (sub) => (sub === 'Makeup tools' ? PHOTO_POOLS.makeupBrushesBlush[0] : PHOTO_POOLS.beautyTools[0]),
    brands: [
      { name: 'Vega', origin: 'India' }, { name: 'Philips', origin: 'Netherlands' }, { name: 'Dyson', origin: 'UK' },
      { name: 'Alan Truman', origin: 'India' }, { name: 'Ikonic', origin: 'India' }, { name: 'Tangle Teezer', origin: 'UK' },
      { name: 'Real Techniques', origin: 'USA' }, { name: 'PAC', origin: 'India' }, { name: 'Miniso', origin: 'Japan' },
      { name: 'Nykaa', origin: 'India' }, { name: 'Bronson Professional', origin: 'India' }, { name: 'Wet Brush', origin: 'USA' },
      { name: 'Conair', origin: 'USA' }, { name: 'GUBB', origin: 'India' },
    ],
  },

  // 14. Women's Lifestyle & Personal Care Brands (15)
  {
    categoryId: 5,
    subcategoryPool: ['Body lotions', 'Body washes', 'Body scrubs', 'Bath products'],
    originDefault: 'India',
    tagline: 'Mindful Daily Self-Care Rituals',
    priceRange: [299, 2499],
    variantsFor: (sub) => (sub === 'Body scrubs' ? ['250 g', '500 g'] : ['200 ml', '350 ml', '500 ml']),
    productTitleFor: (brand, sub) =>
      sub === 'Body washes' ? `${brand} Botanical Shower Gel` : sub === 'Body scrubs' ? `${brand} Whipped Rose Sugar Scrub` : sub === 'Bath products' ? `${brand} Calming Aromatherapy Bath Soak` : `${brand} Velvet Shea Body Butter Lotion`,
    photoFor: (sub) => (sub === 'Body washes' || sub === 'Body scrubs' || sub === 'Bath products' ? PHOTO_POOLS.personalBodyWash[0] : PHOTO_POOLS.personalBodyButter[0]),
    brands: [
      { name: 'Bath & Body Works', origin: 'USA' }, { name: 'The Body Shop', origin: 'UK' }, { name: 'Forest Essentials', origin: 'India' },
      { name: 'Kama Ayurveda', origin: 'India' }, { name: 'Soulflower', origin: 'India' }, { name: 'Juicy Chemistry', origin: 'India' },
      { name: 'Nykaa Naturals', origin: 'India' }, { name: "Plum BodyLovin'", origin: 'India' }, { name: 'Sol de Janeiro', origin: 'Brazil' },
      { name: 'Lush', origin: 'UK' }, { name: "Palmer's", origin: 'USA' }, { name: 'Vaseline', origin: 'Global' },
      { name: 'Dove', origin: 'UK' }, { name: 'Nivea', origin: 'Germany' }, { name: 'Fiama', origin: 'India' },
    ],
  },
];

export function buildAllDirectoryData(
  existingBrands: Brand[],
  existingProducts: Product[],
  now = '2026-12-01T09:00:00.000Z',
): { newBrands: Brand[]; newProducts: Product[] } {
  const brandBySlug = new Map<string, Brand>();
  for (const b of existingBrands) {
    brandBySlug.set(b.slug, b);
  }
  const existingSkus = new Set(existingProducts.map((p) => p.sku));

  const newBrands: Brand[] = [];
  const newProducts: Product[] = [];

  let nextBrandId = Math.max(400, ...existingBrands.map((b) => b.id)) + 1;
  let nextProdId = Math.max(1000, ...existingProducts.map((p) => p.id)) + 1;

  DEPT_LISTS.forEach((dept, dIdx) => {
    dept.brands.forEach((rawBrand, bIdx) => {
      const slug = slugify(rawBrand.name);
      let brand = brandBySlug.get(slug);
      if (!brand) {
        brand = {
          id: nextBrandId++,
          name: rawBrand.name,
          slug,
          origin: rawBrand.origin || dept.originDefault,
          tagline: dept.tagline,
          description: `Explore authentic ${rawBrand.name} essentials curated inside the HerSpace collection.`,
          isFeatured: bIdx < 2,
        };
        brandBySlug.set(slug, brand);
        newBrands.push(brand);
      }

      // Skip adding duplicate product if this brand already has an active product in this exact category
      const alreadyInCat =
        existingProducts.some((p) => p.brandId === brand!.id && p.categoryId === dept.categoryId) ||
        newProducts.some((p) => p.brandId === brand!.id && p.categoryId === dept.categoryId);
      if (alreadyInCat) return;

      const sub = dept.subcategoryPool[bIdx % dept.subcategoryPool.length];
      const sku = `HS-D${dept.categoryId}-${String(dIdx + 1).padStart(2, '0')}${String(bIdx + 1).padStart(2, '0')}`;
      if (existingSkus.has(sku)) return;
      existingSkus.add(sku);

      const [minP, maxP] = dept.priceRange;
      const spread = (bIdx * 137) % Math.max(1, maxP - minP);
      const price = Math.round((minP + spread) / 10) * 10;
      const mrp = Math.round((price * 1.18) / 10) * 10;
      const name = dept.productTitleFor(rawBrand.name, sub);

      newProducts.push({
        id: nextProdId++,
        sku,
        name,
        slug: `${slugify(name)}-${sku.toLowerCase()}`,
        brandId: brand.id,
        categoryId: dept.categoryId,
        subcategory: sub,
        price,
        originalPrice: mrp,
        description: `Curated ${sub.toLowerCase()} essential from ${rawBrand.name}, selected for quality, comfort and effortless everyday elegance.`,
        ingredients: 'See full packaging label for complete ingredient & material care details.',
        benefits: ['Authentic brand quality', 'Multiple volume / size options', 'Fast HerSpace delivery'],
        howToUse: 'Follow recommended brand directions for daily best results.',
        variants: dept.variantsFor(sub),
        skinTypes: dept.categoryId === 1 ? ['all', 'normal', 'combination'] : [],
        hairTypes: dept.categoryId === 3 ? ['all', 'frizzy', 'dry', 'normal'] : [],
        occasions: ['everyday', 'office', 'gifting'],
        tags: [slug, slugify(sub)],
        images: [dept.photoFor(sub, bIdx)],
        stockQuantity: 24 + ((bIdx * 7) % 35),
        lowStockThreshold: 6,
        ratingAvg: Number((4.5 + ((bIdx % 5) * 0.1)).toFixed(1)),
        reviewCount: 12 + ((bIdx * 11) % 85),
        isTrending: bIdx < 2,
        isBestseller: bIdx % 5 === 0,
        isNewArrival: bIdx % 6 === 0,
        isAiRecommended: true,
        isActive: true,
        createdAt: now,
      });
    });
  });

  return { newBrands, newProducts };
}
