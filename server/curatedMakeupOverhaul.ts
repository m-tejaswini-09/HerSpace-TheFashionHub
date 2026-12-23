import type {
  Brand,
  HerSpaceDB,
  LipstickShade,
  Product,
  ProductOptionDefinition,
  ProductVariant,
} from './types';
import { applyExtendedMakeupOverhaul } from './curatedMakeupExtended';

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function nextNumericId(items: { id: number }[]): number {
  return items.length === 0 ? 1 : Math.max(...items.map((x) => x.id)) + 1;
}

function ensureBrand(db: HerSpaceDB, name: string, origin: string, tagline: string): Brand {
  const slug = slugify(name);
  const existing = db.brands.find(
    (b) => b.slug === slug || b.name.toLowerCase() === name.toLowerCase(),
  );
  if (existing) return existing;
  const created: Brand = {
    id: nextNumericId(db.brands),
    name,
    slug,
    origin,
    tagline,
    description: `${name} curated beauty essentials available at HerSpace.`,
    isFeatured: true,
  };
  db.brands.push(created);
  return created;
}

interface ShadeSpec {
  code: string;
  label: string;
  hex: string;
  undertone: 'Cool' | 'Warm' | 'Neutral';
  finish: 'Matte' | 'Satin' | 'Creamy' | 'Glossy';
  stock: number;
}

const PRIMER_SPECS = [
  {
    sku: 'HS-PRM-ELF-01',
    brandName: 'e.l.f. Cosmetics',
    origin: 'USA',
    tagline: 'Accessible vegan performance makeup',
    name: 'Power Grip Primer',
    price: 950,
    originalPrice: 1100,
    image: '/assets/aistudio/b8a927caea4ddde36640b670568e8a52_eb665465.jpg',
    description:
      'Hydrating, gel-based gripping primer formulated with hyaluronic acid that locks makeup in place for hours while leaving a fresh, dewy finish.',
    ingredients: 'Aqua, Butylene Glycol, Glycerin, Sodium Hyaluronate, Niacinamide, Peg-150 Distearate',
    benefits: ['All-day makeup grip', 'Hydrating gel texture', 'Dewy glass-skin finish'],
    howToUse: 'Pat evenly onto clean, moisturized skin and wait 30 seconds before foundation.',
    variants: ['15 ml', '24 ml'],
    variantPrices: { '15 ml': 650, '24 ml': 950 },
    variantMrps: { '15 ml': 750, '24 ml': 1100 },
    tags: ['primer', 'hydrating', 'gripping', 'dewy', 'elf'],
  },
  {
    sku: 'HS-PRM-SMB-02',
    brandName: 'Smashbox',
    origin: 'USA',
    tagline: 'Studio-tested complexion artistry',
    name: 'Photo Finish Smooth & Blur Primer',
    price: 3250,
    originalPrice: 3600,
    image: '/assets/aistudio/7c598992affc69f3075e14ee5629934f_a6ddeef8.jpg',
    description:
      'Iconic clear, silky smoothing and blurring gel primer that softens the look of pores and fine lines so foundation glides seamlessly.',
    ingredients: 'Cyclopentasiloxane, Dimethicone, Dimethicone Crosspolymer, Tocopheryl Acetate, Retinyl Palmitate',
    benefits: ['Instantly blurs pores & fine lines', 'Velvet-smooth canvas', 'Oil-free studio finish'],
    howToUse: 'Smooth a pea-sized layer over clean, moisturized skin focusing on textured areas.',
    variants: ['12 ml', '30 ml'],
    variantPrices: { '12 ml': 1550, '30 ml': 3250 },
    variantMrps: { '12 ml': 1750, '30 ml': 3600 },
    tags: ['primer', 'smoothing', 'blurring', 'pore-blur', 'smashbox'],
  },
  {
    sku: 'HS-PRM-MAY-03',
    brandName: 'Maybelline New York',
    origin: 'USA',
    tagline: 'Effortless city-proof makeup',
    name: 'Fit Me Matte + Poreless Primer',
    price: 549,
    originalPrice: 649,
    image: '/assets/aistudio/743512e7b95c24cb9362555c976ffe29_1a971e36.jpg',
    description:
      'Mattifying SPF 20 face primer infused with mattifying clay that controls shine for up to 16 hours and visibly minimizes pores.',
    ingredients: 'Aqua, Isododecane, Kaolin, Dimethicone, Glycerin, Alcohol Denat.',
    benefits: ['16H shine & oil control', 'Soft-focus matte finish', 'Helps makeup wear smoothly'],
    howToUse: 'Apply evenly across T-zone and cheeks prior to liquid or powder foundation.',
    variants: ['15 ml', '30 ml'],
    variantPrices: { '15 ml': 329, '30 ml': 549 },
    variantMrps: { '15 ml': 399, '30 ml': 649 },
    tags: ['primer', 'matte', 'poreless', 'oil-control', 'maybelline'],
  },
  {
    sku: 'HS-PRM-LAK-04',
    brandName: 'Lakmé',
    origin: 'India',
    tagline: 'Runway-inspired Indian beauty icon',
    name: 'Absolute Blur Perfect Makeup Primer',
    price: 699,
    originalPrice: 825,
    image: '/assets/aistudio/ef1cae2ed2988feebea8158f23e0281e_cd424b64.jpg',
    description:
      'Silky blur-effect makeup primer that instantly smooths uneven skin texture, brightens dullness, and creates a waterproof canvas.',
    ingredients: 'Dimethicone, Cyclopentasiloxane, Dimethicone Crosspolymer, Tocopherol, Phenoxyethanol',
    benefits: ['Soft blur-effect finish', 'Brightens and evens tone', 'Waterproof wear base'],
    howToUse: 'Dot onto forehead, cheeks, and chin; blend outward in gentle upward strokes.',
    variants: ['10 g', '30 g'],
    variantPrices: { '10 g': 299, '30 g': 699 },
    variantMrps: { '10 g': 350, '30 g': 825 },
    tags: ['primer', 'blur', 'smoothing', 'lakme'],
  },
  {
    sku: 'HS-PRM-MRS-05',
    brandName: 'MARS Cosmetics',
    origin: 'India',
    tagline: 'Playful high-performance makeup essentials',
    name: 'Pore Cure Primer',
    price: 299,
    originalPrice: 349,
    image: '/assets/aistudio/33f353853bfc080eecb79c9c3913863f_3597b1a3.jpg',
    description:
      'Lightweight, non-greasy pore-blurring primer that fills in enlarged pores, controls excess sebum, and gives a smooth soft-matte canvas.',
    ingredients: 'Dimethicone, Silica, Cyclopentasiloxane, Isododecane, Tocopheryl Acetate',
    benefits: ['Blurs enlarged pores', 'Lightweight soft-matte feel', 'Prevents makeup caking'],
    howToUse: 'Gently press over pores and oily zones before applying foundation or concealer.',
    variants: ['25 ml'],
    variantPrices: { '25 ml': 299 },
    variantMrps: { '25 ml': 349 },
    tags: ['primer', 'pore-blurring', 'matte', 'mars'],
  },
];

