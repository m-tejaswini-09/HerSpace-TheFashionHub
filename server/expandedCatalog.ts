import type { Brand, Product } from './types';

export const NEW_ASSETS = {
  // Skincare (12 dedicated product-type shots)
  skincareSerum: '/src/assets/images/skincare_serum_dropper_1797914009041.jpg',
  skincareSingleSerumDark: '/src/assets/images/skincare_single_serum_dark_1797916062337.jpg',
  skincareKbeautyTrio: '/src/assets/images/skincare_kbeauty_trio_1797915639807.jpg',
  skincareMoisturizer: '/src/assets/images/skincare_moisturizer_jar_1797914008828.jpg',
  skincareHandCreamTube: '/src/assets/images/skincare_hand_cream_tube_1797916081322.jpg',
  skincareSunscreen: '/src/assets/images/skincare_sunscreen_tube_1797914009071.jpg',
  skincareCleanser: '/src/assets/images/skincare_cleanser_pump_1797914010333.jpg',
  skincareCleansingBalmLip: '/src/assets/images/skincare_cleansing_balm_lip_1797915307306.jpg',
  skincareToner: '/src/assets/images/skincare_toner_bottle_1797914009351.jpg',
  skincareMask: '/src/assets/images/skincare_sleeping_mask_1797914011232.jpg',
  skincareEyeCream: '/src/assets/images/skincare_eyecream_tube_1797914428041.jpg',
  skincareCombined: '/src/assets/images/product_skincare_serum_1797912955862.jpg',

  // Makeup (6 dedicated product-type shots)
  makeupFoundationConcealer: '/src/assets/images/makeup_foundation_concealer_1797914429252.jpg',
  makeupEyeshadowMascara: '/src/assets/images/makeup_eyeshadow_mascara_1797914428353.jpg',
  makeupLipBlush: '/src/assets/images/product_makeup_lipstick_1797912956870.jpg',
  makeupMatteLipstickDuo: '/src/assets/images/makeup_matte_lipstick_duo_1797916083612.jpg',
  makeupLipGloss: '/src/assets/images/makeup_lip_gloss_tubes_1797915306804.jpg',
  makeupBrushesBlush: '/src/assets/images/makeup_brushes_blush_highlighter_1797915306657.jpg',

  // Haircare (3 dedicated product-type shots)
  haircareShampooDuo: '/src/assets/images/haircare_shampoo_conditioner_1797914430103.jpg',
  haircareMaskScrub: '/src/assets/images/haircare_mask_scrub_jar_1797915307898.jpg',
  haircareElixirMask: '/src/assets/images/product_haircare_elixir_1797912956259.jpg',

  // Fashion & Accessories (13 dedicated real fashion & accessory shots)
  fashionDressesFlowing: '/src/assets/images/campaign_flowing_dress_1797914966137.jpg',
  fashionDressesParty: '/src/assets/images/campaign_western_party_1797914966019.jpg',
  fashionEthnicSaree: '/src/assets/images/campaign_saree_ethnic_1797914966232.jpg',
  fashionJewellery: '/src/assets/images/campaign_gold_jewellery_1797914965827.jpg',
  fashionSunglasses: '/src/assets/images/campaign_sunglasses_watch_1797914967528.jpg',
  fashionHeels: '/src/assets/images/fashion_strappy_heels_1797915307100.jpg',
  footwearWhiteSneakersSolo: '/src/assets/images/footwear_white_sneakers_solo_1797916061924.jpg',
  footwearSandalsFlats: '/src/assets/images/footwear_sandals_flats_1797916083701.jpg',
  fashionSneakersLoafers: '/src/assets/images/footwear_sneakers_loafers_1797915641810.jpg',
  fashionToteHeels: '/src/assets/images/fashion_designer_tote_heels_1797914429821.jpg',
  handbagQuiltedLuxury: '/src/assets/images/handbag_quilted_luxury_1797916059648.jpg',
  watchRosegoldSolo: '/src/assets/images/watch_rosegold_solo_1797916060432.jpg',
  fashionIvoryWatchPearls: '/src/assets/images/product_fashion_accessories_1797912957041.jpg',

  // Personal Care & Fragrance (6 dedicated product-type shots)
  personalCareBodyButter: '/src/assets/images/personalcare_body_butter_1797914430762.jpg',
  personalCareBodyWashScrub: '/src/assets/images/personalcare_body_wash_scrub_1797915307735.jpg',
  personalCareFragrance: '/src/assets/images/product_fragrance_bottle_1797912957386.jpg',
  personalCarePerfumeTrio: '/src/assets/images/perfume_designer_collection_1797915641268.jpg',
  bodyMistSpraySolo: '/src/assets/images/body_mist_spray_solo_1797916061695.jpg',
  deodorantRollonClean: '/src/assets/images/deodorant_rollon_clean_1797916083681.jpg',

  // New Departments (Innerwear & Sleepwear, Activewear, Beauty Tools)
  innerwearSleepwear: '/src/assets/images/innerwear_lounge_sleepwear_1797915637714.jpg',
  activewearSet: '/src/assets/images/activewear_gym_set_1797915639396.jpg',
  beautyToolsStyler: '/src/assets/images/beauty_tools_hair_styler_1797915639747.jpg',
  hairBrushPaddleSolo: '/src/assets/images/hair_brush_paddle_solo_1797916061865.jpg',

  // Hero
  hero: '/src/assets/images/hero_herspace_editorial_1797912953985.jpg',
} as const;

export const EXPANDED_CATEGORY_META: Record<number, { heroImageUrl: string; subcategories: string[]; description: string }> = {
  1: {
    heroImageUrl: NEW_ASSETS.skincareSerum,
    subcategories: [
      'Face washes',
      'Toners',
      'Serums',
      'Moisturizers',
      'Sunscreens',
      'Face masks',
      'Exfoliants',
      'Under-eye creams',
      'Lip care',
    ],
    description: 'Curated clinical, Indian & K-beauty skincare across face washes/cleansers, toners, serums, moisturizers, SPF, masks, exfoliators, eye creams and lip care.',
  },
  2: {
    heroImageUrl: NEW_ASSETS.makeupLipBlush,
    subcategories: [
      'Foundation',
      'Concealer',
      'Primer',
      'Compact & Setting Powder',
      'Lipsticks',
      'Lip gloss',
      'Eyeshadow',
      'Eyeliners',
      'Mascara',
      'Blush',
      'Highlighters',
      'Makeup brushes',
    ],
    description: 'Iconic global & Indian makeup staples across complexion, velvet lips, dramatic eyes, luminous cheek tints and artistry tools.',
  },
  3: {
    heroImageUrl: NEW_ASSETS.haircareShampooDuo,
    subcategories: [
      'Shampoos',
      'Conditioners',
      'Hair masks',
      'Hair oils',
      'Hair growth serums',
      'Hair serums & styling',
    ],
    description: 'Targeted shampoos, conditioners, restorative masks, botanical oils, hair growth serums and heat-protective styling serums.',
  },
  4: {
    heroImageUrl: NEW_ASSETS.fashionToteHeels,
    subcategories: [
      'Handbags',
      'Dresses',
      'Tops',
      'Ethnic wear',
      'Jewellery',
      'Watches',
      'Footwear',
      'Sunglasses',
    ],
    description: 'Designer totes, quilted crossbody bags, strappy heels, minimalist watches, fine jewellery and elevated silhouettes.',
  },
  5: {
    heroImageUrl: NEW_ASSETS.personalCareBodyButter,
    subcategories: [
      'Body lotions',
      'Body washes',
      'Body scrubs',
      'Body mists',
      'Deodorants',
      'Fragrances',
      'Bath products',
      'Hand creams',
    ],
    description: 'Signature fine fragrances, whipped body butters, glowing scrubs, iconic body mists and comforting daily bath rituals.',
  },
};

