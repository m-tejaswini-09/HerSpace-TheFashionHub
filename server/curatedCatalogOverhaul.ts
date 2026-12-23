import type { Brand, HerSpaceDB, Product } from './types';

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

interface CuratedSpec {
  key: string;
  brand: string;
  origin: string;
  categoryId: 1 | 3;
  subcategory: string;
  name: string;
  matchNames?: string[];
  price: number;
  originalPrice: number;
  description: string;
  ingredients: string;
  benefits: string[];
  howToUse: string;
  variants: string[];
  concerns: string[];
  spfRating?: string;
  isTrending?: boolean;
  isBestseller?: boolean;
}

const CURATED_TONERS: CuratedSpec[] = [
  {
    key: 'toner-ordinary-glycolic-7',
    brand: 'The Ordinary',
    origin: 'Canada',
    categoryId: 1,
    subcategory: 'Toners',
    name: 'The Ordinary Glycolic Acid 7% Exfoliating Toner',
    matchNames: ['The Ordinary Glycolic Acid 7% Exfoliating Toner'],
    price: 1150,
    originalPrice: 1290,
    description: 'Water-based resurfacing toning solution with 7% glycolic acid, Tasmanian pepperberry, and ginseng to gently refine skin texture and boost clarity.',
    ingredients: 'Glycolic Acid 7%, Aloe Barbadensis Leaf Water, Ginseng Root Extract, Tasmanian Pepperberry',
    benefits: ['Visibly smooths rough texture and dullness', 'Improves overall radiance over time', 'Large apothecary bottle ideal for evening toning'],
    howToUse: 'Use once daily in the evening after cleansing by saturating a cotton pad and sweeping across face and neck. Always follow with SPF the next morning.',
    variants: ['100 ml', '240 ml'],
    concerns: ['dullness', 'texture', 'brightening'],
    isBestseller: true,
    isTrending: true,
  },
  {
    key: 'toner-minimalist-pha-3',
    brand: 'Minimalist',
    origin: 'India',
    categoryId: 1,
    subcategory: 'Toners',
    name: 'Minimalist PHA 3% Toner',
    price: 399,
    originalPrice: 449,
    description: 'Alcohol-free pore-tightening hydrating toner formulated with 3% PHA, biotic extract, and niacinamide for calm, balanced skin.',
    ingredients: 'Gluconolactone (PHA) 3%, Niacinamide, Biotic Complex, Hyaluronic Acid',
    benefits: ['Gently exfoliates without stinging sensitive skin', 'Minimizes excess shine and pore appearance', 'Replenishes hydration immediately after cleansing'],
    howToUse: 'Pour a few drops onto palms or a cotton pad and pat evenly over cleansed face morning and night.',
    variants: ['100 ml', '150 ml', '250 ml'],
    concerns: ['hydration', 'pores', 'sensitive'],
    isBestseller: true,
  },
  {
    key: 'toner-plum-rose-water',
    brand: 'Plum',
    origin: 'India',
    categoryId: 1,
    subcategory: 'Toners',
    name: 'Plum Bulgarian Valley Rose Water Toner',
    price: 299,
    originalPrice: 345,
    description: 'Refreshing alcohol-free rose water toner infused with steam-distilled Bulgarian rose petals, hyaluronic acid, and willow bark extract.',
    ingredients: 'Bulgarian Rose Hydrosol, Hyaluronic Acid, Rosehip Extract, Glycerin',
    benefits: ['Instantly calms redness and refreshes tired skin', 'Locks in soft dewy moisture', 'Light botanical mist suitable for everyday prep'],
    howToUse: 'Spritz directly onto clean skin or apply with a cotton pad before serum and moisturizer.',
    variants: ['100 ml', '150 ml', '200 ml'],
    concerns: ['hydration', 'sensitive', 'dry'],
  },
  {
    key: 'toner-klairs-cica',
    brand: 'Klairs',
    origin: 'South Korea',
    categoryId: 1,
    subcategory: 'Toners',
    name: 'Klairs Cica Calming Skin Refresh Toner',
    price: 1390,
    originalPrice: 1550,
    description: 'Soothing fragrance-free Korean toning essence enriched with Centella Asiatica, amino acids, and beta-glucan to relieve redness and stress.',
    ingredients: 'Centella Asiatica Extract, Beta-Glucan, Sodium Hyaluronate, Licorice Root',
    benefits: ['Deeply calms reactive and freshly cleansed skin', 'Balances skin pH with silky weightless finish', 'Preps the barrier for better serum absorption'],
    howToUse: 'Layer 1–2 splashes into clean palms and gently press onto face until absorbed.',
    variants: ['100 ml', '180 ml'],
    concerns: ['sensitive', 'barrier', 'hydration'],
    isTrending: true,
  },
  {
    key: 'toner-cosrx-aha-bha',
    brand: 'COSRX',
    origin: 'South Korea',
    categoryId: 1,
    subcategory: 'Toners',
    name: 'COSRX AHA/BHA Clarifying Treatment Toner',
    price: 1090,
    originalPrice: 1250,
    description: 'Daily clarifying botanical mist combining willow bark water, apple fruit water, AHA, and BHA to prevent whiteheads and keep pores smooth.',
    ingredients: 'Salix Alba (Willow) Bark Water, Pyrus Malus Fruit Water, Glycolic Acid, Betaine Salicylate',
    benefits: ['Gently keeps congestion and blackheads at bay', 'Restores optimal slightly acidic pH balance', 'Mist nozzle makes application effortless'],
    howToUse: 'Mist onto a cotton pad after cleansing and wipe gently over face, avoiding eye and lip areas.',
    variants: ['100 ml', '150 ml'],
    concerns: ['acne', 'pores', 'oily'],
    isBestseller: true,
  },
  {
    key: 'toner-neutrogena-alcohol-free',
    brand: 'Neutrogena',
    origin: 'USA',
    categoryId: 1,
    subcategory: 'Toners',
    name: 'Neutrogena Alcohol-Free Toner',
    price: 499,
    originalPrice: 560,
    description: 'Dermatologist-tested gentle facial toner purified to remove residual impurities without stripping the skin’s natural moisture barrier.',
    ingredients: 'Purified Water, Butylene Glycol, Panthenol, Gentle Conditioning Humectants',
    benefits: ['Zero drying alcohol for comfortable daily use', 'Conditions and softens skin after washing', 'Leaves a clean, residue-free finish'],
    howToUse: 'Moisten a cotton ball and apply with gentle upward strokes after cleansing.',
    variants: ['150 ml', '250 ml'],
    concerns: ['sensitive', 'hydration', 'normal'],
  },
  {
    key: 'toner-pixi-glow-tonic',
    brand: 'Pixi Beauty',
    origin: 'UK',
    categoryId: 1,
    subcategory: 'Toners',
    name: 'Pixi Beauty Glow Tonic Toner',
    price: 1550,
    originalPrice: 1750,
    description: 'Iconic cult-favorite exfoliating glow toner formulated with 5% glycolic acid, soothing aloe vera, and revitalizing ginseng.',
    ingredients: 'Glycolic Acid 5%, Aloe Vera Juice, Panax Ginseng Root Extract, Witch Hazel',
    benefits: ['Sweeps away dead skin cells for brighter radiance', 'Alcohol-free formula buffered with calming aloe', 'Helps makeup sit smoothly all day'],
    howToUse: 'Apply onto a cotton pad after cleansing in the morning or evening and sweep across face and neck.',
    variants: ['100 ml', '250 ml'],
    concerns: ['brightening', 'dullness', 'glow'],
    isTrending: true,
    isBestseller: true,
  },
  {
    key: 'toner-clinique-clarifying-lotion',
    brand: 'Clinique',
    origin: 'USA',
    categoryId: 1,
    subcategory: 'Toners',
    name: 'Clinique Clarifying Lotion Toner',
    price: 1950,
    originalPrice: 2200,
    description: 'Dermatologist-developed sweeping exfoliator that removes dulling flakes and excess oil to reveal clearer, smoother skin.',
    ingredients: 'Witch Hazel, Salicylic Acid, Acetyl Glucosamine, Glycerin',
    benefits: ['Lifts surface debris and pollution traces', 'Refines skin texture for a luminous glow', 'Prepares skin to drink in moisturizer'],
    howToUse: 'Use twice daily with a cotton ball, sweeping once over clean face and neck.',
    variants: ['100 ml', '200 ml', '400 ml'],
    concerns: ['combination', 'oily', 'brightening'],
  },
  {
    key: 'toner-bioderma-hydrating',
    brand: 'Bioderma',
    origin: 'France',
    categoryId: 1,
    subcategory: 'Toners',
    name: 'Bioderma Hydrating Toner',
    price: 899,
    originalPrice: 999,
    description: 'Dermatological French moisturizing toning lotion powered by Aquagenium complex and allantoin to comfort dehydrated, sensitive complexions.',
    ingredients: 'Glycerin, Allantoin, Niacinamide, Pyrus Malus Seed Extract',
    benefits: ['Immediate wave of lasting hydration', 'Soothes tightness and sensitivity', 'Non-sticky water-light finish'],
    howToUse: 'Apply morning and evening after cleansing using a soft cotton pad or clean fingertips.',
    variants: ['100 ml', '250 ml'],
    concerns: ['hydration', 'dry', 'sensitive'],
  },
  {
    key: 'toner-anua-heartleaf',
    brand: 'Anua',
    origin: 'South Korea',
    categoryId: 1,
    subcategory: 'Toners',
    name: 'Anua Heartleaf Soothing Toner',
    matchNames: ['Anua Heartleaf 77% Soothing Toner', 'Anua Heartleaf Soothing Toner'],
    price: 1599,
    originalPrice: 1799,
    description: 'Bestselling K-beauty soothing toner infused with 77% Heartleaf extract to visibly calm redness, irritation, and breakout-prone skin.',
    ingredients: 'Houttuynia Cordata (Heartleaf) Extract 77%, Centella Asiatica, Panthenol, Chamomile',
    benefits: ['Rapidly reduces redness and heat on sensitive skin', 'Balances oil-water ratio without heaviness', 'Perfect for multi-layering hydration routines'],
    howToUse: 'Apply a generous amount to face with clean hands or soak cotton pads for a 5-minute calming pack.',
    variants: ['150 ml', '250 ml', '500 ml'],
    concerns: ['sensitive', 'acne', 'barrier'],
    isBestseller: true,
    isTrending: true,
  },
];

