import type { Brand, Product } from './types';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function makeImageSearchUrl(brand: string, name: string): string {
  const q = encodeURIComponent(`${brand} ${name} official product packaging`);
  return `https://www.google.com/search?tbm=isch&q=${q}`;
}

interface ExistingProductImagePatch {
  productId?: number;
  name: string;
  renameTo?: string;
  brand?: string;
  imageUrl?: string;
  images?: string[];
  spfRating?: string;
  forceOverride?: boolean;
}

/**
 * Exact 1-to-1 mapping of verified user-uploaded skincare product photography
 * in /public/assets/aistudio/ to their matching catalog SKUs.
 * Each primary image is unique across products; non-product attachments are excluded.
 */
const VERIFIED_EXISTING_IMAGE_PATCHES: ExistingProductImagePatch[] = [
  {
    productId: 208,
    brand: 'Clinique',
    name: 'Clinique Take The Day Off Cleansing Balm',
    imageUrl: '/assets/aistudio/f0fe47352d63db2c47e8a629cf658bf5_c351e0ed.jpg',
  },
  {
    productId: 206,
    brand: "Paula's Choice",
    name: "Paula's Choice 2% BHA Liquid Exfoliant",
    imageUrl: '/assets/aistudio/ee4c93146623d775981e6f55bfb7f8a9_8ff5d25d.jpg',
  },
  {
    productId: 212,
    brand: 'COSRX',
    name: 'COSRX Advanced Snail 96 Mucin Power Essence',
    imageUrl: '/assets/aistudio/e47bfbcb37bce569b0c5e820a2d30167_a87d0379.jpg',
  },
  {
    productId: 136,
    brand: 'COSRX',
    name: 'COSRX Advanced Snail 96 Mucin Power Essence',
    imageUrl: '/assets/aistudio/6fa73ae69fc0015fabc5273bd3535f23_20436a2f.jpg',
  },
  {
    productId: 211,
    brand: 'Laneige',
    name: 'Laneige Water Sleeping Mask EX',
    imageUrl: '/assets/aistudio/e8b6958038ec765dd50c24510e5553b9_988e3f44.jpg',
  },
  {
    productId: 121,
    brand: 'CeraVe',
    name: 'CeraVe Moisturizing Cream With 3 Essential Ceramides',
    imageUrl: '/assets/aistudio/070056e2d49865f4bf7332d009583b87_17f01b96.jpg',
  },
  {
    productId: 110,
    brand: "Re'equil",
    name: "Re'equil Ultra Matte Dry Touch Sunscreen SPF 50",
    imageUrl: '/assets/aistudio/a9f841581872c396e279f4921a3bd80a_94dc67b1.jpg',
    spfRating: 'SPF 50 PA++++',
  },
  {
    productId: 127,
    brand: 'La Roche-Posay',
    name: 'La Roche-Posay Anthelios UVMune 400 Invisible Fluid SPF 50+',
    imageUrl: '/assets/aistudio/90b2525c36f2b12ab1957aae2358871b_cc56edcd.jpg',
    spfRating: 'SPF 50+ PA++++',
  },
  {
    productId: 137,
    brand: 'Beauty of Joseon',
    name: 'Beauty of Joseon Relief Sun: Rice + Probiotics SPF 50+',
    imageUrl: '/assets/aistudio/639d7d38906935e38917a2a97eab69c0_7b922f3b.jpg',
    spfRating: 'SPF 50+ PA++++',
  },
  {
    productId: 138,
    brand: 'Laneige',
    name: 'Laneige Lip Sleeping Mask — Berry',
    imageUrl: '/assets/aistudio/1c113699ca03b2259305e857f0c549de_cae274b1.jpg',
  },
  {
    productId: 216,
    brand: 'Laneige',
    name: 'Laneige Lip Sleeping Mask Berry',
    imageUrl: '/assets/aistudio/03fd73756fbb1242a8324a2a9cf277c1_bb97920c.jpg',
  },
  {
    productId: 113,
    brand: "Dr. Sheth's",
    name: "Dr. Sheth's Ceramide & Vitamin C Sunscreen SPF 50+",
    imageUrl: '/assets/aistudio/7c67529e08908411c6b732e355a07ee4_2d90deaf.jpg',
    spfRating: 'SPF 50+ PA+++',
  },
  {
    productId: 201,
    brand: 'Beauty of Joseon',
    name: 'Beauty of Joseon Revive Eye Serum: Ginseng + Retinal',
    imageUrl: '/assets/aistudio/08f3dc95789016360eff357356086b6b_64b80295.jpg',
  },
  {
    productId: 2576,
    brand: 'Neutrogena',
    name: 'Neutrogena Hydro Boost Nourishing Gel Cream (Extra-Dry)',
    imageUrl: '/assets/aistudio/0cc17b87e519b71b4b3fd94554c60269_9b5f4dfe.jpg',
  },
  {
    productId: 2577,
    brand: 'Neutrogena',
    name: 'Neutrogena Ultra Sheer Dry-Touch Sunblock SPF 50+',
    images: [
      '/assets/aistudio/33e39b4871cf64aaf6d2ca65fb328f13_0ffcfca6.jpg',
      '/assets/aistudio/b794d3edd4cd3f98829728453bd031eb_ea996675.jpg',
    ],
    spfRating: 'SPF 50+ PA++++',
  },
  // 10 verified user-uploaded face wash packshots (matched by exact name)
  {
    brand: 'The Face Shop',
    name: 'The Face Shop Rice Water Bright Foaming Cleanser',
    imageUrl: '/assets/aistudio/2a515d066c31340bd0d1a3598b18b14d_bb8f7ce2.jpg',
    forceOverride: true,
  },
  {
    brand: 'Mamaearth',
    name: 'Mamaearth Ubtan Face Wash',
    imageUrl: '/assets/aistudio/5fbc5fab0f30bfb4ac30bc64c65d7bcd_aa813ff6.jpg',
    forceOverride: true,
  },
  {
    brand: 'The Derma Co',
    name: 'The Derma Co 1% Salicylic Acid Gel Face Wash',
    imageUrl: '/assets/aistudio/7f452470a081106a993854e82254770f_d4685240.jpg',
    forceOverride: true,
  },
  {
    brand: 'Neutrogena',
    name: 'Neutrogena Hydro Boost Water Gel Cleanser',
    imageUrl: '/assets/aistudio/33a059eebbde8c4aa784c198b4a1d721_252602fc.jpg',
    forceOverride: true,
  },
  {
    brand: "L'Oréal Paris",
    name: "L'Oréal Paris Revitalift Hyaluronic Acid Hydrating Gel Cleanser",
    imageUrl: '/assets/aistudio/46ab4c1a61f13f54e84af0ec420ff14e_bcb4c748.jpg',
    forceOverride: true,
  },
  {
    brand: 'COSRX',
    name: 'COSRX Low pH Good Morning Gel Cleanser',
    imageUrl: '/assets/aistudio/75063130da97b357b3edf887caeacc6a_9dccd890.jpg',
    forceOverride: true,
  },
  {
    brand: 'Minimalist',
    name: 'Minimalist Oat Extract Gentle Cleanser',
    imageUrl: '/assets/aistudio/a2d96247b7a75558c5b046a5cfe79ce0_be002da9.jpg',
    forceOverride: true,
  },
  {
    brand: 'Foxtale',
    name: 'Foxtale Let It Glow Super Glow Face Wash',
    imageUrl: '/assets/aistudio/c9dfc7abca04d2315ced1b7b9412ba88_87ceb9ce.jpg',
    forceOverride: true,
  },
  {
    brand: 'La Roche-Posay',
    name: 'La Roche-Posay Effaclar Purifying Foaming Gel',
    imageUrl: '/assets/aistudio/d4a03e11e6d088894a5577013d155fc3_e63b5cdd.jpg',
    forceOverride: true,
  },
  {
    brand: 'Dot & Key',
    name: 'Dot & Key Barrier Repair Hydrating Gentle Face Wash',
    imageUrl: '/assets/aistudio/download_801c52bc.png',
    forceOverride: true,
  },
];

