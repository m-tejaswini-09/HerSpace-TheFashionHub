import type {
  Brand,
  HerSpaceDB,
  LipstickShade,
  Product,
  ProductOptionDefinition,
  ProductVariant,
} from './types';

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

export interface ExtendedShadeSpec {
  code: string;
  label: string;
  hex: string;
  undertone: 'Cool' | 'Warm' | 'Neutral';
  finish: 'Matte' | 'Satin' | 'Creamy' | 'Glossy';
  stock: number;
}

export interface CuratedShadeProductSpec {
  sku: string;
  subcategory: 'Concealer' | 'Compact & Setting Powder' | 'Highlighters' | 'Lipsticks' | 'Blush';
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
  tags: string[];
  shades: ExtendedShadeSpec[];
}

const CONCEALER_SPECS: CuratedShadeProductSpec[] = [
  {
    sku: 'HS-CNC-MAY-01',
    subcategory: 'Concealer',
    brandName: 'Maybelline New York',
    origin: 'USA',
    tagline: 'Effortless city-proof makeup',
    name: 'Fit Me Concealer',
    finish: 'Satin',
    price: 549,
    originalPrice: 649,
    volumeNote: '6.8 ml',
    images: ['/assets/aistudio/78f7dc53f48257c5a8d7a705b0c46de7_e1c25552.jpg'],
    description:
      'Oil-free liquid concealer with a natural radiant finish that blends effortlessly to cover redness, blemishes, and dark circles without creasing.',
    ingredients: 'Aqua, Cyclopentasiloxane, Hydrogenated Polyisobutene, Glycerin, Sorbitan Isostearate, Chamomilla Recutita Extract',
    benefits: ['Natural, breathable coverage', 'Non-comedogenic & fragrance-free', 'Seamless buildable blend'],
    howToUse: 'Dot concealer directly onto under-eyes or blemishes and pat gently with fingertip or damp sponge.',
    tags: ['concealer', 'natural', 'everyday', 'maybelline', 'fit-me'],
    shades: [
      { code: '10', label: 'Fair', hex: '#F3DFCE', undertone: 'Neutral', finish: 'Satin', stock: 20 },
      { code: '15', label: 'Light', hex: '#EDD2BC', undertone: 'Cool', finish: 'Satin', stock: 24 },
      { code: '20', label: 'Sand', hex: '#E3BF9E', undertone: 'Neutral', finish: 'Satin', stock: 26 },
      { code: '25', label: 'Medium', hex: '#D6AA82', undertone: 'Warm', finish: 'Satin', stock: 28 },
      { code: '30', label: 'Honey', hex: '#C69265', undertone: 'Warm', finish: 'Satin', stock: 22 },
      { code: '35', label: 'Deep', hex: '#A96F45', undertone: 'Warm', finish: 'Satin', stock: 18 },
      { code: '40', label: 'Caramel', hex: '#945B37', undertone: 'Warm', finish: 'Satin', stock: 16 },
      { code: '45', label: 'Golden', hex: '#C99667', undertone: 'Warm', finish: 'Satin', stock: 20 },
      { code: '50', label: 'Café', hex: '#714229', undertone: 'Neutral', finish: 'Satin', stock: 14 },
    ],
  },
  {
    sku: 'HS-CNC-LOR-02',
    subcategory: 'Concealer',
    brandName: "L'Oréal Paris",
    origin: 'France',
    tagline: 'Science-driven French beauty icons',
    name: 'Infallible Full Wear Concealer',
    finish: 'Matte',
    price: 899,
    originalPrice: 1050,
    volumeNote: '10 ml',
    images: ['/assets/aistudio/0db176b0ba638ec003af64b0d7b67353_d63828a6.jpg'],
    description:
      'Ultra-high coverage waterproof matte concealer with a jumbo doe-foot applicator that delivers 24-hour full wear without transferring or settling into fine lines.',
    ingredients: 'Aqua, Undecane, Glycerin, Dimethicone, Polyglyceryl-4 Isostearate, Tridecane, Tocopherol',
    benefits: ['24H full-coverage matte finish', 'Waterproof & transfer-resistant', 'Plush precision wand'],
    howToUse: 'Swipe sparingly under the eyes or over dark spots and blend quickly with a brush or sponge.',
    tags: ['concealer', 'full-coverage', 'matte', 'waterproof', 'loreal'],
    shades: [
      { code: '308', label: '308 Vanilla', hex: '#E9CCB2', undertone: 'Warm', finish: 'Matte', stock: 18 },
      { code: '309', label: '309 Natural Rose', hex: '#E4C2B2', undertone: 'Cool', finish: 'Matte', stock: 16 },
      { code: '312', label: '312 Amber', hex: '#CE9B70', undertone: 'Warm', finish: 'Matte', stock: 22 },
      { code: '314', label: '314 Beige', hex: '#D8AB84', undertone: 'Neutral', finish: 'Matte', stock: 24 },
      { code: '317', label: '317 Almond Beige', hex: '#BA845B', undertone: 'Warm', finish: 'Matte', stock: 19 },
    ],
  },
  {
    sku: 'HS-CNC-LAG-03',
    subcategory: 'Concealer',
    brandName: 'L.A. Girl',
    origin: 'USA',
    tagline: 'Pro-artist pigment for every skin tone',
    name: 'HD Pro Conceal',
    finish: 'Matte',
    price: 695,
    originalPrice: 795,
    volumeNote: '8 g',
    images: ['/assets/aistudio/e1a53b4b897a7510da3d28d07a896deb_38afbf4b.jpg'],
    description:
      'Cult-classic crease-resistant HD concealer with built-in brush tip applicator offering opaque yet lightweight coverage across 30 inclusive complexion shades.',
    ingredients: 'Aqua, Cyclopentasiloxane, Beeswax, Stearyl Dimethicone, Isododecane, Cetyl Ethylhexanoate',
    benefits: ['30 inclusive undertone shades', 'Crease-resistant long wear', 'Built-in soft brush tip'],
    howToUse: 'Gently squeeze tube until product appears on brush tip; apply and blend seamlessly.',
    tags: ['concealer', 'hd', 'full-coverage', 'la-girl', 'pro'],
    shades: [
      { code: 'GC969', label: 'Fairest', hex: '#F6E6D8', undertone: 'Cool', finish: 'Matte', stock: 14 },
      { code: 'GC969P', label: 'Porcelain', hex: '#F3DFCE', undertone: 'Neutral', finish: 'Matte', stock: 18 },
      { code: 'GC970', label: 'Light Ivory', hex: '#EFE0CA', undertone: 'Warm', finish: 'Matte', stock: 16 },
      { code: 'GC971', label: 'Classic Ivory', hex: '#EED5BD', undertone: 'Neutral', finish: 'Matte', stock: 19 },
      { code: 'GC972', label: 'Natural', hex: '#E7C8AB', undertone: 'Neutral', finish: 'Matte', stock: 22 },
      { code: 'GC973', label: 'Creamy Beige', hex: '#E3BF9E', undertone: 'Warm', finish: 'Matte', stock: 21 },
      { code: 'GC974', label: 'Pure Beige', hex: '#DEB593', undertone: 'Neutral', finish: 'Matte', stock: 20 },
      { code: 'GC975', label: 'Nude', hex: '#E1BC9F', undertone: 'Cool', finish: 'Matte', stock: 17 },
      { code: 'GC976', label: 'Medium Beige', hex: '#D6AA82', undertone: 'Neutral', finish: 'Matte', stock: 24 },
      { code: 'GC977', label: 'Warm Sand', hex: '#D2A174', undertone: 'Warm', finish: 'Matte', stock: 25 },
      { code: 'GC978', label: 'Almond', hex: '#C69168', undertone: 'Warm', finish: 'Matte', stock: 20 },
      { code: 'GC979', label: 'Cool Tan', hex: '#BC8A6B', undertone: 'Cool', finish: 'Matte', stock: 15 },
      { code: 'GC980', label: 'Warm Honey', hex: '#C28959', undertone: 'Warm', finish: 'Matte', stock: 19 },
      { code: 'GC981', label: 'Fawn', hex: '#AE764A', undertone: 'Warm', finish: 'Matte', stock: 21 },
      { code: 'GC982', label: 'Toffee', hex: '#9D653C', undertone: 'Warm', finish: 'Matte', stock: 17 },
      { code: 'GC983', label: 'Espresso', hex: '#5D3622', undertone: 'Neutral', finish: 'Matte', stock: 14 },
      { code: 'GC984', label: 'Chestnut', hex: '#7C4B2E', undertone: 'Warm', finish: 'Matte', stock: 16 },
      { code: 'GC985', label: 'Dark Cocoa', hex: '#53301F', undertone: 'Cool', finish: 'Matte', stock: 12 },
      { code: 'GC986', label: 'Mahogany', hex: '#633725', undertone: 'Cool', finish: 'Matte', stock: 13 },
      { code: 'GC987', label: 'Truffle', hex: '#6F4229', undertone: 'Neutral', finish: 'Matte', stock: 14 },
      { code: 'GC988', label: 'Buff', hex: '#E4C5A3', undertone: 'Warm', finish: 'Matte', stock: 18 },
      { code: 'GC989', label: 'Vanilla', hex: '#EDD5BD', undertone: 'Neutral', finish: 'Matte', stock: 19 },
      { code: 'GC990', label: 'Cool Nude', hex: '#DFBBA5', undertone: 'Cool', finish: 'Matte', stock: 16 },
      { code: 'GC991', label: 'Bisque', hex: '#E6BDA2', undertone: 'Cool', finish: 'Matte', stock: 15 },
      { code: 'GC992', label: 'Tawny', hex: '#B98054', undertone: 'Warm', finish: 'Matte', stock: 17 },
      { code: 'GC993', label: 'Suede', hex: '#A8704A', undertone: 'Neutral', finish: 'Matte', stock: 16 },
      { code: 'GC994', label: 'Light Tan', hex: '#CB9970', undertone: 'Neutral', finish: 'Matte', stock: 18 },
      { code: 'GC995', label: 'Toast', hex: '#A46A41', undertone: 'Warm', finish: 'Matte', stock: 15 },
      { code: 'GC996', label: 'Champagne', hex: '#E8CCAD', undertone: 'Warm', finish: 'Matte', stock: 17 },
      { code: 'GC997', label: 'Beautiful Bronze', hex: '#885331', undertone: 'Warm', finish: 'Matte', stock: 14 },
    ],
  },
  {
    sku: 'HS-CNC-KAY-04',
    subcategory: 'Concealer',
    brandName: 'Kay Beauty',
    origin: 'India',
    tagline: 'Comfort-first artistry by Katrina Kaif',
    name: 'HD Liquid Concealer',
    finish: 'Satin',
    price: 899,
    originalPrice: 999,
    volumeNote: '5.3 g',
    images: ['/assets/aistudio/a2b1a8ffc8608a68a31eae6207cd689f_be4a6d31.jpg'],
    description:
      'High-definition liquid concealer enriched with olive oil and hyaluronic acid for creaseless, hydrating full coverage calibrated for Indian undertones.',
    ingredients: 'Aqua, Caprylic/Capric Triglyceride, Olea Europaea Fruit Oil, Sodium Hyaluronate, Dimethicone',
    benefits: ['Hydrating creaseless HD formula', 'Undertone-calibrated (Y/N/P)', 'Light-diffusing natural finish'],
    howToUse: 'Apply beneath eyes and around the nose; blend gently with a fluffy concealer brush.',
    tags: ['concealer', 'hd', 'hydrating', 'kay-beauty'],
    shades: [
      { code: '100Y', label: '100Y Light', hex: '#F1D8BE', undertone: 'Warm', finish: 'Satin', stock: 16 },
      { code: '110N', label: '110N Light', hex: '#ECD0B6', undertone: 'Neutral', finish: 'Satin', stock: 18 },
      { code: '120P', label: '120P Light', hex: '#E9C5B3', undertone: 'Cool', finish: 'Satin', stock: 17 },
      { code: '130P', label: '130P Medium', hex: '#D8A992', undertone: 'Cool', finish: 'Satin', stock: 19 },
      { code: '140Y', label: '140Y Medium', hex: '#D9AD7E', undertone: 'Warm', finish: 'Satin', stock: 24 },
      { code: '150N', label: '150N Medium', hex: '#CEA076', undertone: 'Neutral', finish: 'Satin', stock: 22 },
      { code: '160N', label: '160N Medium', hex: '#C49268', undertone: 'Neutral', finish: 'Satin', stock: 20 },
      { code: '170P', label: '170P Tan', hex: '#B47B5B', undertone: 'Cool', finish: 'Satin', stock: 16 },
      { code: '175Y', label: '175Y Tan', hex: '#B67F4E', undertone: 'Warm', finish: 'Satin', stock: 18 },
      { code: '180P', label: '180P Tan', hex: '#A4694B', undertone: 'Cool', finish: 'Satin', stock: 14 },
      { code: '185N', label: '185N Deep', hex: '#885336', undertone: 'Neutral', finish: 'Satin', stock: 15 },
    ],
  },
  {
    sku: 'HS-CNC-SWB-05',
    subcategory: 'Concealer',
    brandName: 'Swiss Beauty',
    origin: 'India',
    tagline: 'Trend-led affordable luxury beauty',
    name: 'Perfect Liquid Concealer',
    finish: 'Matte',
    price: 299,
    originalPrice: 349,
    volumeNote: '6 g',
    images: ['/assets/aistudio/856d7dc7c80c979a71b35f689925a836_4237d02f.jpg'],
    description:
      'Lightweight, full-coverage liquid concealer spanning the official 14-shade lineup — including complexion matches and Yellow, Green & Orange color correctors.',
    ingredients: 'Aqua, Cyclopentasiloxane, Dimethicone, Glycerin, Butylene Glycol, Tocopheryl Acetate',
    benefits: ['Official 14 shades incl. color correctors', 'Smooth blendable matte finish', 'Pocket-friendly everyday wear'],
    howToUse: 'Apply color corrector shades first on targeted discoloration, then layer matching concealer shade on top.',
    tags: ['concealer', 'corrector', 'matte', 'swiss-beauty'],
    shades: [
      { code: '01', label: '01 Warm Sand', hex: '#DFB589', undertone: 'Warm', finish: 'Matte', stock: 24 },
      { code: '02', label: '02 Sand Sable', hex: '#D6A578', undertone: 'Warm', finish: 'Matte', stock: 22 },
      { code: '03', label: '03 Light Moyen', hex: '#E4C2A2', undertone: 'Neutral', finish: 'Matte', stock: 20 },
      { code: '04', label: '04 Medium Beige', hex: '#D1A076', undertone: 'Neutral', finish: 'Matte', stock: 25 },
      { code: '05', label: '05 Medium Moyen', hex: '#C69166', undertone: 'Warm', finish: 'Matte', stock: 21 },
      { code: '06', label: '06 Clair Moyen', hex: '#ECD0B6', undertone: 'Cool', finish: 'Matte', stock: 18 },
      { code: '07', label: '07 Yellow (Corrector)', hex: '#F2D15B', undertone: 'Warm', finish: 'Matte', stock: 16 },
      { code: '08', label: '08 Green (Corrector)', hex: '#9EC59A', undertone: 'Cool', finish: 'Matte', stock: 16 },
      { code: '09', label: '09 Orange (Corrector)', hex: '#E47E41', undertone: 'Warm', finish: 'Matte', stock: 18 },
      { code: '10', label: '10 Porcelain', hex: '#F4DFCE', undertone: 'Cool', finish: 'Matte', stock: 19 },
      { code: '11', label: '11 Creamy Beige', hex: '#E7C5A5', undertone: 'Neutral', finish: 'Matte', stock: 20 },
      { code: '12', label: '12 Natural', hex: '#DCBA98', undertone: 'Neutral', finish: 'Matte', stock: 23 },
      { code: '13', label: '13 Classic Nude', hex: '#CE9F79', undertone: 'Warm', finish: 'Matte', stock: 20 },
      { code: '14', label: '14 Warm Honey', hex: '#B98255', undertone: 'Warm', finish: 'Matte', stock: 17 },
    ],
  },
  {
    sku: 'HS-CNC-TFD-06',
    subcategory: 'Concealer',
    brandName: 'Too Faced',
    origin: 'USA',
    tagline: 'Unapologetically iconic complexion craft',
    name: 'Born This Way Super Coverage Concealer',
    finish: 'Satin',
    price: 2950,
    originalPrice: 3250,
    volumeNote: '13.5 ml',
    images: ['/assets/aistudio/a5a95961201b7ea68929934fd541f479_ce4537eb.jpg'],
    description:
      '4-in-1 multi-use sculpting concealer with coconut water, alpine rose, and hyaluronic acid delivering undetectable super coverage in 30 inclusive shades.',
    ingredients: 'Aqua, Cyclopentasiloxane, Cocos Nucifera Water, Sodium Hyaluronate, Rhododendron Ferrugineum Extract',
    benefits: ['Conceal, contour, highlight & retouch', 'Hydrating coconut water infusion', '30 photo-ready seamless shades'],
    howToUse: 'Use a shade matching skin to conceal, 1–2 shades lighter to brighten, or deeper to sculpt.',
    tags: ['concealer', 'luxury', 'sculpting', 'hydrating', 'too-faced'],
    shades: [
      { code: 'CLD', label: 'Cloud', hex: '#F7EAE0', undertone: 'Neutral', finish: 'Satin', stock: 12 },
      { code: 'MRM', label: 'Marshmallow', hex: '#F4E3D6', undertone: 'Cool', finish: 'Satin', stock: 14 },
      { code: 'SWN', label: 'Swan', hex: '#F2DCC9', undertone: 'Neutral', finish: 'Satin', stock: 16 },
      { code: 'SNW', label: 'Snow', hex: '#F3DAC8', undertone: 'Cool', finish: 'Satin', stock: 15 },
      { code: 'CRP', label: 'Cream Puff', hex: '#F0D5BC', undertone: 'Warm', finish: 'Satin', stock: 14 },
      { code: 'ALM', label: 'Almond', hex: '#EDD2B8', undertone: 'Warm', finish: 'Satin', stock: 16 },
      { code: 'PRC', label: 'Porcelain', hex: '#EED0B7', undertone: 'Neutral', finish: 'Satin', stock: 18 },
      { code: 'SHB', label: 'Shortbread', hex: '#EAD0B3', undertone: 'Warm', finish: 'Satin', stock: 15 },
      { code: 'VNL', label: 'Vanilla', hex: '#E8C5A5', undertone: 'Neutral', finish: 'Satin', stock: 19 },
      { code: 'NUD', label: 'Nude', hex: '#E3BF9E', undertone: 'Neutral', finish: 'Satin', stock: 20 },
      { code: 'GLB', label: 'Golden Beige', hex: '#DFB689', undertone: 'Warm', finish: 'Satin', stock: 22 },
      { code: 'LTB', label: 'Light Beige', hex: '#E2BCA0', undertone: 'Cool', finish: 'Satin', stock: 17 },
      { code: 'TFY', label: 'Taffy', hex: '#DCB49D', undertone: 'Cool', finish: 'Satin', stock: 15 },
      { code: 'NTB', label: 'Natural Beige', hex: '#D6AA82', undertone: 'Neutral', finish: 'Satin', stock: 24 },
      { code: 'WMB', label: 'Warm Beige', hex: '#D3A376', undertone: 'Warm', finish: 'Satin', stock: 21 },
      { code: 'SND', label: 'Sand', hex: '#CFA075', undertone: 'Warm', finish: 'Satin', stock: 20 },
      { code: 'COK', label: 'Cookie', hex: '#C79369', undertone: 'Neutral', finish: 'Satin', stock: 18 },
      { code: 'WMS', label: 'Warm Sand', hex: '#C38E61', undertone: 'Warm', finish: 'Satin', stock: 19 },
      { code: 'HNY', label: 'Honey', hex: '#B98155', undertone: 'Warm', finish: 'Satin', stock: 18 },
      { code: 'BTS', label: 'Butterscotch', hex: '#B37B4F', undertone: 'Warm', finish: 'Satin', stock: 17 },
      { code: 'CRM', label: 'Caramel', hex: '#A66F46', undertone: 'Warm', finish: 'Satin', stock: 16 },
      { code: 'MCH', label: 'Mocha', hex: '#96613D', undertone: 'Neutral', finish: 'Satin', stock: 14 },
      { code: 'MPL', label: 'Maple', hex: '#9E663D', undertone: 'Warm', finish: 'Satin', stock: 15 },
      { code: 'CHS', label: 'Chestnut', hex: '#885334', undertone: 'Neutral', finish: 'Satin', stock: 13 },
      { code: 'CHI', label: 'Chai', hex: '#804D2F', undertone: 'Warm', finish: 'Satin', stock: 14 },
      { code: 'SPR', label: 'Spiced Rum', hex: '#76462B', undertone: 'Warm', finish: 'Satin', stock: 12 },
      { code: 'TFF', label: 'Toffee', hex: '#6D3E25', undertone: 'Warm', finish: 'Satin', stock: 13 },
      { code: 'COC', label: 'Cocoa', hex: '#603521', undertone: 'Neutral', finish: 'Satin', stock: 11 },
      { code: 'SBL', label: 'Sable', hex: '#542E1D', undertone: 'Cool', finish: 'Satin', stock: 10 },
      { code: 'GNC', label: 'Ganache', hex: '#462417', undertone: 'Neutral', finish: 'Satin', stock: 10 },
    ],
  },
  {
    sku: 'HS-CNC-ELF-07',
    subcategory: 'Concealer',
    brandName: 'e.l.f. Cosmetics',
    origin: 'USA',
    tagline: 'Accessible vegan performance makeup',
    name: 'Hydrating Camo Concealer',
    finish: 'Satin',
    price: 750,
    originalPrice: 850,
    volumeNote: '6 ml',
    images: ['/assets/aistudio/bda1a8845a403458afa88bc47816b741_8c32e7ad.jpg'],
    description:
      'Full-coverage, satin-finish hydrating concealer infused with sodium hyaluronate and rose flower water across the official 25-shade range.',
    ingredients: 'Aqua, Cyclopentasiloxane, Butylene Glycol, Sodium Hyaluronate, Rosa Damascena Flower Water',
    benefits: ['25 official vegan shades', 'Satin hydrating full coverage', 'Large doe-foot precision wand'],
    howToUse: 'Apply dots under eyes and blemishes, allow to sit 10 seconds, then gently tap with a sponge.',
    tags: ['concealer', 'hydrating', 'vegan', 'satin', 'elf'],
    shades: [
      { code: 'FR', label: 'Fair Rose', hex: '#F4DED2', undertone: 'Cool', finish: 'Satin', stock: 14 },
      { code: 'FW', label: 'Fair Warm', hex: '#F2DCC3', undertone: 'Warm', finish: 'Satin', stock: 16 },
      { code: 'FB', label: 'Fair Beige', hex: '#F0D5BC', undertone: 'Neutral', finish: 'Satin', stock: 15 },
      { code: 'LI', label: 'Light Ivory', hex: '#EED2B4', undertone: 'Warm', finish: 'Satin', stock: 18 },
      { code: 'LS', label: 'Light Sand', hex: '#E7C5A2', undertone: 'Neutral', finish: 'Satin', stock: 22 },
      { code: 'LP', label: 'Light Peach', hex: '#E8BEA5', undertone: 'Cool', finish: 'Satin', stock: 16 },
      { code: 'LB', label: 'Light Beige', hex: '#E0BA96', undertone: 'Neutral', finish: 'Satin', stock: 20 },
      { code: 'MP', label: 'Medium Peach', hex: '#D8A98B', undertone: 'Cool', finish: 'Satin', stock: 18 },
      { code: 'MS', label: 'Medium Sand', hex: '#D5A77B', undertone: 'Warm', finish: 'Satin', stock: 20 },
      { code: 'MB', label: 'Medium Beige', hex: '#D1A076', undertone: 'Neutral', finish: 'Satin', stock: 24 },
      { code: 'MN', label: 'Medium Neutral', hex: '#CA976E', undertone: 'Neutral', finish: 'Satin', stock: 22 },
      { code: 'MW', label: 'Medium Warm', hex: '#C69062', undertone: 'Warm', finish: 'Satin', stock: 19 },
      { code: 'MG', label: 'Medium Golden', hex: '#C18B5B', undertone: 'Warm', finish: 'Satin', stock: 21 },
      { code: 'TS', label: 'Tan Sand', hex: '#B98256', undertone: 'Warm', finish: 'Satin', stock: 18 },
      { code: 'TW', label: 'Tan Walnut', hex: '#AC764C', undertone: 'Neutral', finish: 'Satin', stock: 16 },
      { code: 'TL', label: 'Tan Latte', hex: '#A46D45', undertone: 'Warm', finish: 'Satin', stock: 17 },
      { code: 'TN', label: 'Tan Neutral', hex: '#9D6742', undertone: 'Neutral', finish: 'Satin', stock: 18 },
      { code: 'DO', label: 'Deep Olive', hex: '#8E5B3A', undertone: 'Neutral', finish: 'Satin', stock: 14 },
      { code: 'DC', label: 'Deep Chestnut', hex: '#804D30', undertone: 'Cool', finish: 'Satin', stock: 15 },
      { code: 'DR', label: 'Deep Caramel', hex: '#7C4B2C', undertone: 'Warm', finish: 'Satin', stock: 14 },
      { code: 'DI', label: 'Deep Cinnamon', hex: '#714228', undertone: 'Warm', finish: 'Satin', stock: 13 },
      { code: 'RC', label: 'Rich Chocolate', hex: '#633721', undertone: 'Neutral', finish: 'Satin', stock: 14 },
      { code: 'RK', label: 'Rich Cocoa', hex: '#572F1E', undertone: 'Cool', finish: 'Satin', stock: 12 },
      { code: 'RW', label: 'Rich Walnut', hex: '#4D291A', undertone: 'Neutral', finish: 'Satin', stock: 11 },
      { code: 'RE', label: 'Rich Ebony', hex: '#3F2014', undertone: 'Neutral', finish: 'Satin', stock: 10 },
    ],
  },
  {
    sku: 'HS-CNC-F52-08',
    subcategory: 'Concealer',
    brandName: 'Daily Life Forever52',
    origin: 'India',
    tagline: 'Professional artistry makeup engineered to last',
    name: 'Complete Coverage Concealer',
    finish: 'Matte',
    price: 799,
    originalPrice: 899,
    volumeNote: '9 ml',
    images: ['/assets/aistudio/236b80a87a8e006eda4e41beff16e9b6_819f2bd4.jpg'],
    description:
      'High-pigment pro liquid concealer delivering full matte coverage with zero caking across 16 barista-inspired complexion shades.',
    ingredients: 'Aqua, Isododecane, Dimethicone, Cyclopentasiloxane, Glycerin, Trimethylsiloxysilicate',
    benefits: ['Maximum crease-free coverage', '16 undertone-rich shades', 'Sweat & humidity resistant'],
    howToUse: 'Place tiny dots on dark circles or pigmentation and buff seamlessly outward.',
    tags: ['concealer', 'pro', 'full-coverage', 'forever52'],
    shades: [
      { code: 'CC01', label: 'Vanilla', hex: '#F1D8C2', undertone: 'Neutral', finish: 'Matte', stock: 18 },
      { code: 'CC02', label: 'Whipped Cream', hex: '#F4DFCC', undertone: 'Cool', finish: 'Matte', stock: 16 },
      { code: 'CC03', label: 'Iced Coffee', hex: '#CFA079', undertone: 'Neutral', finish: 'Matte', stock: 20 },
      { code: 'CC04', label: 'Latte', hex: '#D8AB83', undertone: 'Warm', finish: 'Matte', stock: 22 },
      { code: 'CC05', label: 'Caramel', hex: '#AD754B', undertone: 'Warm', finish: 'Matte', stock: 18 },
      { code: 'CC06', label: 'Mocha', hex: '#7D4E32', undertone: 'Neutral', finish: 'Matte', stock: 15 },
      { code: 'CC07', label: 'French Vanilla', hex: '#ECD1B5', undertone: 'Warm', finish: 'Matte', stock: 17 },
      { code: 'CC08', label: 'Piccolo', hex: '#E1BA98', undertone: 'Neutral', finish: 'Matte', stock: 19 },
      { code: 'CC09', label: 'Breve', hex: '#C69166', undertone: 'Warm', finish: 'Matte', stock: 18 },
      { code: 'CC10', label: 'Frappuchino', hex: '#BA8459', undertone: 'Warm', finish: 'Matte', stock: 16 },
      { code: 'CC11', label: 'Coral', hex: '#E1936A', undertone: 'Warm', finish: 'Matte', stock: 17 },
      { code: 'CC12', label: 'Milkshake', hex: '#E9C9B2', undertone: 'Cool', finish: 'Matte', stock: 16 },
      { code: 'CC13', label: 'Swiss Coffee', hex: '#DFB691', undertone: 'Neutral', finish: 'Matte', stock: 20 },
      { code: 'CC14', label: 'Buttermilk', hex: '#EED5B9', undertone: 'Warm', finish: 'Matte', stock: 18 },
      { code: 'CC15', label: 'Americano', hex: '#8F5938', undertone: 'Neutral', finish: 'Matte', stock: 14 },
      { code: 'CC16', label: 'Espresso', hex: '#5D3521', undertone: 'Neutral', finish: 'Matte', stock: 13 },
    ],
  },
];