const CURATED_SERUMS_ENSURE: CuratedSpec[] = [
  {
    key: 'serum-ordinary-niacinamide',
    brand: 'The Ordinary',
    origin: 'Canada',
    categoryId: 1,
    subcategory: 'Serums',
    name: 'The Ordinary Niacinamide 10% + Zinc 1% Serum',
    matchNames: ['The Ordinary Niacinamide 10% + Zinc 1% Serum'],
    price: 600,
    originalPrice: 699,
    description: 'High-strength vitamin B3 and zinc mineral formula engineered to reduce the look of blemishes, congestion, and excess sebum.',
    ingredients: 'Niacinamide 10%, Zinc PCA 1%, Tamarindus Indica Seed Gum',
    benefits: ['Visibly minimizes enlarged pores and shine', 'Smooths uneven skin texture', 'Lightweight water-gel layers smoothly under SPF'],
    howToUse: 'Apply 2–3 drops across face morning and evening before heavier creams.',
    variants: ['30 ml', '60 ml'],
    concerns: ['acne', 'oily', 'pores'],
    isBestseller: true,
  },
  {
    key: 'serum-minimalist-vitc-10',
    brand: 'Minimalist',
    origin: 'India',
    categoryId: 1,
    subcategory: 'Serums',
    name: 'Minimalist Vitamin C 10% Face Serum',
    matchNames: ['Minimalist 10% Vitamin C Face Serum', 'Minimalist Vitamin C 10% Face Serum'],
    price: 699,
    originalPrice: 749,
    description: 'Stable 10% Ethyl Ascorbic Acid brightening serum enriched with 1% Acetyl Glucosamine and Centella water for glowing, even-toned skin.',
    ingredients: 'Ethyl Ascorbic Acid 10%, Acetyl Glucosamine 1%, Centella Asiatica Water',
    benefits: ['Fades dullness and post-acne pigmentation', 'Protects against daily oxidative stress', 'Non-irritating daily antioxidant serum'],
    howToUse: 'Apply 2–3 drops to clean dry face every morning before moisturizer and sunscreen.',
    variants: ['30 ml', '50 ml'],
    concerns: ['brightening', 'dullness', 'glow'],
    isBestseller: true,
  },
  {
    key: 'serum-plum-niacinamide-10',
    brand: 'Plum',
    origin: 'India',
    categoryId: 1,
    subcategory: 'Serums',
    name: 'Plum 10% Niacinamide Face Serum',
    matchNames: ['Plum 10% Niacinamide & Rice Water Brightening Serum', 'Plum 10% Niacinamide Face Serum'],
    price: 585,
    originalPrice: 649,
    description: 'Lightweight rice water and 10% niacinamide brightening serum that targets dark spots, strengthens the barrier, and delivers glassy clarity.',
    ingredients: 'Niacinamide 10%, Fermented Rice Water, Amino Acid Complex, Squalane',
    benefits: ['Boosts bright, even glass-skin glow', 'Helps regulate sebum for oily and combination skin', 'Fast-absorbing milky gel texture'],
    howToUse: 'Pat 2–3 drops onto cleansed skin AM and PM before moisturizer.',
    variants: ['15 ml', '30 ml', '50 ml'],
    concerns: ['brightening', 'barrier', 'oily'],
    isTrending: true,
  },
  {
    key: 'serum-dotkey-vitc-10',
    brand: 'Dot & Key',
    origin: 'India',
    categoryId: 1,
    subcategory: 'Serums',
    name: 'Dot & Key 10% Vitamin C Serum',
    matchNames: ['Dot & Key 10% Vitamin C + E Super Bright Face Serum', 'Dot & Key 10% Vitamin C Serum'],
    price: 595,
    originalPrice: 695,
    description: 'Dual-action antioxidant brightening serum with triple Vitamin C, Sicilian blood orange, and Vitamin E to revive tired, dull complexions.',
    ingredients: 'Triple Vitamin C 10%, Vitamin E, Ferulic Acid, Blood Orange Extract',
    benefits: ['Reduces dark spots and uneven tanning', 'Boosts radiant morning luminosity', 'Lightweight watery essence texture'],
    howToUse: 'Apply 3–4 drops every morning on clean face and neck, followed by sunscreen.',
    variants: ['30 ml', '50 ml'],
    concerns: ['brightening', 'dullness', 'glow'],
  },
  {
    key: 'serum-axisy-dark-spot',
    brand: 'Axis-Y',
    origin: 'South Korea',
    categoryId: 1,
    subcategory: 'Serums',
    name: 'Axis-Y Dark Spot Correcting Glow Serum',
    price: 1290,
    originalPrice: 1490,
    description: 'Viral Korean brightening serum powered by 5% Niacinamide, plant-derived squalane, rice bran, and sea buckthorn to gently fade stubborn marks.',
    ingredients: 'Niacinamide 5%, Squalane, Rice Bran Extract, Sea Buckthorn, Calendula',
    benefits: ['Corrects hyperpigmentation and acne marks', 'Deeply moisturizes with soothing plant squalane', 'Gentle enough for sensitive and acne-prone skin'],
    howToUse: 'Apply a small amount across entire face or spot-treat dark marks morning and evening.',
    variants: ['30 ml', '50 ml'],
    concerns: ['brightening', 'hydration', 'acne'],
    isTrending: true,
    isBestseller: true,
  },
  {
    key: 'serum-klairs-midnight-blue',
    brand: 'Klairs',
    origin: 'South Korea',
    categoryId: 1,
    subcategory: 'Serums',
    name: 'Klairs Midnight Blue Youth Activating Drop',
    price: 1890,
    originalPrice: 2150,
    description: 'Dual-peptide nocturnal recovery drop enriched with EGF, bFGF, and soothing blue guaiazulene to strengthen elasticity and restore youthful bounce.',
    ingredients: 'sh-Oligopeptide-1 (EGF), sh-Polypeptide-1 (bFGF), Guaiazulene, Blueberry Extract',
    benefits: ['Supports firmer, smoother morning skin', 'Calms overnight inflammation with blue azulene', 'Featherlight watery serum absorbs in seconds'],
    howToUse: 'After cleansing at night, apply 3–4 drops directly onto skin before toner or moisturizer.',
    variants: ['20 ml', '30 ml'],
    concerns: ['barrier', 'sensitive', 'hydration'],
    isTrending: true,
  },
  {
    key: 'serum-ordinary-ha-b5',
    brand: 'The Ordinary',
    origin: 'Canada',
    categoryId: 1,
    subcategory: 'Serums',
    name: 'The Ordinary Hyaluronic Acid 2% + B5 Serum',
    price: 890,
    originalPrice: 999,
    description: 'Multi-molecular hydration serum pairing five forms of hyaluronic acid with pro-vitamin B5 and ceramides to visibly plump dry, dehydrated skin.',
    ingredients: 'Hyaluronic Acid 2%, Panthenol (Vitamin B5), Ceramides, Propanediol',
    benefits: ['Multi-depth hydration for immediate bounce', 'Smooths fine dehydration lines', 'Fragrance-free formula pairs with every routine'],
    howToUse: 'Smooth a few drops onto slightly damp face morning and evening before creams.',
    variants: ['30 ml', '60 ml'],
    concerns: ['hydration', 'dry', 'barrier'],
    isBestseller: true,
  },
  {
    key: 'serum-garnier-vitc',
    brand: 'Garnier',
    origin: 'France / India',
    categoryId: 1,
    subcategory: 'Serums',
    name: 'Garnier Vitamin C Serum',
    matchNames: ['Garnier Bright Complete Vitamin C Booster Serum', 'Garnier Vitamin C Serum'],
    price: 499,
    originalPrice: 549,
    description: 'Fast-absorbing daily brightening booster serum powered by 30x Vitamin C concentration, niacinamide, and Japanese yuzu lemon extract.',
    ingredients: '3-O-Ethyl Ascorbic Acid, Niacinamide, Yuzu Lemon Extract, Salicylic Acid',
    benefits: ['Visibly reduces dark spots and uneven tone', 'Lightweight non-oily daily finish', 'Affordable everyday glow boost'],
    howToUse: 'Smooth 3–4 drops over clean face and neck morning and night before moisturizer.',
    variants: ['15 ml', '30 ml', '50 ml'],
    concerns: ['brightening', 'dullness', 'glow'],
  },
  {
    key: 'serum-deconstruct-alpha-arbutin',
    brand: 'Deconstruct',
    origin: 'India',
    categoryId: 1,
    subcategory: 'Serums',
    name: 'Deconstruct 2% Alpha Arbutin Serum',
    matchNames: ['Deconstruct 2% Alpha Arbutin + 5% Niacinamide Serum', 'Deconstruct 2% Alpha Arbutin Serum'],
    price: 599,
    originalPrice: 699,
    description: 'Targeted brightening and clearing serum combining 2% Alpha Arbutin with 5% Niacinamide to gently fade tanning, melasma, and stubborn dark spots.',
    ingredients: 'Alpha Arbutin 2%, Niacinamide 5%, Panthenol, Hyaluronic Acid',
    benefits: ['Targets hyperpigmentation safely without irritation', 'Evens skin tone and calms redness', 'Silky light gel base suits humid weather'],
    howToUse: 'Apply 2–3 drops morning and evening onto clean skin. Pair with daily broad-spectrum sunscreen.',
    variants: ['30 ml', '50 ml'],
    concerns: ['brightening', 'dullness', 'barrier'],
  },
  {
    key: 'serum-boj-rice-arbutin',
    brand: 'Beauty of Joseon',
    origin: 'South Korea',
    categoryId: 1,
    subcategory: 'Serums',
    name: 'Beauty of Joseon Rice + Alpha Arbutin Serum',
    price: 1390,
    originalPrice: 1590,
    description: 'Luminous Korean glow serum enriched with 68.6% rice bran water and 2% alpha arbutin to clarify uneven tone and restore glass-like radiance.',
    ingredients: 'Oryza Sativa (Rice) Bran Water 68.6%, Alpha Arbutin 2%, Niacinamide, Glycerin',
    benefits: ['Boosts soft luminous clarity without greasiness', 'Deeply nourishes dry and uneven skin', 'Clean traditional Hanbang botanical synergy'],
    howToUse: 'Apply 2–3 drops onto face after toner and pat gently until fully absorbed.',
    variants: ['30 ml', '50 ml'],
    concerns: ['brightening', 'hydration', 'glow'],
    isTrending: true,
    isBestseller: true,
  },
  {
    key: 'serum-skin1004-tone-brightening',
    brand: 'SKIN1004',
    origin: 'South Korea',
    categoryId: 1,
    subcategory: 'Serums',
    name: 'SKIN1004 Madagascar Centella Tone Brightening Capsule Ampoule',
    price: 1690,
    originalPrice: 1899,
    description: 'Lightweight ampoule packed with Madagascar Centella Asiatica, Madewhite™ brightening micro-capsules, niacinamide, and tranexamic acid.',
    ingredients: 'Centella Asiatica Extract 77%, Niacinamide 4%, Tranexamic Acid 2%, Madecassoside',
    benefits: ['Brightens dark spots while soothing sensitive barriers', 'Micro-capsules melt effortlessly into the skin', 'Non-sticky watery serum perfect for layering'],
    howToUse: 'Drop 2–3 pipettes onto clean skin AM and PM and massage gently until capsules dissolve.',
    variants: ['30 ml', '50 ml', '100 ml'],
    concerns: ['brightening', 'sensitive', 'barrier'],
    isTrending: true,
  },
  {
    key: 'serum-loreal-revitalift-vitc',
    brand: "L'Oréal Paris",
    origin: 'France / India',
    categoryId: 1,
    subcategory: 'Serums',
    name: "L'Oréal Paris Revitalift 12% Pure Vitamin C Serum",
    matchNames: ["L'Oréal Paris Revitalift Clinical 12% Pure Vitamin C Serum", "L'Oréal Paris Revitalift 12% Pure Vitamin C Serum"],
    price: 999,
    originalPrice: 1199,
    description: 'Clinical-strength brightening serum formulated with 12% pure Vitamin C (L-Ascorbic Acid), Vitamin E, and salicylic acid to refine pores and boost glow.',
    ingredients: 'Pure L-Ascorbic Acid 12%, Vitamin E, Salicylic Acid, Hyaluronic Acid',
    benefits: ['Visibly brightens skin tone and refines texture', 'Combats early fine lines and dullness', 'Stabilized opaque bottle protects potency'],
    howToUse: 'Smooth 2–3 drops onto clean dry face every morning before moisturizer and SPF.',
    variants: ['15 ml', '30 ml'],
    concerns: ['brightening', 'dullness', 'pores'],
    isBestseller: true,
  },
];