interface FoundationSpec {
  sku: string;
  brandName: string;
  origin: string;
  tagline: string;
  name: string;
  finish: 'Matte' | 'Satin' | 'Creamy' | 'Glossy';
  price: number;
  originalPrice: number;
  volumeNote: string;
  images: string[];
  description: string;
  ingredients: string;
  benefits: string[];
  howToUse: string;
  shades: ShadeSpec[];
}

const FOUNDATION_SPECS: FoundationSpec[] = [
  {
    sku: 'HS-FND-MAY-01',
    brandName: 'Maybelline New York',
    origin: 'USA',
    tagline: 'Effortless city-proof makeup',
    name: 'Fit Me Matte + Poreless Foundation',
    finish: 'Matte',
    price: 599,
    originalPrice: 699,
    volumeNote: '30 ml',
    images: [
      '/assets/aistudio/6bdd57617c29a40a96393022f19161e8_135f2369.jpg',
      '/assets/aistudio/7b79c018017a2c97b4e098ba10601eb5_2e5ccce2.jpg',
    ],
    description:
      'Iconic liquid matte foundation with micro-powders and SPF 22 that refines pores and controls shine for normal to oily skin.',
    ingredients: 'Aqua, Cyclohexasiloxane, Nylon-12, Isododecane, Alcohol Denat., Kaolin, Clay',
    benefits: ['Natural matte poreless finish', 'Buildable medium-to-full coverage', 'SPF 22 daily protection'],
    howToUse: 'Blend evenly from center of face outward using a damp sponge, brush, or fingertips.',
    shades: [
      { code: '115', label: '115 – Ivory', hex: '#F2D8C4', undertone: 'Cool', finish: 'Matte', stock: 18 },
      { code: '118', label: '118 – Light Beige', hex: '#ECCFB5', undertone: 'Neutral', finish: 'Matte', stock: 22 },
      { code: '120', label: '120 – Classic Ivory', hex: '#E8C6A7', undertone: 'Neutral', finish: 'Matte', stock: 20 },
      { code: '123', label: '123 – Soft Nude', hex: '#E5BE9D', undertone: 'Warm', finish: 'Matte', stock: 16 },
      { code: '125', label: '125 – Nude Beige', hex: '#E0B591', undertone: 'Cool', finish: 'Matte', stock: 24 },
      { code: '128', label: '128 – Warm Nude', hex: '#DCA97E', undertone: 'Warm', finish: 'Matte', stock: 28 },
      { code: '220', label: '220 – Natural Beige', hex: '#D39E72', undertone: 'Neutral', finish: 'Matte', stock: 25 },
      { code: '228', label: '228 – Soft Tan', hex: '#C89166', undertone: 'Warm', finish: 'Matte', stock: 19 },
      { code: '230', label: '230 – Natural Buff', hex: '#C48E63', undertone: 'Neutral', finish: 'Matte', stock: 17 },
      { code: '310', label: '310 – Sun Beige', hex: '#B97E51', undertone: 'Warm', finish: 'Matte', stock: 21 },
      { code: '312', label: '312 – Golden', hex: '#AE7546', undertone: 'Warm', finish: 'Matte', stock: 15 },
      { code: '326', label: '326 – Warm Tan', hex: '#9E643B', undertone: 'Warm', finish: 'Matte', stock: 14 },
      { code: '330', label: '330 – Toffee', hex: '#8F5632', undertone: 'Neutral', finish: 'Matte', stock: 16 },
      { code: '332', label: '332 – Golden Caramel', hex: '#834B2A', undertone: 'Warm', finish: 'Matte', stock: 12 },
      { code: '340', label: '340 – Cappuccino', hex: '#693B22', undertone: 'Neutral', finish: 'Matte', stock: 14 },
    ],
  },
  {
    sku: 'HS-FND-LAK-02',
    brandName: 'Lakmé',
    origin: 'India',
    tagline: 'Runway-inspired Indian beauty icon',
    name: '9to5 Hya Matte Foundation',
    finish: 'Matte',
    price: 749,
    originalPrice: 899,
    volumeNote: '30 ml',
    images: ['/assets/aistudio/b01b759dc6ab10e4492f3259629b2de2_be5f5d90.jpg'],
    description:
      'Hyaluronic acid-infused soft matte foundation engineered for Indian undertones with long-lasting hydration and smooth buildable coverage.',
    ingredients: 'Aqua, Dimethicone, Sodium Hyaluronate, Glycerin, Niacinamide, Titanium Dioxide',
    benefits: ['Hydrating soft-matte wear', 'Tailored Cool, Warm & Neutral undertones', 'Non-cakey 9-to-5 finish'],
    howToUse: 'Shake gently, dispense 1–2 pumps, and buff seamlessly over primed skin.',
    shades: [
      { code: 'C-IV', label: 'Cool Ivory', hex: '#F3D8CB', undertone: 'Cool', finish: 'Matte', stock: 15 },
      { code: 'C-RS', label: 'Cool Rose', hex: '#EBC7B8', undertone: 'Cool', finish: 'Matte', stock: 14 },
      { code: 'C-TN', label: 'Cool Tan', hex: '#C79271', undertone: 'Cool', finish: 'Matte', stock: 16 },
      { code: 'C-CN', label: 'Cool Cinnamon', hex: '#A86D4D', undertone: 'Cool', finish: 'Matte', stock: 12 },
      { code: 'C-WL', label: 'Cool Walnut', hex: '#8A543B', undertone: 'Cool', finish: 'Matte', stock: 11 },
      { code: 'C-CC', label: 'Cool Cocoa', hex: '#6A3E2B', undertone: 'Cool', finish: 'Matte', stock: 10 },
      { code: 'W-CR', label: 'Warm Crème', hex: '#F0D5B6', undertone: 'Warm', finish: 'Matte', stock: 18 },
      { code: 'W-LT', label: 'Warm Light', hex: '#E8C59F', undertone: 'Warm', finish: 'Matte', stock: 20 },
      { code: 'W-NT', label: 'Warm Natural', hex: '#DFB689', undertone: 'Warm', finish: 'Matte', stock: 22 },
      { code: 'W-SD', label: 'Warm Sand', hex: '#D6A876', undertone: 'Warm', finish: 'Matte', stock: 24 },
      { code: 'W-BG', label: 'Warm Beige', hex: '#CA9662', undertone: 'Warm', finish: 'Matte', stock: 20 },
      { code: 'W-CM', label: 'Warm Caramel', hex: '#AE7240', undertone: 'Warm', finish: 'Matte', stock: 17 },
      { code: 'W-WD', label: 'Warm Wood', hex: '#7D4D2C', undertone: 'Warm', finish: 'Matte', stock: 13 },
      { code: 'N-LT', label: 'Neutral Light', hex: '#EAD0B5', undertone: 'Neutral', finish: 'Matte', stock: 19 },
      { code: 'N-ND', label: 'Neutral Nude', hex: '#DFBC98', undertone: 'Neutral', finish: 'Matte', stock: 21 },
      { code: 'N-MD', label: 'Neutral Medium', hex: '#CCA178', undertone: 'Neutral', finish: 'Matte', stock: 23 },
      { code: 'N-HN', label: 'Neutral Honey', hex: '#BA8759', undertone: 'Neutral', finish: 'Matte', stock: 18 },
      { code: 'N-AL', label: 'Neutral Almond', hex: '#9D6B44', undertone: 'Neutral', finish: 'Matte', stock: 16 },
      { code: 'N-CH', label: 'Neutral Chestnut', hex: '#7B4C30', undertone: 'Neutral', finish: 'Matte', stock: 14 },
    ],
  },
  {
    sku: 'HS-FND-KAY-03',
    brandName: 'Kay Beauty',
    origin: 'India',
    tagline: 'Comfort-first artistry by Katrina Kaif',
    name: 'Hydrating Foundation',
    finish: 'Satin',
    price: 1199,
    originalPrice: 1299,
    volumeNote: '30 ml',
    images: ['/assets/aistudio/07cde0829472b5ebb13ecb59082dea81_c866a1ad.jpg'],
    description:
      'Weightless hydrating liquid foundation enriched with hyaluronic acid and mango butter for a luminous second-skin finish across 20 inclusive shades.',
    ingredients: 'Aqua, Caprylic/Capric Triglyceride, Mangifera Indica Seed Butter, Sodium Hyaluronate',
    benefits: ['20 undertone-calibrated shades', 'Natural radiant satin glow', 'Infused with mango butter & HA'],
    howToUse: 'Apply 1–2 pumps with a flat foundation brush or damp blender for buildable skin-like coverage.',
    shades: [
      { code: '100P', label: '100P Light', hex: '#F4DFD3', undertone: 'Cool', finish: 'Satin', stock: 14 },
      { code: '105Y', label: '105Y Light', hex: '#F1D9BE', undertone: 'Warm', finish: 'Satin', stock: 16 },
      { code: '110N', label: '110N Light', hex: '#ECD0B6', undertone: 'Neutral', finish: 'Satin', stock: 18 },
      { code: '115P', label: '115P Light', hex: '#E6C2B0', undertone: 'Cool', finish: 'Satin', stock: 15 },
      { code: '120Y', label: '120Y Light', hex: '#E5BF99', undertone: 'Warm', finish: 'Satin', stock: 20 },
      { code: '125Y', label: '125Y Medium', hex: '#DEB489', undertone: 'Warm', finish: 'Satin', stock: 22 },
      { code: '130Y', label: '130Y Medium', hex: '#D8AB7B', undertone: 'Warm', finish: 'Satin', stock: 24 },
      { code: '135N', label: '135N Medium', hex: '#D1A076', undertone: 'Neutral', finish: 'Satin', stock: 21 },
      { code: '140P', label: '140P Medium', hex: '#CA946F', undertone: 'Cool', finish: 'Satin', stock: 17 },
      { code: '145N', label: '145N Medium', hex: '#C38E63', undertone: 'Neutral', finish: 'Satin', stock: 19 },
      { code: '150N', label: '150N Tan', hex: '#BA8358', undertone: 'Neutral', finish: 'Satin', stock: 20 },
      { code: '155Y', label: '155Y Tan', hex: '#B47B49', undertone: 'Warm', finish: 'Satin', stock: 18 },
      { code: '160P', label: '160P Tan', hex: '#A96E4B', undertone: 'Cool', finish: 'Satin', stock: 14 },
      { code: '165N', label: '165N Tan', hex: '#9E643E', undertone: 'Neutral', finish: 'Satin', stock: 15 },
      { code: '170Y', label: '170Y Tan', hex: '#935B33', undertone: 'Warm', finish: 'Satin', stock: 16 },
      { code: '175N', label: '175N Deep', hex: '#864F31', undertone: 'Neutral', finish: 'Satin', stock: 13 },
      { code: '180Y', label: '180Y Deep', hex: '#7A4628', undertone: 'Warm', finish: 'Satin', stock: 12 },
      { code: '185P', label: '185P Deep', hex: '#6D3E2A', undertone: 'Cool', finish: 'Satin', stock: 10 },
      { code: '190Y', label: '190Y Deep', hex: '#603520', undertone: 'Warm', finish: 'Satin', stock: 11 },
      { code: '195N', label: '195N Deep', hex: '#512B1B', undertone: 'Neutral', finish: 'Satin', stock: 10 },
    ],
  },
  {
    sku: 'HS-FND-SUG-04',
    brandName: 'SUGAR Cosmetics',
    origin: 'India',
    tagline: 'Bold, long-wear makeup for Indian skin',
    name: 'Ace Of Face Foundation Stick',
    finish: 'Matte',
    price: 999,
    originalPrice: 1149,
    volumeNote: '12 g',
    images: ['/assets/aistudio/ae75e58ae89f7cf155cefac446139d26_0e4bb56a.jpg'],
    description:
      'Dual-ended creamy foundation stick with a built-in buffing brush for effortless, high-coverage matte perfection on the go.',
    ingredients: 'Caprylic/Capric Triglyceride, Polyethylene, Kaolin, Silica, Tocopheryl Acetate',
    benefits: ['Built-in travel blending brush', 'Creamy full-coverage matte finish', 'Waterproof & sweat-resistant'],
    howToUse: 'Swipe directly over desired areas and blend quickly using the built-in dense kabuki brush.',
    shades: [
      { code: '07', label: '07 – Vanilla Latte', hex: '#F1D4BA', undertone: 'Neutral', finish: 'Matte', stock: 15 },
      { code: '10', label: '10 – Latte', hex: '#E6C2A2', undertone: 'Warm', finish: 'Matte', stock: 18 },
      { code: '15', label: '15 – Cappuccino', hex: '#DCB18B', undertone: 'Cool', finish: 'Matte', stock: 20 },
      { code: '17', label: '17 – Raf', hex: '#D4A57B', undertone: 'Neutral', finish: 'Matte', stock: 16 },
      { code: '20', label: '20 – Galão', hex: '#CC996E', undertone: 'Warm', finish: 'Matte', stock: 22 },
      { code: '25', label: '25 – Macchiato', hex: '#C18B5D', undertone: 'Neutral', finish: 'Matte', stock: 19 },
      { code: '27', label: '27 – Vienna', hex: '#B47C4E', undertone: 'Warm', finish: 'Matte', stock: 17 },
      { code: '30', label: '30 – Chococcino', hex: '#A86F43', undertone: 'Warm', finish: 'Matte', stock: 15 },
      { code: '32', label: '32 – Cortado', hex: '#9A633C', undertone: 'Neutral', finish: 'Matte', stock: 14 },
      { code: '35', label: '35 – Frappe', hex: '#8B5432', undertone: 'Warm', finish: 'Matte', stock: 13 },
      { code: '37', label: '37 – Freddo', hex: '#784629', undertone: 'Cool', finish: 'Matte', stock: 12 },
      { code: '40', label: '40 – Breve', hex: '#633821', undertone: 'Neutral', finish: 'Matte', stock: 11 },
    ],
  },
  {
    sku: 'HS-FND-LOR-05',
    brandName: "L'Oréal Paris",
    origin: 'France',
    tagline: 'Science-driven French beauty icons',
    name: 'Infallible 32H Matte Cover Foundation',
    finish: 'Matte',
    price: 949,
    originalPrice: 1099,
    volumeNote: '30 ml',
    images: ['/assets/aistudio/loreal_matte_cover_foundation.jpg'],
    description:
      'High-coverage matte liquid foundation powered by 4% niacinamide that evens tone, controls shine up to 32 hours, and resists transfer.',
    ingredients: 'Aqua, Dimethicone, Isododecane, Niacinamide, Alcohol Denat., Trimethylsiloxysilicate',
    benefits: ['32H full matte coverage', '4% niacinamide for tone clarity', 'Transfer-proof & waterproof'],
    howToUse: 'Squeeze a small amount onto the back of your hand and blend rapidly with a brush or sponge.',
    shades: [
      { code: '30', label: '30', hex: '#F2DAC5', undertone: 'Neutral', finish: 'Matte', stock: 14 },
      { code: '95', label: '95', hex: '#EDD0B7', undertone: 'Cool', finish: 'Matte', stock: 16 },
      { code: '105', label: '105', hex: '#E8C5A6', undertone: 'Neutral', finish: 'Matte', stock: 18 },
      { code: '110', label: '110', hex: '#E3B997', undertone: 'Cool', finish: 'Matte', stock: 17 },
      { code: '123', label: '123', hex: '#DCB08A', undertone: 'Warm', finish: 'Matte', stock: 21 },
      { code: '125', label: '125', hex: '#D7A880', undertone: 'Neutral', finish: 'Matte', stock: 24 },
      { code: '128', label: '128', hex: '#CFA076', undertone: 'Warm', finish: 'Matte', stock: 22 },
      { code: '140', label: '140', hex: '#C69166', undertone: 'Warm', finish: 'Matte', stock: 20 },
      { code: '147', label: '147', hex: '#BA8358', undertone: 'Neutral', finish: 'Matte', stock: 18 },
      { code: '240', label: '240', hex: '#AD754B', undertone: 'Warm', finish: 'Matte', stock: 15 },
      { code: '250', label: '250', hex: '#9D653C', undertone: 'Warm', finish: 'Matte', stock: 14 },
      { code: '253', label: '253', hex: '#8F5834', undertone: 'Neutral', finish: 'Matte', stock: 13 },
    ],
  },
  {
    sku: 'HS-FND-LOR-06',
    brandName: "L'Oréal Paris",
    origin: 'France',
    tagline: 'Science-driven French beauty icons',
    name: 'Infallible 32H Fresh Wear Foundation',
    finish: 'Satin',
    price: 1099,
    originalPrice: 1249,
    volumeNote: '30 ml',
    images: ['/assets/aistudio/dbe48bd61eccc8daaab44a633efeb285_3711382f.jpg'],
    description:
      'Breathable long-wear liquid foundation with vitamin Cg and SPF 25 that delivers radiant medium-to-full coverage that stays fresh for 32 hours.',
    ingredients: 'Aqua, Dimethicone, Isododecane, Ascorbyl Glucoside, Glycerin, Titanium Dioxide',
    benefits: ['32H breathable luminous wear', 'Infused with Vitamin Cg & SPF 25', 'Sweat & transfer-resistant'],
    howToUse: 'Pump 1–2 drops and buff outward for luminous, natural-looking coverage.',
    shades: [
      { code: '120', label: '120 Warm', hex: '#ECD0B0', undertone: 'Warm', finish: 'Satin', stock: 16 },
      { code: '125', label: '125 Warm', hex: '#E4C39E', undertone: 'Warm', finish: 'Satin', stock: 19 },
      { code: '140', label: '140 Cool', hex: '#DFB69C', undertone: 'Cool', finish: 'Satin', stock: 18 },
      { code: '145', label: '145 Cool', hex: '#D6AA90', undertone: 'Cool', finish: 'Satin', stock: 17 },
      { code: '220', label: '220 Neutral', hex: '#CE9F78', undertone: 'Neutral', finish: 'Satin', stock: 22 },
      { code: '235', label: '235 Warm', hex: '#C69265', undertone: 'Warm', finish: 'Satin', stock: 20 },
      { code: '250', label: '250 Warm', hex: '#BB8456', undertone: 'Warm', finish: 'Satin', stock: 21 },
      { code: '300', label: '300 Warm', hex: '#AE7648', undertone: 'Warm', finish: 'Satin', stock: 16 },
      { code: '310', label: '310 Neutral', hex: '#9E6841', undertone: 'Neutral', finish: 'Satin', stock: 15 },
      { code: '320', label: '320 Warm', hex: '#915C36', undertone: 'Warm', finish: 'Satin', stock: 14 },
      { code: '330', label: '330 Warm', hex: '#7D4B2B', undertone: 'Warm', finish: 'Satin', stock: 13 },
      { code: '355', label: '355 Warm', hex: '#633820', undertone: 'Warm', finish: 'Satin', stock: 12 },
    ],
  },
];