const COMPACT_SPECS: CuratedShadeProductSpec[] = [
  {
    sku: 'HS-CMP-MAY-01',
    subcategory: 'Compact & Setting Powder',
    brandName: 'Maybelline New York',
    origin: 'USA',
    tagline: 'Effortless city-proof makeup',
    name: 'Fit Me Matte + Poreless Powder',
    finish: 'Matte',
    price: 269,
    originalPrice: 315,
    volumeNote: '6 g',
    images: ['/assets/aistudio/c51239e9c1ed87c873ea5451e196de9c_f14236d0.jpg'],
    description:
      'Oil-absorbing matte pressed compact powder with SPF 28 PA+++ that blurs pores and controls shine for up to 12 hours.',
    ingredients: 'Talc, Perlite, Triisostearin, Phenyl Trimethicone, Magnesium Stearate, Caprylyl Glycol',
    benefits: ['12H shine control & SPF 28', 'Soft-focus pore blurring', 'Velvet matte finish'],
    howToUse: 'Press gently with the included puff over T-zone and set liquid makeup.',
    tags: ['compact', 'powder', 'matte', 'spf', 'maybelline'],
    shades: [
      { code: '115', label: '115 Ivory', hex: '#F2D8C4', undertone: 'Cool', finish: 'Matte', stock: 22 },
      { code: '128', label: '128 Warm Nude', hex: '#DCA97E', undertone: 'Warm', finish: 'Matte', stock: 28 },
      { code: '220', label: '220 Natural Beige', hex: '#D39E72', undertone: 'Neutral', finish: 'Matte', stock: 25 },
      { code: '235', label: '235 Pure Beige', hex: '#C69063', undertone: 'Neutral', finish: 'Matte', stock: 20 },
      { code: '310', label: '310 Sun Beige', hex: '#B97E51', undertone: 'Warm', finish: 'Matte', stock: 21 },
      { code: '330', label: '330 Toffee', hex: '#8F5632', undertone: 'Neutral', finish: 'Matte', stock: 16 },
    ],
  },
  {
    sku: 'HS-CMP-LAK-02',
    subcategory: 'Compact & Setting Powder',
    brandName: 'Lakmé',
    origin: 'India',
    tagline: 'Runway-inspired Indian beauty icon',
    name: 'Forever Matte Compact',
    finish: 'Matte',
    price: 299,
    originalPrice: 350,
    volumeNote: '9 g',
    images: ['/assets/aistudio/83c7766c1cbbf803bcc431ada1a3dd7d_d0c5e707.jpg'],
    description:
      'Ultra-lightweight pressed matte compact with micro-milled powders for a silky, oil-free soft-matte complexion all day.',
    ingredients: 'Talc, Mica, Silica, Dimethicone, Zinc Stearate, Tocopheryl Acetate',
    benefits: ['Smooth everyday matte finish', 'Micro-fine non-cakey texture', 'Built-in mirror & sponge'],
    howToUse: 'Sweep lightly across the face with a powder brush or pat with the included sponge.',
    tags: ['compact', 'matte', 'lakme', 'everyday'],
    shades: [
      { code: 'FM01', label: 'Ivory', hex: '#F1D9C5', undertone: 'Cool', finish: 'Matte', stock: 20 },
      { code: 'FM02', label: 'Marble', hex: '#E8C9B0', undertone: 'Neutral', finish: 'Matte', stock: 22 },
      { code: 'FM03', label: 'Shell', hex: '#E2BA9A', undertone: 'Cool', finish: 'Matte', stock: 21 },
      { code: 'FM04', label: 'Natural', hex: '#D8AB83', undertone: 'Neutral', finish: 'Matte', stock: 25 },
      { code: 'FM05', label: 'Beige', hex: '#C8956A', undertone: 'Warm', finish: 'Matte', stock: 20 },
    ],
  },
  {
    sku: 'HS-CMP-KAY-03',
    subcategory: 'Compact & Setting Powder',
    brandName: 'Kay Beauty',
    origin: 'India',
    tagline: 'Comfort-first artistry by Katrina Kaif',
    name: 'Matte Compact',
    finish: 'Matte',
    price: 899,
    originalPrice: 999,
    volumeNote: '9 g',
    images: ['/assets/aistudio/a79014ace3d8cb1941cd699b7c597363_3c6da5e4.jpg'],
    description:
      'Enriched with avocado and mango butter, this ultra-smooth matte compact sets makeup seamlessly without clinging to dry patches.',
    ingredients: 'Talc, Mica, Persea Gratissima Oil, Mangifera Indica Seed Butter, Silica, Dimethicone',
    benefits: ['Avocado & mango butter nourishment', 'Velvety soft-blur matte finish', '8 undertone-matched shades'],
    howToUse: 'Tap onto shiny areas or sweep across the whole face for an airbrushed matte finish.',
    tags: ['compact', 'matte', 'hydrating', 'kay-beauty'],
    shades: [
      { code: '100Y', label: '100Y Light', hex: '#F1D8BE', undertone: 'Warm', finish: 'Matte', stock: 16 },
      { code: '110N', label: '110N Light', hex: '#ECD0B6', undertone: 'Neutral', finish: 'Matte', stock: 18 },
      { code: '120P', label: '120P Light', hex: '#E9C5B3', undertone: 'Cool', finish: 'Matte', stock: 17 },
      { code: '130N', label: '130N Medium', hex: '#DFB690', undertone: 'Neutral', finish: 'Matte', stock: 20 },
      { code: '140Y', label: '140Y Medium', hex: '#D9AD7E', undertone: 'Warm', finish: 'Matte', stock: 24 },
      { code: '150N', label: '150N Medium', hex: '#CEA076', undertone: 'Neutral', finish: 'Matte', stock: 22 },
      { code: '160N', label: '160N Medium', hex: '#C49268', undertone: 'Neutral', finish: 'Matte', stock: 19 },
      { code: '170P', label: '170P Tan', hex: '#B47B5B', undertone: 'Cool', finish: 'Matte', stock: 16 },
    ],
  },
  {
    sku: 'HS-CMP-FCD-04',
    subcategory: 'Compact & Setting Powder',
    brandName: 'Faces Canada',
    origin: 'India',
    tagline: 'Weightless everyday color artistry',
    name: 'Weightless Stay Matte Compact',
    finish: 'Matte',
    price: 249,
    originalPrice: 299,
    volumeNote: '9 g',
    images: ['/assets/aistudio/c94a7a8cd9ac36d797dc10b02b45be0d_c879dddd.jpg'],
    description:
      'Featherlight pressed compact enriched with vitamin E and shea butter that absorbs excess oil while keeping skin comfortably matte.',
    ingredients: 'Talc, Silica, Butyrospermum Parkii Butter, Tocopheryl Acetate, Mica, Dimethicone',
    benefits: ['Vitamin E & shea butter enriched', 'Non-drying matte oil control', 'Blends invisibly over skin'],
    howToUse: 'Buff gently over primed skin or foundation using the soft sponge puff.',
    tags: ['compact', 'weightless', 'matte', 'faces-canada'],
    shades: [
      { code: '01', label: 'Ivory 01', hex: '#F1D8C2', undertone: 'Cool', finish: 'Matte', stock: 20 },
      { code: '02', label: 'Natural 02', hex: '#E4C2A2', undertone: 'Neutral', finish: 'Matte', stock: 24 },
      { code: '03', label: 'Beige 03', hex: '#D8AB83', undertone: 'Neutral', finish: 'Matte', stock: 22 },
      { code: '04', label: 'Sand 04', hex: '#CFA075', undertone: 'Warm', finish: 'Matte', stock: 21 },
      { code: '05', label: 'Almond 05', hex: '#BA845B', undertone: 'Warm', finish: 'Matte', stock: 18 },
      { code: '06', label: 'Honey 06', hex: '#A87046', undertone: 'Warm', finish: 'Matte', stock: 16 },
    ],
  },
  {
    sku: 'HS-CMP-NYK-05',
    subcategory: 'Compact & Setting Powder',
    brandName: 'Nykaa Cosmetics',
    origin: 'India',
    tagline: 'Playful Indian beauty essentials',
    name: 'All Day Matte Compact Powder',
    finish: 'Matte',
    price: 279,
    originalPrice: 325,
    volumeNote: '9 g',
    images: ['/assets/aistudio/9a27f0755c57ecd97f32212103ba6206_1c7c05bb.jpg'],
    description:
      'Long-wearing oil-control matte compact with SPF 15 that keeps your base fresh, shine-free, and smooth through humid days.',
    ingredients: 'Talc, Silica, Dimethicone, Titanium Dioxide, Zinc Stearate, Tocopherol',
    benefits: ['12H oil-free matte finish', 'SPF 15 daily UV shield', '7 inclusive Indian shades'],
    howToUse: 'Apply across face focusing on T-zone for instant shine control and touch-ups.',
    tags: ['compact', 'matte', 'oil-control', 'nykaa'],
    shades: [
      { code: '01', label: 'Ivory', hex: '#F2D8C2', undertone: 'Cool', finish: 'Matte', stock: 20 },
      { code: '02', label: 'Natural', hex: '#E5C3A2', undertone: 'Neutral', finish: 'Matte', stock: 22 },
      { code: '03', label: 'Beige', hex: '#D8AB83', undertone: 'Neutral', finish: 'Matte', stock: 25 },
      { code: '04', label: 'Warm Sand', hex: '#CCA074', undertone: 'Warm', finish: 'Matte', stock: 20 },
      { code: '05', label: 'Honey', hex: '#BA8559', undertone: 'Warm', finish: 'Matte', stock: 18 },
      { code: '06', label: 'Caramel', hex: '#9D653C', undertone: 'Warm', finish: 'Matte', stock: 16 },
      { code: '07', label: 'Mocha', hex: '#7A4A2D', undertone: 'Neutral', finish: 'Matte', stock: 14 },
    ],
  },
  {
    sku: 'HS-CMP-HUD-06',
    subcategory: 'Compact & Setting Powder',
    brandName: 'Huda Beauty',
    origin: 'UAE',
    tagline: 'Red-carpet sculpting & luminous artistry',
    name: 'Easy Bake Loose Baking & Setting Powder',
    finish: 'Matte',
    price: 3450,
    originalPrice: 3750,
    volumeNote: '20 g',
    images: ['/assets/aistudio/2249494d91fdb30cc59ebbf967ccfb2d__1__fd190f96.jpg'],
    description:
      'Ultra-fine silky loose baking and setting powder infused with vitamin E that blurs pores, brightens under-eyes, and sets makeup for up to 10 hours without flashback.',
    ingredients: 'Talc, Synthetic Fluorphlogopite, Silica, Dimethicone, Tocopheryl Acetate, Oryza Sativa Starch',
    benefits: ['Airbrushed zero-flashback finish', '10H shine control & creaseless set', 'Ultra-finely milled silk veil'],
    howToUse: 'Press generously under the eyes with a damp sponge or powder puff; dust away excess after 3 minutes.',
    tags: ['setting-powder', 'loose-powder', 'baking', 'huda-beauty'],
    shades: [
      { code: 'PC', label: 'Pound Cake', hex: '#F1D4B4', undertone: 'Warm', finish: 'Matte', stock: 22 },
      { code: 'CC', label: 'Cupcake', hex: '#F3D8D0', undertone: 'Cool', finish: 'Matte', stock: 16 },
      { code: 'BB', label: 'Banana Bread', hex: '#E6BF8D', undertone: 'Warm', finish: 'Matte', stock: 18 },
      { code: 'KN', label: 'Kunafa', hex: '#B9804D', undertone: 'Warm', finish: 'Matte', stock: 14 },
    ],
  },
];

