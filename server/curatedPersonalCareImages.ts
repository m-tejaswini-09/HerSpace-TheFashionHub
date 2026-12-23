import type { Brand, HerSpaceDB, Product } from './types';

interface PersonalCareImageOverride {
  images: string[];
  name?: string;
}

/**
 * Verified Bath & Body / Personal Care photography uploaded by the user to
 * /public/assets/aistudio/. Maps every unique uploaded photo to its matching
 * product with customImage: true and imageStatus: 'VERIFIED' so studio packshot
 * generation never overwrites it.
 */
const PERSONAL_CARE_IMAGE_MAP: Record<string, PersonalCareImageOverride> = {
  'HS-PCX-001': {
    // Sol de Janeiro Brazilian Bum Bum Cream
    images: ['/assets/aistudio/3c7eef7dbc88b846d5ba37b5e837ebb8_bed62627.jpg'],
  },
  'HS-PCX-002': {
    // The Body Shop British Rose Instant Glow Body Butter
    images: ['/assets/aistudio/ac0f822414efb9f2a348f7120c7dcc63_af963fec.jpg'],
  },
  'HS-PCX-003': {
    // Vaseline Healthy Bright Gluta-Hya Dewy Radiance Serum-in-Lotion
    images: ['/assets/aistudio/fd57252263117260d4ca28f659db47be_ca9f0b04.jpg'],
  },
  'HS-PCX-004': {
    name: 'Aveeno Skin Relief Moisturizing Lotion',
    images: ['/assets/aistudio/8bf4744de150a314cb411ed210c91433_5e9f6ea2.jpg'],
  },
  'HS-PCX-005': {
    // Bath & Body Works Japanese Cherry Blossom Shower Gel
    images: ['/assets/aistudio/5cc0f443eb8b4c441836d07384f27167_90b8dc41.jpg'],
  },
  'HS-PCX-006': {
    name: 'Chemist at Play Exfoliating Body Wash (4% Salicylic Acid & Lactic Acid)',
    images: ['/assets/aistudio/cea90bd179370361d107f61e11d81f61_b14392cc.jpg'],
  },
  'HS-PCX-007': {
    // Tree Hut Moroccan Rose Shea Sugar Scrub + Tree Hut Rose Sugar Scrub
    images: [
      '/assets/aistudio/3164898900286968bf726a0f025a1239_ce24d278.jpg',
      '/assets/aistudio/d1295eeeee6fd654a640dc28c2fd4973_d12f4a46.jpg',
    ],
  },
  'HS-PCX-008': {
    // Dove Exfoliating Body Polish — Pomegranate Seeds & Shea Butter
    images: ['/assets/aistudio/4c62f6fa5b638cc918fb38346dd70193_374b3b04.jpg'],
  },
  'HS-PCX-018': {
    // L'Occitane 20% Shea Butter Hand Cream
    images: ['/assets/aistudio/cf54f651a75143c83aa6910d9511f7df_e4210d3f.jpg'],
  },
  'HS-PCX-019': {
    // Lavender Body Wash / Bath Ritual
    images: ['/assets/aistudio/bb32e20510d44bb247fb453c0c92d755_54fed592.jpg'],
  },
  'HS-D5-1306': {
    name: 'Juicy Chemistry Blood Orange, Hazelnut & Vanilla Body Wash',
    images: ['/assets/aistudio/6a175ff5e65823f46e61197c016bc0d0_4b583e5e.jpg'],
  },
  'HS-D5-1310': {
    name: 'Lush Rose Jam Shower Gel',
    images: ['/assets/aistudio/497b82784046beff49816156157ff0ef_9562bbfa.jpg'],
  },
  'HS-D5-1313': {
    name: 'Dove Body Love Bath & Body Care Collection',
    images: ['/assets/aistudio/bd301d53c85d722a78bc2b56b3e7d248_1580cb60.jpg'],
  },
  'HS-D5-1314': {
    name: 'Nivea Waterlily & Oil Shower Gel',
    images: ['/assets/aistudio/7fa4b9749d2f147d40c20237a63c76a7_f90af8fd.jpg'],
  },
  'HS-D5-1315': {
    name: 'Fiama Niacinamide Body Scrub',
    images: ['/assets/aistudio/00142253cd386989e31b75e007eae376_da9dd06a.jpg'],
  },
  'HS-D5-1307': {
    name: 'Glaresoul Rose Silk Natural Sugar Scrub',
    images: ['/assets/aistudio/b40c297766dc0799f45a18bdd1666a7f_033f64ec.jpg'],
  },
  'HS-D5-1305': {
    name: "Shadowfox's Velvet Moon Whipped Body Butter",
    images: ['/assets/aistudio/c71bbf89ec3f96e43a6747ed2236cd6c_b23c97bc.jpg'],
  },
  'HS-D5-1303': {
    name: 'Forest Essentials Kashmiri Saffron & Almond Body Scrub',
    images: ['/src/assets/images/pc_scrub_forest_1798011719240.jpg'],
  },
  'HS-D5-1311': {
    name: "Palmer's Cocoa Butter & Vanilla Sugar Scrub",
    images: ['/src/assets/images/pc_scrub_palmers_1798011722836.jpg'],
  },
  'HS-D5-1304': {
    name: 'Kama Ayurveda Damask Rose & Lavender Bath Soak',
    images: ['/src/assets/images/pc_bath_kama_1798011723328.jpg'],
  },
  'HS-PRC-002': {
    name: 'Whipped Shea & Lavender Body Butter Lotion',
    images: ['/src/assets/images/personalcare_body_butter_1797914430762.jpg'],
  },
  'HS-PCX-012': {
    name: 'Nivea Pearl & Beauty Underarm Roll-On Deodorant',
    images: ['/src/assets/images/deodorant_rollon_clean_1797916083681.jpg'],
  },
  'HS-PCX-009': {
    name: 'Bath & Body Works A Thousand Wishes Fine Fragrance Mist',
    images: ['/src/assets/images/pc_mist_bbw_1798011718477.jpg'],
  },
  'HS-PCX-010': {
    name: "Victoria's Secret Bare Vanilla Fragrance Mist",
    images: ['/src/assets/images/pc_mist_vs_1798011724119.jpg'],
  },
  'HS-PCX-011': {
    name: "Plum BodyLovin' Hawaiian Rumba Body Mist",
    images: ['/src/assets/images/pc_mist_plum_1798011718846.jpg'],
  },

  // ───────── FRAGRANCES (all 26 SKUs — unique bottle per scent) ─────────
  'HS-PRC-001': {
    name: 'Atelier Rose & Iris Eau de Parfum',
    images: ['/src/assets/images/product_fragrance_bottle_1797912957386.jpg'],
  },
  'HS-PCX-013': {
    name: 'Dior Miss Dior Blooming Bouquet Eau de Toilette',
    images: ['/src/assets/images/perfume_missdior_bow_1798011764101.jpg'],
  },
  'HS-PCX-014': {
    name: 'YSL Libre Eau de Parfum',
    images: ['/src/assets/images/perfume_ysllibre_gold_1798011764559.jpg'],
  },
  'HS-PCX-015': {
    name: 'Jo Malone Peony & Blush Suede Cologne',
    images: ['/src/assets/images/perfume_jomalone_cologne_1798011766885.jpg'],
  },
  'HS-PCX-016': {
    name: 'Chanel Coco Mademoiselle Eau de Parfum',
    images: ['/src/assets/images/perfume_cocomademoiselle_rose_1798011767072.jpg'],
  },
  'HS-PCX-017': {
    name: 'Marc Jacobs Daisy Eau So Fresh EDT',
    images: ['/src/assets/images/perfume_daisy_floral_1798011765571.jpg'],
  },
  'HS-D5-0702': {
    name: "Dior J'adore Golden Floral Eau de Parfum",
    images: ['/src/assets/images/perfume_dior_jadore_1798011767890.jpg'],
  },
  'HS-D5-0703': {
    name: 'Gucci Bloom Profumo di Fiori Eau de Parfum',
    images: ['/src/assets/images/perfume_gucci_bloom_1798011800187.jpg'],
  },
  'HS-D5-0704': {
    name: 'Versace Bright Crystal Absolu Eau de Parfum',
    images: ['/src/assets/images/perfume_versace_crystal_1798011796366.jpg'],
  },
  'HS-D5-0705': {
    name: 'Carolina Herrera Good Girl Midnight Eau de Parfum',
    images: ['/src/assets/images/perfume_carolina_stiletto_1798011798983.jpg'],
  },
  'HS-D5-0706': {
    name: 'YSL Black Opium Espresso Floral Eau de Parfum',
    images: ['/src/assets/images/perfume_ysl_opium_1798011798935.jpg'],
  },
  'HS-D5-0707': {
    name: 'Burberry Her Berry Blossom Eau de Parfum',
    images: ['/src/assets/images/perfume_burberry_her_1798011800969.jpg'],
  },
  'HS-D5-0708': {
    name: 'Calvin Klein Euphoria Velvet Orchid Eau de Parfum',
    images: ['/src/assets/images/perfume_ck_euphoria_1798011801373.jpg'],
  },
  'HS-D5-0709': {
    name: 'Armani Sì Passione Crimson Rose Eau de Parfum',
    images: ['/src/assets/images/perfume_armani_si_1798011832830.jpg'],
  },
  'HS-D5-0710': {
    name: 'Zara Red Vanilla Smoked Iris Eau de Parfum',
    images: ['/src/assets/images/perfume_zara_redvanilla_1798011831278.jpg'],
  },
  'HS-D5-0711': {
    name: 'Kayali Vanilla 28 Amber Sugar Eau de Parfum',
    images: ['/src/assets/images/perfume_kayali_vanilla_1798011832636.jpg'],
  },
  'HS-D5-0714': {
    name: 'Skinn by Titan Celeste Aqua Floral Eau de Parfum',
    images: ['/src/assets/images/perfume_skinn_celeste_1798011833056.jpg'],
  },
  'HS-D5-0715': {
    name: 'Ajmal Wisal Filigree Oud & Rose Eau de Parfum',
    images: ['/src/assets/images/perfume_ajmal_oud_1798011832810.jpg'],
  },
  'HS-D5-0716': {
    name: 'Bella Vita Blush Rose Glam Eau de Parfum',
    images: ['/assets/curated-fragrances/perfume_bellavita_blush.jpg'],
  },
  'HS-D5-0717': {
    name: 'Renee Bloom Amethyst Crystal Eau de Parfum',
    images: ['/assets/curated-fragrances/perfume_renee_violet.jpg'],
  },
  'HS-D5-0718': {
    name: "Plum BodyLovin' Trippin' Mimosas Eau de Parfum",
    images: ['/assets/curated-fragrances/perfume_plum_mimosa.jpg'],
  },
  'HS-D5-0719': {
    name: 'Nykaa Moi Joie de Vivre Jasmine & Bergamot EDP',
    images: ['/assets/curated-fragrances/perfume_nykaa_jade.jpg'],
  },
  'HS-D5-0722': {
    name: 'Lancôme La Vie Est Belle Crystal Iris Eau de Parfum',
    images: ['/assets/curated-fragrances/perfume_lancome_crystal.jpg'],
  },
  'HS-D5-0723': {
    name: 'Narciso Rodriguez For Her Smoked Musk Eau de Parfum',
    images: ['/assets/curated-fragrances/perfume_narciso_musc.jpg'],
  },
  'HS-D5-0724': {
    name: 'Maison Margiela Replica Lazy Linen Eau de Parfum',
    images: ['/assets/curated-fragrances/perfume_margiela_linen.jpg'],
  },
  'HS-D5-0725': {
    name: 'Giorgio Armani My Way Golden Nectar Eau de Parfum',
    images: ['/assets/curated-fragrances/perfume_giorgioarmani_gold.jpg'],
  },
};