export function applyCuratedMakeupOverhaul(db: HerSpaceDB, now: string): boolean {
  let changed = false;
  const makeupCatId = db.categories.find((c) => c.slug === 'makeup')?.id || 2;

  const primerSkuSet = new Set(PRIMER_SPECS.map((p) => p.sku));
  const foundationSkuSet = new Set(FOUNDATION_SPECS.map((f) => f.sku));

  // Remove any legacy non-admin Primer / Foundation products not matching our curated SKU set
  const removedIds = new Set<number>();
  db.products = db.products.filter((prod) => {
    if (prod.sku.startsWith('HS-ADM-')) return true;
    const isPrimer = prod.categoryId === makeupCatId && /^primers?$/i.test(prod.subcategory.trim());
    const isFoundation = prod.categoryId === makeupCatId && /^foundations?$/i.test(prod.subcategory.trim());
    if (isPrimer && !primerSkuSet.has(prod.sku)) {
      removedIds.add(prod.id);
      changed = true;
      return false;
    }
    if (isFoundation && !foundationSkuSet.has(prod.sku)) {
      removedIds.add(prod.id);
      changed = true;
      return false;
    }
    return true;
  });

  if (removedIds.size > 0) {
    db.reviews = db.reviews.filter((r) => !removedIds.has(r.productId));
    db.cartItems = db.cartItems.filter((c) => !removedIds.has(c.productId));
    db.wishlist = db.wishlist.filter((w) => !removedIds.has(w.productId));
  }

  // Upsert the 5 exact Primers
  for (const spec of PRIMER_SPECS) {
    const brand = ensureBrand(db, spec.brandName, spec.origin, spec.tagline);
    let prod = db.products.find((p) => p.sku === spec.sku);
    const isNew = !prod;
    if (!prod) {
      const id = nextNumericId(db.products);
      prod = {
        id,
        sku: spec.sku,
        name: spec.name,
        slug: `${slugify(spec.brandName)}-${slugify(spec.name)}-${id}`,
        brandId: brand.id,
        categoryId: makeupCatId,
        subcategory: 'Primer',
        price: spec.price,
        originalPrice: spec.originalPrice,
        description: spec.description,
        ingredients: spec.ingredients,
        benefits: spec.benefits,
        howToUse: spec.howToUse,
        variants: spec.variants,
        skinTypes: ['all', 'oily', 'combination', 'normal'],
        hairTypes: [],
        occasions: ['everyday', 'party', 'wedding'],
        tags: spec.tags,
        images: [spec.image],
        imageStatus: 'VERIFIED',
        customImage: true,
        stockQuantity: 45,
        lowStockThreshold: 8,
        ratingAvg: 4.7,
        reviewCount: 42,
        isTrending: true,
        isBestseller: true,
        isNewArrival: false,
        isAiRecommended: true,
        isActive: true,
        createdAt: now,
      };
      db.products.push(prod);
      changed = true;
    } else if (
      prod.name !== spec.name ||
      prod.images[0] !== spec.image ||
      prod.subcategory !== 'Primer' ||
      prod.price !== spec.price
    ) {
      prod.name = spec.name;
      prod.brandId = brand.id;
      prod.subcategory = 'Primer';
      prod.price = spec.price;
      prod.originalPrice = spec.originalPrice;
      prod.description = spec.description;
      prod.variants = spec.variants;
      prod.images = [spec.image];
      prod.imageStatus = 'VERIFIED';
      prod.customImage = true;
      changed = true;
    }

    const optDef: ProductOptionDefinition[] = [
      {
        key: 'size',
        label: 'Pack Size',
        displayType: 'button',
        required: true,
        values: spec.variants.map((v) => ({ value: v })),
      },
    ];
    const pvs: ProductVariant[] = spec.variants.map((v, idx) => ({
      id: `${spec.sku}-V${idx + 1}`,
      productId: prod!.id,
      sku: `${spec.sku}-${slugify(v).toUpperCase()}`,
      options: { size: v },
      label: v,
      price: spec.variantPrices[v as keyof typeof spec.variantPrices] ?? spec.price,
      originalPrice: spec.variantMrps[v as keyof typeof spec.variantMrps] ?? spec.originalPrice,
      stockQuantity: 25 + idx * 10,
      availability: 'IN_STOCK',
      images: [spec.image],
    }));

    if (
      isNew ||
      !prod.productVariants ||
      prod.productVariants.length !== pvs.length
    ) {
      prod.optionDefinitions = optDef;
      prod.productVariants = pvs;
      prod.stockQuantity = pvs.reduce((s, x) => s + x.stockQuantity, 0);
      changed = true;
    }
  }

  // Upsert the 6 exact Foundations with ALL 90 exact shades
  for (const spec of FOUNDATION_SPECS) {
    const brand = ensureBrand(db, spec.brandName, spec.origin, spec.tagline);
    let prod = db.products.find((p) => p.sku === spec.sku);
    const isNew = !prod;
    const legacyShades: LipstickShade[] = spec.shades.map((s) => ({
      name: s.label,
      hex: s.hex,
      finish: s.finish,
      imageUrl: spec.images[0],
      inStock: s.stock > 0,
    }));

    if (!prod) {
      const id = nextNumericId(db.products);
      prod = {
        id,
        sku: spec.sku,
        name: spec.name,
        slug: `${slugify(spec.brandName)}-${slugify(spec.name)}-${id}`,
        brandId: brand.id,
        categoryId: makeupCatId,
        subcategory: 'Foundation',
        price: spec.price,
        originalPrice: spec.originalPrice,
        description: spec.description,
        ingredients: spec.ingredients,
        benefits: spec.benefits,
        howToUse: spec.howToUse,
        variants: spec.shades.map((s) => s.label),
        finish: spec.finish,
        shades: legacyShades,
        skinTypes: ['all', 'oily', 'combination', 'dry', 'normal'],
        hairTypes: [],
        occasions: ['everyday', 'party', 'office', 'wedding'],
        tags: ['foundation', spec.finish.toLowerCase(), slugify(spec.brandName)],
        images: [...spec.images],
        imageStatus: 'VERIFIED',
        customImage: true,
        stockQuantity: spec.shades.reduce((sum, s) => sum + s.stock, 0),
        lowStockThreshold: 12,
        ratingAvg: 4.8,
        reviewCount: 86,
        isTrending: true,
        isBestseller: true,
        isNewArrival: false,
        isAiRecommended: true,
        isActive: true,
        createdAt: now,
      };
      db.products.push(prod);
      changed = true;
    } else if (
      prod.name !== spec.name ||
      JSON.stringify(prod.images) !== JSON.stringify(spec.images) ||
      prod.subcategory !== 'Foundation' ||
      prod.price !== spec.price
    ) {
      prod.name = spec.name;
      prod.brandId = brand.id;
      prod.subcategory = 'Foundation';
      prod.price = spec.price;
      prod.originalPrice = spec.originalPrice;
      prod.description = spec.description;
      prod.finish = spec.finish;
      prod.variants = spec.shades.map((s) => s.label);
      prod.shades = legacyShades;
      prod.images = [...spec.images];
      prod.imageStatus = 'VERIFIED';
      prod.customImage = true;
      changed = true;
    }

    const optDef: ProductOptionDefinition[] = [
      {
        key: 'shade',
        label: 'Shade',
        displayType: 'swatch',
        required: true,
        values: spec.shades.map((s) => ({
          value: s.label,
          code: s.code,
          hex: s.hex,
          undertone: s.undertone,
          finish: s.finish,
          swatchImageUrl: spec.images[0],
        })),
      },
    ];

    const pvs: ProductVariant[] = spec.shades.map((s) => ({
      id: `${spec.sku}-${slugify(s.code).toUpperCase()}`,
      productId: prod!.id,
      sku: `${spec.sku}-${slugify(s.code).toUpperCase()}`,
      options: { shade: s.label },
      label: s.label,
      price: spec.price,
      originalPrice: spec.originalPrice,
      stockQuantity: s.stock,
      availability: s.stock > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK',
      images: [...spec.images],
      shadeCode: s.code,
      shadeHex: s.hex,
      finish: s.finish,
      undertone: s.undertone,
      weight: spec.volumeNote,
    }));

    if (
      isNew ||
      !prod.productVariants ||
      prod.productVariants.length !== pvs.length ||
      prod.optionDefinitions?.[0]?.values.length !== spec.shades.length
    ) {
      prod.optionDefinitions = optDef;
      prod.productVariants = pvs;
      prod.shades = legacyShades;
      prod.variants = spec.shades.map((s) => s.label);
      prod.stockQuantity = pvs.reduce((sum, x) => sum + x.stockQuantity, 0);
      changed = true;
    }
  }

  if (applyExtendedMakeupOverhaul(db, now)) {
    changed = true;
  }

  return changed;
}