interface NewUploadedProductSpec {
  brand: string;
  origin: string;
  subcategory: 'Moisturizers' | 'Sunscreens' | 'Serums';
  name: string;
  price: number;
  originalPrice: number;
  description: string;
  ingredients: string;
  benefits: string[];
  howToUse: string;
  variants: string[];
  skinTypes: string[];
  concerns: string[];
  spfRating?: string;
  imageUrl: string;
  isTrending?: boolean;
  isBestseller?: boolean;
}

const NEW_UPLOADED_PRODUCTS: NewUploadedProductSpec[] = [
  {
    brand: 'Skin Aqua',
    origin: 'Japan',
    subcategory: 'Sunscreens',
    name: 'Skin Aqua Super Moisture UV Gel SPF 50+ PA++++',
    price: 1190,
    originalPrice: 1350,
    description:
      'Japanese watery-fresh broad-spectrum sunscreen gel enriched with 4 hyaluronic acid forms and amino acids for weightless UV defense with zero white cast.',
    ingredients: 'Acetylated Hyaluronic Acid, Hydrolyzed Collagen, Arginine, Ethylhexyl Methoxycinnamate, Tinosorb S',
    benefits: [
      'Featherlight cooling gel with SPF 50+ PA++++ protection',
      'Sweat- and water-resistant daily face & body veil',
      'Rinses cleanly with regular cleanser without chalky residue',
    ],
    howToUse: 'Pump two finger-lengths evenly across face and neck 15 minutes before sun exposure. Reapply every 2–3 hours outdoors.',
    variants: ['110 g', '140 g Pump'],
    skinTypes: ['all', 'oily', 'combination', 'normal'],
    concerns: ['uv-protection', 'hydration', 'zero-white-cast'],
    spfRating: 'SPF 50+ PA++++',
    imageUrl: '/assets/aistudio/1d2ac78900720bb67b0a394ae820d19d_5645d8ae.jpg',
    isTrending: true,
    isBestseller: true,
  },
  {
    brand: 'Ranavat',
    origin: 'India / Botanical Luxury',
    subcategory: 'Serums',
    name: 'Ranavat Radiant Rani Brightening Saffron Serum',
    price: 4950,
    originalPrice: 5400,
    description:
      'Concentrated Ayurvedic brightening elixir powered by ethically harvested Kashmiri saffron strands, manjistha, and turmeric to visibly illuminate dull, uneven skin tone.',
    ingredients: 'Crocus Sativus (Kashmiri Saffron) Extract, Oryza Sativa Bran Oil, Curcuma Longa, Ashwagandha, Rosehip Seed Oil',
    benefits: [
      'Boosts luminosity and fades post-blemish hyperpigmentation',
      'Rich antioxidant botanical oils cushion dry skin barriers',
      'Cold-pressed clean formulation with zero synthetic fragrance',
    ],
    howToUse: 'Warm 3–4 golden drops between palms and press gently onto damp skin morning and evening after misting.',
    variants: ['15 ml', '30 ml'],
    skinTypes: ['dry', 'normal', 'mature', 'combination'],
    concerns: ['dullness', 'pigmentation', 'radiance'],
    imageUrl: '/assets/aistudio/4f0662b181e37f04db2ef781902a8c28_92ff7134.jpg',
    isTrending: true,
  },
  {
    brand: 'Lumière Paris',
    origin: 'France',
    subcategory: 'Moisturizers',
    name: 'Lumière Paris 4-Step Glass Radiance Ritual Kit',
    price: 4290,
    originalPrice: 4850,
    description:
      'Complete 4-piece French radiance skincare ritual pairing the Purifying Cleanser (120 ml), Radiance Serum (30 ml), Balancing Essence (150 ml), and Hydrating Cream (50 ml).',
    ingredients: 'Niacinamide, French Rose Hydrosol, Triple Hyaluronic Complex, Plant Squalane, Ceramide NP',
    benefits: [
      'Coordinated 4-step cleanse, essence, serum, and lock-in ritual',
      'Refines uneven texture while restoring dewy glass-skin bounce',
      'Full-size glass apothecary bottles crafted for AM and PM routines',
    ],
    howToUse: 'Cleanse with Purifying Cleanser, pat in Balancing Essence, layer 3 drops of Radiance Serum, and seal with Hydrating Cream.',
    variants: ['4-Piece Full Set (120ml + 150ml + 30ml + 50ml)'],
    skinTypes: ['all', 'dry', 'normal', 'combination'],
    concerns: ['glow', 'hydration', 'barrier'],
    imageUrl: '/assets/aistudio/1ba5d3219ad10ff55076694f6fa433c3_6d50a9a8.jpg',
    isTrending: true,
  },
];