const CURATED_MOISTURIZERS_ADD: CuratedSpec[] = [
  {
    key: 'mois-plum-vit-e',
    brand: 'Plum',
    origin: 'India',
    categoryId: 1,
    subcategory: 'Moisturizers',
    name: 'Plum Vitamin E Moisturizer',
    price: 450,
    originalPrice: 499,
    description: 'Nourishing everyday moisturizer enriched with Vitamin E, calendula flower extract, and kokum butter for soft, supple hydration.',
    ingredients: 'Tocopheryl Acetate (Vitamin E), Calendula Extract, Kokum Butter, Rosehip Oil',
    benefits: ['Long-lasting cushion for dry and normal skin', 'Restores natural elasticity and smoothness', 'Non-comedogenic vegan daily cream'],
    howToUse: 'Massage a coin-sized amount onto face and neck morning and night after serum.',
    variants: ['50 ml', '100 ml', '150 ml'],
    concerns: ['dry', 'hydration', 'barrier'],
  },
  {
    key: 'mois-ponds-aqua-glow',
    brand: "Pond's",
    origin: 'Global / India',
    categoryId: 1,
    subcategory: 'Moisturizers',
    name: "Pond's Aqua Glow Gel Cream",
    price: 399,
    originalPrice: 449,
    description: 'Featherlight cooling aqua gel moisturizer powered by hyaluronic acid and vitamin E for instant plump hydration without shine.',
    ingredients: 'Hyaluronic Acid, Vitamin E, Glycerin, Thermal Spring Humectants',
    benefits: ['Absorbs instantly with fresh dewy finish', '24-hour moisture lock for oily & combination skin', 'Sits smoothly underneath sunscreen and makeup'],
    howToUse: 'Smooth evenly over clean face morning and evening.',
    variants: ['50 g', '100 g', '150 g'],
    concerns: ['hydration', 'oily', 'combination'],
    isBestseller: true,
  },
  {
    key: 'mois-nivea-soft',
    brand: 'Nivea',
    origin: 'Germany / India',
    categoryId: 1,
    subcategory: 'Moisturizers',
    name: 'Nivea Soft Light Moisturizer',
    price: 249,
    originalPrice: 299,
    description: 'Classic fast-absorbing refreshing cream infused with jojoba oil and Vitamin E for soft, smooth everyday skin comfort.',
    ingredients: 'Jojoba Seed Oil, Tocopheryl Acetate (Vitamin E), Glycerin',
    benefits: ['Light whipped texture sinks in rapidly', 'Versatile hydration for face, hands, and body', 'Leaves skin feeling fresh and invigorated'],
    howToUse: 'Apply daily as needed to cleansed face and neck.',
    variants: ['50 ml', '100 ml', '200 ml', '300 ml'],
    concerns: ['hydration', 'dry', 'normal'],
    isBestseller: true,
  },
  {
    key: 'mois-mamaearth-aloe',
    brand: 'Mamaearth',
    origin: 'India',
    categoryId: 1,
    subcategory: 'Moisturizers',
    name: 'Mamaearth Aloe Vera Gel Moisturizer',
    price: 349,
    originalPrice: 399,
    description: 'Soothing oil-free gel moisturizer packed with pure aloe vera extract and Vitamin E to calm irritated, sun-exposed, or combination skin.',
    ingredients: 'Aloe Barbadensis Leaf Extract, Vitamin E, Glycerin, Cucumber Water',
    benefits: ['Cooling relief for dry or reactive skin', 'Non-greasy lightweight gel finish', 'Helps support calm, balanced moisture'],
    howToUse: 'Apply gently across clean face and neck morning and night.',
    variants: ['50 ml', '100 ml', '150 ml'],
    concerns: ['sensitive', 'hydration', 'oily'],
  },
  {
    key: 'mois-dermaco-oil-free',
    brand: 'The Derma Co',
    origin: 'India',
    categoryId: 1,
    subcategory: 'Moisturizers',
    name: 'The Derma Co Oil-Free Daily Face Moisturizer',
    price: 349,
    originalPrice: 399,
    description: 'Dermatologist-formulated non-comedogenic daily moisturizer with hyaluronic acid, multivitamins, and ceramides for balanced oil-free hydration.',
    ingredients: 'Hyaluronic Acid, Ceramide Complex, Vitamin B3, Multivitamin Blend',
    benefits: ['Hydrates without clogging acne-prone pores', 'Supports healthy skin barrier recovery', 'Matte-soft breathable finish for humid climates'],
    howToUse: 'Apply evenly to face and neck twice daily after cleansing and serum.',
    variants: ['50 g', '100 g', '150 g'],
    concerns: ['acne', 'oily', 'barrier'],
    isTrending: true,
  },
  {
    key: 'mois-sebamed-clear-gel',
    brand: 'Sebamed',
    origin: 'Germany',
    categoryId: 1,
    subcategory: 'Moisturizers',
    name: 'Sebamed Clear Face Care Gel',
    price: 549,
    originalPrice: 620,
    description: 'pH 5.5 oil-free acne-care gel infused with hyaluronic acid, aloe barbadensis, and panthenol to hydrate oily, blemish-prone skin without heaviness.',
    ingredients: 'Hyaluronic Acid, Aloe Barbadensis, Panthenol, Allantoin',
    benefits: ['Zero oils or emulsifiers ideal for acne-prone skin', 'Maintains optimal pH 5.5 acid mantle', 'Calms redness while hydrating cleanly'],
    howToUse: 'Smooth a pea-sized layer onto clean face morning and evening.',
    variants: ['50 ml', '100 ml'],
    concerns: ['acne', 'oily', 'sensitive'],
    isBestseller: true,
  },
  {
    key: 'mois-simple-oil-free',
    brand: 'Simple',
    origin: 'UK',
    categoryId: 1,
    subcategory: 'Moisturizers',
    name: 'Simple Oil-Free Daily Moisturizer',
    price: 399,
    originalPrice: 449,
    description: 'Hypoallergenic, fragrance-free everyday moisturizer with Pro-Vitamin B5, Vitamin E, and niacinamide for calm, breathable hydration.',
    ingredients: 'Pro-Vitamin B5, Vitamin E, Niacinamide, Triple Purified Water, Glycerin',
    benefits: ['Zero harsh chemicals or artificial perfume', '12-hour featherlight moisture for sensitive skin', 'Non-comedogenic everyday barrier care'],
    howToUse: 'Smooth onto face and neck morning and night after cleansing.',
    variants: ['50 ml', '100 ml', '125 ml'],
    concerns: ['sensitive', 'hydration', 'oily'],
  },
];

const CURATED_SUNSCREENS_ADD: CuratedSpec[] = [
  {
    key: 'sun-bioderma-photoderm',
    brand: 'Bioderma',
    origin: 'France',
    categoryId: 1,
    subcategory: 'Sunscreens',
    name: 'Bioderma Photoderm Max Aquafluid SPF 50',
    price: 1290,
    originalPrice: 1450,
    description: 'Ultra-light water-fluid French sunscreen offering high broad-spectrum UVA/UVB protection with a dry-touch matte finish.',
    ingredients: 'Tinosorb M, Tinosorb S, Ectoin, Mannitol, SUN Active Defense Complex',
    benefits: ['SPF 50+ high cellular UV protection', 'Featherlight aquafluid leaves zero white cast', 'Water-resistant and gentle on sensitive skin'],
    howToUse: 'Apply generously across face and neck 15 minutes before sun exposure. Reapply every 2 hours outdoors.',
    variants: ['40 ml', '80 ml', '100 ml'],
    concerns: ['sensitive', 'oily', 'hydration'],
    spfRating: 'SPF 50 PA++++',
    isBestseller: true,
  },
  {
    key: 'sun-lakme-spf50',
    brand: 'Lakmé',
    origin: 'India',
    categoryId: 1,
    subcategory: 'Sunscreens',
    name: 'Lakmé Sun Protection Face Cream SPF 50',
    price: 399,
    originalPrice: 449,
    description: 'Lightweight broad-spectrum daily sunscreen lotion formulated with niacinamide and antioxidants for smooth, matte Indian-summer protection.',
    ingredients: 'Niacinamide, Broad-Spectrum UV Filters, Vitamin E, Glycerin',
    benefits: ['Blocks up to 98% of harsh UVB rays', 'Non-sticky texture layers cleanly under makeup', 'Enriched with antioxidant protection'],
    howToUse: 'Dot evenly across face, neck, and ears 20 minutes before stepping outdoors.',
    variants: ['50 g', '100 g'],
    concerns: ['brightening', 'combination', 'normal'],
    spfRating: 'SPF 50 PA+++',
  },
  {
    key: 'sun-lotus-matte-fresh',
    brand: 'Lotus Herbals',
    origin: 'India',
    categoryId: 1,
    subcategory: 'Sunscreens',
    name: 'Lotus Herbals UV Perfect Matte and Fresh SPF 50',
    price: 449,
    originalPrice: 499,
    description: 'Oil-control matte sunscreen gel infused with horse chestnut, comfrey, and vanilla extracts for crisp, shine-free daily UV defense.',
    ingredients: 'Horse Chestnut Extract, Comfrey, Vanilla Extract, Broad-Spectrum UV Filters',
    benefits: ['Zero greasy residue in warm humid weather', 'Controls excess T-zone oil for hours', 'Gentle herbal extracts soothe sun-stressed skin'],
    howToUse: 'Apply liberally onto face and exposed skin before sun exposure and reapply after swimming or sweating.',
    variants: ['50 g', '100 g'],
    concerns: ['oily', 'acne', 'combination'],
    spfRating: 'SPF 50 PA+++',
  },
  {
    key: 'sun-nivea-protect-moisture',
    brand: 'Nivea',
    origin: 'Germany / India',
    categoryId: 1,
    subcategory: 'Sunscreens',
    name: 'Nivea Sun Protect and Moisture SPF 50',
    matchNames: ['Nivea Sun Protect & Moisture SPF 50+ PA++++ Lotion', 'Nivea Sun Protect and Moisture SPF 50'],
    price: 499,
    originalPrice: 575,
    description: 'Hydrating broad-spectrum sunscreen lotion enriched with Vitamin E and moisturizing lipids to shield skin while preventing sun-induced dryness.',
    ingredients: 'Vitamin E, Glycerin, Advanced UVA/UVB Filters, Panthenol',
    benefits: ['Immediate water-resistant SPF 50 protection', 'Keeps skin cushioned and supple outdoors', 'Zero chalky cast on medium to deep tones'],
    howToUse: 'Apply generously 15 minutes before sun exposure. Reapply every 2 hours.',
    variants: ['50 ml', '100 ml', '200 ml'],
    concerns: ['hydration', 'dry', 'sensitive'],
    spfRating: 'SPF 50 PA++++',
    isBestseller: true,
  },
];

const CURATED_FACE_MASKS: CuratedSpec[] = [
  {
    key: 'mask-innisfree-volcanic',
    brand: 'Innisfree',
    origin: 'South Korea',
    categoryId: 1,
    subcategory: 'Face masks',
    name: 'Innisfree Super Volcanic Pore Clay Mask',
    matchNames: ['Innisfree Super Volcanic Pore Clay Mask'],
    price: 1120,
    originalPrice: 1290,
    description: 'Iconic Jeju volcanic cluster clay mask that absorbs excess sebum, minimizes visible pores, and gently exfoliates dull texture.',
    ingredients: 'Jeju Volcanic Clusters, AHA, Walnut Shell Powder, Kaolin Clay',
    benefits: ['Deeply clarifies congested pores and blackheads', 'Cooling creamy clay leaves skin smooth, never tight', 'Visibly refines oily T-zone texture'],
    howToUse: 'Apply an even layer on dry cleansed face, leave on for 10 minutes, and rinse with lukewarm water 1–2 times weekly.',
    variants: ['100 ml', '150 ml'],
    concerns: ['oily', 'pores', 'acne'],
    isBestseller: true,
  },
  {
    key: 'mask-plum-green-tea',
    brand: 'Plum',
    origin: 'India',
    categoryId: 1,
    subcategory: 'Face masks',
    name: 'Plum Clay Mask with Green Tea',
    price: 499,
    originalPrice: 550,
    description: 'Detoxifying non-drying kaolin & bentonite clay mask enriched with organic green tea and glycolic acid for clearer, brighter acne-prone skin.',
    ingredients: 'Organic Green Tea Extract, Kaolin Clay, Bentonite Clay, Glycolic Acid',
    benefits: ['Draws out excess oil and daily impurities', 'Helps calm active breakouts naturally', 'Creamy glide rinses effortlessly without cracking'],
    howToUse: 'Spread a smooth layer over cleansed face avoiding eyes. Rinse after 10–15 minutes.',
    variants: ['60 g', '100 g', '150 g'],
    concerns: ['acne', 'oily', 'pores'],
  },
  {
    key: 'mask-mamaearth-dtan',
    brand: 'Mamaearth',
    origin: 'India',
    categoryId: 1,
    subcategory: 'Face masks',
    name: 'Mamaearth D-tan Clay Mask',
    price: 499,
    originalPrice: 550,
    description: 'Brightening Ubtan-inspired de-tan clay mask infused with saffron, turmeric, and apricot oil to visibly lift sun tan and restore healthy glow.',
    ingredients: 'Turmeric, Saffron, Kaolin Clay, Apricot Oil, Mulberry Extract',
    benefits: ['Helps fade stubborn tanning and dullness', 'Nourishes while detoxifying gently', 'Leaves skin radiant and refreshed'],
    howToUse: 'Apply evenly to clean face and neck, let dry for 10–15 minutes, then rinse gently with water.',
    variants: ['100 g', '150 g'],
    concerns: ['brightening', 'dullness', 'combination'],
  },
  {
    key: 'mask-laneige-cica',
    brand: 'Laneige',
    origin: 'South Korea',
    categoryId: 1,
    subcategory: 'Face masks',
    name: 'Laneige Cica Sleeping Mask',
    price: 2150,
    originalPrice: 2450,
    description: 'Barrier-repairing overnight green sleeping mask powered by patented Forest Yeast and soothing Centella Asiatica to strengthen sensitive skin while you sleep.',
    ingredients: 'Forest Yeast Extract, Madecassoside, Tea Tree Leaf Oil, Shea Butter',
    benefits: ['Calms visible redness overnight', 'Intensely replenishes fragile moisture barriers', 'Rich comforting cream absorbs cleanly without heaviness'],
    howToUse: 'Apply as the final step of your evening routine 2–3 times per week and rinse off in the morning.',
    variants: ['60 ml', '100 ml'],
    concerns: ['sensitive', 'barrier', 'dry'],
    isTrending: true,
    isBestseller: true,
  },
  {
    key: 'mask-fresh-rose',
    brand: 'Fresh',
    origin: 'USA / France',
    categoryId: 1,
    subcategory: 'Face masks',
    name: 'Fresh Rose Face Mask',
    price: 4950,
    originalPrice: 5400,
    description: 'Luxury cooling gel mask suspended with real Damask rose petals, soothing cucumber extract, and pure rosewater to hydrate and tone in minutes.',
    ingredients: 'Real Rose Petals, Damask Rosewater, Cucumber Extract, Aloe Vera, Porphyridium Cruentum',
    benefits: ['Instantly hydrates and tones tired complexions', 'Cooling sensorial rose-petal gel texture', 'Leaves skin petal-soft and glowing'],
    howToUse: 'Apply to cleansed damp skin, leave on for 5–10 minutes, and rinse thoroughly.',
    variants: ['50 ml', '100 ml'],
    concerns: ['hydration', 'dry', 'sensitive'],
    isTrending: true,
  },
];