const HIGHLIGHTER_SPECS: CuratedShadeProductSpec[] = [
  {
    sku: 'HS-HLT-MAY-01',
    subcategory: 'Highlighters',
    brandName: 'Maybelline New York',
    origin: 'USA',
    tagline: 'Effortless city-proof makeup',
    name: 'Master Chrome Metallic Highlighter',
    finish: 'Satin',
    price: 599,
    originalPrice: 699,
    volumeNote: '6.7 g',
    images: ['/assets/aistudio/ad0140908c645a0718b4a44eef4456ba_22487b36.jpg'],
    description:
      'High-impact metallic powder highlighter formulated with reflective pearl pigments that create an intense molten chrome glow on cheekbones and high points.',
    ingredients: 'Caprylic/Capric Triglyceride, Bis-Diglyceryl Polyacyladipate-2, Diisostearyl Malate, Synthetic Fluorphlogopite, Mica',
    benefits: ['Molten metallic chrome radiance', 'Buildable mirror-like glow', 'Silky blendable pressed powder'],
    howToUse: 'Sweep lightly onto cheekbones, brow bone, and cupid’s bow with a fan or tapered brush.',
    tags: ['highlighter', 'metallic', 'glow', 'maybelline'],
    shades: [
      { code: '100', label: 'Molten Gold', hex: '#E6BD80', undertone: 'Warm', finish: 'Satin', stock: 24 },
      { code: '050', label: 'Molten Rose Gold', hex: '#E5B2A5', undertone: 'Cool', finish: 'Satin', stock: 20 },
      { code: '070', label: 'Molten Peach', hex: '#E8B38F', undertone: 'Warm', finish: 'Satin', stock: 18 },
    ],
  },
  {
    sku: 'HS-HLT-RAR-02',
    subcategory: 'Highlighters',
    brandName: 'Rare Beauty',
    origin: 'USA',
    tagline: 'Weightless luminous self-expression',
    name: 'Positive Light Silky Touch Highlighter',
    finish: 'Satin',
    price: 2950,
    originalPrice: 3250,
    volumeNote: '2.8 g',
    images: ['/assets/aistudio/2e59721464ce76ab85c393bbb92ea47a_7b6e1143.jpg'],
    description:
      'Weightless glass-skin highlighter infused with ultra-fine micro-shimmers that melt seamlessly into skin for a smooth, luminous radiance without glitter.',
    ingredients: 'Synthetic Fluorphlogopite, Dimethicone, Octyldodecyl Stearoyl Stearate, Mica, Silica',
    benefits: ['Glass-skin smooth luminous finish', 'No-glitter micro-shimmer pearls', 'Transfer-resistant all-day glow'],
    howToUse: 'Lightly tap onto the tops of cheekbones, nose bridge, and inner corners for soft sunlit radiance.',
    tags: ['highlighter', 'glass-skin', 'rare-beauty', 'luminous'],
    shades: [
      { code: 'ENL', label: 'Enlighten', hex: '#F3E3CF', undertone: 'Neutral', finish: 'Satin', stock: 18 },
      { code: 'MSM', label: 'Mesmerize', hex: '#E6B9AE', undertone: 'Cool', finish: 'Satin', stock: 20 },
      { code: 'EXH', label: 'Exhilarate', hex: '#ECC696', undertone: 'Warm', finish: 'Satin', stock: 22 },
      { code: 'FLT', label: 'Flaunt', hex: '#DBA86A', undertone: 'Warm', finish: 'Satin', stock: 16 },
      { code: 'MGN', label: 'Magnetize', hex: '#C6885E', undertone: 'Warm', finish: 'Satin', stock: 14 },
    ],
  },
  {
    sku: 'HS-HLT-FNT-03',
    subcategory: 'Highlighters',
    brandName: 'Fenty Beauty',
    origin: 'USA',
    tagline: 'Inclusive beauty made for all',
    name: 'Killawatt Freestyle Highlighter',
    finish: 'Satin',
    price: 3650,
    originalPrice: 3950,
    volumeNote: '8 g',
    images: ['/assets/aistudio/d09311b03045ba1b522ef38f9accdee9_bdc46b16.jpg'],
    description:
      'Weightless cream-to-powder long-wear highlighter featuring iconic solo shades and duo compacts for effortless day-to-night luminosity.',
    ingredients: 'Dimethicone, Isododecane, Mica, Synthetic Fluorphlogopite, Calcium Sodium Borosilicate',
    benefits: ['Cream-to-powder seamless melt', 'Iconic solo & duo shimmer shades', 'Zero-fallout luminous wear'],
    howToUse: 'Use the subtle sheen side for daytime radiance and layer the supercharged side for evening glamour.',
    tags: ['highlighter', 'duo', 'fenty-beauty', 'luxury'],
    shades: [
      { code: 'LDFC', label: 'Lightning Dust / Fire Crystal', hex: '#F2DCCD', undertone: 'Cool', finish: 'Satin', stock: 18 },
      { code: 'GDCP', label: 'Girl Next Door / Chic Phreak', hex: '#E7AAB0', undertone: 'Cool', finish: 'Satin', stock: 16 },
      { code: 'MMHB', label: 'Mean Money / Hustla Baby', hex: '#E8BC96', undertone: 'Warm', finish: 'Satin', stock: 20 },
      { code: 'TW', label: 'Trophy Wife', hex: '#E6BE4F', undertone: 'Warm', finish: 'Satin', stock: 14 },
      { code: 'MM', label: 'Metal Moon', hex: '#F0ECE6', undertone: 'Neutral', finish: 'Satin', stock: 15 },
    ],
  },
  {
    sku: 'HS-HLT-ELF-04',
    subcategory: 'Highlighters',
    brandName: 'e.l.f. Cosmetics',
    origin: 'USA',
    tagline: 'Accessible vegan performance makeup',
    name: 'Halo Glow Highlight Beauty Wand',
    finish: 'Glossy',
    price: 1050,
    originalPrice: 1200,
    volumeNote: '10 ml',
    images: ['/assets/aistudio/abdb1396484a4b085c3f924c94f3023a_9b63ff99.jpg'],
    description:
      'Liquid highlighter wand with a soft cushion applicator infused with squalane for a dewy, radiant soft-focus glow in seconds.',
    ingredients: 'Aqua, Isododecane, Squalane, Mica, Glycerin, Synthetic Fluorphlogopite',
    benefits: ['Squalane-infused dewy radiance', 'Cushion tip mess-free wand', 'Buildable sheer-to-glow finish'],
    howToUse: 'Gently squeeze until shimmer appears, dot along cheekbones, and blend upward with fingertips or sponge.',
    tags: ['highlighter', 'liquid', 'wand', 'dewy', 'elf'],
    shades: [
      { code: 'CC', label: 'Champagne Campaign', hex: '#EED1AF', undertone: 'Warm', finish: 'Glossy', stock: 22 },
      { code: 'RQ', label: 'Rose Quartz', hex: '#EABFC2', undertone: 'Cool', finish: 'Glossy', stock: 20 },
      { code: 'LG', label: 'Liquid Gold', hex: '#E2B66D', undertone: 'Warm', finish: 'Glossy', stock: 18 },
    ],
  },
  {
    sku: 'HS-HLT-KAY-05',
    subcategory: 'Highlighters',
    brandName: 'Kay Beauty',
    origin: 'India',
    tagline: 'Comfort-first artistry by Katrina Kaif',
    name: 'Illuminating Highlighter',
    finish: 'Satin',
    price: 899,
    originalPrice: 999,
    volumeNote: '7 g',
    images: ['/assets/aistudio/kay_illuminating_highlighter.jpg'],
    description:
      'Silky embossed pressed powder highlighter crafted with finely milled pearls that catch warm light naturally without emphasizing skin texture.',
    ingredients: 'Mica, Talc, Dimethicone, Synthetic Fluorphlogopite, Tocopheryl Acetate, Silica',
    benefits: ['Texture-blurring soft shimmer', 'Tailored for Indian skin tones', 'Smooth one-swipe pigment'],
    howToUse: 'Lightly dust along cheekbones, brow bone, and collarbones for a lit-from-within glow.',
    tags: ['highlighter', 'illuminating', 'kay-beauty', 'glow'],
    shades: [
      { code: 'CF', label: 'Champagne Fizz', hex: '#F0D3AE', undertone: 'Warm', finish: 'Satin', stock: 20 },
      { code: 'RQ', label: 'Rose Quartz', hex: '#E9BDC0', undertone: 'Cool', finish: 'Satin', stock: 18 },
      { code: 'SG', label: 'Sunlit Gold', hex: '#E0B46C', undertone: 'Warm', finish: 'Satin', stock: 22 },
    ],
  },
];