export function syncVerifiedUploadedImages(
  existingBrands: Brand[],
  existingProducts: Product[],
  now: string,
): { newBrands: Brand[]; newProducts: Product[]; changed: boolean } {
  let changed = false;
  const newBrands: Brand[] = [];
  const newProducts: Product[] = [];

  const brandMap = new Map<string, Brand>();
  for (const b of existingBrands) {
    brandMap.set(slugify(b.name), b);
    brandMap.set(b.slug, b);
  }

  let nextBrandId = Math.max(800, ...existingBrands.map((b) => b.id)) + 1;
  let nextProductId = Math.max(2600, ...existingProducts.map((p) => p.id)) + 1;

  const ensureBrand = (name: string, origin: string): Brand => {
    const sl = slugify(name);
    const existing = brandMap.get(sl);
    if (existing) return existing;
    const created: Brand = {
      id: nextBrandId++,
      name,
      slug: sl,
      origin,
      tagline: `${name} Curated Skincare`,
      description: `Authentic formulations and signature essentials by ${name}.`,
      isFeatured: true,
    };
    brandMap.set(sl, created);
    newBrands.push(created);
    changed = true;
    return created;
  };

  // 1. Apply verified local /assets/aistudio/ photos onto matching existing SKUs
  for (const patch of VERIFIED_EXISTING_IMAGE_PATCHES) {
    const target =
      (patch.productId ? existingProducts.find((p) => p.id === patch.productId) : undefined) ||
      existingProducts.find((p) => slugify(p.name) === slugify(patch.name)) ||
      (patch.renameTo ? existingProducts.find((p) => slugify(p.name) === slugify(patch.renameTo!)) : undefined);
    if (!target) continue;

    if (patch.renameTo && target.name !== patch.renameTo) {
      target.name = patch.renameTo;
      changed = true;
    }

    if (patch.spfRating && target.spfRating !== patch.spfRating) {
      target.spfRating = patch.spfRating;
      changed = true;
    }

    const nextImages = patch.images && patch.images.length > 0 ? patch.images : patch.imageUrl ? [patch.imageUrl] : [];
    const needsImageUpdate =
      nextImages.length > 0 &&
      (patch.forceOverride
        ? JSON.stringify(target.images) !== JSON.stringify(nextImages) || !target.customImage || target.imageStatus !== 'VERIFIED'
        : !target.customImage);
    if (needsImageUpdate) {
      target.images = nextImages;
      target.imageStatus = 'VERIFIED';
      target.customImage = true;
      changed = true;
    }
  }

  // 2. Add missing SKUs for newly uploaded authentic brand product photos
  const existingKeys = new Set(existingProducts.map((p) => slugify(p.name)));

  for (const spec of NEW_UPLOADED_PRODUCTS) {
    const b = ensureBrand(spec.brand, spec.origin);
    const key = slugify(spec.name);
    const existing = existingProducts.find((p) => slugify(p.name) === key || p.slug === key);

    if (existing) {
      if (!existing.customImage) {
        existing.images = [spec.imageUrl];
        existing.imageStatus = 'VERIFIED';
        existing.customImage = true;
        changed = true;
      }
      if (spec.spfRating && existing.spfRating !== spec.spfRating) {
        existing.spfRating = spec.spfRating;
        changed = true;
      }
      continue;
    }

    if (existingKeys.has(key)) continue;
    existingKeys.add(key);

    const id = nextProductId++;
    newProducts.push({
      id,
      sku: `HS-UP-${String(id).padStart(4, '0')}`,
      name: spec.name,
      slug: `${key}-${id}`,
      brandId: b.id,
      categoryId: 1,
      subcategory: spec.subcategory,
      price: spec.price,
      originalPrice: spec.originalPrice,
      description: spec.description,
      ingredients: spec.ingredients,
      benefits: spec.benefits,
      howToUse: spec.howToUse,
      variants: spec.variants,
      skinTypes: spec.skinTypes,
      hairTypes: [],
      occasions: ['everyday', 'morning', spec.subcategory === 'Sunscreens' ? 'outdoor' : 'nighttime'],
      tags: [spec.subcategory.toLowerCase(), spec.brand.toLowerCase(), ...spec.concerns, ...spec.skinTypes],
      images: [spec.imageUrl],
      imageStatus: 'VERIFIED',
      customImage: true,
      imageSearchUrl: makeImageSearchUrl(spec.brand, spec.name),
      spfRating: spec.spfRating,
      stockQuantity: 36,
      lowStockThreshold: 6,
      ratingAvg: 4.8,
      reviewCount: 24,
      isTrending: Boolean(spec.isTrending),
      isBestseller: Boolean(spec.isBestseller),
      isNewArrival: true,
      isAiRecommended: true,
      isActive: true,
      createdAt: now,
    });
    changed = true;
  }

  // 3. Apply uploaded Minimalist cleanser, cream/moisturizer, and serum photos to Minimalist skincare sections
  const minimalistBrandIds = new Set(
    [...existingBrands, ...newBrands]
      .filter((b) => slugify(b.name) === 'minimalist' || b.slug === 'minimalist')
      .map((b) => b.id),
  );
  const MINIMALIST_CLEANSER_IMG = '/assets/aistudio/36ffd6a558e132912175495697a1a3c0__1__e8051dbd.jpg';
  const MINIMALIST_B5_CREAM_IMG = '/assets/aistudio/7d79fdee7fe54d9fd6713e747eca7994_302546fc.jpg';
  const MINIMALIST_MARULA_CREAM_IMG = '/assets/aistudio/c3cd14d826e5076b9a4e11409b170220_ffb20ddd.jpg';
  const MINIMALIST_SERUM_IMG = '/assets/aistudio/9cd79b22c54923e035bee2d697c4b630_f881fc1c.jpg';

  for (const prod of [...existingProducts, ...newProducts]) {
    if (prod.categoryId !== 1 || !minimalistBrandIds.has(prod.brandId)) continue;
    if (prod.customImage) continue;

    let targetImg: string | null = null;
    if (prod.subcategory === 'Face washes') {
      targetImg = MINIMALIST_CLEANSER_IMG;
    } else if (prod.subcategory === 'Moisturizers' || prod.subcategory === 'Under-eye creams') {
      const lower = prod.name.toLowerCase();
      targetImg =
        lower.includes('marula') || prod.subcategory === 'Under-eye creams'
          ? MINIMALIST_MARULA_CREAM_IMG
          : MINIMALIST_B5_CREAM_IMG;
    } else if (
      prod.subcategory === 'Serums' ||
      (prod.subcategory === 'Acne-care products' && prod.name.toLowerCase().includes('serum'))
    ) {
      targetImg = MINIMALIST_SERUM_IMG;
    }

    if (!targetImg) continue;
    prod.images = [targetImg];
    prod.imageStatus = 'VERIFIED';
    prod.customImage = true;
    changed = true;
  }

  // 4. Apply verified brand lineup photographs to all remaining products of that brand
  //    that do not already have an individual custom uploaded image.
  const brandFamilyImages: { brandSlug: string; imageUrl: string }[] = [
    { brandSlug: 'cetaphil', imageUrl: '/assets/aistudio/cetaphil_family_3303663a.jpg' },
    { brandSlug: 'cerave', imageUrl: '/assets/aistudio/9853db211dbb1ca5b3cd7e735b81fd79_137f9a30.jpg' },
  ];

  for (const { brandSlug, imageUrl } of brandFamilyImages) {
    const matchingBrandIds = new Set(
      [...existingBrands, ...newBrands]
        .filter((b) => slugify(b.name) === brandSlug || b.slug === brandSlug)
        .map((b) => b.id),
    );

    for (const prod of [...existingProducts, ...newProducts]) {
      const matchesBrand =
        matchingBrandIds.has(prod.brandId) ||
        prod.name.toLowerCase().startsWith(`${brandSlug} `);
      if (!matchesBrand || prod.customImage) continue;

      prod.images = [imageUrl];
      prod.imageStatus = 'VERIFIED';
      prod.customImage = true;
      changed = true;
    }
  }

  return { newBrands, newProducts, changed };
}