const CURATED_EXFOLIATORS_ADD: CuratedSpec[] = [
  {
    key: 'exf-minimalist-glycolic-8',
    brand: 'Minimalist',
    origin: 'India',
    categoryId: 1,
    subcategory: 'Exfoliants',
    name: 'Minimalist Glycolic Acid 8% Exfoliating Liquid',
    price: 499,
    originalPrice: 549,
    description: 'Gentle resurfacing liquid exfoliant with 8% free glycolic acid, bamboo water, and amino acids to smooth texture, fade marks, and boost clarity.',
    ingredients: 'Glycolic Acid 8%, Bamboo Water, Arginine, Glycine, Betaine',
    benefits: ['Smooths uneven texture and dull buildup', 'Brightens tone for face and body use', 'Buffered formula minimizes stinging'],
    howToUse: 'Apply with a cotton pad 2–3 evenings per week on clean dry skin. Always wear SPF during the day.',
    variants: ['100 ml', '150 ml'],
    concerns: ['brightening', 'texture', 'dullness'],
    isBestseller: true,
  },
  {
    key: 'exf-glow-recipe-pineapple-c',
    brand: 'Glow Recipe',
    origin: 'USA / K-Beauty',
    categoryId: 1,
    subcategory: 'Exfoliants',
    name: 'Glow Recipe Pineapple C Bright Serum',
    price: 3950,
    originalPrice: 4350,
    description: 'Fruit-powered resurfacing brightening serum blending 22% natural pineapple juice, Vitamin C, and gentle AHA bromelain enzymes for glass-like radiance.',
    ingredients: 'Pineapple Juice 22%, Vitamin C, Bromelain Enzymes, Hyaluronic Acid, Chamomile',
    benefits: ['Exfoliates softly while illuminating dark spots', 'Promotes smoother, glowing skin texture', 'Sensorial lightweight drop absorbs cleanly'],
    howToUse: 'Pat 1–2 drops onto clean skin in the morning or evening before moisturizer.',
    variants: ['30 ml', '50 ml'],
    concerns: ['brightening', 'dullness', 'glow'],
    isTrending: true,
  },
  {
    key: 'exf-deconstruct-aha-bha-peel',
    brand: 'Deconstruct',
    origin: 'India',
    categoryId: 1,
    subcategory: 'Exfoliants',
    name: 'Deconstruct AHA BHA Exfoliating Peel',
    price: 699,
    originalPrice: 799,
    description: 'Beginner-friendly weekly resurfacing peel combining 18% AHA and 2% BHA with soothing aloe and niacinamide to unclog pores and brighten tone.',
    ingredients: 'Glycolic & Lactic Acid (AHA) 18%, Salicylic Acid (BHA) 2%, Aloe Vera, Niacinamide',
    benefits: ['Clears blackheads and stubborn congestion', 'Smooths bumpy texture and post-acne marks', 'Quick 10-minute weekly rinse-off treatment'],
    howToUse: 'Apply an even layer to dry skin once weekly for 10 minutes, then rinse thoroughly and moisturize.',
    variants: ['30 ml', '50 ml'],
    concerns: ['acne', 'pores', 'brightening'],
  },
  {
    key: 'exf-pixi-glycolic-10',
    brand: 'Pixi Beauty',
    origin: 'UK',
    categoryId: 1,
    subcategory: 'Exfoliants',
    name: 'Pixi Glycolic Acid 10% Exfoliating Toner',
    price: 1850,
    originalPrice: 2050,
    description: 'Higher-strength resurfacing glycolic tonic boosted with antioxidants and calming aloe for experienced exfoliator users seeking luminous smoothness.',
    ingredients: 'Glycolic Acid 10%, Aloe Vera, Ginseng Extract, Witch Hazel',
    benefits: ['Refines stubborn texture and dullness rapidly', 'Visibly boosts clarity and bounce', 'Balanced with botanical soothers'],
    howToUse: 'Sweep across clean face with a cotton pad 2–3 nights weekly and follow with a rich moisturizer.',
    variants: ['100 ml', '250 ml'],
    concerns: ['brightening', 'texture', 'dullness'],
  },
];

const CURATED_EYE_CREAMS_ENSURE: CuratedSpec[] = [
  {
    key: 'eye-olay-retinol',
    brand: 'Olay',
    origin: 'USA / Global',
    categoryId: 1,
    subcategory: 'Under-eye creams',
    name: 'Olay Retinol Eye Cream',
    price: 1699,
    originalPrice: 1999,
    description: 'Fragrance-free smoothing overnight eye cream combining Vitamin B3 (niacinamide) and encapsulated retinol complex to soften fine lines and brighten dark circles.',
    ingredients: 'Retinyl Propionate, Niacinamide, Amino-Peptides, Glycerin',
    benefits: ['Visibly smooths crow’s feet and crepiness', 'Brightens tired under-eye shadows overnight', 'Gentle fragrance-free ophthalmic formula'],
    howToUse: 'Gently tap a tiny rice-grain amount around the orbital bone at night using your ring finger.',
    variants: ['15 ml', '30 ml'],
    concerns: ['brightening', 'dry', 'barrier'],
    isBestseller: true,
  },
  {
    key: 'eye-cerave-repair',
    brand: 'CeraVe',
    origin: 'Dermatological / USA',
    categoryId: 1,
    subcategory: 'Under-eye creams',
    name: 'CeraVe Eye Repair Cream',
    matchNames: ['CeraVe Eye Repair Cream with 3 Essential Ceramides', 'CeraVe Eye Repair Cream'],
    price: 1099,
    originalPrice: 1250,
    description: 'Dermatologist-developed eye cream with 3 essential ceramides, niacinamide, hyaluronic acid, and marine botanicals to visibly brighten dark circles and puffiness.',
    ingredients: 'Ceramides 1/3/6-II, Niacinamide, Hyaluronic Acid, Marine & Botanical Complex',
    benefits: ['Restores delicate under-eye skin barrier', 'Reduces visible puffiness and fatigue', 'Fast-absorbing non-greasy finish'],
    howToUse: 'Dot gently under and around eyes morning and evening until fully absorbed.',
    variants: ['14 ml', '30 ml'],
    concerns: ['hydration', 'sensitive', 'barrier'],
    isBestseller: true,
  },
  {
    key: 'eye-clinique-all-about-eyes',
    brand: 'Clinique',
    origin: 'USA',
    categoryId: 1,
    subcategory: 'Under-eye creams',
    name: 'Clinique All About Eyes Cream',
    price: 2850,
    originalPrice: 3150,
    description: 'Silky lightweight cream-gel that diminishes the look of under-eye puffs and dark shadows while priming lids for creaseless concealer.',
    ingredients: 'Caffeine, Green Tea Leaf Extract, Whey Protein, Hyaluronic Acid',
    benefits: ['De-puffs and refreshes instantly', 'Locks in soft under-eye moisture all day', 'Ophthalmologist-tested and fragrance-free'],
    howToUse: 'Use morning and night with ring finger, tapping sparingly around the entire eye area.',
    variants: ['15 ml', '30 ml'],
    concerns: ['hydration', 'sensitive', 'dry'],
    isTrending: true,
  },
  {
    key: 'eye-kiehls-midnight',
    brand: "Kiehl's",
    origin: 'USA',
    categoryId: 1,
    subcategory: 'Under-eye creams',
    name: "Kiehl's Midnight Recovery Eye",
    price: 3250,
    originalPrice: 3600,
    description: 'Restorative nocturnal botanical eye concentrate infused with lavender oil, evening primrose, and butcher’s broom to wake up fresher and visibly smoother.',
    ingredients: 'Evening Primrose Oil, Lavender Essential Oil, Squalane, Butcher’s Broom Extract',
    benefits: ['Targets morning puffiness and dull fatigue', 'Rich cushion nourishes dry under-eye skin overnight', 'Leaves eye contour visibly rested by morning'],
    howToUse: 'Tap 1–2 small dabs along orbital bone before bedtime after serum.',
    variants: ['15 ml', '30 ml'],
    concerns: ['dry', 'hydration', 'barrier'],
  },
  {
    key: 'eye-loreal-revitalift-ha',
    brand: "L'Oréal Paris",
    origin: 'France / India',
    categoryId: 1,
    subcategory: 'Under-eye creams',
    name: "L'Oréal Paris Revitalift Hyaluronic Acid Eye Serum",
    matchNames: ["L'Oréal Paris Revitalift 2.5% Hyaluronic Acid Eye Serum", "L'Oréal Paris Revitalift Hyaluronic Acid Eye Serum"],
    price: 799,
    originalPrice: 899,
    description: 'Cooling triple-roller eye serum infused with 2.5% hyaluronic acid and caffeine to immediately hydrate, depuff, and brighten dark circles.',
    ingredients: 'Hyaluronic Acid 1.5%, Caffeine 1%, Niacinamide, Vitamin CG',
    benefits: ['Triple stainless-steel roller cools puffy eyes', 'Plumps fine dehydration lines quickly', 'Brightens shadowy under-eye area'],
    howToUse: 'Glide the cooling applicator in small circles under each eye AM and PM and tap excess in gently.',
    variants: ['20 ml', '30 ml'],
    concerns: ['hydration', 'brightening', 'dry'],
    isBestseller: true,
  },
];