const SPA_LUXURY_SKU = 'HS-CUR-PC-SPA-LUXURY-CHERRY-SCRUB';
const SPA_LUXURY_IMAGE = '/assets/aistudio/814bfa1ae5b647249e2f2c1878842dcb_01141840.jpg';

function nextNumericId(items: { id: number }[]): number {
  return items.length === 0 ? 1 : Math.max(...items.map((item) => item.id)) + 1;
}

export function applyCuratedPersonalCareImages(db: HerSpaceDB, now: string): boolean {
  let changed = false;

  for (const prod of db.products) {
    if (prod.categoryId !== 5 || prod.sku.startsWith('HS-ADM-')) continue;
    const override = PERSONAL_CARE_IMAGE_MAP[prod.sku];
    if (!override || override.images.length === 0) continue;

    if (override.name && prod.name !== override.name) {
      prod.name = override.name;
      changed = true;
    }

    if (
      JSON.stringify(prod.images) !== JSON.stringify(override.images) ||
      !prod.customImage ||
      prod.imageStatus !== 'VERIFIED'
    ) {
      prod.images = [...override.images];
      prod.customImage = true;
      prod.imageStatus = 'VERIFIED';
      changed = true;
    }
  }

  // Ensure Spa Luxury Cherry Blossom Body Scrub exists so its uploaded photo matches its exact brand & title
  let spaBrand = db.brands.find((b) => b.slug === 'spa-luxury' || b.name.toLowerCase() === 'spa luxury');
  if (!spaBrand) {
    const newBrand: Brand = {
      id: nextNumericId(db.brands),
      name: 'Spa Luxury',
      slug: 'spa-luxury',
      origin: 'Global',
      tagline: 'Botanical exfoliating rituals',
      description: 'Pampering bath and body scrubs crafted with gentle exfoliants and floral botanicals.',
      isFeatured: false,
    };
    db.brands.push(newBrand);
    spaBrand = newBrand;
    changed = true;
  }

  const existingSpa = db.products.find((p) => p.sku === SPA_LUXURY_SKU);
  if (!existingSpa) {
    const newProduct: Product = {
      id: nextNumericId(db.products),
      sku: SPA_LUXURY_SKU,
      name: 'Spa Luxury Cherry Blossom Body Scrub',
      slug: 'spa-luxury-cherry-blossom-body-scrub',
      brandId: spaBrand.id,
      categoryId: 5,
      subcategory: 'Body scrubs',
      price: 499,
      originalPrice: 699,
      description: 'A creamy pink cherry blossom body scrub that buffs away dull skin while leaving a soft floral scent.',
      ingredients: 'Sucrose, Prunus Serrulata (Cherry Blossom) Extract, Shea Butter, Vitamin E',
      benefits: [
        'Gently exfoliates dry and flaky skin',
        'Leaves skin smooth, soft, and lightly scented',
        'Creamy whipped texture suitable for weekly body care',
      ],
      howToUse: 'Massage gently onto damp skin in circular motions during shower, then rinse thoroughly with lukewarm water.',
      variants: ['227 g'],
      skinTypes: ['all', 'dry', 'normal'],
      hairTypes: [],
      occasions: ['daily', 'self-care'],
      tags: ['body scrub', 'cherry blossom', 'exfoliating', 'bath & body'],
      images: [SPA_LUXURY_IMAGE],
      imageStatus: 'VERIFIED',
      customImage: true,
      stockQuantity: 40,
      lowStockThreshold: 8,
      ratingAvg: 4.5,
      reviewCount: 48,
      isTrending: false,
      isBestseller: false,
      isNewArrival: true,
      isAiRecommended: false,
      isActive: true,
      createdAt: now,
    };
    db.products.push(newProduct);
    changed = true;
  } else if (
    JSON.stringify(existingSpa.images) !== JSON.stringify([SPA_LUXURY_IMAGE]) ||
    !existingSpa.customImage ||
    existingSpa.imageStatus !== 'VERIFIED'
  ) {
    existingSpa.images = [SPA_LUXURY_IMAGE];
    existingSpa.customImage = true;
    existingSpa.imageStatus = 'VERIFIED';
    changed = true;
  }

  return changed;
}