const LIPSTICK_SPECS: CuratedShadeProductSpec[] = [
  {
    sku: 'HS-LIP-MAC-01',
    subcategory: 'Lipsticks',
    brandName: 'MAC Cosmetics',
    origin: 'Canada',
    tagline: 'Backstage artistry colour authority',
    name: 'MACximal Silky Matte Lipstick',
    finish: 'Matte',
    price: 2550,
    originalPrice: 2750,
    volumeNote: '3.5 g',
    images: [
      '/assets/aistudio/b52b6c0408f9cc18bfb72ffdf0d0e6e4_fae83836.jpg',
      '/assets/aistudio/1a7727f183fe15d04f3c32c3a5614595_96c030f5.jpg',
    ],
    description:
      'Iconic silky matte bullet lipstick upgraded with coconut oil, organic shea butter, and cocoa butter for 12-hour full-pigment colour and comfortable non-drying wear.',
    ingredients: 'Octyldodecanol, Neopentyl Glycol Diheptanoate, Synthetic Wax, Cocos Nucifera Oil, Butyrospermum Parkii Butter',
    benefits: ['12H rich silky matte colour', 'Non-drying butter-infused comfort', 'Does not bleed or feather'],
    howToUse: 'Apply directly from bullet or define edges with a matching lip liner first.',
    tags: ['lipstick', 'matte', 'mac', 'iconic', 'long-wear'],
    shades: [
      { code: '607', label: 'Ruby Woo', hex: '#B51F2B', undertone: 'Cool', finish: 'Matte', stock: 26 },
      { code: '617', label: 'Velvet Teddy', hex: '#A97365', undertone: 'Warm', finish: 'Matte', stock: 24 },
      { code: '630', label: 'Mehr', hex: '#A95E68', undertone: 'Cool', finish: 'Matte', stock: 25 },
      { code: '602', label: 'Chili', hex: '#A53528', undertone: 'Warm', finish: 'Matte', stock: 20 },
      { code: '626', label: 'Whirl', hex: '#885850', undertone: 'Neutral', finish: 'Matte', stock: 18 },
    ],
  },
  {
    sku: 'HS-LIP-MAY-02',
    subcategory: 'Lipsticks',
    brandName: 'Maybelline New York',
    origin: 'USA',
    tagline: 'Effortless city-proof makeup',
    name: 'SuperStay Matte Ink',
    finish: 'Matte',
    price: 699,
    originalPrice: 799,
    volumeNote: '5 ml',
    images: [
      '/assets/aistudio/6b5cfad1e0f1b6842758123ce9724670_f2e01331.jpg',
      '/assets/aistudio/6849df4fa3480341fec612ac45d24abc_99e55997.jpg',
    ],
    description:
      'High-impact transfer-proof liquid matte lipstick delivering up to 16 hours of saturated velvet colour with a precision arrow applicator.',
    ingredients: 'Dimethicone, Trimethylsiloxysilicate, Isododecane, Nylon-611/Dimethicone Copolymer, C30-45 Alkyldimethylsilyl Polypropylsilsesquioxane',
    benefits: ['16H smudge- & transfer-proof', 'One-coat intense pigment', 'Precision arrow tip applicator'],
    howToUse: 'Apply starting from the center of upper lip and let dry completely for 2 minutes.',
    tags: ['lipstick', 'liquid-matte', 'transfer-proof', 'maybelline'],
    shades: [
      { code: '20', label: 'Pioneer', hex: '#A81C2E', undertone: 'Cool', finish: 'Matte', stock: 24 },
      { code: '15', label: 'Lover', hex: '#B9727B', undertone: 'Cool', finish: 'Matte', stock: 26 },
      { code: '70', label: 'Amazonian', hex: '#A35C48', undertone: 'Warm', finish: 'Matte', stock: 22 },
      { code: '65', label: 'Seductress', hex: '#B88378', undertone: 'Neutral', finish: 'Matte', stock: 20 },
      { code: '80', label: 'Ruler', hex: '#943546', undertone: 'Cool', finish: 'Matte', stock: 19 },
    ],
  },
  {
    sku: 'HS-LIP-LAK-03',
    subcategory: 'Lipsticks',
    brandName: 'Lakmé',
    origin: 'India',
    tagline: 'Runway-inspired Indian beauty icon',
    name: '9 to 5 Primer + Matte Lipstick',
    finish: 'Matte',
    price: 525,
    originalPrice: 599,
    volumeNote: '3.6 g',
    images: ['/assets/aistudio/e7a1a6d2ee1f3531887f4aa503553a20_b1cd1cab.jpg'],
    description:
      'Long-wearing matte lip colour with built-in primer that glides effortlessly in one stroke and stays smooth for 12 hours.',
    ingredients: 'Dimethicone, Caprylic/Capric Triglyceride, Synthetic Wax, Silica, Tocopheryl Acetate',
    benefits: ['Built-in smoothing lip primer', '12H crease-free matte wear', 'Intense one-stroke payoff'],
    howToUse: 'Swipe straight onto bare lips — no separate lip primer required.',
    tags: ['lipstick', 'matte', 'primer', 'lakme'],
    shades: [
      { code: 'RC', label: 'Red Coat', hex: '#A91F2C', undertone: 'Cool', finish: 'Matte', stock: 22 },
      { code: 'BV', label: 'Blush Velvet', hex: '#B76871', undertone: 'Cool', finish: 'Matte', stock: 24 },
      { code: 'RS', label: 'Rosy Sunday', hex: '#C6747D', undertone: 'Neutral', finish: 'Matte', stock: 20 },
      { code: 'CC', label: 'Coffee Command', hex: '#7B4638', undertone: 'Warm', finish: 'Matte', stock: 19 },
      { code: 'PB', label: 'Pink Bureau', hex: '#B8546F', undertone: 'Cool', finish: 'Matte', stock: 18 },
    ],
  },
  {
    sku: 'HS-LIP-NYK-04',
    subcategory: 'Lipsticks',
    brandName: 'Nykaa Cosmetics',
    origin: 'India',
    tagline: 'Playful Indian beauty essentials',
    name: 'Matte To Last Liquid Lipstick',
    finish: 'Matte',
    price: 599,
    originalPrice: 675,
    volumeNote: '6 ml',
    images: ['/assets/aistudio/nykaa_matte_liquid_lipstick.jpg'],
    description:
      'Featherlight vitamin E-enriched liquid matte lipstick inspired by iconic Indian destinations and rituals with transfer-proof suede finish.',
    ingredients: 'Isododecane, Trimethylsiloxysilicate, Cyclopentasiloxane, Dimethicone, Tocopheryl Acetate',
    benefits: ['Weightless suede-matte finish', 'Vitamin E conditioning comfort', 'Zero-transfer kiss-proof wear'],
    howToUse: 'Outline lips with the wand tip and fill in evenly with a single smooth coat.',
    tags: ['lipstick', 'liquid-matte', 'nykaa', 'indian-shades'],
    shades: [
      { code: 'MK', label: 'Madras Kaapi', hex: '#814C3D', undertone: 'Warm', finish: 'Matte', stock: 25 },
      { code: 'CH', label: 'Chai', hex: '#9D5D51', undertone: 'Warm', finish: 'Matte', stock: 28 },
      { code: 'GL', label: 'Gulabi', hex: '#C25F74', undertone: 'Cool', finish: 'Matte', stock: 22 },
      { code: 'BH', label: 'Boho', hex: '#9B5661', undertone: 'Neutral', finish: 'Matte', stock: 20 },
      { code: 'MH', label: 'Maharani', hex: '#961E31', undertone: 'Cool', finish: 'Matte', stock: 18 },
    ],
  },
  {
    sku: 'HS-LIP-HUD-05',
    subcategory: 'Lipsticks',
    brandName: 'Huda Beauty',
    origin: 'UAE',
    tagline: 'Red-carpet sculpting & luminous artistry',
    name: 'Liquid Matte Ultra-Comfort Transfer-Proof Lipstick',
    finish: 'Matte',
    price: 2150,
    originalPrice: 2350,
    volumeNote: '4.2 ml',
    images: ['/assets/aistudio/aafbdb3bfdc6a130eae9327be15713e1_2150fb23.jpg'],
    description:
      'Vegan, ultra-comfortable transfer-proof liquid matte enriched with Huda’s Lip L.O.V.E. complex for supple, non-sticky 8-hour velvet wear.',
    ingredients: 'Isododecane, Trimethylsiloxysilicate, Dimethicone, Squalane, Lycopene, Olea Europaea Oil',
    benefits: ['8H ultra-comfort transfer-proof', 'Vegan Lip L.O.V.E. hydration complex', 'Velvet suede opacity'],
    howToUse: 'Apply a thin layer and keep lips slightly parted for 30 seconds to set flawlessly.',
    tags: ['lipstick', 'liquid-matte', 'huda-beauty', 'luxury'],
    shades: [
      { code: 'BMB', label: 'Bombshell', hex: '#B47B72', undertone: 'Neutral', finish: 'Matte', stock: 22 },
      { code: 'TRD', label: 'Trendsetter', hex: '#986353', undertone: 'Warm', finish: 'Matte', stock: 20 },
      { code: 'ICN', label: 'Icon', hex: '#A8585B', undertone: 'Neutral', finish: 'Matte', stock: 19 },
      { code: 'VNS', label: 'Venus', hex: '#9B756D', undertone: 'Cool', finish: 'Matte', stock: 18 },
      { code: 'FMS', label: 'Famous', hex: '#762B3A', undertone: 'Cool', finish: 'Matte', stock: 16 },
    ],
  },
  {
    sku: 'HS-LIP-CLT-06',
    subcategory: 'Lipsticks',
    brandName: 'Charlotte Tilbury',
    origin: 'UK',
    tagline: 'Red-carpet luminous luxury artistry',
    name: 'Matte Revolution Lipstick',
    finish: 'Matte',
    price: 3450,
    originalPrice: 3750,
    volumeNote: '3.5 g',
    images: ['/assets/aistudio/charlotte_tilbury_pillow_talk.jpg'],
    description:
      'Cashmere-soft modern matte lipstick enriched with lipstick tree and orchid extracts to hydrate, smooth, and sculpt lips with a luminous matte veil.',
    ingredients: 'Neopentyl Glycol Dicaprylate/Dicaprate, Trimethylolpropane Triisostearate, Dimethicone, Bixa Orellana Seed Extract, Orchid Extract',
    benefits: ['Hydrating cashmere-matte texture', 'Square-angled sculpting bullet tip', 'Iconic Pillow Talk rose-nude edit'],
    howToUse: 'Use the square tip to trace the cupid’s bow and fill lips for fuller-looking definition.',
    tags: ['lipstick', 'matte', 'luxury', 'charlotte-tilbury', 'pillow-talk'],
    shades: [
      { code: 'PT', label: 'Pillow Talk', hex: '#B97876', undertone: 'Neutral', finish: 'Matte', stock: 28 },
      { code: 'PTM', label: 'Pillow Talk Medium', hex: '#9B585B', undertone: 'Warm', finish: 'Matte', stock: 24 },
      { code: 'WNS', label: 'Walk of No Shame', hex: '#8F383C', undertone: 'Warm', finish: 'Matte', stock: 20 },
      { code: 'VV', label: 'Very Victoria', hex: '#A37067', undertone: 'Neutral', finish: 'Matte', stock: 18 },
      { code: 'RCR', label: 'Red Carpet Red', hex: '#A61C24', undertone: 'Cool', finish: 'Matte', stock: 19 },
    ],
  },
  {
    sku: 'HS-LIP-KKO-07',
    subcategory: 'Lipsticks',
    brandName: 'KIKO Milano',
    origin: 'Italy',
    tagline: 'Milanese runway color sophistication',
    name: 'Velvet Passion Matte Lipstick',
    finish: 'Matte',
    price: 1190,
    originalPrice: 1350,
    volumeNote: '3.5 g',
    images: ['/assets/aistudio/d7858c0415a4c366795f3d5349b34110_03495b4c.jpg'],
    description:
      'Creamy matte Italian lip colour delivering high-pigment coverage that blends softly without settling into lip lines.',
    ingredients: 'Caprylic/Capric Triglyceride, Synthetic Wax, Dimethicone, Silica, Mica, Tocopherol',
    benefits: ['Creamy soft-matte comfort', 'Rich Milanese velvet pigments', 'Sleek magnetic feel'],
    howToUse: 'Apply smoothly from the center of lips outward for velvety full colour.',
    tags: ['lipstick', 'matte', 'kiko-milano', 'italian'],
    shades: [
      { code: 'RM', label: 'Rosy Mauve', hex: '#A86976', undertone: 'Cool', finish: 'Matte', stock: 18 },
      { code: 'WR', label: 'Warm Rose', hex: '#B96B6B', undertone: 'Warm', finish: 'Matte', stock: 20 },
      { code: 'CR', label: 'Classic Red', hex: '#AE1F2B', undertone: 'Cool', finish: 'Matte', stock: 19 },
      { code: 'BG', label: 'Burgundy', hex: '#6E2433', undertone: 'Cool', finish: 'Matte', stock: 16 },
      { code: 'CC', label: 'Cocoa', hex: '#72463A', undertone: 'Neutral', finish: 'Matte', stock: 17 },
    ],
  },
  {
    sku: 'HS-LIP-SWB-08',
    subcategory: 'Lipsticks',
    brandName: 'Swiss Beauty',
    origin: 'India',
    tagline: 'Trend-led affordable luxury beauty',
    name: 'Non Transfer Matte Lipstick',
    finish: 'Matte',
    price: 299,
    originalPrice: 349,
    volumeNote: '3.8 g',
    images: ['/assets/aistudio/26235cbd4a88f3c5ce273e28a62afdd6__1__154f7955.jpg'],
    description:
      'Intensely pigmented non-transfer matte bullet lipstick engineered to stay vibrant, smudge-proof, and comfortable all day.',
    ingredients: 'Dimethicone, Isododecane, Polyethylene, Trimethylsiloxysilicate, Tocopheryl Acetate',
    benefits: ['Non-transfer matte bullet finish', 'Lightweight one-swipe pigment', 'All-day smudge resistance'],
    howToUse: 'Glide smoothly over clean, moisturized lips and blot gently for an airbrushed finish.',
    tags: ['lipstick', 'matte', 'non-transfer', 'swiss-beauty'],
    shades: [
      { code: 'NB', label: 'Nude Brown', hex: '#9E685B', undertone: 'Warm', finish: 'Matte', stock: 22 },
      { code: 'MP', label: 'Mauve Pink', hex: '#B26B7A', undertone: 'Cool', finish: 'Matte', stock: 24 },
      { code: 'WN', label: 'Wine', hex: '#6E2235', undertone: 'Cool', finish: 'Matte', stock: 18 },
      { code: 'BR', label: 'Brick Red', hex: '#9B3529', undertone: 'Warm', finish: 'Matte', stock: 20 },
      { code: 'CP', label: 'Coral Pink', hex: '#D16C6E', undertone: 'Warm', finish: 'Matte', stock: 19 },
    ],
  },
  {
    sku: 'HS-LIP-FCD-09',
    subcategory: 'Lipsticks',
    brandName: 'Faces Canada',
    origin: 'India',
    tagline: 'Weightless everyday color artistry',
    name: 'Comfy Matte Lipstick',
    finish: 'Matte',
    price: 399,
    originalPrice: 449,
    volumeNote: '3.4 g',
    images: ['/assets/aistudio/192a8706794cffa35c785c35c86c38d8_adb34f7d.jpg'],
    description:
      'Almond oil and vitamin E-infused comfy matte lipstick designed to deliver zero-dryness velvet colour that lasts up to 10 hours.',
    ingredients: 'Prunus Amygdalus Dulcis Oil, Dimethicone, Synthetic Wax, Tocopheryl Acetate, Silica',
    benefits: ['Almond oil & vitamin E comfort', 'Zero-dryness soft-matte wear', 'Everyday wearable shades'],
    howToUse: 'Apply across lips for effortless everyday velvet colour with lasting comfort.',
    tags: ['lipstick', 'matte', 'hydrating', 'faces-canada'],
    shades: [
      { code: 'TR', label: 'Tea Rose', hex: '#B66F71', undertone: 'Neutral', finish: 'Matte', stock: 22 },
      { code: 'FL', label: 'First Lady', hex: '#A84852', undertone: 'Cool', finish: 'Matte', stock: 20 },
      { code: 'PA', label: 'Pink About It', hex: '#C66A82', undertone: 'Cool', finish: 'Matte', stock: 19 },
      { code: 'NC', label: 'Natural Coco', hex: '#865346', undertone: 'Warm', finish: 'Matte', stock: 21 },
      { code: 'RC', label: 'Red Carpet', hex: '#A9202B', undertone: 'Cool', finish: 'Matte', stock: 18 },
    ],
  },
  {
    sku: 'HS-LIP-RAR-10',
    subcategory: 'Lipsticks',
    brandName: 'Rare Beauty',
    origin: 'USA',
    tagline: 'Weightless luminous self-expression',
    name: 'Kind Words Matte Lipstick',
    finish: 'Matte',
    price: 2350,
    originalPrice: 2590,
    volumeNote: '3.5 g',
    images: ['/assets/aistudio/rare_beauty_kind_words_lipstick.jpg'],
    description:
      'Buttery soft, pigment-rich matte lipstick infused with lotus, gardenia, and white water lily extracts that moves comfortably with your lips.',
    ingredients: 'Dimethicone, Caprylic/Capric Triglyceride, Nelumbo Nucifera Flower Extract, Gardenia Florida Fruit Extract, Tocopherol',
    benefits: ['Buttery pigment-rich soft matte', 'Botanical floral oil infusion', 'Cushiony flexible all-day wear'],
    howToUse: 'Swipe generously over lips; press lips together for a soft blurred cloud-matte look.',
    tags: ['lipstick', 'matte', 'rare-beauty', 'luxury'],
    shades: [
      { code: 'HMB', label: 'Humble', hex: '#AD696A', undertone: 'Neutral', finish: 'Matte', stock: 22 },
      { code: 'WRT', label: 'Worthy', hex: '#A16164', undertone: 'Cool', finish: 'Matte', stock: 20 },
      { code: 'CRT', label: 'Creative', hex: '#B4695D', undertone: 'Warm', finish: 'Matte', stock: 19 },
      { code: 'STR', label: 'Strong', hex: '#7D413E', undertone: 'Warm', finish: 'Matte', stock: 18 },
      { code: 'WIS', label: 'Wise', hex: '#7C504A', undertone: 'Neutral', finish: 'Matte', stock: 17 },
    ],
  },
];