const CURATED_LIP_CARE_ADD: CuratedSpec[] = [
  {
    key: 'lip-summer-fridays-butter',
    brand: 'Summer Fridays',
    origin: 'USA',
    categoryId: 1,
    subcategory: 'Lip care',
    name: 'Summer Fridays Lip Butter Balm',
    price: 2290,
    originalPrice: 2550,
    description: 'Cult-favorite vegan conditioning lip butter balm crafted with shea & murumuru seed butters for glossy, cushiony hydration in seconds.',
    ingredients: 'Shea Butter, Murumuru Seed Butter, Vegan Waxes, Natural Vanilla',
    benefits: ['Deeply conditions dry, flaky lips on contact', 'Plush glassy shine with zero stickiness', 'Sleek squeezable applicator tube'],
    howToUse: 'Swipe generously over bare lips whenever dry, or layer over lip liner for glossy shine.',
    variants: ['15 g', '20 g'],
    concerns: ['dry', 'hydration', 'sensitive'],
    isTrending: true,
    isBestseller: true,
  },
  {
    key: 'lip-dior-glow-oil',
    brand: 'Dior',
    origin: 'France',
    categoryId: 1,
    subcategory: 'Lip care',
    name: 'Dior Lip Glow Oil',
    price: 3850,
    originalPrice: 4200,
    description: 'Iconic luxury nourishing lip oil infused with cherry oil and Color Reviver technology that adapts to lips for a bespoke mirror-gloss tint.',
    ingredients: 'Cherry Seed Oil, Jojoba Esters, Botanical Emollients, Color Reviver Pigments',
    benefits: ['Mirror-like plush gloss without tackiness', 'Softens and cushions lips all day long', 'Flattering sheer tint for every skin tone'],
    howToUse: 'Wear alone for a luminous sheer veil or layer over lipstick as a glossy topper.',
    variants: ['6 ml', '10 ml'],
    concerns: ['hydration', 'dry', 'brightening'],
    isTrending: true,
    isBestseller: true,
  },
  {
    key: 'lip-vaseline-original',
    brand: 'Vaseline',
    origin: 'Global',
    categoryId: 1,
    subcategory: 'Lip care',
    name: 'Vaseline Lip Balm Original',
    price: 199,
    originalPrice: 225,
    description: 'Timeless triple-purified petroleum jelly lip balm that locks in lasting moisture to heal chapped, windburned lips overnight.',
    ingredients: 'Triple-Purified Petrolatum, Cocoa Butter Hint, Beeswax',
    benefits: ['Instant protective seal for severely dry lips', 'Gentle fragrance-free everyday comfort', 'Compact pocket-ready tin'],
    howToUse: 'Apply liberally to lips morning, evening, and before bedtime.',
    variants: ['7 g', '17 g', '20 g'],
    concerns: ['dry', 'barrier', 'sensitive'],
    isBestseller: true,
  },
  {
    key: 'lip-nivea-honey-milk',
    brand: 'Nivea',
    origin: 'Germany / India',
    categoryId: 1,
    subcategory: 'Lip care',
    name: 'Nivea Honey and Milk Lip Balm',
    price: 225,
    originalPrice: 260,
    description: 'Comforting daily lip care enriched with golden honey, milk proteins, and natural shea butter for 24-hour melt-in softness.',
    ingredients: 'Honey Extract, Milk Proteins, Shea Butter, Jojoba Oil',
    benefits: ['Melt-in creamy glide softens rough lips', 'Protects against dryness in AC and winter weather', 'Subtle warm natural sheen'],
    howToUse: 'Smooth across lips throughout the day as often as desired.',
    variants: ['4.8 g', '9.6 g'],
    concerns: ['dry', 'hydration', 'sensitive'],
  },
  {
    key: 'lip-plum-tinted',
    brand: 'Plum',
    origin: 'India',
    categoryId: 1,
    subcategory: 'Lip care',
    name: 'Plum Tinted Lip Balm',
    price: 249,
    originalPrice: 295,
    description: 'Vegan nourishing tinted lip balm infused with jojoba oil, carrot seed oil, and SPF 15 to hydrate and add a soft wash of everyday berry color.',
    ingredients: 'Jojoba Oil, Shea Butter, Vitamin E, Carrot Seed Oil, SPF 15',
    benefits: ['Soft sheer everyday tint with lasting moisture', 'Zero parabens or mineral oil', 'Built-in SPF 15 lip protection'],
    howToUse: 'Glide directly across lips for instant hydration and subtle rosy color.',
    variants: ['4 g', '8 g'],
    concerns: ['hydration', 'dry', 'brightening'],
  },
  {
    key: 'lip-cosrx-sleeping-mask',
    brand: 'COSRX',
    origin: 'South Korea',
    categoryId: 1,
    subcategory: 'Lip care',
    name: 'COSRX Lip Sleeping Mask',
    price: 1090,
    originalPrice: 1250,
    description: 'Gentle overnight lip treatment enriched with honey, ceramides, and propolis extract to melt away dryness and leave lips plump by morning.',
    ingredients: 'Ceramide NP, Propolis Extract, Honey Extract, Shea Butter, Vitamin E',
    benefits: ['Deep overnight conditioning without heavy scent', 'Strengthens delicate lip barrier', 'Smooths fine vertical lip lines'],
    howToUse: 'Apply a generous layer before sleep and wipe away gently in the morning.',
    variants: ['10 g', '20 g'],
    concerns: ['dry', 'barrier', 'hydration'],
    isTrending: true,
  },
];