export function getExactProductImage(
  categoryId: number,
  subcategory: string,
  variantSeed = 0,
  productName = '',
): string {
  const s = subcategory.toLowerCase();
  const n = productName.toLowerCase();
  const combined = `${n} ${s}`;

  if (categoryId === 1) {
    if (s.includes('eye') || n.includes('under eye') || n.includes('eye cream') || n.includes('eye serum')) {
      return NEW_ASSETS.skincareEyeCream;
    }
    if (s.includes('balm') || s.includes('lip') || n.includes('cleansing balm') || n.includes('lip sleeping')) {
      return NEW_ASSETS.skincareCleansingBalmLip;
    }
    if (s.includes('sunscreen') || s.includes('spf') || n.includes('sunscreen')) {
      return NEW_ASSETS.skincareSunscreen;
    }
    if (s.includes('serum') || s.includes('acne')) {
      const pool = [NEW_ASSETS.skincareSingleSerumDark, NEW_ASSETS.skincareSerum, NEW_ASSETS.skincareCombined];
      return pool[Math.abs(variantSeed) % pool.length];
    }
    if (s.includes('toner') || s.includes('essence') || s.includes('exfoliant')) {
      return variantSeed % 2 === 0 ? NEW_ASSETS.skincareToner : NEW_ASSETS.skincareKbeautyTrio;
    }
    if (s.includes('face wash') || s.includes('cleans')) return NEW_ASSETS.skincareCleanser;
    if (s.includes('moisturizer') || s.includes('cream')) return NEW_ASSETS.skincareMoisturizer;
    if (s.includes('mask')) return NEW_ASSETS.skincareMask;
    return NEW_ASSETS.skincareCombined;
  }

  if (categoryId === 2) {
    if (s.includes('gloss') || n.includes('lip gloss') || n.includes('lip oil')) return NEW_ASSETS.makeupLipGloss;
    if (s.includes('brush') || s.includes('blush') || s.includes('highlight')) return NEW_ASSETS.makeupBrushesBlush;
    if (s.includes('foundation') || s.includes('concealer') || s.includes('primer') || s.includes('compact') || s.includes('powder')) {
      return NEW_ASSETS.makeupFoundationConcealer;
    }
    if (s.includes('eyeshadow') || s.includes('mascara') || s.includes('eyeliner') || s.includes('kajal') || s.includes('eye')) {
      return NEW_ASSETS.makeupEyeshadowMascara;
    }
    return variantSeed % 2 === 0 ? NEW_ASSETS.makeupLipBlush : NEW_ASSETS.makeupMatteLipstickDuo;
  }

  if (categoryId === 3) {
    if (s.includes('shampoo') || s.includes('conditioner')) return NEW_ASSETS.haircareShampooDuo;
    if (s.includes('mask') || s.includes('scalp')) return NEW_ASSETS.haircareMaskScrub;
    return NEW_ASSETS.haircareElixirMask;
  }

  if (categoryId === 4) {
    if (combined.includes('ethnic') || combined.includes('saree') || combined.includes('kurta') || combined.includes('lehenga')) {
      return NEW_ASSETS.fashionEthnicSaree;
    }
    if (s.includes('dress') || n.includes('dress')) {
      return variantSeed % 2 === 0 ? NEW_ASSETS.fashionDressesFlowing : NEW_ASSETS.fashionDressesParty;
    }
    if (s.includes('top')) return NEW_ASSETS.fashionDressesFlowing;
    if (s.includes('jewel') || n.includes('necklace') || n.includes('earring') || n.includes('bracelet') || n.includes('ring')) {
      return NEW_ASSETS.fashionJewellery;
    }
    if (s.includes('sunglass') || s.includes('eyewear') || n.includes('sunglass')) {
      return NEW_ASSETS.fashionSunglasses;
    }
    if (s.includes('watch') || n.includes('watch')) {
      return NEW_ASSETS.watchRosegoldSolo;
    }
    if (s.includes('footwear') || n.includes('heel') || n.includes('sneaker') || n.includes('sandal') || n.includes('loafer') || n.includes('flat')) {
      if (n.includes('heel') || n.includes('stiletto') || n.includes('pump')) {
        return NEW_ASSETS.fashionHeels;
      }
      if (n.includes('sandal') || n.includes('flat') || n.includes('slide') || n.includes('birkenstock')) {
        return NEW_ASSETS.footwearSandalsFlats;
      }
      if (n.includes('loafer') || n.includes('mule') || n.includes('boot')) {
        return NEW_ASSETS.fashionSneakersLoafers;
      }
      if (n.includes('sneaker') || n.includes('shoe') || n.includes('trainer')) {
        return NEW_ASSETS.footwearWhiteSneakersSolo;
      }
      return NEW_ASSETS.fashionHeels;
    }
    if (s.includes('handbag') || s.includes('bag') || n.includes('tote') || n.includes('satchel') || n.includes('sling') || n.includes('clutch')) {
      if (n.includes('ivory') || n.includes('mini top-handle')) {
        return NEW_ASSETS.fashionIvoryWatchPearls;
      }
      return variantSeed % 2 === 0 ? NEW_ASSETS.handbagQuiltedLuxury : NEW_ASSETS.fashionToteHeels;
    }
    return NEW_ASSETS.handbagQuiltedLuxury;
  }

  if (categoryId === 5) {
    if (s.includes('mist') || n.includes('mist')) return NEW_ASSETS.bodyMistSpraySolo;
    if (s.includes('deodorant') || n.includes('deodorant') || n.includes('roll-on')) return NEW_ASSETS.deodorantRollonClean;
    if (s.includes('hand cream') || n.includes('hand cream')) return NEW_ASSETS.skincareHandCreamTube;
    if (s.includes('fragrance') || s.includes('perfume') || n.includes('parfum') || n.includes('perfume')) {
      return variantSeed % 2 === 0 ? NEW_ASSETS.personalCarePerfumeTrio : NEW_ASSETS.personalCareFragrance;
    }
    if (s.includes('wash') || s.includes('scrub') || s.includes('bath')) return NEW_ASSETS.personalCareBodyWashScrub;
    return NEW_ASSETS.personalCareBodyButter;
  }

  if (categoryId === 6) return NEW_ASSETS.innerwearSleepwear;
  if (categoryId === 7) return NEW_ASSETS.activewearSet;
  if (categoryId === 8) {
    if (s.includes('makeup') || n.includes('sponge') || n.includes('blender')) return NEW_ASSETS.makeupBrushesBlush;
    if (s.includes('brush') || n.includes('brush') || n.includes('comb')) return NEW_ASSETS.hairBrushPaddleSolo;
    return NEW_ASSETS.beautyToolsStyler;
  }

  return NEW_ASSETS.skincareCombined;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

interface RawBrandInput {
  id: number;
  name: string;
  origin: string;
  tagline: string;
  description: string;
  isFeatured: boolean;
}

const EXTRA_BRANDS: RawBrandInput[] = [
  // Extra K-beauty skincare
  { id: 200, name: 'Banila Co', origin: 'South Korea', tagline: 'Clean It Zero Icon', description: 'Pioneers of effortless sherbet-to-oil cleansing balms loved worldwide.', isFeatured: false },

  // Makeup Brands (201–218)
  { id: 201, name: 'Maybelline New York', origin: 'New York', tagline: 'Effortless Urban Glam', description: 'High-impact mascaras, longwear foundations and trend-defining lip colors.', isFeatured: true },
  { id: 202, name: 'MAC Cosmetics', origin: 'Toronto', tagline: 'All Ages, All Races, All Genders', description: 'Backstage artistry icons famed for matte lipsticks and Studio Fix complexion.', isFeatured: true },
  { id: 203, name: 'Charlotte Tilbury', origin: 'London', tagline: 'Red Carpet Radiance', description: 'Soft-focus setting powders, pillow-soft lipsticks and luminous complexion boosters.', isFeatured: true },
  { id: 204, name: 'NARS', origin: 'New York', tagline: 'Modern Bold Color', description: 'Cult-classic radiant concealers, satin blushes and weightless foundations.', isFeatured: true },
  { id: 205, name: 'Rare Beauty', origin: 'California', tagline: 'Soft Weightless Color', description: 'Airy liquid blushes and comforting lip oils designed for effortless daily radiance.', isFeatured: true },
  { id: 206, name: 'Fenty Beauty', origin: 'California', tagline: 'Beauty For All', description: 'Inclusive shade ranges paired with glossy lip luminizers and soft-matte skin.', isFeatured: false },
  { id: 207, name: 'Kay Beauty', origin: 'India', tagline: 'It’s Kay To Be You', description: 'High-care Indian color cosmetics enriched with squalane, chamomile and avocado.', isFeatured: true },
  { id: 208, name: 'Lakmé Makeup', origin: 'India', tagline: 'Indian Runway Standard', description: 'Iconic eye kajals, velvet primers, weightless compacts and festive shades.', isFeatured: false },
  { id: 209, name: 'Nykaa Cosmetics', origin: 'India', tagline: 'Your Beauty Edit', description: 'Vibrant eyeshadow quads, transfer-proof lip cremes and everyday artistry staples.', isFeatured: false },
  { id: 210, name: 'Sugar Cosmetics', origin: 'India', tagline: 'Bold Longwear Color', description: 'Smudge-proof lipsticks, matte compacts and humid-weather liners crafted for India.', isFeatured: false },
  { id: 211, name: 'Swiss Beauty', origin: 'India', tagline: 'Accessible Pro Finish', description: 'Luminous primers, creamy concealers and shimmery palettes loved by beginners.', isFeatured: false },
  { id: 212, name: 'MARS', origin: 'India', tagline: 'Makeup Made Playful', description: 'High-pigment blush palettes, brush kits and everyday lip liners at smart prices.', isFeatured: false },
  { id: 213, name: 'Huda Beauty', origin: 'Dubai', tagline: 'Sculpted Editorial Glam', description: 'Butter-rich eyeshadow palettes, finely milled baking powders and bold lip hues.', isFeatured: true },
  { id: 214, name: 'Benefit Cosmetics', origin: 'San Francisco', tagline: 'Playful Brow & Cheek Icons', description: 'Pore-blurring primers, lengthening mascaras and rose-tinted cheek stains.', isFeatured: false },
  { id: 215, name: 'e.l.f. Cosmetics', origin: 'California', tagline: 'Clean Viral Essentials', description: '100% vegan gripping primers, satin lip oils and pro-quality makeup brushes.', isFeatured: false },
  { id: 216, name: 'Bobbi Brown', origin: 'New York', tagline: 'Fresh Skin-First Artistry', description: 'Vitamin-enriched priming creams and silky longwear cream shadows.', isFeatured: false },
  { id: 217, name: 'Too Faced', origin: 'California', tagline: 'Seriously Playful Glam', description: 'Hourglass volumizing mascaras, plumping glosses and scented palettes.', isFeatured: false },
  { id: 218, name: 'Colorbar', origin: 'India', tagline: 'Expressive Luxury Color', description: 'Silk-smooth eyeliners, hydrating glosses and cruelty-free compact powders.', isFeatured: false },

  // Haircare Brands (231–249)
  { id: 231, name: "L'Oréal Professionnel", origin: 'Paris', tagline: 'Salon Science Authority', description: 'Professional bond-repair treatments, lipid masks and anti-frizz serums.', isFeatured: true },
  { id: 232, name: 'Kérastase', origin: 'Paris', tagline: 'Haute Hair Care', description: 'Luxurious salon elixirs, scalp serums and ultra-nourishing hair masks.', isFeatured: true },
  { id: 233, name: 'Olaplex', origin: 'California', tagline: 'Molecular Bond Repair', description: 'Patented bis-aminopropyl chemistry that rebuilds fragile, color-treated strands.', isFeatured: true },
  { id: 234, name: 'Moroccanoil', origin: 'Israel', tagline: 'Argan Oil Signature', description: 'Antioxidant-rich argan oil treatments for silky shine and effortless styling.', isFeatured: true },
  { id: 235, name: 'Briogeo', origin: 'New York', tagline: '6-Free Clean Haircare', description: 'Charcoal scalp scrubs and deeply hydrating protein-balanced hair masks.', isFeatured: false },
  { id: 236, name: 'Tresemmé', origin: 'New York', tagline: 'Runway Ready Hair', description: 'Keratin-smooth shampoos, conditioners and thermal heat protectants.', isFeatured: false },
  { id: 237, name: 'Dove Hair', origin: 'London', tagline: 'Gentle Daily Care', description: 'Deep-moisture sulfate-balanced shampoos and repairing cream masks.', isFeatured: false },
  { id: 238, name: 'Pantene', origin: 'Switzerland', tagline: 'Pro-V Strength', description: 'Pro-vitamin shampoos and miracle leave-in conditioners for resilient length.', isFeatured: false },
  { id: 239, name: 'Matrix', origin: 'New York', tagline: 'Inclusive Salon Care', description: 'Humidity-defying Biolage masks and silk-smooth blow-dry serums.', isFeatured: false },
  { id: 240, name: 'Bare Anatomy', origin: 'India', tagline: 'Data-Driven Hair Formulas', description: 'Custom-inspired anti-frizz masks, rosemary growth serums and scalp cleansers.', isFeatured: false },
  { id: 241, name: 'WishCare', origin: 'India', tagline: 'Botanical Hair Vitality', description: 'Cold-pressed scalp elixirs, peptide serums and nourishing hair masks.', isFeatured: false },
  { id: 242, name: 'Pilgrim Hair', origin: 'India', tagline: 'Redensyl & Global Botanicals', description: 'Argan masks, keratin shampoos and French botanical scalp treatments.', isFeatured: false },
  { id: 243, name: 'Plum Hair', origin: 'India', tagline: 'Vegan Coconut & Hibiscus', description: 'Silicone-free shampoos, peptide serums and buttery hair masks.', isFeatured: false },
  { id: 244, name: 'Anomaly', origin: 'California', tagline: 'Planet-Conscious Haircare', description: 'Bonding masks, clarifying shampoos and lightweight dry shampoos.', isFeatured: false },
  { id: 245, name: 'Gisou', origin: 'Amsterdam', tagline: 'Honey-Infused Shine', description: 'Mirsalehi bee-garden honey hair oils, leave-ins and glossy masks.', isFeatured: false },
  { id: 246, name: 'Ouai', origin: 'Los Angeles', tagline: 'Effortless Chic Hair', description: 'Fine-hair detox shampoos, leave-in detanglers and signature wave sprays.', isFeatured: false },
  { id: 247, name: 'Indulekha', origin: 'India', tagline: 'Ayurvedic Scalp Tradition', description: 'Bringha botanical scalp oil with precision comb applicator for root care.', isFeatured: false },
  { id: 248, name: 'Love Beauty & Planet', origin: 'Global', tagline: 'Plant-Powered Acts of Love', description: 'Murumuru butter rose shampoos and sulfate-free frizz conditioners.', isFeatured: false },
  { id: 249, name: 'Schwarzkopf', origin: 'Germany', tagline: 'Precision German Haircare', description: 'Thermal protection mists, texturizing sprays and keratin bond masks.', isFeatured: false },

  // Fashion & Accessories Brands (261–278)
  { id: 261, name: 'Charles & Keith', origin: 'Singapore', tagline: 'Sculpted Modern Accessories', description: 'Structured top-handle totes, quilted mini bags and architectural strappy heels.', isFeatured: true },
  { id: 262, name: 'Coach', origin: 'New York', tagline: 'Timeless Leather Heritage', description: 'Signature jacquard shoulder bags, smooth tabby silhouettes and everyday totes.', isFeatured: true },
  { id: 263, name: 'Michael Kors', origin: 'New York', tagline: 'Jet-Set Luxury', description: 'Refined saffiano leather totes, rose-gold chronograph watches and crossbody icons.', isFeatured: true },
  { id: 264, name: 'Tory Burch', origin: 'New York', tagline: 'Classic American Elegance', description: 'Double-T embossed leather bags, ballet flats and minimalist gold jewellery.', isFeatured: false },
  { id: 265, name: 'Kate Spade', origin: 'New York', tagline: 'Joyful Refined Craft', description: 'Playful structured satchels, cardholders and polished evening clutches.', isFeatured: false },
  { id: 266, name: 'Aldo', origin: 'Montreal', tagline: 'Contemporary Footwear & Bags', description: 'Party block heels, satin pumps and everyday quilted shoulder bags.', isFeatured: false },
  { id: 267, name: 'Lavie', origin: 'India', tagline: 'Everyday Indian Chic', description: 'Roomy college-to-office totes, hobo bags and festive potli clutches.', isFeatured: false },
  { id: 268, name: 'Baggit', origin: 'India', tagline: 'Cruelty-Free Design', description: 'Vegan leather work totes, crossbody slings and structured wallets.', isFeatured: false },
  { id: 269, name: 'Fossil', origin: 'Texas', tagline: 'Modern Vintage Timepieces', description: 'Rose-gold mesh watches, minimalist leather straps and everyday totes.', isFeatured: true },
  { id: 270, name: 'Daniel Wellington', origin: 'Stockholm', tagline: 'Minimalist Scandinavian Style', description: 'Ultra-thin mother-of-pearl dial watches paired with delicate cuff bangles.', isFeatured: false },
  { id: 271, name: 'Swarovski', origin: 'Austria', tagline: 'Precision Crystal Brilliance', description: 'Radiant solitaire pendants, pavé tennis bracelets and drop earrings.', isFeatured: false },
  { id: 272, name: 'Giva', origin: 'India', tagline: '925 Sterling Fine Jewellery', description: 'Rose-gold vermeil earrings, delicate layering chains and pearl studs.', isFeatured: false },
  { id: 273, name: 'CaratLane', origin: 'India', tagline: 'Everyday Modern Diamonds', description: 'Dainty 14K rose-gold pendants, stackable rings and office-friendly hoops.', isFeatured: false },
  { id: 274, name: 'Biba', origin: 'India', tagline: 'Celebratory Ethnic Couture', description: 'Hand-embroidered anarkalis, silk kurta sets and festive dupattas.', isFeatured: false },
  { id: 275, name: 'Fabindia', origin: 'India', tagline: 'Handcrafted Natural Textiles', description: 'Artisanal cotton chikankari kurtas, block-printed dresses and woven stoles.', isFeatured: false },
  { id: 276, name: 'Zara', origin: 'Spain', tagline: 'Runway-Inspired Tailoring', description: 'Contemporary slip dresses, draped satin tops and sculpted sunglasses.', isFeatured: false },
  { id: 277, name: 'Mango', origin: 'Barcelona', tagline: 'Mediterranean Minimalism', description: 'Fluid midi dresses, tailored linen tops and refined everyday outerwear.', isFeatured: false },
  { id: 278, name: 'Steve Madden', origin: 'New York', tagline: 'Statement Strappy Heels', description: 'Iconic minimalist stilettos, cushioned mules and evening clutch bags.', isFeatured: false },

  // Personal Care & Fragrance Brands (281–297)
  { id: 281, name: 'Bath & Body Works', origin: 'Ohio', tagline: 'Iconic Scented Rituals', description: 'Signature fine fragrance mists, triple-moisture creams and foaming body washes.', isFeatured: true },
  { id: 282, name: 'Sol de Janeiro', origin: 'Brazil', tagline: 'Sun-Drenched Body Joy', description: 'Cult-favorite whipped body creams and warm pistachio-vanilla perfume mists.', isFeatured: true },
  { id: 283, name: "Victoria's Secret", origin: 'New York', tagline: 'Soft Floral Allure', description: 'Silky scented body lotions, Bare Vanilla mists and eau de parfum classics.', isFeatured: false },
  { id: 284, name: 'Jo Malone London', origin: 'London', tagline: 'Bespoke Scent Layering', description: 'Understated British colognes, peony-blush hand creams and bath oils.', isFeatured: true },
  { id: 285, name: 'Dior Fragrance', origin: 'Paris', tagline: 'Haute Parfumerie', description: 'Timeless floral bouquets housed in ribbon-tied crystal flacons.', isFeatured: true },
  { id: 286, name: 'YSL Beauty', origin: 'Paris', tagline: 'Bold Parisian Scents', description: 'Iconic lavender-vanilla eau de parfum and luminous luxury body oils.', isFeatured: false },
  { id: 287, name: 'Chanel', origin: 'Paris', tagline: 'Timeless French Elegance', description: 'Legendary amber-floral compositions and delicate perfumed body creams.', isFeatured: false },
  { id: 288, name: 'Marc Jacobs', origin: 'New York', tagline: 'Fresh Playful Florals', description: 'Airy daisy-infused daytime fragrances crafted in sculptural glass bottles.', isFeatured: false },
  { id: 289, name: 'Dove Body', origin: 'London', tagline: 'Silky Microbiome Care', description: 'Creamy whipped body scrubs, gentle moisturizing washes and rich hand creams.', isFeatured: false },
  { id: 290, name: 'Nivea Body', origin: 'Germany', tagline: 'Trusted Moisture Heritage', description: 'Cocoa-butter deep-nourishing body lotions and fresh roll-on deodorants.', isFeatured: false },
  { id: 291, name: 'Vaseline', origin: 'Global', tagline: 'Healthy Radiant Skin', description: 'Gluta-Hya serum-in-lotions for lightweight, dewy all-day body hydration.', isFeatured: false },
  { id: 292, name: 'The Body Shop', origin: 'London', tagline: 'Ethical Botanical Bath', description: 'Community fair-trade shea body butters, fruit scrubs and comforting washes.', isFeatured: false },
  { id: 293, name: "Plum BodyLovin'", origin: 'India', tagline: 'Joyful Vegan Bodycare', description: 'Vanilla-caramel body oils, gentle mists and whipped sugar bath scrubs.', isFeatured: false },
  { id: 294, name: 'Chemist at Play Body', origin: 'India', tagline: 'AHA/BHA Body Science', description: 'Exfoliating lactic acid body washes, underarm roll-ons and barrier lotions.', isFeatured: false },
  { id: 295, name: "L'Occitane", origin: 'Provence', tagline: 'Sensory French Botanicals', description: 'Legendary shea butter hand creams, almond shower oils and bath salts.', isFeatured: false },
  { id: 296, name: 'Tree Hut', origin: 'Texas', tagline: 'Shea Sugar Scrub Icons', description: 'Glow-boosting whipped sugar body scrubs infused with fruit enzymes.', isFeatured: false },
  { id: 297, name: 'Aveeno Body', origin: 'USA', tagline: 'Oat-Soothing Comfort', description: 'Daily moisturizing oat body lotions and fragrance-free soothing washes.', isFeatured: false },
];

interface RawExpandedProduct {
  id: number;
  sku: string;
  name: string;
  brandId: number;
  categoryId: number;
  subcategory: string;
  price: number;
  mrp: number;
  desc: string;
  ingredients: string;
  benefits: string[];
  howToUse: string;
  variants: string[];
  skinTypes?: string[];
  hairTypes?: string[];
  occasions: string[];
  tags: string[];
  rating: number;
  trending?: boolean;
  bestseller?: boolean;
  newArrival?: boolean;
}

const EXTRA_PRODUCTS: RawExpandedProduct[] = [
  // =====================================================================
  // EXTRA SKINCARE: Under-eye creams, Exfoliants, Cleansing balms, Masks,
  // Acne-care, Essences, Lip care (IDs 201–216, SKUs HS-SKX-001..016)
  // =====================================================================
  {
    id: 201, sku: 'HS-SKX-001', name: 'Beauty of Joseon Revive Eye Serum: Ginseng + Retinal',
    brandId: 137, categoryId: 1, subcategory: 'Under-eye creams', price: 1190, mrp: 1390,
    desc: 'Silky Korean eye serum pairing ginseng root extract with encapsulated 2% retinal liposome to smooth fine lines and refresh tired under-eyes.',
    ingredients: 'Panax Ginseng Root Extract 10%, Retinal Liposome 2%, Niacinamide, Macadamia Seed Oil, Cholesterol',
    benefits: ['Visibly softens crow’s feet', 'Brightens dull under-eyes', 'Gentle non-irritating slip'],
    howToUse: 'Tap a rice-grain amount gently around the orbital bone in the evening before moisturizer.',
    variants: ['30 ml'], skinTypes: ['all', 'dry', 'normal', 'combination'], occasions: ['night-routine'], tags: ['eye-cream', 'k-beauty', 'anti-aging'], rating: 4.9, trending: true, bestseller: true,
  },
  {
    id: 202, sku: 'HS-SKX-002', name: 'CeraVe Eye Repair Cream with 3 Essential Ceramides',
    brandId: 121, categoryId: 1, subcategory: 'Under-eye creams', price: 1099, mrp: 1299,
    desc: 'Ophthalmologist-tested barrier eye cream that reduces puffiness and dark circles while locking in gentle moisture.',
    ingredients: 'Ceramide NP/AP/EOP, Niacinamide, Hyaluronic Acid, Marine & Botanical Complex',
    benefits: ['Calms morning puffiness', 'Fragrance-free & safe for contacts', 'Restores delicate eye barrier'],
    howToUse: 'Dot gently under each eye morning and night until absorbed.',
    variants: ['14 ml'], skinTypes: ['sensitive', 'dry', 'all'], occasions: ['everyday'], tags: ['eye-cream', 'dark-circles', 'ceramides'], rating: 4.8, bestseller: true,
  },
  {
    id: 203, sku: 'HS-SKX-003', name: 'Minimalist Vitamin K + Retinal 0.1% Under Eye Cream',
    brandId: 101, categoryId: 1, subcategory: 'Under-eye creams', price: 474, mrp: 499,
    desc: 'Targeted Indian dermatologist formula addressing dark under-eye hollows, puffiness and subtle crepiness.',
    ingredients: 'Vitamin K, Retinal 0.1%, Caffeine, Chrysin, Niacinamide, Shea Butter',
    benefits: ['Reduces vascular dark circles', 'Smooths fine dehydration lines', 'Lightweight matte cream'],
    howToUse: 'Apply every evening using your ring finger along the under-eye contour.',
    variants: ['14 g'], skinTypes: ['all', 'oily', 'combination', 'normal'], occasions: ['night-routine'], tags: ['eye-cream', 'budget-under-500'], rating: 4.7, newArrival: true,
  },
  {
    id: 204, sku: 'HS-SKX-004', name: 'The Ordinary Caffeine Solution 5% + EGCG Eye Serum',
    brandId: 124, categoryId: 1, subcategory: 'Under-eye creams', price: 890, mrp: 1050,
    desc: 'Lightweight concentrated eye serum featuring high-purity caffeine and green tea polyphenols to visibly depuff.',
    ingredients: 'Aqua, Caffeine 5%, Epigallocatechin Gallatyl Glucoside, Glycerin, Hyaluronic Acid',
    benefits: ['Quickly refreshes tired eyes', 'Lightweight serum finish', 'Layers easily under concealer'],
    howToUse: 'Massage a tiny drop onto the eye contour morning and evening.',
    variants: ['30 ml'], skinTypes: ['all', 'oily', 'combination'], occasions: ['everyday', 'office'], tags: ['eye-cream', 'puffiness'], rating: 4.6,
  },
  {
    id: 205, sku: 'HS-SKX-005', name: "L'Oréal Paris Revitalift 2.5% Hyaluronic Acid Eye Serum",
    brandId: 135, categoryId: 1, subcategory: 'Under-eye creams', price: 799, mrp: 999,
    desc: 'Cooling triple-roller applicator eye serum infused with hyaluronic acid and caffeine to brighten and hydrate instantly.',
    ingredients: 'Hyaluronic Acid, Caffeine, Niacinamide, Vitamin Cg, Glycerin',
    benefits: ['Cooling metal-ball massage', 'Plumps fine smile lines', 'Brightens under-eye shadow'],
    howToUse: 'Glide the triple-roller gently beneath each eye in small circles morning and night.',
    variants: ['20 ml'], skinTypes: ['all', 'dry', 'normal'], occasions: ['everyday'], tags: ['eye-cream', 'roller'], rating: 4.7, trending: true,
  },
  {
    id: 206, sku: 'HS-SKX-006', name: "Paula's Choice 2% BHA Liquid Exfoliant",
    brandId: 129, categoryId: 1, subcategory: 'Exfoliants', price: 2450, mrp: 2700,
    desc: 'Cult global leave-on salicylic acid exfoliant that clears clogged pores, smooths rough bumps and reveals glass-clear tone.',
    ingredients: 'Salicylic Acid 2%, Camellia Oleifera (Green Tea) Leaf Extract, Methylpropanediol',
    benefits: ['Unclogs stubborn blackheads', 'Refines enlarged pores', 'Non-abrasive daily polish'],
    howToUse: 'Sweep lightly with fingers or cotton pad after cleansing 3–4 nights a week. Always wear SPF.',
    variants: ['30 ml', '118 ml'], skinTypes: ['oily', 'acne-prone', 'combination'], occasions: ['night-routine'], tags: ['exfoliant', 'bha', 'pore-care'], rating: 4.9, bestseller: true,
  },
  {
    id: 207, sku: 'HS-SKX-007', name: 'The Ordinary Glycolic Acid 7% Exfoliating Toner',
    brandId: 124, categoryId: 1, subcategory: 'Exfoliants', price: 1150, mrp: 1250,
    desc: 'Brightening alpha-hydroxy resurfacing tonic enriched with Tasmanian pepperberry to gently sweep dull surface cells.',
    ingredients: 'Glycolic Acid 7%, Tasmannia Lanceolata Fruit/Leaf Extract, Aloe Barbadensis, Panax Ginseng',
    benefits: ['Boosts visible skin luminosity', 'Evens textured cheeks', 'Multi-use for body smoothing'],
    howToUse: 'Apply onto dry skin with a cotton pad 2–3 evenings per week after cleansing.',
    variants: ['100 ml', '240 ml'], skinTypes: ['normal', 'combination', 'oily'], occasions: ['night-routine'], tags: ['exfoliant', 'aha', 'glow'], rating: 4.8, trending: true,
  },
  {
    id: 208, sku: 'HS-SKX-008', name: 'Clinique Take The Day Off Cleansing Balm',
    brandId: 125, categoryId: 1, subcategory: 'Cleansing balms', price: 2950, mrp: 3400,
    desc: 'Silky solid balm that transforms instantly into a lightweight oil to dissolve waterproof mascara and mineral SPF cleanly.',
    ingredients: 'Ethylhexyl Palmitate, Carthamus Tinctorius (Safflower) Seed Oil, Caprylic/Capric Triglyceride',
    benefits: ['Melts stubborn glam effortlessly', 'No blurry eye film', 'Fragrance-free & gentle'],
    howToUse: 'Massage onto dry skin with dry fingertips, add warm water to emulsify, then rinse thoroughly.',
    variants: ['30 ml', '125 ml'], skinTypes: ['all', 'sensitive', 'dry'], occasions: ['night-routine'], tags: ['cleansing-balm', 'double-cleanse'], rating: 4.9, bestseller: true,
  },
  {
    id: 209, sku: 'HS-SKX-009', name: 'Banila Co Clean It Zero Original Cleansing Balm',
    brandId: 200, categoryId: 1, subcategory: 'Cleansing balms', price: 1450, mrp: 1699,
    desc: 'Beloved K-beauty sherbet cleansing balm with acerola berry extract that leaves skin cushiony, fresh and makeup-free.',
    ingredients: 'Ethylhexyl Palmitate, Acerola Extract, Rooibos Leaf Extract, Vitamin E, Vitamin C',
    benefits: ['Zero tight feeling after rinsing', 'Removes longwear lip tints', 'Travel-friendly solid tub'],
    howToUse: 'Scoop a pearl-sized amount onto dry skin, massage gently, emulsify and rinse.',
    variants: ['100 ml'], skinTypes: ['all', 'combination', 'normal'], occasions: ['night-routine'], tags: ['cleansing-balm', 'k-beauty'], rating: 4.8, newArrival: true,
  },
  {
    id: 210, sku: 'HS-SKX-010', name: 'Innisfree Super Volcanic Pore Clay Mask',
    brandId: 139, categoryId: 1, subcategory: 'Face masks', price: 1120, mrp: 1290,
    desc: 'Creamy Jeju volcanic cluster clay mask that absorbs excess oil, softens blackheads and visibly tightens pores.',
    ingredients: 'Jeju Volcanic Clusters, Lactic Acid, Walnut Shell Powder, Kaolin, Bentonite',
    benefits: ['Deep weekly pore detox', 'Cooling velvety clay texture', 'Non-drying balanced finish'],
    howToUse: 'Apply an even layer to clean dry skin avoiding eye area. Rinse off with lukewarm water after 10 minutes.',
    variants: ['100 ml'], skinTypes: ['oily', 'combination', 'acne-prone'], occasions: ['weekend-ritual'], tags: ['face-mask', 'clay', 'k-beauty'], rating: 4.7, bestseller: true,
  },
  {
    id: 211, sku: 'HS-SKX-011', name: 'Laneige Water Sleeping Mask EX',
    brandId: 138, categoryId: 1, subcategory: 'Face masks', price: 2150, mrp: 2450,
    desc: 'Overnight gel mask with probiotic-derived sleeping microbiome complex and squalane for plump morning radiance.',
    ingredients: 'Probiotic Complex, Squalane, Glycerin, Trehalose, Hydro Ionized Mineral Water',
    benefits: ['Intense overnight hydration boost', 'Bouncy morning complexion', 'Refreshing gel-cream feel'],
    howToUse: 'Smooth generously as the final step of your evening routine 2–3 times weekly.',
    variants: ['70 ml'], skinTypes: ['dry', 'normal', 'combination', 'sensitive'], occasions: ['night-routine'], tags: ['face-mask', 'k-beauty', 'sleeping-mask'], rating: 4.9, bestseller: true,
  },
  {
    id: 212, sku: 'HS-SKX-012', name: 'COSRX Advanced Snail 96 Mucin Power Essence',
    brandId: 136, categoryId: 1, subcategory: 'Essences', price: 1290, mrp: 1450,
    desc: 'Global K-beauty icon formulated with 96.3% snail secretion filtrate to soothe irritation, bounce moisture and repair glow.',
    ingredients: 'Snail Secretion Filtrate 96.3%, Betaine, Sodium Hyaluronate, Panthenol, Arginine',
    benefits: ['Deep luminous glass-skin bounce', 'Calms sensitized cheeks', 'Fragrance-free minimalist formula'],
    howToUse: 'Pat 2 pumps gently onto slightly damp skin after toner and before serum.',
    variants: ['100 ml'], skinTypes: ['all', 'dry', 'sensitive', 'acne-prone'], occasions: ['everyday'], tags: ['essence', 'k-beauty', 'glass-skin'], rating: 4.9, trending: true, bestseller: true,
  },
  {
    id: 213, sku: 'HS-SKX-013', name: 'Torriden Dive-In Low Molecular Hyaluronic Essence',
    brandId: 145, categoryId: 1, subcategory: 'Essences', price: 1550, mrp: 1790,
    desc: 'Weightless 5D hyaluronic acid essence infused with panthenol and malachite extract for deep multi-layer hydration.',
    ingredients: '5D Low Molecular Hyaluronic Acid, Panthenol, Allantoin, Madecassoside, Ceramide NP',
    benefits: ['Fast-absorbing watery bounce', 'Zero stickiness in humidity', 'Safe for reactive skin'],
    howToUse: 'Press generously onto cleansed face morning and night before moisturizer.',
    variants: ['50 ml'], skinTypes: ['all', 'dehydrated', 'sensitive', 'oily'], occasions: ['everyday'], tags: ['essence', 'k-beauty', 'hydration'], rating: 4.8, newArrival: true,
  },
  {
    id: 214, sku: 'HS-SKX-014', name: 'COSRX Acne Pimple Master Patch (24 Patches)',
    brandId: 136, categoryId: 1, subcategory: 'Acne-care products', price: 320, mrp: 350,
    desc: 'Discreet hydrocolloid blemish patches that shield active spots, absorb impurities overnight and stop picking.',
    ingredients: 'Cellulose Gum, Hydrocolloid Polymer, Polyisobutene, Mineral Oil',
    benefits: ['Visibly flattens spots overnight', 'Clear ultra-thin border', 'Protects against bacteria'],
    howToUse: 'Apply onto clean, dry blemish before skincare and leave on for 6–8 hours.',
    variants: ['24 Patches', '48 Patches'], skinTypes: ['acne-prone', 'oily', 'sensitive'], occasions: ['everyday'], tags: ['acne-care', 'budget-under-500'], rating: 4.8, bestseller: true,
  },
  {
    id: 215, sku: 'HS-SKX-015', name: 'Minimalist 2% Salicylic Acid Anti-Acne Serum',
    brandId: 101, categoryId: 1, subcategory: 'Acne-care products', price: 549, mrp: 599,
    desc: 'Soothing pore-clearing serum uniting salicylic acid and oat extract to gently decongest oil-prone skin.',
    ingredients: 'Salicylic Acid 2%, Oat Extract, Aloe Juice, Epigallocatechin Gallate, Panthenol',
    benefits: ['Targets active breakouts gently', 'Reduces excess T-zone sebum', 'Alcohol & fragrance free'],
    howToUse: 'Use 2–3 drops at night on dry skin after cleansing. Follow with moisturizer and morning SPF.',
    variants: ['30 ml'], skinTypes: ['oily', 'acne-prone', 'combination'], occasions: ['night-routine'], tags: ['acne-care', 'bha'], rating: 4.7, trending: true,
  },
  {
    id: 216, sku: 'HS-SKX-016', name: 'Laneige Lip Sleeping Mask Berry',
    brandId: 138, categoryId: 1, subcategory: 'Lip care', price: 540, mrp: 600,
    desc: 'Cult overnight berry lip mask with Berry Fruit Complex and vitamin C to leave lips velvety smooth by morning.',
    ingredients: 'Berry Fruit Complex, Vitamin C, Murumuru Butter, Shea Butter, Coconut Oil',
    benefits: ['Softens flaky dry lips overnight', 'Doubles as glossy daytime balm', 'Delicious soft berry aroma'],
    howToUse: 'Smooth a generous layer over clean lips before bedtime or dab lightly under lipstick.',
    variants: ['8 g', '20 g'], skinTypes: ['all', 'dry'], occasions: ['everyday', 'night-routine'], tags: ['lip-care', 'k-beauty', 'bestseller'], rating: 4.9, bestseller: true,
  },

  // =====================================================================
  // MAKEUP (IDs 301–322, SKUs HS-MKX-001..022) — All 12 subcategories
  // =====================================================================
  {
    id: 301, sku: 'HS-MKX-001', name: 'Maybelline Fit Me Matte + Poreless Liquid Foundation',
    brandId: 201, categoryId: 2, subcategory: 'Foundation', price: 525, mrp: 649,
    desc: 'Lightweight clay-infused foundation that blurs pores and controls shine with natural medium coverage tailored to Indian tones.',
    ingredients: 'Aqua, Cyclohexasiloxane, Micro-Powders, Kaolin, Glycerin, Vitamin E',
    benefits: ['Natural soft-matte finish', '16-hour breathable comfort', 'Non-comedogenic formula'],
    howToUse: 'Dot across face and blend outward with a damp sponge or foundation brush.',
    variants: ['128 Warm Nude', '220 Natural Beige', '310 Sun Beige', '330 Toffee'], occasions: ['everyday', 'college', 'office'], tags: ['foundation', 'budget-under-1000'], rating: 4.6, bestseller: true,
  },
  {
    id: 302, sku: 'HS-MKX-002', name: 'MAC Studio Fix Fluid SPF 15 Soft Matte Foundation',
    brandId: 202, categoryId: 2, subcategory: 'Foundation', price: 3600, mrp: 4000,
    desc: 'Iconic backstage buildable foundation offering 24-hour oil control and seamless photo-ready radiance.',
    ingredients: 'Dimethicone, Titanium Dioxide, Silica, Laminaria Saccharina Extract, Vitamin E',
    benefits: ['24-hour true-color wear', 'Flashback-free editorial finish', 'Buildable medium-to-full'],
    howToUse: 'Press half a pump with a dense buffing brush from the center of the face outward.',
    variants: ['NC25', 'NC35', 'NC40', 'NC42'], occasions: ['wedding', 'party', 'bridal'], tags: ['foundation', 'luxury'], rating: 4.9, bestseller: true,
  },
  {
    id: 303, sku: 'HS-MKX-003', name: 'NARS Natural Radiant Longwear Foundation',
    brandId: 204, categoryId: 2, subcategory: 'Foundation', price: 4200, mrp: 4500,
    desc: 'Weightless luminous foundation infused with raspberry, apple and watermelon extracts for 16-hour radiant perfection.',
    ingredients: 'Raspberry Extract, Apple Extract, Watermelon Extract, Dimethicone, Glycerin',
    benefits: ['Skin-like radiant glow', 'Resists sweat & humidity', 'Featherlight breathable film'],
    howToUse: 'Warm one pump on the back of your hand and press onto hydrated skin with fingertips.',
    variants: ['Deauville', 'Punjab', 'Barcelona', 'Syracuse'], occasions: ['wedding', 'party', 'date-night'], tags: ['foundation', 'luxury', 'glow'], rating: 4.8, trending: true,
  },
  {
    id: 304, sku: 'HS-MKX-004', name: 'Kay Beauty Hydrating Foundation',
    brandId: 207, categoryId: 2, subcategory: 'Foundation', price: 960, mrp: 1200,
    desc: 'Avocado-butter and hyaluronic acid foundation created for smooth, luminous coverage on dry to normal Indian skin.',
    ingredients: 'Hyaluronic Acid, Avocado Butter, Mango Seed Butter, Vitamin E, Chamomile',
    benefits: ['Dewy second-skin finish', 'Never cakes around smile lines', 'Enriched with skin-caring oils'],
    howToUse: 'Blend evenly over primer using a damp beauty blender for fresh natural radiance.',
    variants: ['110Y Light', '130Y Medium', '150N Tan', '170Y Deep'], occasions: ['everyday', 'office', 'festive'], tags: ['foundation', 'budget-under-1000'], rating: 4.7, newArrival: true,
  },
  {
    id: 305, sku: 'HS-MKX-005', name: 'NARS Radiant Creamy Concealer',
    brandId: 204, categoryId: 2, subcategory: 'Concealer', price: 2700, mrp: 3000,
    desc: 'Award-winning multi-action concealer that brightens dark under-eyes and blurs blemishes with crease-resistant grace.',
    ingredients: 'Grape Seed Extract, Magnolia Bark Extract, Vitamin E, Mineral Tone-Balancing Powder',
    benefits: ['16-hour creaseless comfort', 'Brightens hollow under-eyes', 'Buildably radiant finish'],
    howToUse: 'Tap gently under the eyes and on redness using your ring finger or soft brush.',
    variants: ['Custard', 'Ginger', 'Biscuit', 'Caramel'], occasions: ['everyday', 'wedding', 'party'], tags: ['concealer', 'luxury', 'bestseller'], rating: 4.9, bestseller: true,
  },
  {
    id: 306, sku: 'HS-MKX-006', name: 'Maybelline Instant Age Rewind Eraser Concealer',
    brandId: 201, categoryId: 2, subcategory: 'Concealer', price: 620, mrp: 729,
    desc: 'Sponge-tip brightening concealer infused with goji berry and Haloxyl to erase dullness and fine lines.',
    ingredients: 'Goji Berry Extract, Haloxyl, Glycerin, Dimethicone',
    benefits: ['Iconic pillowy sponge applicator', 'Lightweight luminous brightening', 'Zero drying caking'],
    howToUse: 'Twist collar until product appears, swipe beneath eyes and tap out edges.',
    variants: ['122 Sand', '130 Medium', '140 Honey', '144 Caramel'], occasions: ['everyday', 'college'], tags: ['concealer', 'budget-under-1000'], rating: 4.7, bestseller: true,
  },
  {
    id: 307, sku: 'HS-MKX-007', name: 'e.l.f. Power Grip Primer with Niacinamide',
    brandId: 215, categoryId: 2, subcategory: 'Primer', price: 950, mrp: 1100,
    desc: 'Viral tacky gel gripping primer fortified with 4% niacinamide to brighten tone and anchor makeup all day.',
    ingredients: 'Niacinamide 4%, Hyaluronic Acid, Glycerin, Butylene Glycol',
    benefits: ['Locks foundation for 12+ hours', 'Smooth radiant canvas', '100% vegan & silicone-free'],
    howToUse: 'Pat evenly onto moisturized skin and wait 30 seconds before applying foundation.',
    variants: ['24 ml'], occasions: ['party', 'wedding', 'everyday'], tags: ['primer', 'viral'], rating: 4.8, trending: true,
  },
  {
    id: 308, sku: 'HS-MKX-008', name: 'Benefit The POREfessional Pore-Minimizing Primer',
    brandId: 214, categoryId: 2, subcategory: 'Primer', price: 2950, mrp: 3300,
    desc: 'Silky translucent balm primer that instantly blurs enlarged pores and keeps midday T-zone shine at bay.',
    ingredients: 'Vitamin E, Dimethicone, Silica, Synthetic Fluorphlogopite',
    benefits: ['Airbrushed velvety texture', 'Translucent on every skin tone', 'Refines fine texture'],
    howToUse: 'Press a pea-sized amount gently onto nose, forehead and cheeks before complexion steps.',
    variants: ['22 ml'], occasions: ['wedding', 'office', 'party'], tags: ['primer', 'pore-care'], rating: 4.7,
  },
  {
    id: 309, sku: 'HS-MKX-009', name: 'Charlotte Tilbury Airbrush Flawless Finish Powder',
    brandId: 203, categoryId: 2, subcategory: 'Compact & Setting Powder', price: 4250, mrp: 4550,
    desc: 'Finely milled cashmere-soft micro-powder infused with rose wax and almond oil for a luminous blurred filter.',
    ingredients: 'Rose Wax, Almond Oil, Light-Reflecting Pearls, Talc-Free Micro Powders',
    benefits: ['Zero chalky caking', 'Soft-focus luminous blur', 'Refillable rose-gold compact'],
    howToUse: 'Sweep lightly across the T-zone and under eyes using a small tapered powder brush.',
    variants: ['1 Fair', '2 Medium', '3 Tan'], occasions: ['wedding', 'party', 'bridal'], tags: ['compact', 'powder', 'luxury'], rating: 4.9, bestseller: true,
  },
  {
    id: 310, sku: 'HS-MKX-010', name: 'Huda Beauty Easy Bake Loose Baking & Setting Powder',
    brandId: 213, categoryId: 2, subcategory: 'Compact & Setting Powder', price: 3250, mrp: 3650,
    desc: 'Silky weightless loose setting powder that melts seamlessly into concealer to brighten and resist flashback.',
    ingredients: 'Vitamin E, Rice Starch, Silica, Micro-Fine Pigments',
    benefits: ['Locks concealer for 10+ hours', 'Soft airbrushed matte blur', 'No white photo flashback'],
    howToUse: 'Press a light veil beneath eyes with a powder puff and dust away excess after 2 minutes.',
    variants: ['Cupcake', 'Banana Bread', 'Kunafa', 'Blondie'], occasions: ['wedding', 'party'], tags: ['powder', 'baking', 'luxury'], rating: 4.8, trending: true,
  },
  {
    id: 311, sku: 'HS-MKX-011', name: 'MAC Retro Matte Lipstick — Ruby Woo & Whirl Edit',
    brandId: 202, categoryId: 2, subcategory: 'Lipsticks', price: 1950, mrp: 2250,
    desc: 'Legendary high-pigment velvet matte lipstick offering intense one-stroke payoff and crisp sculptural definition.',
    ingredients: 'Ricinus Communis Seed Oil, Kaolin, Candelilla Wax, Vitamin E, Vanilla Aroma',
    benefits: ['Timeless couture pigment', 'Long-wearing matte veil', 'Iconic bullet silhouette'],
    howToUse: 'Line lips softly and glide lipstick directly from the bullet or with a fine lip brush.',
    variants: ['Ruby Woo', 'Whirl', 'Velvet Teddy', 'Diva'], occasions: ['wedding', 'party', 'date-night'], tags: ['lipstick', 'luxury', 'bestseller'], rating: 4.9, bestseller: true,
  },
  {
    id: 312, sku: 'HS-MKX-012', name: 'Charlotte Tilbury Matte Revolution — Pillow Talk',
    brandId: 203, categoryId: 2, subcategory: 'Lipsticks', price: 3150, mrp: 3450,
    desc: 'Softly cashmere-matte nude-rose lipstick infused with lipstick tree and orchid extracts for plush comfort.',
    ingredients: 'Lipstick Tree Extract, Orchid Extract, Triglycerides, Micro-Reflective Pigments',
    benefits: ['Universally flattering rose-nude', 'Non-drying 3D luminous matte', 'Square-angled precision tip'],
    howToUse: 'Sweep across clean lips for an effortless day-to-evening rosy flush.',
    variants: ['Pillow Talk Original', 'Pillow Talk Medium', 'Walk of No Shame'], occasions: ['everyday', 'bridal', 'wedding'], tags: ['lipstick', 'pillow-talk', 'luxury'], rating: 4.9, trending: true,
  },
  {
    id: 313, sku: 'HS-MKX-013', name: 'Sugar Cosmetics Matte As Hell Crayon Lipstick',
    brandId: 210, categoryId: 2, subcategory: 'Lipsticks', price: 799, mrp: 899,
    desc: 'Smudge-resistant full-coverage crayon lipstick enriched with moisture locks for humid Indian festivities.',
    ingredients: 'Jojoba Oil, Shea Butter, Vitamin E, Pure Matte Pigments',
    benefits: ['Transfer-minimizing wear', 'Includes complimentary sharpener', 'Rich one-glide color'],
    howToUse: 'Outline cupid’s bow with the pointed tip and fill comfortably across lips.',
    variants: ['01 Scarlett O’Hara', '07 Viola', '14 Claire Redfield'], occasions: ['festive', 'office', 'college'], tags: ['lipstick', 'budget-under-1000'], rating: 4.6,
  },
  {
    id: 314, sku: 'HS-MKX-014', name: 'Fenty Beauty Gloss Bomb Universal Lip Luminizer',
    brandId: 206, categoryId: 2, subcategory: 'Lip gloss', price: 2100, mrp: 2400,
    desc: 'Plush non-sticky mirror-shine lip gloss conditioned with shea butter for instantly fuller-looking lips.',
    ingredients: 'Shea Butter, Polybutene, Octyldodecanol, Shimmering Pearl Pigments',
    benefits: ['Glass-like non-tacky sheen', 'Soft peach-vanilla scent', 'Extra-large plush wand'],
    howToUse: 'Wear solo for fresh gloss or layer atop matte lipstick for evening dimension.',
    variants: ['Fenty Glow', 'Fu$$y', 'Hot Chocolit'], occasions: ['everyday', 'party', 'date-night'], tags: ['lip-gloss', 'viral'], rating: 4.8, trending: true,
  },
  {
    id: 315, sku: 'HS-MKX-015', name: 'Huda Beauty Empowered 18-Shade Eyeshadow Palette',
    brandId: 213, categoryId: 2, subcategory: 'Eyeshadow', price: 5400, mrp: 5900,
    desc: 'Velvety wardrobe of warm golds, burnished burgundies, champagne shimmers and creamy matte crease shades.',
    ingredients: 'Mica, Silica, Jojoba Esters, High-Impact Pressed Pearls',
    benefits: ['Effortless buttery blendability', 'Minimal fallout glam', 'Curated bridal & party range'],
    howToUse: 'Dust a soft matte across the crease and press metallic shimmer across the lid with your finger.',
    variants: ['Empowered 18-Pan'], occasions: ['wedding', 'bridal', 'party'], tags: ['eyeshadow', 'luxury'], rating: 4.9, bestseller: true,
  },
  {
    id: 316, sku: 'HS-MKX-016', name: 'Nykaa Cosmetics Eyes On Me! 10-in-1 Eyeshadow Palette',
    brandId: 209, categoryId: 2, subcategory: 'Eyeshadow', price: 599, mrp: 699,
    desc: 'Compact everyday-to-festive eyeshadow wardrobe pairing silky neutrals with luminous rose-gold shimmers.',
    ingredients: 'Talc-Free Mica, Silica, Vitamin E, Squalane',
    benefits: ['Travel-friendly slim case', 'Buildable day-to-night shades', 'Smooth blendable payoff'],
    howToUse: 'Layer soft rose mattes along the lid and tap champagne shimmer at the inner corner.',
    variants: ['Night Out', 'Smokey At 8', 'Beachside Bae'], occasions: ['college', 'office', 'party'], tags: ['eyeshadow', 'budget-under-1000'], rating: 4.6,
  },
  {
    id: 317, sku: 'HS-MKX-017', name: 'Maybelline Lash Sensational Sky High Mascara',
    brandId: 201, categoryId: 2, subcategory: 'Mascara', price: 699, mrp: 799,
    desc: 'Flexible tower-flex wand mascara infused with bamboo extract for dramatic clump-free length from root to tip.',
    ingredients: 'Bamboo Extract, Nylon Fibers, Beeswax, Iron Oxides',
    benefits: ['Limitless lifted lash length', 'Featherlight non-flaking hold', 'Safe for sensitive eyes'],
    howToUse: 'Wiggle wand from lash base upward in two crisp coats for lifted volume.',
    variants: ['Very Black', 'Cosmic Black'], occasions: ['everyday', 'college', 'party'], tags: ['mascara', 'viral', 'bestseller'], rating: 4.8, bestseller: true,
  },
  {
    id: 318, sku: 'HS-MKX-018', name: 'Too Faced Better Than Sex Volumizing Mascara',
    brandId: 217, categoryId: 2, subcategory: 'Mascara', price: 2250, mrp: 2550,
    desc: 'Iconic hourglass-shaped brush mascara infused with collagen and acacia extract for full fanned-out drama.',
    ingredients: 'Acacia Senegal Extract, Peptides, Film-Forming Polymers',
    benefits: ['Bold panoramic curl & drama', 'Smudge-resistant velvet black', 'Weightless fanned tips'],
    howToUse: 'Sweep smoothly through upper and lower lashes from base to tip.',
    variants: ['Black 8 ml'], occasions: ['wedding', 'party', 'date-night'], tags: ['mascara', 'luxury'], rating: 4.7,
  },
  {
    id: 319, sku: 'HS-MKX-019', name: 'Lakmé Eyeconic Matte Precision Eyeliner',
    brandId: 208, categoryId: 2, subcategory: 'Eyeliners', price: 279, mrp: 325,
    desc: 'Water-resistant matte black liquid eyeliner with an ultra-fine felt tip for crisp winged strokes in one sweep.',
    ingredients: 'Aqua, Carbon Black, Film-Forming Polymers, Aloe Extract',
    benefits: ['14-hour smudge-proof wing', 'Quick-dry intense matte black', 'Beginner-friendly felt tip'],
    howToUse: 'Glide smoothly along the upper lash line and flick lightly outward for a subtle wing.',
    variants: ['Jet Black'], occasions: ['everyday', 'college', 'office'], tags: ['eyeliner', 'budget-under-500'], rating: 4.6,
  },
  {
    id: 320, sku: 'HS-MKX-020', name: 'Rare Beauty Soft Pinch Liquid Blush',
    brandId: 205, categoryId: 2, subcategory: 'Blush', price: 2750, mrp: 2950,
    desc: 'Weightless viral liquid blush offering luminous dewy radiance from a single whisper-light dot.',
    ingredients: 'Lotus Extract, Gardenia Extract, White Water Lily, Dimethicone',
    benefits: ['One tiny dot lasts all day', 'Blends seamlessly with fingertips', 'Natural flushed skin finish'],
    howToUse: 'Dot once on the apples of your cheeks and tap upward toward temples immediately.',
    variants: ['Happy (Dewy Pink)', 'Joy (Muted Peach)', 'Encourage (Soft Neutral)', 'Hope (Nude Mauve)'], occasions: ['everyday', 'party', 'date-night'], tags: ['blush', 'viral', 'luxury'], rating: 4.9, trending: true, bestseller: true,
  },
  {
    id: 321, sku: 'HS-MKX-021', name: 'Swiss Beauty Baked Illuminating Highlighter',
    brandId: 211, categoryId: 2, subcategory: 'Highlighters', price: 349, mrp: 399,
    desc: 'Ultra-fine baked champagne highlighter designed to melt over skin without chunky glitter fallout.',
    ingredients: 'Baked Pearl Mica, Jojoba Seed Oil, Vitamin E',
    benefits: ['Soft candlelit cheekbone glow', 'Wet-or-dry buildable shine', 'Smart everyday price'],
    howToUse: 'Dust lightly onto cheekbones, brow bone and nose bridge with a fan brush.',
    variants: ['01 Pearl Glow', '02 Golden Champagne'], occasions: ['festive', 'party', 'wedding'], tags: ['highlighter', 'budget-under-500'], rating: 4.6,
  },
  {
    id: 322, sku: 'HS-MKX-022', name: 'MARS 10-Piece Rose Gold Essential Makeup Brush Set',
    brandId: 212, categoryId: 2, subcategory: 'Makeup brushes', price: 899, mrp: 1199,
    desc: 'Ultra-soft vegan synthetic artistry brushes with rose-gold ferrules covering complexion, blush, eye blending and brows.',
    ingredients: 'Cruelty-Free Synthetic Taklon Bristles, Rose-Gold Aluminum Ferrules, Matte Handles',
    benefits: ['Zero bristle shedding', 'Seamless streak-free blending', 'Includes powder, blush & eye brushes'],
    howToUse: 'Use buffing brush for foundation, angled brush for blush and fluffy dome for eye creases.',
    variants: ['Rose Gold 10-Piece'], occasions: ['everyday', 'bridal', 'gifting'], tags: ['brushes', 'budget-under-1000'], rating: 4.7, newArrival: true,
  },

  // =====================================================================
  // HAIRCARE (IDs 401–421, SKUs HS-HRX-001..021) — All 9 subcategories
  // =====================================================================
  {
    id: 401, sku: 'HS-HRX-001', name: "L'Oréal Professionnel Absolut Repair Shampoo",
    brandId: 231, categoryId: 3, subcategory: 'Shampoos', price: 790, mrp: 865,
    desc: 'Salon-trusted gold quinoa and protein shampoo that resurfaces damaged lengths while leaving hair light and silky.',
    ingredients: 'Gold Quinoa Extract, Wheat Protein, Amino Acids, Gentle Sulfate Blend',
    benefits: ['Reduces surface damage visibly', 'Weightless salon softness', 'Rich creamy lather'],
    howToUse: 'Massage gently into wet scalp and lengths, then rinse thoroughly and follow with mask or conditioner.',
    variants: ['300 ml', '500 ml'], hairTypes: ['damaged', 'dry', 'color-treated', 'frizzy'], occasions: ['everyday'], tags: ['shampoo', 'salon'], rating: 4.8, bestseller: true,
  },
  {
    id: 402, sku: 'HS-HRX-002', name: 'Olaplex No. 4 Bond Maintenance Shampoo',
    brandId: 233, categoryId: 3, subcategory: 'Shampoos', price: 2950, mrp: 3250,
    desc: 'Sulfate-free concentrated bond-building cleanser that repairs broken disulfide links and restores lustrous bounce.',
    ingredients: 'Bis-Aminopropyl Diglycol Dimaleate, Coconut-Derived Cleansers, Sunflower Seed Oil',
    benefits: ['Strengthens brittle bleached hair', 'Color-safe & ultra concentrated', 'Controls static & split ends'],
    howToUse: 'Lather a coin-sized amount through wet hair, focusing on roots, then rinse cleanly.',
    variants: ['250 ml'], hairTypes: ['damaged', 'color-treated', 'frizzy', 'all'], occasions: ['everyday'], tags: ['shampoo', 'bond-repair', 'luxury'], rating: 4.9, bestseller: true,
  },
  {
    id: 403, sku: 'HS-HRX-003', name: 'Dove Intense Repair Shampoo',
    brandId: 237, categoryId: 3, subcategory: 'Shampoos', price: 399, mrp: 459,
    desc: 'Everyday nourishing shampoo fortified with keratin actives to gently cleanse and reinforce weak strands.',
    ingredients: 'Keratin Repair Actives, Glycerin, Gentle Surfactants',
    benefits: ['Smooth detangled wash', 'Budget-friendly family staple', 'Helps shield heat-styled hair'],
    howToUse: 'Apply to wet hair, lather gently and rinse cleanly.',
    variants: ['340 ml', '650 ml'], hairTypes: ['dry', 'normal', 'damaged'], occasions: ['everyday'], tags: ['shampoo', 'budget-under-500'], rating: 4.6,
  },
  {
    id: 404, sku: 'HS-HRX-004', name: 'Love Beauty & Planet Murumuru Butter & Rose Shampoo',
    brandId: 248, categoryId: 3, subcategory: 'Shampoos', price: 425, mrp: 495,
    desc: 'Sulfate-free plant-derived shampoo scented with Bulgarian rose to preserve color vibrancy and smooth waves.',
    ingredients: 'Amazonian Murumuru Butter, Bulgarian Rose Extract, Coconut Oil',
    benefits: ['Zero sulfates, parabens or dyes', 'Gentle color protection', 'Soft floral aroma'],
    howToUse: 'Massage gently into scalp and lengths. Rinse thoroughly.',
    variants: ['400 ml'], hairTypes: ['color-treated', 'wavy', 'normal', 'frizzy'], occasions: ['everyday'], tags: ['shampoo', 'sulfate-free'], rating: 4.7,
  },
  {
    id: 405, sku: 'HS-HRX-005', name: 'Olaplex No. 5 Bond Maintenance Conditioner',
    brandId: 233, categoryId: 3, subcategory: 'Conditioners', price: 2950, mrp: 3250,
    desc: 'Rich reparative conditioner formulated to deeply hydrate, soften and repair frizz-prone lengths without heaviness.',
    ingredients: 'Bis-Aminopropyl Diglycol Dimaleate, Avocado Oil, Camellia Seed Oil, Biotin',
    benefits: ['Unrivalled detangling slip', 'Seals split-end cuticles', 'Silky shine for all textures'],
    howToUse: 'Smooth generously from mid-lengths to ends, leave 3 minutes and rinse cool.',
    variants: ['250 ml'], hairTypes: ['damaged', 'color-treated', 'frizzy', 'curly'], occasions: ['everyday'], tags: ['conditioner', 'bond-repair', 'luxury'], rating: 4.9,
  },
  {
    id: 406, sku: 'HS-HRX-006', name: 'Tresemmé Keratin Smooth Conditioner with Argan Oil',
    brandId: 236, categoryId: 3, subcategory: 'Conditioners', price: 375, mrp: 440,
    desc: 'Lower-sulfate salon smoothing conditioner that controls Indian monsoon humidity and boosts effortless comb-through.',
    ingredients: 'Keratin Protein, Moroccan Argan Oil, Glycerin',
    benefits: ['Up to 72-hour frizz control', 'Smooth shiny blowout finish', 'Smart everyday value'],
    howToUse: 'Apply to damp lengths avoiding the scalp, wait 2–3 minutes and rinse.',
    variants: ['335 ml'], hairTypes: ['frizzy', 'wavy', 'straight', 'dry'], occasions: ['everyday'], tags: ['conditioner', 'budget-under-500'], rating: 4.6, bestseller: true,
  },
  {
    id: 407, sku: 'HS-HRX-007', name: 'Plum Coconut Milk & Peptides Strength Conditioner',
    brandId: 243, categoryId: 3, subcategory: 'Conditioners', price: 399, mrp: 450,
    desc: '100% vegan creamy conditioner enriched with coconut milk and strengthening peptides for glossy resilient waves.',
    ingredients: 'Coconut Milk Extract, Pea Peptides, Shea Butter, Hibiscus Extract',
    benefits: ['Silicone-free bouncy finish', 'Reduces breakage while combing', 'Light tropical scent'],
    howToUse: 'Smooth onto clean wet ends, detangle gently with wide-tooth comb and rinse.',
    variants: ['200 ml'], hairTypes: ['normal', 'wavy', 'dry', 'damaged'], occasions: ['everyday'], tags: ['conditioner', 'vegan'], rating: 4.6, newArrival: true,
  },
  {
    id: 408, sku: 'HS-HRX-008', name: 'Briogeo Scalp Revival Charcoal + Coconut Micro-Exfoliating Scrub',
    brandId: 235, categoryId: 3, subcategory: 'Scalp scrubs', price: 3850, mrp: 4200,
    desc: 'Cooling whipped charcoal scalp scrub that sweeps away product buildup, dry flakes and excess sebum.',
    ingredients: 'Binchotan Charcoal, Micro-Exfoliators, Peppermint & Tea Tree Oils, Coconut Oil',
    benefits: ['Instantly refreshes itchy roots', 'Lifts natural root volume', '6-Free clean formulation'],
    howToUse: 'Part wet hair, massage onto scalp for 2 minutes, rinse thoroughly and follow with mask.',
    variants: ['236 ml'], hairTypes: ['oily', 'all', 'flaky'], occasions: ['weekend-ritual'], tags: ['scalp-scrub', 'luxury'], rating: 4.8,
  },
  {
    id: 409, sku: 'HS-HRX-009', name: 'Moroccanoil Treatment Original Argan Hair Oil',
    brandId: 234, categoryId: 3, subcategory: 'Hair oils', price: 3870, mrp: 4200,
    desc: 'Iconic multitasking argan oil elixir that accelerates blow-dry time, tames flyaways and adds mirror-like shine.',
    ingredients: 'Argania Spinosa Kernel Oil, Linseed Extract, Antioxidant Vitamin E',
    benefits: ['Instant diamond-smooth sheen', 'Conditioning heat & UV shield', 'Signature warm amber scent'],
    howToUse: 'Press 1–2 pumps through towel-dried mid-lengths and ends before styling or on dry flyaways.',
    variants: ['50 ml', '100 ml'], hairTypes: ['all', 'frizzy', 'dry', 'color-treated'], occasions: ['everyday', 'party'], tags: ['hair-oil', 'luxury', 'bestseller'], rating: 4.9, bestseller: true,
  },
  {
    id: 410, sku: 'HS-HRX-010', name: 'Gisou Honey Infused Hair Oil',
    brandId: 245, categoryId: 3, subcategory: 'Hair oils', price: 2450, mrp: 2800,
    desc: 'Luxurious golden hair oil enriched with sustainably sourced Mirsalehi honey to seal split ends and restore gloss.',
    ingredients: 'Mirsalehi Honey, Sweet Almond Oil, Argan Oil, Coconut Oil',
    benefits: ['Deeply luminous dry-oil feel', 'Smooths wispy flyaways', 'Delicate sweet floral veil'],
    howToUse: 'Apply 2–3 drops to damp or styled hair ends for immediate mirror finish.',
    variants: ['20 ml', '50 ml'], hairTypes: ['dry', 'frizzy', 'wavy', 'normal'], occasions: ['everyday', 'date-night'], tags: ['hair-oil', 'viral'], rating: 4.8, trending: true,
  },
  {
    id: 411, sku: 'HS-HRX-011', name: 'Indulekha Bringha Ayurvedic Hair Oil',
    brandId: 247, categoryId: 3, subcategory: 'Hair oils', price: 432, mrp: 480,
    desc: 'Traditional cold-infused bringharaj and amla scalp oil featuring an easy precision comb applicator for root massage.',
    ingredients: 'Bringharaj, Amla, Svetakutaja, Virgin Coconut Oil, Neem',
    benefits: ['Clinically tested to reduce hair fall', 'No-mess direct scalp comb', '100% pure Ayurvedic herbs'],
    howToUse: 'Comb gently through scalp sections, massage 5 minutes and leave overnight or 30 min pre-wash.',
    variants: ['100 ml'], hairTypes: ['all', 'thinning', 'dry'], occasions: ['weekend-ritual'], tags: ['hair-oil', 'ayurvedic', 'budget-under-500'], rating: 4.6,
  },
  {
    id: 412, sku: 'HS-HRX-012', name: 'Kérastase Nutritive Masquintense Rich Hair Mask',
    brandId: 232, categoryId: 3, subcategory: 'Hair masks', price: 4200, mrp: 4550,
    desc: 'Haute-salon ultra-concentrated plant protein and niacinamide mask that transforms parched coarse strands into silk.',
    ingredients: 'Niacinamide, Plant-Based Proteins, Conditioning Lipids, Glycerin',
    benefits: ['Intense velvet nourishment', 'Long-lasting soft movement', 'Repairs brittle thirsty ends'],
    howToUse: 'Apply generously to towel-dried hair after shampooing, wait 5 minutes and rinse thoroughly.',
    variants: ['200 ml'], hairTypes: ['dry', 'frizzy', 'curly', 'damaged'], occasions: ['weekend-ritual'], tags: ['hair-mask', 'luxury'], rating: 4.9, bestseller: true,
  },
  {
    id: 413, sku: 'HS-HRX-013', name: 'Pilgrim Argan Oil & White Lotus Hair Mask',
    brandId: 242, categoryId: 3, subcategory: 'Hair masks', price: 549, mrp: 650,
    desc: 'Creamy silicone-free deep conditioning spa mask crafted with Korean white lotus and Moroccan argan oil.',
    ingredients: 'Argan Oil, White Lotus Extract, Camellia Oil, Shea Butter',
    benefits: ['Salon spa softness at home', 'Calms frizz & puffy ends', 'Sulfate & paraben free'],
    howToUse: 'Smooth generously from mid-length to tips once a week. Leave 10 minutes before rinsing.',
    variants: ['200 g'], hairTypes: ['frizzy', 'dry', 'damaged', 'wavy'], occasions: ['weekend-ritual'], tags: ['hair-mask', 'budget-under-1000'], rating: 4.7, trending: true,
  },
  {
    id: 414, sku: 'HS-HRX-014', name: 'Matrix Biolage Hydrasource Deep Treatment Hair Mask',
    brandId: 239, categoryId: 3, subcategory: 'Hair masks', price: 650, mrp: 720,
    desc: 'Aloe-inspired salon mask pack engineered to replenish moisture balance in thick, dry and frizz-prone hair.',
    ingredients: 'Aloe Barbadensis Leaf Juice, Passionfruit Extract, Conditioning Emollients',
    benefits: ['Quenches parched hair immediately', 'Zero greasy weigh-down', 'Detangles knots effortlessly'],
    howToUse: 'Leave on damp lengths for 5 minutes after shampooing and rinse cool.',
    variants: ['250 g'], hairTypes: ['dry', 'frizzy', 'wavy'], occasions: ['everyday'], tags: ['hair-mask', 'salon'], rating: 4.7,
  },
  {
    id: 415, sku: 'HS-HRX-015', name: 'Bare Anatomy Anti-Frizz Smoothing Hair Mask',
    brandId: 240, categoryId: 3, subcategory: 'Hair masks', price: 699, mrp: 799,
    desc: 'Humidity-blocking lipid mask powered by ceramides and hyaluronic acid for silky 24-hour manageable smoothness.',
    ingredients: 'Hyaluronic Acid, Ceramides, Argan Oil, Fatty Acids',
    benefits: ['Tames monsoon puffiness', 'Boosts elastic shine', 'Gentle color-safe formula'],
    howToUse: 'Coat damp mid-lengths and ends evenly, wait 3–5 minutes and rinse thoroughly.',
    variants: ['250 g'], hairTypes: ['frizzy', 'wavy', 'dry'], occasions: ['everyday'], tags: ['hair-mask', 'anti-frizz'], rating: 4.6, newArrival: true,
  },
  {
    id: 416, sku: 'HS-HRX-016', name: 'WishCare Hair Growth Serum Concentrate',
    brandId: 241, categoryId: 3, subcategory: 'Hair serums', price: 899, mrp: 999,
    desc: 'Featherlight water-based scalp serum infused with Redensyl, Anagain, rosemary and rice water to support density.',
    ingredients: 'Redensyl 3%, Anagain 4%, Rosemary Extract, Baicapil, Fermented Rice Water',
    benefits: ['Non-greasy overnight scalp serum', 'Supports fuller-looking roots', 'Fast-absorbing dropper'],
    howToUse: 'Apply 1–2 pipettes onto clean dry scalp nightly and massage gently with fingertips. Do not rinse.',
    variants: ['30 ml'], hairTypes: ['thinning', 'all', 'oily'], occasions: ['night-routine'], tags: ['hair-serum', 'growth'], rating: 4.8, trending: true,
  },
  {
    id: 417, sku: 'HS-HRX-017', name: 'Ouai Leave In Conditioner Detangling Mist',
    brandId: 246, categoryId: 3, subcategory: 'Leave-in treatments', price: 2950, mrp: 3250,
    desc: 'Lightweight multitasking leave-in mist delivering silky detangling, frizz smoothing and heat protection up to 232°C.',
    ingredients: 'Tamarind Seed Extract, Amino Acid Blend, Vitamin E, Panthenol',
    benefits: ['Melts post-shower knots instantly', 'Guards against hot tools', 'Signature soft gardenia scent'],
    howToUse: 'Mist lightly across clean damp hair from mid-lengths to ends before combing.',
    variants: ['140 ml'], hairTypes: ['all', 'wavy', 'curly', 'straight'], occasions: ['everyday'], tags: ['leave-in', 'luxury'], rating: 4.8,
  },
  {
    id: 418, sku: 'HS-HRX-018', name: 'Pantene Open Hair Miracle Leave-In Creme',
    brandId: 238, categoryId: 3, subcategory: 'Leave-in treatments', price: 325, mrp: 360,
    desc: 'Breezy air-dry cream enriched with Pro-V nutrients to soften frizz and keep open hair flowing all day.',
    ingredients: 'Pro-Vitamin B5, Conditioning Silicones, Gentle Floral Fragrance',
    benefits: ['No-rinse effortless styling', 'Soft touchable hold', 'Great pocket value'],
    howToUse: 'Smooth a small coin-sized drop through damp or dry lengths before heading out.',
    variants: ['150 ml'], hairTypes: ['frizzy', 'wavy', 'dry'], occasions: ['college', 'everyday'], tags: ['leave-in', 'budget-under-500'], rating: 4.6,
  },
  {
    id: 419, sku: 'HS-HRX-019', name: 'Schwarzkopf OSiS+ Flatliner Heat Protection Spray',
    brandId: 249, categoryId: 3, subcategory: 'Heat protectants', price: 1190, mrp: 1350,
    desc: 'Professional thermal shield spray protecting strands up to 230°C while delivering sleek long-lasting blowout polish.',
    ingredients: 'Hydrolyzed Keratin, Silk Proteins, Thermal Polymers',
    benefits: ['Shields flat-iron & curler heat', 'Tames humidity-induced frizz', 'Non-sticky silky sheen'],
    howToUse: 'Spray evenly onto dry sections right before using straighteners or curling wands.',
    variants: ['200 ml'], hairTypes: ['all', 'straight', 'wavy', 'frizzy'], occasions: ['party', 'wedding'], tags: ['heat-protectant', 'styling'], rating: 4.7,
  },
  {
    id: 420, sku: 'HS-HRX-020', name: 'Anomaly Bonding Treatment Mask',
    brandId: 244, categoryId: 3, subcategory: 'Hair masks', price: 850, mrp: 950,
    desc: 'Clean strengthening protein treatment developed in eco-conscious recycled packaging to mend dry heat-stressed hair.',
    ingredients: 'Vegetable Protein, Plant-Derived Lipids, Shea Butter',
    benefits: ['Restores snap-back elasticity', 'Zero mineral oil or sulfates', 'Fresh eucalyptus scent'],
    howToUse: 'Leave generously on clean damp hair for 5 minutes once weekly and rinse cool.',
    variants: ['200 ml'], hairTypes: ['damaged', 'color-treated', 'dry'], occasions: ['weekend-ritual'], tags: ['hair-mask', 'clean'], rating: 4.6,
  },
  {
    id: 421, sku: 'HS-HRX-021', name: 'Tresemmé Gloss Ultimate Hold Hair Finishing Spray',
    brandId: 236, categoryId: 3, subcategory: 'Hair styling products', price: 549, mrp: 650,
    desc: 'Micro-fine flexible finishing spray that sets bouncy waves and sleek festive buns without stiff helmet crunch.',
    ingredients: 'Humidity-Shield Polymers, Macadamia Oil, Pro-Vitamin B5',
    benefits: ['Brushable touchable hold', 'Subtle glossy sheen', '24-hour style memory'],
    howToUse: 'Hold can 25 cm away and mist gently across finished hairstyle.',
    variants: ['200 ml'], hairTypes: ['all'], occasions: ['wedding', 'party', 'festive'], tags: ['styling', 'budget-under-1000'], rating: 4.5,
  },

  // =====================================================================
  // FASHION & ACCESSORIES (IDs 501–520, SKUs HS-FSX-001..020)
  // =====================================================================
  {
    id: 501, sku: 'HS-FSX-001', name: 'Charles & Keith Quilted Top-Handle Structured Tote',
    brandId: 261, categoryId: 4, subcategory: 'Handbags', price: 4899, mrp: 5999,
    desc: 'Deep burgundy diamond-quilted faux leather tote featuring gold chain hardware and detachable crossbody strap.',
    ingredients: 'Premium Vegan Calf Leather, Brushed Gold-Tone Hardware, Suede-Touch Lining',
    benefits: ['Fits tablet, wallet & beauty pouch', 'Detachable shoulder strap', 'Structured upright silhouette'],
    howToUse: 'Carry by the twin handles for office chic or wear crossbody for weekend errands.',
    variants: ['Deep Burgundy', 'Noir Black', 'Ivory Cream'], occasions: ['office', 'party', 'date-night'], tags: ['handbag', 'tote', 'bestseller'], rating: 4.9, trending: true, bestseller: true,
  },
  {
    id: 502, sku: 'HS-FSX-002', name: 'Coach Tabby Shoulder Bag 26 in Ivory Pebble',
    brandId: 262, categoryId: 4, subcategory: 'Handbags', price: 4950, mrp: 5500,
    desc: 'Modern archival silhouette rendered in supple pebbled finish with brushed brass C clasp and dual straps.',
    ingredients: 'Pebbled Grain Leatherette, Microfiber Interior, Brushed Brass Clasp',
    benefits: ['Iconic timeless profile', 'Three interior compartments', 'Transitions effortlessly day to dinner'],
    howToUse: 'Style short on the shoulder for weddings or long crossbody for city travel.',
    variants: ['Chalk Ivory', 'Burgundy Wine'], occasions: ['wedding', 'party', 'date-night'], tags: ['handbag', 'luxury'], rating: 4.9, bestseller: true,
  },
  {
    id: 503, sku: 'HS-FSX-003', name: 'Michael Kors Jet Set Travel Crossbody Tote',
    brandId: 263, categoryId: 4, subcategory: 'Handbags', price: 4690, mrp: 5490,
    desc: 'Scratch-resistant saffiano textured tote with gold zip top, interior key clip and spacious travel pockets.',
    ingredients: 'Saffiano Coated Textured Finish, Gold-Tone Hardware, Logo Jacquard Lining',
    benefits: ['Water & scratch resistant', 'Organized zipped pockets', 'Refined minimalist charm'],
    howToUse: 'Ideal carryall for work commutes, brunch dates and weekend flights.',
    variants: ['Soft Rose', 'Warm Camel', 'Espresso'], occasions: ['office', 'travel', 'everyday'], tags: ['handbag', 'tote'], rating: 4.8,
  },
  {
    id: 504, sku: 'HS-FSX-004', name: 'Tory Burch Kira Chevron Small Camera Bag',
    brandId: 264, categoryId: 4, subcategory: 'Handbags', price: 4790, mrp: 5400,
    desc: 'Softly quilted chevron camera crossbody detailed with signature Double-T emblem and delicate chain link strap.',
    ingredients: 'Chevron Quilted Finish, Antiqued Gold Hardware, Cotton Twill Lining',
    benefits: ['Compact yet roomy fit', 'Adjustable chain strap', 'Soft featherlight weight'],
    howToUse: 'Pair with neutral midi dresses or tailored denim for polished ease.',
    variants: ['Blush Pink', 'Black'], occasions: ['date-night', 'party', 'everyday'], tags: ['handbag', 'crossbody'], rating: 4.8, newArrival: true,
  },
  {
    id: 505, sku: 'HS-FSX-005', name: 'Kate Spade Knott Structured Medium Satchel',
    brandId: 265, categoryId: 4, subcategory: 'Handbags', price: 4590, mrp: 5200,
    desc: 'Polished knotted-gusset satchel designed with magnetic snap closure, playful colorblock trim and crisp structure.',
    ingredients: 'Pebbled Grain Finish, Smooth Trim, Pinmount Spade Logo',
    benefits: ['Holds phone, planner & makeup', 'Signature side knot detail', 'Protective bottom feet'],
    howToUse: 'Carry neatly by the rolled handles for presentations or evening dinners.',
    variants: ['Warm Cream', 'Dusty Lavender'], occasions: ['office', 'everyday'], tags: ['handbag', 'satchel'], rating: 4.7,
  },
  {
    id: 506, sku: 'HS-FSX-006', name: 'Lavie Luxe Structured Everyday Work Tote',
    brandId: 267, categoryId: 4, subcategory: 'Handbags', price: 1899, mrp: 2999,
    desc: 'Spacious Indian workwear tote finished in soft blush-taupe pebble grain with padded laptop sleeve.',
    ingredients: 'Textured Vegan Leather, Satin Lining, Zippered Top Closure',
    benefits: ['Fits up to 14-inch laptop', 'Water-resistant inner pouch', 'Lightweight all-day straps'],
    howToUse: 'Your effortless campus-to-office tote paired with crisp kurtas or blazers.',
    variants: ['Blush Pink', 'Wine Burgundy', 'Caramel Tan'], occasions: ['college', 'office'], tags: ['handbag', 'budget-under-2000'], rating: 4.6, bestseller: true,
  },
  {
    id: 507, sku: 'HS-FSX-007', name: 'Baggit Cruelty-Free Classic Crossbody Sling',
    brandId: 268, categoryId: 4, subcategory: 'Handbags', price: 1399, mrp: 1999,
    desc: 'PETA-approved sculpted saddle sling featuring sleek gold clasp and easy-access rear slip pocket.',
    ingredients: 'Cruelty-Free Synthetic Leather, Brushed Brass Buckle',
    benefits: ['100% vegan certified craft', 'Secure magnetic flap', 'Smart everyday price'],
    howToUse: 'Wear hands-free crossbody for shopping trips and casual outings.',
    variants: ['Taupe Rose', 'Classic Black'], occasions: ['college', 'everyday'], tags: ['handbag', 'vegan'], rating: 4.5,
  },
  {
    id: 508, sku: 'HS-FSX-008', name: 'Aldo Strappy Metallic Block Heels',
    brandId: 266, categoryId: 4, subcategory: 'Footwear', price: 3999, mrp: 4999,
    desc: 'Pillow-walk cushioned rose-gold evening sandals designed with sleek ankle buckle for dance-ready stability.',
    ingredients: 'Faux Metallic Leather Upper, Cushioned Memory Insole, Rubber Outsole',
    benefits: ['Comfort-padded 2.5" block heel', 'Versatile wedding rose-gold', 'Non-slip sole grip'],
    howToUse: 'Style effortlessly with silk sarees, cocktail dresses or linen wide-leg trousers.',
    variants: ['UK 4', 'UK 5', 'UK 6', 'UK 7'], occasions: ['wedding', 'party', 'festive'], tags: ['footwear', 'heels'], rating: 4.7, trending: true,
  },
  {
    id: 509, sku: 'HS-FSX-009', name: 'Steve Madden Minimalist Ankle-Strap Stiletto Heels',
    brandId: 278, categoryId: 4, subcategory: 'Footwear', price: 4499, mrp: 5499,
    desc: 'Timeless sleek evening heels uniting clean barely-there straps with poised burgundy satin elegance.',
    ingredients: 'Satin-Finish Synthetic Upper, Padded Footbed, Sculpted 3" Heel',
    benefits: ['Lengthening minimalist profile', 'Secure adjustable buckle', 'Pairs with ethnic & western'],
    howToUse: 'Complete your reception or dinner silhouette with delicate pearl drop earrings.',
    variants: ['UK 4', 'UK 5', 'UK 6', 'UK 7'], occasions: ['party', 'wedding', 'date-night'], tags: ['footwear', 'heels', 'luxury'], rating: 4.8,
  },
  {
    id: 510, sku: 'HS-FSX-010', name: 'Fossil Carlie Rose-Gold Mesh Analog Watch',
    brandId: 269, categoryId: 4, subcategory: 'Watches', price: 4495, mrp: 4995,
    desc: 'Graceful mother-of-pearl dial watch framed by a slim rose-gold case and adjustable woven steel mesh strap.',
    ingredients: '316L Stainless Steel Mesh, Mother-of-Pearl Dial, Mineral Crystal Glass',
    benefits: ['Water-resistant to 5 ATM', 'Self-adjustable slim clasp', 'Gift-ready keepsake tin'],
    howToUse: 'Stack lightly beside a delicate crystal tennis bracelet for modern elegance.',
    variants: ['28 mm Rose Gold'], occasions: ['office', 'gifting', 'wedding'], tags: ['watch', 'rose-gold', 'bestseller'], rating: 4.9, bestseller: true,
  },
  {
    id: 511, sku: 'HS-FSX-011', name: 'Daniel Wellington Petite Melrose Pearl Watch',
    brandId: 270, categoryId: 4, subcategory: 'Watches', price: 4299, mrp: 4899,
    desc: 'Scandinavian minimalist timepiece showcasing a luminous white dial paired with refined rose-gold steel mesh.',
    ingredients: 'Double-Plated Rose Gold Steel, Japanese Quartz Movement',
    benefits: ['Featherlight 6 mm ultra-thin case', 'Interchangeable strap design', 'Effortless quiet luxury'],
    howToUse: 'Wear solo with tailored ivory shirts or stacked with gold cuff bangles.',
    variants: ['28 mm', '32 mm'], occasions: ['office', 'everyday', 'gifting'], tags: ['watch', 'minimalist'], rating: 4.8,
  },
  {
    id: 512, sku: 'HS-FSX-012', name: 'Swarovski Angelic Solitaire Crystal Pendant Necklace',
    brandId: 271, categoryId: 4, subcategory: 'Jewellery', price: 4590, mrp: 5200,
    desc: 'Precision-cut radiant crystal framed in delicate pavé halo suspended from a fine rose-gold plated chain.',
    ingredients: 'Rhodium & Rose-Gold Plated Alloy, Swarovski Pavé Crystals',
    benefits: ['Signature luminous sparkle', 'Tarnish-resistant plating', 'Adjustable lobster clasp'],
    howToUse: 'Highlight open collarlines and satin evening dresses with subtle brilliance.',
    variants: ['38–43 cm Rose Gold'], occasions: ['wedding', 'gifting', 'date-night'], tags: ['jewellery', 'necklace', 'luxury'], rating: 4.9, trending: true,
  },
  {
    id: 513, sku: 'HS-FSX-013', name: 'Giva 925 Sterling Silver Rose Gold Pearl Drops',
    brandId: 272, categoryId: 4, subcategory: 'Jewellery', price: 1699, mrp: 2499,
    desc: 'Authentic 925 sterling silver earrings finished in warm rose-gold vermeil featuring freshwater luminous pearls.',
    ingredients: '925 Sterling Silver, Rose-Gold Plating, Freshwater Pearls',
    benefits: ['Hypoallergenic & nickel-free', 'Includes authenticity certificate', 'Arrives in soft velvet box'],
    howToUse: 'Style effortlessly from office kurtas to festive evening updos.',
    variants: ['Pair — Rose Gold'], occasions: ['office', 'wedding', 'gifting'], tags: ['jewellery', 'pearls', 'budget-under-2000'], rating: 4.8, bestseller: true,
  },
  {
    id: 514, sku: 'HS-FSX-014', name: 'CaratLane Minimalist Infinity Link Bracelet',
    brandId: 273, categoryId: 4, subcategory: 'Jewellery', price: 3299, mrp: 3899,
    desc: 'Dainty sculpted infinity link bracelet plated in warm champagne gold for subtle everyday layering.',
    ingredients: 'Recycled Sterling Base, 18K Rose-Gold Micron Plating, Cubic Zirconia Accent',
    benefits: ['Snag-free silky links', 'Water-resistant daily finish', 'Meaningful gifting silhouette'],
    howToUse: 'Layer seamlessly beside your everyday watch.',
    variants: ['Adjustable 6.5–7.5"'], occasions: ['everyday', 'gifting'], tags: ['jewellery', 'bracelet'], rating: 4.7, newArrival: true,
  },
  {
    id: 515, sku: 'HS-FSX-015', name: 'Zara Draped Champagne Satin Midi Dress',
    brandId: 276, categoryId: 4, subcategory: 'Dresses', price: 3590, mrp: 4290,
    desc: 'Bias-cut fluid satin slip dress offering subtle drape, soft cowl neckline and luminous evening movement.',
    ingredients: '100% Recycled Fluid Satin Polyester, Bias Cut Lining',
    benefits: ['Effortless flattering drape', 'Wrinkle-resistant travel fabric', 'Adjustable spaghetti straps'],
    howToUse: 'Pair with burgundy heeled sandals and a quilted mini bag for cocktail evenings.',
    variants: ['XS', 'S', 'M', 'L'], occasions: ['party', 'date-night', 'wedding'], tags: ['dress', 'satin'], rating: 4.7,
  },
  {
    id: 516, sku: 'HS-FSX-016', name: 'Mango Tailored Pleated Linen Blend Top',
    brandId: 277, categoryId: 4, subcategory: 'Tops', price: 2290, mrp: 2790,
    desc: 'Breathable ivory linen-blend blouse shaped with soft mandarin collar and delicate covered buttons.',
    ingredients: '65% Linen, 35% Viscose, Mother-of-Pearl Buttons',
    benefits: ['Airy Indian summer comfort', 'Crisp work-to-brunch tailoring', 'Easy relaxed fit'],
    howToUse: 'Tuck loosely into high-waisted beige trousers or pleated midi skirts.',
    variants: ['XS', 'S', 'M', 'L'], occasions: ['office', 'everyday'], tags: ['tops', 'linen'], rating: 4.6,
  },
  {
    id: 517, sku: 'HS-FSX-017', name: 'Biba Rose Embroidered Chanderi Kurta Set',
    brandId: 274, categoryId: 4, subcategory: 'Ethnic wear', price: 3899, mrp: 4999,
    desc: 'Graceful blush-pink Chanderi silk-blend straight kurta set with delicate zari detailing and organza dupatta.',
    ingredients: 'Chanderi Silk-Cotton Blend, Cotton Lining, Embroidered Organza Dupatta',
    benefits: ['Breathable festive shimmer', 'Complete 3-piece ensemble', 'Timeless heirloom embroidery'],
    howToUse: 'Complete with pearl drop earrings, dewy blush and rose-gold block heels.',
    variants: ['S', 'M', 'L', 'XL'], occasions: ['festive', 'wedding'], tags: ['ethnic-wear', 'festive'], rating: 4.8, bestseller: true,
  },
  {
    id: 518, sku: 'HS-FSX-018', name: 'Fabindia Handcrafted Chikankari Cotton Kurta',
    brandId: 275, categoryId: 4, subcategory: 'Ethnic wear', price: 2499, mrp: 2999,
    desc: 'Artisanal ivory hand-embroidered Lucknowi chikankari kurta cut from breathable long-staple cotton.',
    ingredients: '100% Breathable Handloom Cotton, Hand-Stitched Threadwork',
    benefits: ['Cool all-day summer comfort', 'Authentic artisan craftsmanship', 'Effortless versatile styling'],
    howToUse: 'Style with wide-leg palazzos, woven tote and delicate silver jhumkas.',
    variants: ['S', 'M', 'L', 'XL'], occasions: ['office', 'college', 'festive'], tags: ['ethnic-wear', 'handloom'], rating: 4.7,
  },
  {
    id: 519, sku: 'HS-FSX-019', name: 'Charles & Keith Sculpted Cat-Eye UV400 Sunglasses',
    brandId: 261, categoryId: 4, subcategory: 'Sunglasses', price: 2690, mrp: 3190,
    desc: 'Chic softly-angled tortoiseshell sunglasses accented with slim gold temples and polarized UV400 lenses.',
    ingredients: 'Recycled Acetate Frame, UV400 Polarized Lenses, Soft Leatherette Pouch',
    benefits: ['100% UVA/UVB eye defense', 'Lightweight nose-bridge comfort', 'Flattering sculpted shape'],
    howToUse: 'Slip into your everyday tote for crisp sun-safe weekend styling.',
    variants: ['Tortoiseshell', 'Gloss Black'], occasions: ['outdoor', 'travel', 'everyday'], tags: ['sunglasses', 'accessories'], rating: 4.7, newArrival: true,
  },
  {
    id: 520, sku: 'HS-FSX-020', name: 'Mango Soft Ribbed Wrap Midi Dress',
    brandId: 277, categoryId: 4, subcategory: 'Dresses', price: 2890, mrp: 3490,
    desc: 'Soft mauve-lavender knit wrap silhouette offering graceful cinched waist definition and effortless stretch.',
    ingredients: '70% Lenzing Viscose, 30% Recycled Polyamide',
    benefits: ['No-fuss pull-on drape', 'Breathable medium-weight knit', 'Flatters every curve gently'],
    howToUse: 'Pair with minimalist white mules for effortless café mornings.',
    variants: ['XS', 'S', 'M', 'L'], occasions: ['everyday', 'office', 'date-night'], tags: ['dress', 'knit'], rating: 4.6,
  },

  // =====================================================================
  // PERSONAL CARE & FRAGRANCE (IDs 601–619, SKUs HS-PCX-001..019)
  // =====================================================================
  {
    id: 601, sku: 'HS-PCX-001', name: 'Sol de Janeiro Brazilian Bum Bum Cream',
    brandId: 282, categoryId: 5, subcategory: 'Body lotions', price: 2250, mrp: 2500,
    desc: 'Global cult whipped body cream packed with caffeine-rich guaraná extract, cupuaçu butter and salted caramel scent.',
    ingredients: 'Guaraná Extract, Cupuaçu Butter, Açaí Oil, Coconut Oil, Mica Shimmer',
    benefits: ['Fast-absorbing silky glow', 'Intoxicating pistachio-vanilla aroma', 'Visibly smooths skin texture'],
    howToUse: 'Massage generously in circular motions across arms, legs and body daily.',
    variants: ['75 ml', '240 ml'], occasions: ['everyday', 'party'], tags: ['body-lotion', 'viral', 'luxury'], rating: 4.9, trending: true, bestseller: true,
  },
  {
    id: 602, sku: 'HS-PCX-002', name: 'The Body Shop British Rose Instant Glow Body Butter',
    brandId: 292, categoryId: 5, subcategory: 'Body lotions', price: 1295, mrp: 1495,
    desc: '96-hour moisture-locking vegan whipped body butter blended with Community Fair Trade shea and hand-picked roses.',
    ingredients: 'Shea Butter, Rose Extract, Sesame Seed Oil, Pearl Glow Minerals',
    benefits: ['Subtle luminous petal glow', 'Ultra-rich non-sticky comfort', '100% vegan recyclable tub'],
    howToUse: 'Smooth generously onto damp skin straight after showering.',
    variants: ['200 ml'], occasions: ['everyday', 'gifting'], tags: ['body-butter', 'body-lotion'], rating: 4.8, bestseller: true,
  },
  {
    id: 603, sku: 'HS-PCX-003', name: 'Vaseline Gluta-Hya Dewy Radiance Serum-in-Lotion',
    brandId: 291, categoryId: 5, subcategory: 'Body lotions', price: 325, mrp: 375,
    desc: 'Featherlight water-burst body lotion enriched with GlutaGlow, hyaluron and niacinamide for humid Indian weather.',
    ingredients: 'GlutaGlow, Hyaluronic Acid, 10x Niacinamide, Vaseline Jelly Drops',
    benefits: ['Zero sticky summer residue', 'Boosts radiant even tone', 'Absorbs in seconds'],
    howToUse: 'Apply liberally all over arms and legs every morning and evening.',
    variants: ['200 ml', '330 ml'], occasions: ['everyday', 'college'], tags: ['body-lotion', 'budget-under-500'], rating: 4.7, bestseller: true,
  },
  {
    id: 604, sku: 'HS-PCX-004', name: 'Aveeno Daily Moisturizing Colloidal Oat Body Lotion',
    brandId: 297, categoryId: 5, subcategory: 'Body lotions', price: 799, mrp: 899,
    desc: 'Dermatologist-recommended fragrance-free oat lotion providing soothing 24-hour protection for dry sensitive skin.',
    ingredients: 'Colloidal Oatmeal 1%, Glycerin, Petrolatum, Dimethicone',
    benefits: ['Calms dry itchy patches', 'Fragrance-free & gentle', 'Restores healthy moisture barrier'],
    howToUse: 'Smooth evenly onto clean dry skin twice daily.',
    variants: ['354 ml'], occasions: ['everyday'], tags: ['body-lotion', 'sensitive'], rating: 4.8,
  },
  {
    id: 605, sku: 'HS-PCX-005', name: 'Bath & Body Works Japanese Cherry Blossom Shower Gel',
    brandId: 281, categoryId: 5, subcategory: 'Body washes', price: 1199, mrp: 1599,
    desc: 'Silky vitamin-E and aloe foaming body wash scented with delicate pear, Japanese cherry blossom and sandalwood.',
    ingredients: 'Aloe Vera, Vitamin E, Shea Extract, Gentle Cleansing Surfactants',
    benefits: ['Plush fragrant lather', 'Leaves skin soft & lightly scented', 'Classic signature bouquet'],
    howToUse: 'Work into a rich lather on a damp loofah and rinse cleanly.',
    variants: ['295 ml'], occasions: ['everyday'], tags: ['body-wash', 'fragrant'], rating: 4.7,
  },
  {
    id: 606, sku: 'HS-PCX-006', name: 'Chemist at Play Exfoliating 4% Lactic Acid Body Wash',
    brandId: 294, categoryId: 5, subcategory: 'Body washes', price: 349, mrp: 399,
    desc: 'Science-led ceramide body wash that gently buffs rough strawberry skin and brightens uneven texture.',
    ingredients: 'Lactic Acid 4%, Salicylic Acid 1%, Ceramides, Vitamin E',
    benefits: ['Smooths KP bumps gently', 'Non-stripping daily polish', 'Subtle fresh aroma'],
    howToUse: 'Lather onto wet skin focusing on arms and legs, wait 1 minute and rinse.',
    variants: ['236 ml'], occasions: ['everyday'], tags: ['body-wash', 'budget-under-500'], rating: 4.8, trending: true,
  },
  {
    id: 607, sku: 'HS-PCX-007', name: 'Tree Hut Moroccan Rose Shea Sugar Scrub',
    brandId: 296, categoryId: 5, subcategory: 'Body scrubs', price: 1199, mrp: 1499,
    desc: 'Viral whipped sugar exfoliating polish enriched with Moroccan argan oil, rosehip oil and pure shea butter.',
    ingredients: 'Real Sucrose, Certified Shea Butter, Moroccan Argan Oil, Rosehip Oil',
    benefits: ['Polishes dull skin silky smooth', 'Preps effortlessly before shaving', 'Lush romantic rose scent'],
    howToUse: 'Massage gently onto damp skin in circular motions 2–3 times weekly, then rinse.',
    variants: ['510 g'], occasions: ['weekend-ritual', 'self-care'], tags: ['body-scrub', 'viral'], rating: 4.9, trending: true, bestseller: true,
  },
  {
    id: 608, sku: 'HS-PCX-008', name: 'Dove Exfoliating Body Polish — Pomegranate & Shea Butter',
    brandId: 289, categoryId: 5, subcategory: 'Body scrubs', price: 699, mrp: 799,
    desc: 'Whipped cream-textured scrub delivering gentle mineral polish and lasting velvety skin moisture.',
    ingredients: '1/4 Moisturizing Cream, Pomegranate Seed Powder, Shea Butter',
    benefits: ['Creamy non-scratchy polish', 'Leaves radiant soft sheen', 'Subtle fruity freshness'],
    howToUse: 'Scoop generously in the shower, buff gently and rinse warm.',
    variants: ['298 g'], occasions: ['weekend-ritual', 'everyday'], tags: ['body-scrub', 'budget-under-1000'], rating: 4.7,
  },
  {
    id: 609, sku: 'HS-PCX-009', name: 'Bath & Body Works A Thousand Wishes Fine Fragrance Mist',
    brandId: 281, categoryId: 5, subcategory: 'Body mists', price: 1299, mrp: 1799,
    desc: 'Sparkling pink prosecco, crystalline peonies and warm amaretto cream misted in an airy everyday veil.',
    ingredients: 'Pink Prosecco, Quince, Crystal Peonies, Gilded Amber, Aloe Mist',
    benefits: ['Festive joyful signature scent', 'Refreshable throughout the day', 'Layers beautifully over lotion'],
    howToUse: 'Spritz generously over pulse points, hair ends and clothing.',
    variants: ['236 ml'], occasions: ['everyday', 'college', 'party'], tags: ['body-mist', 'bestseller'], rating: 4.8, bestseller: true,
  },
  {
    id: 610, sku: 'HS-PCX-010', name: "Victoria's Secret Bare Vanilla Fragrance Mist",
    brandId: 283, categoryId: 5, subcategory: 'Body mists', price: 1699, mrp: 2199,
    desc: 'Cozy whipped vanilla and soft cashmere woods blended into an irresistible everyday skin scent.',
    ingredients: 'Whipped Vanilla, Soft Cashmere, Chamomile Mist',
    benefits: ['Warm comforting trail', 'Generous travel-to-vanity size', 'Crowd-favorite compliment getter'],
    howToUse: 'Mist over freshly lotioned skin for extended longevity.',
    variants: ['250 ml'], occasions: ['everyday', 'date-night'], tags: ['body-mist', 'vanilla'], rating: 4.8, trending: true,
  },
  {
    id: 611, sku: 'HS-PCX-011', name: "Plum BodyLovin' Hawaiian Rumba Body Mist",
    brandId: 293, categoryId: 5, subcategory: 'Body mists', price: 425, mrp: 525,
    desc: 'Breezy aloe-infused beachy floral mist blending juicy passionfruit, gardenia and sweet vanilla.',
    ingredients: 'Aloe Juice, Passionfruit Notes, Gardenia, Sweet Vanilla',
    benefits: ['100% vegan gentle spritz', 'Smart everyday college pick', 'Instant tropical freshness'],
    howToUse: 'Spray freely after showering or tuck inside your handbag.',
    variants: ['150 ml'], occasions: ['college', 'everyday'], tags: ['body-mist', 'budget-under-500'], rating: 4.6,
  },
  {
    id: 612, sku: 'HS-PCX-012', name: 'Nivea Pearl & Beauty Underarm Roll-On Deodorant',
    brandId: 290, categoryId: 5, subcategory: 'Deodorants', price: 219, mrp: 260,
    desc: 'Alcohol-free gentle roll-on infused with pearl extracts for 48-hour soft freshness and even-toned comfort.',
    ingredients: 'Pearl Extract, Persea Gratissima (Avocado) Oil, Gentle Fresh Fragrance',
    benefits: ['Zero alcohol sting', '48-hour reliable freshness', 'Silky smooth underarm care'],
    howToUse: 'Roll smoothly onto clean dry underarms and let dry before dressing.',
    variants: ['50 ml'], occasions: ['everyday'], tags: ['deodorant', 'budget-under-500'], rating: 4.7,
  },
  {
    id: 613, sku: 'HS-PCX-013', name: 'Dior Miss Dior Blooming Bouquet Eau de Toilette',
    brandId: 285, categoryId: 5, subcategory: 'Fragrances', price: 4850, mrp: 5400,
    desc: 'Delicate couture bouquet of Damask rose, radiant peony and soft white musk tied with a woven jacquard ribbon.',
    ingredients: 'Calabrian Bergamot, Damask Rose, Peony Essence, White Musk',
    benefits: ['Airy romantic Parisian sillage', 'Iconic crystal couture flacon', 'Ideal bridal & gifting pick'],
    howToUse: 'Spray gently onto warm pulse points at neck and inner wrists.',
    variants: ['30 ml', '50 ml'], occasions: ['wedding', 'date-night', 'gifting'], tags: ['fragrance', 'perfume', 'luxury'], rating: 4.9, bestseller: true,
  },
  {
    id: 614, sku: 'HS-PCX-014', name: 'YSL Libre Eau de Parfum',
    brandId: 286, categoryId: 5, subcategory: 'Fragrances', price: 4950, mrp: 5600,
    desc: 'Bold magnetic harmony of French lavender essence, Moroccan orange blossom and creamy Madagascar vanilla.',
    ingredients: 'French Lavender, Orange Blossom, Musk Accord, Madagascar Vanilla',
    benefits: ['Commanding long-lasting trail', 'Sculptural gold-hardware bottle', 'Signature evening power scent'],
    howToUse: 'Mist twice at collarbones and wrists for lasting evening aura.',
    variants: ['30 ml', '50 ml'], occasions: ['party', 'date-night', 'gifting'], tags: ['fragrance', 'perfume', 'luxury'], rating: 4.9, trending: true,
  },
  {
    id: 615, sku: 'HS-PCX-015', name: 'Jo Malone Peony & Blush Suede Cologne',
    brandId: 284, categoryId: 5, subcategory: 'Fragrances', price: 4900, mrp: 5450,
    desc: 'Refined British floral pairing crisp red apple, opulent blooming peony and velvety soft blush suede.',
    ingredients: 'Red Apple, Peony, Jasmine, Gillyflower, Blush Suede Accord',
    benefits: ['Elegant understated layering', 'Timeless minimalist glass flacon', 'Exquisite daytime wear'],
    howToUse: 'Wear solo or layer over body cream for bespoke depth.',
    variants: ['30 ml'], occasions: ['office', 'wedding', 'gifting'], tags: ['fragrance', 'perfume', 'luxury'], rating: 4.8,
  },
  {
    id: 616, sku: 'HS-PCX-016', name: 'Chanel Coco Mademoiselle Eau de Parfum',
    brandId: 287, categoryId: 5, subcategory: 'Fragrances', price: 4990, mrp: 5650,
    desc: 'Luminous amber-fresh classic opening with vibrant orange and soft rose settling into warm patchouli.',
    ingredients: 'Sicilian Orange, May Rose, Jasmine, Patchouli, Vetiver',
    benefits: ['Unforgettable heirloom aura', 'Remarkable 10+ hour staying power', 'Iconic minimalist glass'],
    howToUse: 'Spritz lightly inside wrists and behind ears for timeless elegance.',
    variants: ['35 ml'], occasions: ['wedding', 'party', 'gifting'], tags: ['fragrance', 'perfume', 'luxury'], rating: 4.9,
  },
  {
    id: 617, sku: 'HS-PCX-017', name: 'Marc Jacobs Daisy Eau So Fresh EDT',
    brandId: 288, categoryId: 5, subcategory: 'Fragrances', price: 4450, mrp: 4950,
    desc: 'Joyful sunlit floral uniting raspberry, sparkling grapefruit, wild rose and soft plum warmth.',
    ingredients: 'Ruby Red Grapefruit, Raspberry, Wild Rose, Violet, Soft Musk',
    benefits: ['Crisp uplifting daytime scent', 'Playful petal-crowned cap', 'Lovely birthday gift pick'],
    howToUse: 'Spray lightly across shoulders and wrists before stepping into sunshine.',
    variants: ['75 ml'], occasions: ['everyday', 'college', 'gifting'], tags: ['fragrance', 'perfume'], rating: 4.8, newArrival: true,
  },
  {
    id: 618, sku: 'HS-PCX-018', name: "L'Occitane 20% Shea Butter Hand Cream",
    brandId: 295, categoryId: 5, subcategory: 'Hand creams', price: 990, mrp: 1100,
    desc: 'World-famous rich Provençal hand balm enriched with honey, almond extracts and 20% organic shea butter.',
    ingredients: 'Organic Shea Butter 20%, Honey Extract, Sweet Almond, Coconut Oil',
    benefits: ['Instantly softens dry cuticles', 'Zero greasy keyboard residue', 'Iconic purse-sized metal tube'],
    howToUse: 'Massage a pea-sized dab into hands and nails as often as desired.',
    variants: ['30 ml', '75 ml'], occasions: ['office', 'everyday', 'gifting'], tags: ['hand-cream', 'luxury'], rating: 4.9, bestseller: true,
  },
  {
    id: 619, sku: 'HS-PCX-019', name: "L'Occitane Lavender Foaming Bath Ritual Oil",
    brandId: 295, categoryId: 5, subcategory: 'Bath products', price: 2450, mrp: 2800,
    desc: 'Calming Haute-Provence lavender bath elixir creating velvety fragrant clouds for restorative evening soaks.',
    ingredients: 'Fine Lavender Essential Oil, Botanical Foaming Agents, Rosemary Extract',
    benefits: ['Unwinds evening stress gently', 'Silky non-drying bubble soak', 'Pure Provençal aroma'],
    howToUse: 'Pour 2–3 tablespoons under warm running bathwater and soak peacefully.',
    variants: ['500 ml'], occasions: ['self-care', 'weekend-ritual'], tags: ['bath-products', 'luxury'], rating: 4.8,
  },
];

export function buildExpandedBrands(): Brand[] {
  return EXTRA_BRANDS.map((b) => ({
    id: b.id,
    name: b.name,
    slug: slugify(b.name),
    origin: b.origin,
    tagline: b.tagline,
    description: b.description,
    isFeatured: b.isFeatured,
  }));
}

export function buildExpandedProducts(now = '2026-12-01T09:00:00.000Z'): Product[] {
  return EXTRA_PRODUCTS.map((item, idx) => ({
    id: item.id,
    sku: item.sku,
    name: item.name,
    slug: `${slugify(item.name)}-${item.sku.toLowerCase()}`,
    brandId: item.brandId,
    categoryId: item.categoryId,
    subcategory: item.subcategory,
    price: item.price,
    originalPrice: item.mrp,
    description: item.desc,
    ingredients: item.ingredients,
    benefits: item.benefits,
    howToUse: item.howToUse,
    variants: item.variants,
    skinTypes: item.skinTypes || [],
    hairTypes: item.hairTypes || [],
    occasions: item.occasions,
    tags: item.tags,
    images: [getExactProductImage(item.categoryId, item.subcategory, idx)],
    stockQuantity: 28 + (idx % 38),
    lowStockThreshold: 8,
    ratingAvg: item.rating,
    reviewCount: 8 + (idx % 45),
    isTrending: Boolean(item.trending),
    isBestseller: Boolean(item.bestseller),
    isNewArrival: Boolean(item.newArrival),
    isAiRecommended: true,
    isActive: true,
    createdAt: now,
  }));
}