const BLUSH_SPECS: CuratedShadeProductSpec[] = [
  {
    sku: 'HS-BLS-RAR-01',
    subcategory: 'Blush',
    brandName: 'Rare Beauty',
    origin: 'USA',
    tagline: 'Weightless luminous self-expression',
    name: 'Soft Pinch Liquid Blush',
    finish: 'Satin',
    price: 2950,
    originalPrice: 3200,
    volumeNote: '7.5 ml',
    images: ['/assets/aistudio/b9957ab4fe89092b1845c07fa8ceeb51_d1768977.jpg'],
    description:
      'Weightless, ultra-pigmented liquid blush that blends like a dream for a soft, lasting flush with just one tiny dot.',
    ingredients: 'Hydrogenated Polyisobutene, Dimethicone, Nelumbo Nucifera Flower Extract, Gardenia Florida Fruit Extract',
    benefits: ['One-dot high-pigment flush', 'Seamless radiant blend', 'Lasts 12+ hours without fading'],
    howToUse: 'Place 1 dot on the apple of each cheek and tap outward with fingertips or a blush brush.',
    tags: ['blush', 'liquid', 'rare-beauty', 'satin'],
    shades: [
      { code: 'EN', label: 'Encourage', hex: '#B9647A', undertone: 'Neutral', finish: 'Satin', stock: 22 },
      { code: 'HP', label: 'Hope', hex: '#C67D7E', undertone: 'Neutral', finish: 'Satin', stock: 25 },
      { code: 'JY', label: 'Joy', hex: '#D96F5D', undertone: 'Warm', finish: 'Satin', stock: 20 },
      { code: 'HP2', label: 'Happy', hex: '#D76F8B', undertone: 'Cool', finish: 'Satin', stock: 19 },
    ],
  },
  {
    sku: 'HS-BLS-BNY-02',
    subcategory: 'Blush',
    brandName: "Bunny's Creation",
    origin: 'India',
    tagline: 'Soft-focus velvet cheek artistry',
    name: 'Cream Blush',
    finish: 'Creamy',
    price: 799,
    originalPrice: 899,
    volumeNote: '5 g',
    images: ['/assets/aistudio/b0124d4e253cd4ed8fb71e0bcd024d59_d654e3d9.jpg'],
    description:
      'Melt-on-skin rose-gold compact cream blush with silky botanical emollients that gives cheeks a velvety, softly blurred romantic flush.',
    ingredients: 'Caprylic/Capric Triglyceride, Dimethicone, Shea Butter, Jojoba Esters, Tocopheryl Acetate',
    benefits: ['Velvety cream-to-skin melt', 'Mirror compact for touch-ups', 'Buildable romantic pigment'],
    howToUse: 'Warm slightly with fingertips and pat onto cheekbones for a fresh skin-like flush.',
    tags: ['blush', 'cream', 'dusty-rose', 'bunnys-creation'],
    shades: [
      { code: 'DR', label: 'Dusty Rose', hex: '#B87279', undertone: 'Cool', finish: 'Creamy', stock: 24 },
      { code: 'SP', label: 'Soft Peach', hex: '#D68D77', undertone: 'Warm', finish: 'Creamy', stock: 20 },
      { code: 'BR', label: 'Berry Flush', hex: '#A65468', undertone: 'Cool', finish: 'Creamy', stock: 18 },
    ],
  },
  {
    sku: 'HS-BLS-KKO-03',
    subcategory: 'Blush',
    brandName: 'KIKO Milano',
    origin: 'Italy',
    tagline: 'Milanese runway color sophistication',
    name: 'Velvet Touch Creamy Stick Blush',
    finish: 'Creamy',
    price: 1290,
    originalPrice: 1450,
    volumeNote: '10 g',
    images: ['/assets/aistudio/bc90565cc45dd3f3b49a33e3804d08a2_6285e060.jpg'],
    description:
      'Easy-glide creamy stick blush enriched with African walnut oil and soothing pistachio extract for luminous sculpted cheeks in one swipe.',
    ingredients: 'Caprylic/Capric Triglyceride, Candelilla Cera, Pistacia Vera Seed Oil, Mica, Tocopherol',
    benefits: ['Quick one-swipe stick format', 'Enriched with pistachio & walnut oil', 'Radiant velvet blend'],
    howToUse: 'Glide directly onto cheekbones and buff upward with fingertips or a dense brush.',
    tags: ['blush', 'stick', 'cream', 'kiko-milano'],
    shades: [
      { code: '01', label: 'Golden Peach', hex: '#D7887A', undertone: 'Warm', finish: 'Creamy', stock: 18 },
      { code: '02', label: 'Rosy Pink', hex: '#D17E8E', undertone: 'Cool', finish: 'Creamy', stock: 22 },
      { code: '03', label: 'Rosewood', hex: '#B16A6F', undertone: 'Neutral', finish: 'Creamy', stock: 20 },
    ],
  },
  {
    sku: 'HS-BLS-FCD-04',
    subcategory: 'Blush',
    brandName: 'Faces Canada',
    origin: 'India',
    tagline: 'Weightless everyday color artistry',
    name: 'Berry Blush',
    finish: 'Matte',
    price: 499,
    originalPrice: 575,
    volumeNote: '4.5 g',
    images: ['/assets/aistudio/f60612fb29df3cccd1664e3aa3ecc3ec_2d5e67e8.jpg'],
    description:
      'Pressed powder blush enriched with Goji berry oil and shea butter that delivers a smooth, buildable soft-matte flush.',
    ingredients: 'Talc, Mica, Lycium Barbarum Seed Oil, Butyrospermum Parkii Butter, Tocopheryl Acetate',
    benefits: ['Goji berry oil & shea butter', 'Smooth zero-patchiness blend', 'Natural everyday berry tint'],
    howToUse: 'Swirl a fluffy blush brush gently into the pan, tap excess, and sweep across cheeks.',
    tags: ['blush', 'powder', 'berry', 'faces-canada'],
    shades: [
      { code: 'BB01', label: 'Berry Pink', hex: '#CF7E92', undertone: 'Cool', finish: 'Matte', stock: 24 },
      { code: 'BB02', label: 'Coral Dew', hex: '#DA8777', undertone: 'Warm', finish: 'Matte', stock: 20 },
      { code: 'BB03', label: 'Rose Petal', hex: '#C6747D', undertone: 'Neutral', finish: 'Matte', stock: 22 },
    ],
  },
];