// Complete Haircare Catalog (replaces ALL previous haircare items cleanly)
const CURATED_HAIRCARE: CuratedSpec[] = [
  // Shampoos (10)
  {
    key: 'hc-sh-hs-antidandruff',
    brand: 'Head & Shoulders',
    origin: 'Global',
    categoryId: 3,
    subcategory: 'Shampoos',
    name: 'Head & Shoulders Anti-Dandruff Shampoo',
    price: 299,
    originalPrice: 349,
    description: 'Dermatologist-recommended clarifying shampoo formulated with balanced pyrithione zinc to lift visible flakes and soothe scalp itchiness.',
    ingredients: 'Pyrithione Zinc, Menthol Coolers, Gentle Cleansing Surfactants',
    benefits: ['Targets dandruff flakes from the first wash', 'Refreshes and balances oily scalp', 'Leaves hair clean, light, and manageable'],
    howToUse: 'Massage onto wet scalp and hair, lather thoroughly, and rinse clean. Use 2–3 times weekly.',
    variants: ['180 ml', '340 ml', '650 ml'],
    concerns: ['dry', 'frizzy', 'hair fall'],
    isBestseller: true,
  },
  {
    key: 'hc-sh-loreal-dream-length',
    brand: "L'Oréal Paris",
    origin: 'France / India',
    categoryId: 3,
    subcategory: 'Shampoos',
    name: "L'Oréal Paris Dream Length Restoring Shampoo",
    price: 399,
    originalPrice: 449,
    description: 'Strengthening creamy shampoo enriched with vegetal keratin, vitamins, and castor oil to cleanse gently and reinforce long, fragile hair.',
    ingredients: 'Vegetal Keratin, Castor Oil, Vitamin B3, Vitamin B5',
    benefits: ['Helps reduce breakage and split ends', 'Detangles and softens lengths from root to tip', 'Adds luminous everyday shine'],
    howToUse: 'Apply to wet hair, gently massage scalp and lengths, then rinse thoroughly.',
    variants: ['180 ml', '340 ml', '650 ml'],
    concerns: ['damaged', 'hair fall', 'dry'],
    isBestseller: true,
  },
  {
    key: 'hc-sh-dove-hairfall',
    brand: 'Dove',
    origin: 'Global',
    categoryId: 3,
    subcategory: 'Shampoos',
    name: 'Dove Hair Fall Control Shampoo',
    price: 349,
    originalPrice: 399,
    description: 'Nutritive rescue shampoo infused with Trichazole actives and nourishing moisture to strengthen weak strands and curb hair fall due to breakage.',
    ingredients: 'Nutrilock Actives, Glycerin, Amino Silk Serum, Mild Surfactants',
    benefits: ['Visibly reduces hair fall from breakage', 'Leaves strands touchably smooth without heaviness', 'Gentle daily cleansing for delicate hair'],
    howToUse: 'Lather softly onto wet scalp and hair, massage for 1 minute, and rinse well.',
    variants: ['180 ml', '340 ml', '650 ml'],
    concerns: ['hair fall', 'damaged', 'fine'],
  },
  {
    key: 'hc-sh-tresemme-intense-repair',
    brand: 'Tresemmé',
    origin: 'USA / Global',
    categoryId: 3,
    subcategory: 'Shampoos',
    name: 'Tresemmé Intense Repair Shampoo',
    price: 399,
    originalPrice: 459,
    description: 'Salon-inspired strengthening shampoo infused with keratin protein and marula oil to gently repair heat- and chemically-stressed strands.',
    ingredients: 'Hydrolyzed Keratin, Marula Oil, Panthenol, Biotin',
    benefits: ['Smooths rough cuticles and tames frizz', 'Fortifies fragile, brittle lengths', 'Salon-soft slip for easier detangling'],
    howToUse: 'Work through wet hair from roots to ends, rinse thoroughly, and follow with conditioner.',
    variants: ['185 ml', '340 ml', '580 ml'],
    concerns: ['damaged', 'frizzy', 'dry'],
  },
  {
    key: 'hc-sh-ogx-argan',
    brand: 'OGX',
    origin: 'USA',
    categoryId: 3,
    subcategory: 'Shampoos',
    name: 'OGX Argan Oil of Morocco Shampoo',
    price: 799,
    originalPrice: 899,
    description: 'Sulfate-free renewing shampoo infused with cold-pressed Moroccan argan oil to restore silky strength, luster, and bounce to dry locks.',
    ingredients: 'Argania Spinosa (Argan) Kernel Oil, Silk Amino Acids, Vitamin E',
    benefits: ['Deeply nourishes dry, lackluster hair', 'Helps shield hair against heat styling', 'Sulfate-free gentle lather safe for color'],
    howToUse: 'Apply generously to wet hair, massage into a rich lather, then rinse completely.',
    variants: ['185 ml', '385 ml', '577 ml'],
    concerns: ['dry', 'frizzy', 'shine'],
    isBestseller: true,
  },
  {
    key: 'hc-sh-mamaearth-onion',
    brand: 'Mamaearth',
    origin: 'India',
    categoryId: 3,
    subcategory: 'Shampoos',
    name: 'Mamaearth Onion Shampoo',
    price: 349,
    originalPrice: 399,
    description: 'Natural strengthening shampoo powered by onion seed extract and plant keratin to gently reduce hair fall and boost healthy shine.',
    ingredients: 'Onion Seed Oil, Plant Keratin, Almond Oil, D-Panthenol',
    benefits: ['Helps reduce breakage and hair fall', 'Gently cleanses without harsh sulfates', 'Softens and smooths dry strands'],
    howToUse: 'Massage gently into wet scalp and hair, then rinse well with water.',
    variants: ['250 ml', '400 ml', '650 ml'],
    concerns: ['hair fall', 'dry', 'damaged'],
    isTrending: true,
  },
  {
    key: 'hc-sh-minimalist-antihairfall',
    brand: 'Minimalist',
    origin: 'India',
    categoryId: 3,
    subcategory: 'Shampoos',
    name: 'Minimalist Anti Hair Fall Shampoo',
    price: 499,
    originalPrice: 549,
    description: 'Science-backed sulfate-free shampoo formulated with Maleic Bond Repair complex, peptides, and amino acids to reinforce thinning, fragile roots.',
    ingredients: 'Maleic Acid, Bio-Peptides, Amino Acid Complex, Betaine, Panthenol',
    benefits: ['Strengthens brittle strands at the core', 'Mild non-stripping scalp cleanse', 'Leaves hair fuller, softer, and bouncy'],
    howToUse: 'Apply to wet scalp, massage gently for 1–2 minutes, and rinse thoroughly.',
    variants: ['200 ml', '350 ml'],
    concerns: ['hair fall', 'fine', 'damaged'],
    isTrending: true,
  },
  {
    key: 'hc-sh-olaplex-bond',
    brand: 'Olaplex',
    origin: 'USA',
    categoryId: 3,
    subcategory: 'Shampoos',
    name: 'Olaplex Bond Maintenance Shampoo',
    price: 2950,
    originalPrice: 3250,
    description: 'Concentrated reparative luxury shampoo featuring patented bond-building chemistry to repair broken disulfide bonds and add mirror shine.',
    ingredients: 'Bis-Aminopropyl Diglycol Dimaleate, Coconut-Derived Surfactants, Acai Extract',
    benefits: ['Rebuilds damaged, bleached, or brittle hair', 'Dramatically reduces frizz and split ends', 'Safe for all hair types and color-treated locks'],
    howToUse: 'Emulsify a small coin-sized drop in hands, massage onto wet scalp and lengths, and rinse well.',
    variants: ['100 ml', '250 ml', '500 ml'],
    concerns: ['damaged', 'frizzy', 'shine'],
    isBestseller: true,
    isTrending: true,
  },
  {
    key: 'hc-sh-plum-peptide-coconut',
    brand: 'Plum',
    origin: 'India',
    categoryId: 3,
    subcategory: 'Shampoos',
    name: 'Plum Peptide and Coconut Milk Shampoo',
    price: 399,
    originalPrice: 449,
    description: 'Creamy vegan strengthening shampoo blending silk-mimicking plant peptides with rich coconut milk to nourish dull, brittle strands.',
    ingredients: 'Pea & Rice Peptides, Coconut Milk Extract, Argan Oil, Vitamin B5',
    benefits: ['Boosts visible shine and smooth softness', 'Sulfate-free and gentle on dry scalps', 'Reduces breakage over regular washes'],
    howToUse: 'Massage gently into wet hair and scalp, rinse clean, and follow with conditioner.',
    variants: ['250 ml', '400 ml'],
    concerns: ['dry', 'damaged', 'shine'],
  },
  {
    key: 'hc-sh-wishcare-rice',
    brand: 'WishCare',
    origin: 'India',
    categoryId: 3,
    subcategory: 'Shampoos',
    name: 'WishCare Rice Water Shampoo',
    price: 449,
    originalPrice: 499,
    description: 'Nourishing fermented rice water shampoo fortified with biotin, keratin, and niacinamide to cleanse softly and revive smooth, strong hair.',
    ingredients: 'Fermented Rice Water, Biotin, Hydrolyzed Keratin, Niacinamide',
    benefits: ['Supports stronger, shinier lengths', 'Controls frizz without weighing down roots', 'Zero sulfates, parabens, or silicones'],
    howToUse: 'Apply onto wet scalp and hair, lather gently, leave for 1 minute, and rinse thoroughly.',
    variants: ['200 ml', '300 ml', '500 ml'],
    concerns: ['hair fall', 'frizzy', 'shine'],
    isTrending: true,
  },

  // Conditioners (8)
  {
    key: 'hc-cd-loreal-dream-length',
    brand: "L'Oréal Paris",
    origin: 'France / India',
    categoryId: 3,
    subcategory: 'Conditioners',
    name: "L'Oréal Paris Dream Length Detangling Conditioner",
    price: 399,
    originalPrice: 449,
    description: 'Rich silky detangling conditioner powered by vegetal keratin and castor oil to instantly melt knots and protect long hair from breakage.',
    ingredients: 'Vegetal Keratin, Castor Oil, Vitamins B3 & B5',
    benefits: ['Instantly detangles stubborn knots smoothly', 'Reduces hair breakage while brushing', 'Seals split ends for glossy length'],
    howToUse: 'Apply from mid-lengths to ends after shampooing, leave for 1–2 minutes, and rinse.',
    variants: ['180 ml', '340 ml', '650 ml'],
    concerns: ['damaged', 'frizzy', 'dry'],
    isBestseller: true,
  },
  {
    key: 'hc-cd-dove-intense-repair',
    brand: 'Dove',
    origin: 'Global',
    categoryId: 3,
    subcategory: 'Conditioners',
    name: 'Dove Intense Repair Conditioner',
    price: 299,
    originalPrice: 349,
    description: 'Deeply nourishing restorative conditioner infused with Keratin Repair Actives to repair visible signs of damage and lock in smoothness.',
    ingredients: 'Keratin Repair Actives, Glycerin, Conditioning Lipids',
    benefits: ['Instant silky slip on dry, damaged strands', 'Helps prevent future styling breakage', 'Leaves hair touchably soft and manageable'],
    howToUse: 'Smooth over wet lengths after shampooing, wait 1–2 minutes, and rinse cleanly.',
    variants: ['180 ml', '340 ml'],
    concerns: ['damaged', 'dry', 'frizzy'],
  },
  {
    key: 'hc-cd-tresemme-keratin',
    brand: 'Tresemmé',
    origin: 'USA / Global',
    categoryId: 3,
    subcategory: 'Conditioners',
    name: 'Tresemmé Keratin Smooth Conditioner',
    price: 349,
    originalPrice: 399,
    description: 'Frizz-controlling smoothing conditioner formulated with lower-sulfate care, keratin, and argan oil for sleek salon shine.',
    ingredients: 'Hydrolyzed Keratin, Argan Oil, Smoothing Silicones',
    benefits: ['Controls frizz and flyaways for up to 72 hours', 'Adds sleek mirror-like smoothness', 'Makes blow-drying faster and easier'],
    howToUse: 'Apply generously from mid-lengths to tips, comb through gently, leave 2 minutes, and rinse.',
    variants: ['190 ml', '335 ml', '580 ml'],
    concerns: ['frizzy', 'shine', 'dry'],
    isBestseller: true,
  },
  {
    key: 'hc-cd-ogx-argan',
    brand: 'OGX',
    origin: 'USA',
    categoryId: 3,
    subcategory: 'Conditioners',
    name: 'OGX Argan Oil of Morocco Conditioner',
    price: 799,
    originalPrice: 899,
    description: 'Ultra-creamy renewing conditioner rich in cold-pressed Moroccan argan oil to restore softness, moisture, and brilliant shine.',
    ingredients: 'Argania Spinosa Kernel Oil, Vitamin E, Silk Proteins',
    benefits: ['Revives parched, coarse, or frizzy lengths', 'Helps defend against daily heat damage', 'Sulfate-free color-friendly care'],
    howToUse: 'Apply generously to clean wet hair, leave 3–5 minutes, and rinse well.',
    variants: ['185 ml', '385 ml'],
    concerns: ['dry', 'frizzy', 'shine'],
  },
  {
    key: 'hc-cd-redken-all-soft',
    brand: 'Redken',
    origin: 'USA',
    categoryId: 3,
    subcategory: 'Conditioners',
    name: 'Redken All Soft Conditioner',
    price: 2290,
    originalPrice: 2550,
    description: 'Salon-favorite moisturizing conditioner powered by Redken Moisture Complex and argan oil for 15x more softness and supple shine.',
    ingredients: 'Argan Oil, Moisture Complex, Amino Acids, Panthenol',
    benefits: ['Transforms dry, brittle hair into velvet silk', 'Detangles effortlessly while restoring elasticity', 'Long-lasting frizz discipline without heaviness'],
    howToUse: 'After shampooing, distribute evenly through damp lengths and rinse thoroughly.',
    variants: ['250 ml', '300 ml', '500 ml'],
    concerns: ['dry', 'damaged', 'frizzy'],
    isTrending: true,
    isBestseller: true,
  },
  {
    key: 'hc-cd-mamaearth-onion',
    brand: 'Mamaearth',
    origin: 'India',
    categoryId: 3,
    subcategory: 'Conditioners',
    name: 'Mamaearth Onion Conditioner',
    price: 349,
    originalPrice: 399,
    description: 'Botanical nourishing conditioner combining onion seed extract, coconut oil, and almond oil to soften dry strands and reduce breakage.',
    ingredients: 'Onion Seed Extract, Coconut Oil, Sweet Almond Oil, Plant Keratin',
    benefits: ['Smooths rough cuticles and reduces tangles', 'Adds natural bounce and soft sheen', 'Free from harsh parabens and mineral oil'],
    howToUse: 'Apply from mid-shaft to tips after washing, wait 2 minutes, and rinse well.',
    variants: ['250 ml', '400 ml'],
    concerns: ['hair fall', 'dry', 'frizzy'],
  },
  {
    key: 'hc-cd-wishcare-rice',
    brand: 'WishCare',
    origin: 'India',
    categoryId: 3,
    subcategory: 'Conditioners',
    name: 'WishCare Rice Water Conditioner',
    price: 449,
    originalPrice: 499,
    description: 'Lightweight smoothing conditioner enriched with fermented rice water, plant keratin, and shea butter to hydrate without flat roots.',
    ingredients: 'Fermented Rice Water, Hydrolyzed Keratin, Shea Butter, Vitamin B5',
    benefits: ['Leaves hair glassy, airy, and frizz-free', 'Boosts slip for gentle detangling', 'Safe for weekly or everyday washing'],
    howToUse: 'Smooth onto clean damp lengths, let sit 2–3 minutes, and rinse completely.',
    variants: ['200 ml', '300 ml'],
    concerns: ['frizzy', 'shine', 'hair fall'],
  },
  {
    key: 'hc-cd-wow-acv',
    brand: 'WOW Skin Science',
    origin: 'India',
    categoryId: 3,
    subcategory: 'Conditioners',
    name: 'WOW Skin Science Apple Cider Vinegar Conditioner',
    price: 399,
    originalPrice: 499,
    description: 'Clarifying-yet-nourishing conditioner with organic Himalayan apple cider vinegar, sweet almond oil, and argan oil to seal cuticles for glossy shine.',
    ingredients: 'Organic Apple Cider Vinegar, Sweet Almond Oil, Argan Oil, Vitamin B5',
    benefits: ['Smooths raised cuticles to boost luminous shine', 'Balances scalp pH and lifts dull buildup', 'Paraben- and silicone-free botanical blend'],
    howToUse: 'Apply evenly along wet hair lengths after shampooing, wait 2 minutes, and rinse well.',
    variants: ['300 ml', '500 ml'],
    concerns: ['shine', 'frizzy', 'dry'],
  },

  // Hair Masks (7)
  {
    key: 'hc-mk-olaplex-no8',
    brand: 'Olaplex',
    origin: 'USA',
    categoryId: 3,
    subcategory: 'Hair masks',
    name: 'Olaplex No. 8 Bond Intense Moisture Mask',
    price: 2950,
    originalPrice: 3290,
    description: 'Concentrated 4-in-1 reparative mask formulated with patented bond-building technology to deliver intense shine, smoothness, body, and moisture.',
    ingredients: 'Bis-Aminopropyl Diglycol Dimaleate, Avocado Oil, Rice Bran Oil, Hyaluronic Acid',
    benefits: ['Deeply repairs damaged bonds inside the strand', 'Adds weightless fullness and luminous shine', 'Ultra-concentrated pump lasts dozens of treatments'],
    howToUse: 'Apply to clean damp hair from mid-lengths to ends, leave for 10 minutes, and rinse thoroughly.',
    variants: ['100 ml', '200 ml'],
    concerns: ['damaged', 'dry', 'shine'],
    isBestseller: true,
    isTrending: true,
  },
  {
    key: 'hc-mk-kerastase-masquintense',
    brand: 'Kérastase',
    origin: 'France',
    categoryId: 3,
    subcategory: 'Hair masks',
    name: 'Kérastase Nutritive Masquintense Hair Mask',
    price: 4250,
    originalPrice: 4650,
    description: 'Iconic Parisian ultra-concentrated nutritive hair mask enriched with plant-based proteins and niacinamide to deeply revive severely dry hair.',
    ingredients: 'Plant-Based Proteins, Niacinamide, Lipids, Irisome Complex',
    benefits: ['Instant velvet softness for parched lengths', 'Strengthens fiber structure against breakage', 'Signature luxury salon finish and scent'],
    howToUse: 'Smooth onto washed, towel-dried hair, leave on for 5–10 minutes, emulsify, and rinse well.',
    variants: ['200 ml', '500 ml'],
    concerns: ['dry', 'damaged', 'frizzy'],
    isTrending: true,
  },
  {
    key: 'hc-mk-loreal-total-repair-5',
    brand: "L'Oréal Paris",
    origin: 'France / India',
    categoryId: 3,
    subcategory: 'Hair masks',
    name: "L'Oréal Paris Total Repair 5 Damage Erasing Balm",
    price: 499,
    originalPrice: 575,
    description: 'Intensive creamy repair balm powered by pro-keratin and ceramides to target dryness, roughness, dullness, breakage, and split ends.',
    ingredients: 'Pro-Keratin, Ceramides, Conditioning Botanical Lipids',
    benefits: ['Visibly smooths rough, damaged fibers', 'Rich buttery balm rinses out silky', 'Affordable weekly salon-style deep mask'],
    howToUse: 'Massage generously through damp lengths, wait 5 minutes, and rinse clean.',
    variants: ['200 ml', '300 ml'],
    concerns: ['damaged', 'dry', 'frizzy'],
    isBestseller: true,
  },
  {
    key: 'hc-mk-dove-intense-repair',
    brand: 'Dove',
    origin: 'Global',
    categoryId: 3,
    subcategory: 'Hair masks',
    name: 'Dove Intense Repair Hair Mask',
    price: 399,
    originalPrice: 499,
    description: 'Weekly restorative conditioning mask crafted with keratin repair actives and rich moisture creams to revive brittle, heat-styled strands.',
    ingredients: 'Keratin Repair Actives, Glycerin, Nutritive Lipids',
    benefits: ['Deeply conditions parched ends in 3 minutes', 'Leaves strands soft, bouncy, and easier to comb', 'Helps shield against daily brushing damage'],
    howToUse: 'Apply generously from mid-lengths to tips once weekly, leave 3–5 minutes, and rinse.',
    variants: ['150 g', '300 g'],
    concerns: ['damaged', 'dry', 'frizzy'],
  },
  {
    key: 'hc-mk-pureology-superfood',
    brand: 'Pureology',
    origin: 'USA',
    categoryId: 3,
    subcategory: 'Hair masks',
    name: 'Pureology Hydrate Superfood Treatment Mask',
    price: 3450,
    originalPrice: 3850,
    description: '100% vegan creamy avocado and coconut oil deep treatment mask engineered to drench dry, color-treated hair with lasting softness.',
    ingredients: 'Avocado Oil, Coconut Oil, Antifade Complex, Vitamin E',
    benefits: ['Deep botanical hydration without weighing hair down', 'Protects hair color vibrancy', 'Luxurious spa-like aromatherapy finish'],
    howToUse: 'Apply to damp shampooed hair, leave on 5 minutes, and rinse completely.',
    variants: ['200 ml', '350 ml'],
    concerns: ['dry', 'shine', 'damaged'],
  },
  {
    key: 'hc-mk-wishcare-rice',
    brand: 'WishCare',
    origin: 'India',
    categoryId: 3,
    subcategory: 'Hair masks',
    name: 'WishCare Rice Water Hair Mask',
    price: 549,
    originalPrice: 649,
    description: 'Smoothness-boosting hair mask infused with fermented rice water, olive oil, and coconut cream to restore glassy luster and strength.',
    ingredients: 'Fermented Rice Water, Olive Oil, Coconut Cream, Hydrolyzed Keratin',
    benefits: ['Tames unruly frizz and flyaways deeply', 'Restores silky softness and natural shine', 'Free from silicones and sulfates'],
    howToUse: 'Apply evenly across clean damp hair, leave for 10–15 minutes, then rinse thoroughly.',
    variants: ['200 g', '300 g'],
    concerns: ['frizzy', 'shine', 'dry'],
  },
  {
    key: 'hc-mk-plum-avocado',
    brand: 'Plum',
    origin: 'India',
    categoryId: 3,
    subcategory: 'Hair masks',
    name: 'Plum Avocado Nourishing Hair Mask',
    price: 499,
    originalPrice: 575,
    description: 'Rich silicone-free deep conditioning mask formulated with cold-pressed avocado oil, shea butter, and argan oil for ultra-smooth, frizz-free hair.',
    ingredients: 'Avocado Oil, Shea Butter, Argan Oil, Plant Keratin',
    benefits: ['Intensely softens dry, frizzy, and curly textures', 'Locks in bounce without greasy buildup', '100% vegan clean formulation'],
    howToUse: 'Apply from mid-lengths to ends once weekly, leave for 15–20 minutes, and rinse well.',
    variants: ['150 g', '250 g'],
    concerns: ['dry', 'curly', 'frizzy'],
  },

  // Hair Oils (5 — NO Parachute!)
  {
    key: 'hc-oil-mamaearth-onion',
    brand: 'Mamaearth',
    origin: 'India',
    categoryId: 3,
    subcategory: 'Hair oils',
    name: 'Mamaearth Onion Hair Oil',
    price: 399,
    originalPrice: 449,
    description: 'Non-sticky nourishing hair oil blending onion seed oil, Redensyl, almond oil, and castor oil to strengthen roots and visibly reduce hair fall.',
    ingredients: 'Onion Seed Oil, Redensyl, Sweet Almond Oil, Castor Oil, Bhringraj',
    benefits: ['Supports stronger roots and reduced shedding', 'Adds lustrous everyday sheen', 'Light non-greasy texture washes off easily'],
    howToUse: 'Massage gently into scalp and lengths, leave for at least 1–2 hours or overnight, then shampoo.',
    variants: ['100 ml', '150 ml', '250 ml'],
    concerns: ['hair fall', 'dry', 'shine'],
    isBestseller: true,
  },
  {
    key: 'hc-oil-wow-onion',
    brand: 'WOW Skin Science',
    origin: 'India',
    categoryId: 3,
    subcategory: 'Hair oils',
    name: 'WOW Skin Science Onion Black Seed Hair Oil',
    price: 449,
    originalPrice: 599,
    description: 'Cold-pressed botanical elixir combining onion black seed oil, sweet almond, castor, jojoba, and olive oils for glossy, resilient hair.',
    ingredients: 'Onion Black Seed Oil, Almond Oil, Castor Oil, Jojoba Oil, Olive Oil',
    benefits: ['Conditions dry, dull scalps and rough ends', 'Smooths frizz and restores natural shine', 'Mineral-oil and silicone-free formula'],
    howToUse: 'Part hair and apply evenly to scalp and lengths. Leave 1 hour before washing with mild shampoo.',
    variants: ['100 ml', '200 ml'],
    concerns: ['hair fall', 'dry', 'frizzy'],
  },
  {
    key: 'hc-oil-soulflower-rosemary',
    brand: 'Soulflower',
    origin: 'India',
    categoryId: 3,
    subcategory: 'Hair oils',
    name: 'Soulflower Rosemary Hair Oil',
    price: 399,
    originalPrice: 450,
    description: 'Aromatic scalp-invigorating hair oil formulated with pure rosemary, lavender, castor, and jojoba oils to support thicker, healthier-looking hair.',
    ingredients: 'Rosemary Essential Oil, Lavender Oil, Castor Oil, Jojoba Oil, Olive Oil',
    benefits: ['Stimulates scalp circulation naturally', 'Nourishes fragile roots and dry ends', 'Soothing herbal spa aroma'],
    howToUse: 'Massage 1–2 droppers onto scalp 2–3 times weekly, leave 1–2 hours, and shampoo out.',
    variants: ['60 ml', '100 ml', '200 ml'],
    concerns: ['hair fall', 'fine', 'dry'],
    isTrending: true,
    isBestseller: true,
  },
  {
    key: 'hc-oil-loreal-extraordinary',
    brand: "L'Oréal Paris",
    origin: 'France / India',
    categoryId: 3,
    subcategory: 'Hair oils',
    name: "L'Oréal Paris Extraordinary Oil Hair Oil",
    price: 599,
    originalPrice: 699,
    description: 'Luminous multi-use oil elixir infused with six precious flower extracts to deeply nourish, soften, and illuminate every hair type.',
    ingredients: 'Lotus, Chamomile, Flax, Tiare, Rose & Sunflower Flower Extracts',
    benefits: ['Weightless satin shine with zero greasiness', 'Protects against dryness and frizz', 'Works pre-wash, pre-styling, or as finisher'],
    howToUse: 'Warm 2–3 drops between palms and smooth over damp or dry lengths and ends.',
    variants: ['50 ml', '100 ml'],
    concerns: ['shine', 'frizzy', 'dry'],
    isBestseller: true,
  },
  {
    key: 'hc-oil-maxcare-coconut',
    brand: 'Max Care',
    origin: 'India',
    categoryId: 3,
    subcategory: 'Hair oils',
    name: 'Max Care 100% Pure Virgin Coconut Oil',
    price: 299,
    originalPrice: 349,
    description: 'Cold-pressed unrefined virgin coconut oil rich in medium-chain fatty acids and vitamin E to deeply condition hair, scalp, and dry skin.',
    ingredients: '100% Cold-Pressed Virgin Coconut Oil',
    benefits: ['Deeply penetrates strands to curb protein loss', 'Softens dry ends and calms flaky scalp', 'Single-ingredient unrefined purity'],
    howToUse: 'Massage gently into scalp and lengths before shampooing or use a tiny drop on parched ends.',
    variants: ['100 ml', '250 ml', '500 ml'],
    concerns: ['dry', 'damaged', 'curly'],
  },

  // Hair Growth Serums (1)
  {
    key: 'hc-growth-ordinary-multipeptide',
    brand: 'The Ordinary',
    origin: 'Canada',
    categoryId: 3,
    subcategory: 'Hair growth serums',
    name: 'The Ordinary Multi-Peptide Serum for Hair Density',
    price: 1950,
    originalPrice: 2190,
    description: 'Concentrated leave-in scalp serum powered by Redensyl, Procapil, Capixyl, Baicapil, AnaGain, and caffeine to support thicker, denser, healthier-looking hair.',
    ingredients: 'Redensyl, Procapil, Capixyl, Baicapil, AnaGain, Caffeine 1%',
    benefits: ['Visibly improves hair fullness and scalp vitality', 'Ultra-light water-based formula leaves zero residue', 'Daily non-greasy overnight treatment'],
    howToUse: 'Apply a few drops directly onto a clean, dry scalp once daily, ideally at bedtime, and massage thoroughly. Do not rinse.',
    variants: ['30 ml', '60 ml'],
    concerns: ['hair fall', 'fine', 'dry'],
    isBestseller: true,
    isTrending: true,
  },

  // Hair Serums & Styling (2 — heat protection & length care)
  {
    key: 'hc-style-loreal-extraordinary-serum',
    brand: "L'Oréal Paris",
    origin: 'France / India',
    categoryId: 3,
    subcategory: 'Hair serums & styling',
    name: "L'Oréal Paris Extraordinary Oil Serum",
    price: 549,
    originalPrice: 649,
    description: 'Iconic anti-frizz glass-shine hair serum crafted with 6 flower oils delivering luminous silkiness and heat protection up to 230°C.',
    ingredients: 'Six Rare Flower Oils, UV Filters, Lightweight Smoothing Silicones',
    benefits: ['Shields lengths from heat styling up to 230°C', 'Instant mirror shine and frizz control', 'Protects against humidity without weighing hair down'],
    howToUse: 'Smooth 2–3 drops onto damp hair before blow-drying or straightening, or touch over dry ends for glossy shine.',
    variants: ['30 ml', '100 ml'],
    concerns: ['heat protection', 'frizzy', 'shine'],
    isBestseller: true,
    isTrending: true,
  },
  {
    key: 'hc-style-loreal-dream-lengths',
    brand: "L'Oréal Paris",
    origin: 'France / India',
    categoryId: 3,
    subcategory: 'Hair serums & styling',
    name: "L'Oréal Paris Dream Lengths Heat Protection Serum",
    price: 499,
    originalPrice: 575,
    description: 'Length-saving heat-protective leave-in serum infused with vegetal keratin and vitamins to guard long hair up to 180°C and seal split ends.',
    ingredients: 'Vegetal Keratin, Castor Oil, Vitamins B3 & B5, Thermal Shield Polymers',
    benefits: ['Protects long lengths from straighteners and curlers', 'Seals split ends and prevents frizzy flyaways', 'Silky lightweight finish keeps hair bouncy'],
    howToUse: 'Work 1–2 pumps evenly along damp lengths and ends before heat styling. Do not rinse.',
    variants: ['50 ml', '100 ml', '200 ml'],
    concerns: ['heat protection', 'damaged', 'frizzy'],
    isTrending: true,
  },
];

export function applyCuratedCatalogOverhaul(db: HerSpaceDB, now: string): boolean {
  let changed = false;

  const brandBySlug = new Map<string, Brand>();
  for (const b of db.brands) {
    brandBySlug.set(slugify(b.name), b);
    brandBySlug.set(b.slug, b);
  }

  let nextBrandId = Math.max(900, ...db.brands.map((b) => b.id)) + 1;
  let nextProductId = Math.max(3000, ...db.products.map((p) => p.id)) + 1;

  const ensureBrand = (name: string, origin: string): Brand => {
    const sl = slugify(name);
    const existing = brandBySlug.get(sl);
    if (existing) return existing;
    const created: Brand = {
      id: nextBrandId++,
      name,
      slug: sl,
      origin,
      tagline: `${name} Official Beauty Edit`,
      description: `Authentic curated essentials by ${name}.`,
      isFeatured: true,
    };
    brandBySlug.set(sl, created);
    db.brands.push(created);
    changed = true;
    return created;
  };

  const makeProductFromSpec = (spec: CuratedSpec): Product => {
    const b = ensureBrand(spec.brand, spec.origin);
    const id = nextProductId++;
    const sl = `${slugify(spec.name)}-${id}`;
    return {
      id,
      sku: `HS-CUR-${spec.key.toUpperCase()}`,
      name: spec.name,
      slug: sl,
      brandId: b.id,
      categoryId: spec.categoryId,
      subcategory: spec.subcategory,
      price: spec.price,
      originalPrice: spec.originalPrice,
      description: spec.description,
      ingredients: spec.ingredients,
      benefits: spec.benefits,
      howToUse: spec.howToUse,
      variants: spec.variants,
      skinTypes: spec.categoryId === 1 ? ['all', 'normal', 'combination', 'dry', 'oily', 'sensitive'] : [],
      hairTypes: spec.categoryId === 3 ? ['all', 'dry', 'frizzy', 'damaged', 'normal', 'fine'] : [],
      occasions: ['everyday', 'morning', 'nighttime'],
      tags: [spec.subcategory.toLowerCase(), spec.brand.toLowerCase(), ...spec.concerns],
      images: [`/assets/studio-products/${sl}.jpg`],
      imageStatus: 'VERIFIED',
      customImage: false,
      imageSearchUrl: makeImageSearchUrl(spec.brand, spec.name),
      spfRating: spec.spfRating,
      stockQuantity: 42,
      lowStockThreshold: 6,
      ratingAvg: 4.7,
      reviewCount: 48,
      isTrending: Boolean(spec.isTrending),
      isBestseller: Boolean(spec.isBestseller),
      isNewArrival: true,
      isAiRecommended: true,
      isActive: true,
      createdAt: now,
    };
  };

  const findExistingMatch = (spec: CuratedSpec, pool: Product[]): Product | undefined => {
    const candidateNames = new Set(
      [spec.name, ...(spec.matchNames || [])].map((n) => slugify(n)),
    );
    return (
      pool.find((p) => p.sku === `HS-CUR-${spec.key.toUpperCase()}`) ||
      pool.find((p) => candidateNames.has(slugify(p.name)))
    );
  };

  const removedIds = new Set<number>();
  const isAdminProduct = (p: Product) => p.sku.startsWith('HS-ADM-');

  // Helper to replace an entire subcategory with exact specs (reusing matching records where possible)
  const syncExactSubcategory = (categoryId: 1 | 3, subcategory: string, specs: CuratedSpec[], preserveCustomExtras = false) => {
    const pool = db.products.filter((p) => p.categoryId === categoryId && p.subcategory === subcategory && !isAdminProduct(p));
    const keepIds = new Set<number>();

    for (const spec of specs) {
      const existing = findExistingMatch(spec, pool);
      if (existing) {
        keepIds.add(existing.id);
        const b = ensureBrand(spec.brand, spec.origin);
        if (existing.name !== spec.name) {
          existing.name = spec.name;
          changed = true;
        }
        if (existing.brandId !== b.id) {
          existing.brandId = b.id;
          changed = true;
        }
        if (existing.subcategory !== spec.subcategory) {
          existing.subcategory = spec.subcategory;
          changed = true;
        }
        if (existing.spfRating !== spec.spfRating && spec.spfRating) {
          existing.spfRating = spec.spfRating;
          changed = true;
        }
        if (JSON.stringify(existing.variants) !== JSON.stringify(spec.variants)) {
          existing.variants = [...spec.variants];
          changed = true;
        }
        existing.isActive = true;
      } else {
        const created = makeProductFromSpec(spec);
        db.products.push(created);
        keepIds.add(created.id);
        changed = true;
      }
    }

    for (const prod of pool) {
      if (keepIds.has(prod.id)) continue;
      if (preserveCustomExtras && prod.customImage) continue;
      removedIds.add(prod.id);
    }
  };

  // 1. COSRX Snail Mucin: keep ONLY ONE copy and place it in Serums as "COSRX Snail 96 Mucin Serum"
  const cosrxCopies = db.products.filter(
    (p) =>
      p.categoryId === 1 &&
      !isAdminProduct(p) &&
      (p.name.toLowerCase().includes('snail 96 mucin') || p.name.toLowerCase().includes('snail mucin')),
  );
  if (cosrxCopies.length > 0) {
    // Prefer custom image copy (#212 originally)
    const primary = cosrxCopies.find((p) => p.customImage && p.images[0]?.includes('e47bfbcb')) || cosrxCopies.find((p) => p.customImage) || cosrxCopies[0];
    if (primary.name !== 'COSRX Snail 96 Mucin Serum' || primary.subcategory !== 'Serums') {
      primary.name = 'COSRX Snail 96 Mucin Serum';
      primary.subcategory = 'Serums';
      primary.isActive = true;
      changed = true;
    }
    for (const dup of cosrxCopies) {
      if (dup.id !== primary.id) removedIds.add(dup.id);
    }
  }

  // 2. Remove legacy Essences, Cleansing balms, and Acne-care products from Skincare tabs
  //    (so All Skincare only shows the clean curated tabs and no duplicate items leak in)
  for (const prod of db.products) {
    if (prod.categoryId !== 1 || isAdminProduct(prod)) continue;
    if (prod.subcategory === 'Essences' || prod.subcategory === 'Cleansing balms' || prod.subcategory === 'Acne-care products') {
      removedIds.add(prod.id);
    }
  }

  // 3. Toners: EXACTLY the 10 requested toners
  syncExactSubcategory(1, 'Toners', CURATED_TONERS, false);

  // 4. Serums: keep COSRX Snail 96 Mucin Serum + existing custom-image serums + ensure all 12 requested serums
  const serumPool = db.products.filter((p) => p.categoryId === 1 && p.subcategory === 'Serums' && !isAdminProduct(p) && !removedIds.has(p.id));
  const keptSerumIds = new Set<number>();
  for (const spec of CURATED_SERUMS_ENSURE) {
    const existing = findExistingMatch(spec, serumPool);
    if (existing) {
      keptSerumIds.add(existing.id);
      const b = ensureBrand(spec.brand, spec.origin);
      if (existing.name !== spec.name) {
        existing.name = spec.name;
        changed = true;
      }
      if (existing.brandId !== b.id) {
        existing.brandId = b.id;
        changed = true;
      }
      if (JSON.stringify(existing.variants) !== JSON.stringify(spec.variants)) {
        existing.variants = [...spec.variants];
        changed = true;
      }
    } else {
      const created = makeProductFromSpec(spec);
      db.products.push(created);
      keptSerumIds.add(created.id);
      changed = true;
    }
  }

  // 5. Moisturizers: remove those WITHOUT custom uploaded image, keep only 1 Cetaphil cream, add the 7 requested
  const moisPool = db.products.filter((p) => p.categoryId === 1 && p.subcategory === 'Moisturizers' && !isAdminProduct(p));
  const cetaphilMois = moisPool.filter((p) => p.name.toLowerCase().includes('cetaphil'));
  if (cetaphilMois.length > 1) {
    const keepCetaphil = cetaphilMois.find((p) => p.name.toLowerCase().includes('moisturising cream')) || cetaphilMois[0];
    for (const c of cetaphilMois) {
      if (c.id !== keepCetaphil.id) removedIds.add(c.id);
    }
  }
  syncExactSubcategory(1, 'Moisturizers', CURATED_MOISTURIZERS_ADD, true);

  // 6. Sunscreens: remove those WITHOUT custom uploaded image, keep all custom-image sunscreens, add the 4 requested
  syncExactSubcategory(1, 'Sunscreens', CURATED_SUNSCREENS_ADD, true);

  // 7. Face masks: remove Water Sleeping Mask duplicate & keep EXACTLY the 5 requested face masks
  syncExactSubcategory(1, 'Face masks', CURATED_FACE_MASKS, false);

  // 8. Exfoliators ('Exfoliants'): keep Paula's Choice 2% BHA (custom image), remove Ordinary Glycolic (lives in Toners), add 4 requested
  syncExactSubcategory(1, 'Exfoliants', CURATED_EXFOLIATORS_ADD, true);

  // 9. Eye creams ('Under-eye creams'): keep custom-image eye creams + ensure the 5 requested
  syncExactSubcategory(1, 'Under-eye creams', CURATED_EYE_CREAMS_ENSURE, true);

  // 10. Lip care: keep ONLY ONE Laneige Lip Sleeping Mask — Berry + add the 6 requested
  const lipPool = db.products.filter((p) => p.categoryId === 1 && p.subcategory === 'Lip care' && !isAdminProduct(p));
  const laneigeLips = lipPool.filter((p) => p.name.toLowerCase().includes('laneige'));
  const keepLaneigeLip = laneigeLips.find((p) => p.name.includes('— Berry')) || laneigeLips[0];
  for (const l of laneigeLips) {
    if (keepLaneigeLip && l.id !== keepLaneigeLip.id) removedIds.add(l.id);
  }
  syncExactSubcategory(1, 'Lip care', CURATED_LIP_CARE_ADD, true);

  // 11. Haircare (categoryId === 3): REMOVE ALL legacy haircare products and populate ONLY the exact requested list
  const oldHaircare = db.products.filter((p) => p.categoryId === 3 && !isAdminProduct(p));
  const keptHairIds = new Set<number>();
  for (const spec of CURATED_HAIRCARE) {
    const existing = findExistingMatch(spec, oldHaircare);
    if (existing) {
      keptHairIds.add(existing.id);
      const b = ensureBrand(spec.brand, spec.origin);
      if (
        existing.name !== spec.name ||
        existing.subcategory !== spec.subcategory ||
        existing.brandId !== b.id ||
        existing.price !== spec.price ||
        JSON.stringify(existing.variants) !== JSON.stringify(spec.variants)
      ) {
        existing.name = spec.name;
        existing.subcategory = spec.subcategory;
        existing.brandId = b.id;
        existing.price = spec.price;
        existing.originalPrice = spec.originalPrice;
        existing.description = spec.description;
        existing.ingredients = spec.ingredients;
        existing.benefits = spec.benefits;
        existing.howToUse = spec.howToUse;
        existing.variants = [...spec.variants];
        existing.isTrending = Boolean(spec.isTrending);
        existing.isBestseller = Boolean(spec.isBestseller);
        existing.isActive = true;
        changed = true;
      }
    } else {
      const created = makeProductFromSpec(spec);
      db.products.push(created);
      keptHairIds.add(created.id);
      changed = true;
    }
  }
  for (const hp of oldHaircare) {
    if (!keptHairIds.has(hp.id)) removedIds.add(hp.id);
  }

  // Apply deletions and purge orphaned cart/wishlist/review rows
  if (removedIds.size > 0) {
    db.products = db.products.filter((p) => !removedIds.has(p.id));
    db.reviews = db.reviews.filter((r) => !removedIds.has(r.productId));
    db.cartItems = db.cartItems.filter((c) => !removedIds.has(c.productId));
    db.wishlist = db.wishlist.filter((w) => !removedIds.has(w.productId));
    changed = true;
  }

  return changed;
}