export const ALL_EXTENDED_MAKEUP_SPECS: CuratedShadeProductSpec[] = [
  ...CONCEALER_SPECS,
  ...COMPACT_SPECS,
  ...HIGHLIGHTER_SPECS,
  ...LIPSTICK_SPECS,
  ...BLUSH_SPECS,
];

export function applyExtendedMakeupOverhaul(db: HerSpaceDB, now: string): boolean {
  let changed = false;
  const makeupCatId = db.categories.find((c) => c.slug === 'makeup')?.id || 2;
  const allowedSkuSet = new Set(ALL_EXTENDED_MAKEUP_SPECS.map((s) => s.sku));

  const removedIds = new Set<number>();
  db.products = db.products.filter((prod) => {
    if (prod.sku.startsWith('HS-ADM-')) return true;

    const sub = prod.subcategory.trim().toLowerCase();
    const isReplacedMakeupSub =
      prod.categoryId === makeupCatId &&
      (sub === 'concealer' ||
        sub === 'compact & setting powder' ||
        sub === 'highlighters' ||
        sub === 'highlighter' ||
        sub === 'lipsticks' ||
        sub === 'lipstick' ||
        sub === 'blush');

    // Remove ALL Lip Gloss and Contour / Bronzer items from Makeup
    const isRemovedCategory =
      prod.categoryId === makeupCatId &&
      (/lip\s*gloss/i.test(sub) ||
        /contour|bronzer/i.test(sub) ||
        /\bcontour\b|\bbronzer\b|\blip\s*gloss\b/i.test(prod.name));

    if (isRemovedCategory) {
      removedIds.add(prod.id);
      changed = true;
      return false;
    }

    if (isReplacedMakeupSub && !allowedSkuSet.has(prod.sku)) {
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

  for (const spec of ALL_EXTENDED_MAKEUP_SPECS) {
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
        subcategory: spec.subcategory,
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
        tags: spec.tags,
        images: [...spec.images],
        imageStatus: 'VERIFIED',
        customImage: true,
        stockQuantity: spec.shades.reduce((sum, s) => sum + s.stock, 0),
        lowStockThreshold: 12,
        ratingAvg: 4.8,
        reviewCount: 64,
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
      prod.subcategory !== spec.subcategory ||
      prod.price !== spec.price ||
      prod.brandId !== brand.id ||
      JSON.stringify(prod.images) !== JSON.stringify(spec.images)
    ) {
      prod.name = spec.name;
      prod.brandId = brand.id;
      prod.subcategory = spec.subcategory;
      prod.price = spec.price;
      prod.originalPrice = spec.originalPrice;
      prod.description = spec.description;
      prod.ingredients = spec.ingredients;
      prod.benefits = spec.benefits;
      prod.howToUse = spec.howToUse;
      prod.finish = spec.finish;
      prod.tags = spec.tags;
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
      prod.optionDefinitions?.[0]?.values.length !== spec.shades.length ||
      JSON.stringify(prod.variants) !== JSON.stringify(spec.shades.map((s) => s.label))
    ) {
      prod.optionDefinitions = optDef;
      prod.productVariants = pvs;
      prod.shades = legacyShades;
      prod.variants = spec.shades.map((s) => s.label);
      prod.stockQuantity = pvs.reduce((sum, x) => sum + x.stockQuantity, 0);
      changed = true;
    }
  }

  return changed;
}
