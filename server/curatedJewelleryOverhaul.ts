import type { Brand, HerSpaceDB, Product } from './types';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

type JewelleryType = 'necklace' | 'earrings' | 'bracelet' | 'ring';

interface CuratedJewellerySpec {
  key: string;
  type: JewelleryType;
  brand: string;
  origin: string;
  name: string;
  price: number;
  originalPrice: number;
  image: string;
  description: string;
  materials: string;
  benefits: string[];
  care: string;
  variants: string[];
  occasions: string[];
  tags: string[];
  isTrending?: boolean;
  isBestseller?: boolean;
}

const CURATED_JEWELLERY: CuratedJewellerySpec[] = [
  // ───────── NECKLACES (7) ─────────
  {
    key: 'necklace-butterfly-leaf-pearl',
    type: 'necklace',
    brand: 'CaratLane',
    origin: 'India',
    name: 'Butterfly Leaf & Pearl Drop Necklace',
    price: 2899,
    originalPrice: 3499,
    image: '/assets/aistudio/16730a2b9869e5d49fa3a77e20649be0_38d4320e.jpg',
    description:
      'Delicate gold-toned asymmetrical necklace uniting a sculpted filigree butterfly, botanical leaf vine, luminous freshwater pearl accent, and a sparkling teardrop crystal drop.',
    materials: '18K Gold Vermeil, Cubic Zirconia Teardrop, Freshwater Pearl Accent',
    benefits: [
      'Asymmetrical botanical charm design frames the collarbone elegantly',
      'Lightweight fine cable chain sits smoothly for all-day comfort',
      'Adjustable clasp fits both choker and collarbone lengths',
    ],
    care: 'Store dry in the velvet pouch away from perfume and moisture; buff softly with a microfiber cloth.',
    variants: ['16 in', '18 in'],
    occasions: ['everyday', 'brunch', 'wedding', 'party'],
    tags: ['necklace', 'gold', 'butterfly', 'pearl', 'leaf', 'drop'],
    isTrending: true,
    isBestseller: true,
  },
  {
    key: 'necklace-celestial-north-star',
    type: 'necklace',
    brand: 'Missoma',
    origin: 'UK',
    name: 'Celestial North Star Charm Choker Necklace',
    price: 3450,
    originalPrice: 4100,
    image: '/assets/aistudio/0ff2a8c7ad763c55c494811b9c34a4b6_9e425307.jpg',
    description:
      'Radiant gold celestial choker necklace centered with a pavé sunburst North Star pendant and balanced with miniature star charms and bezel-set crystal droplets along the chain.',
    materials: '18K Gold Plated Brass, Pavé Cubic Zirconia Crystals',
    benefits: [
      'Iconic sunburst centerpiece adds effortless shimmer solo or layered',
      'Hypoallergenic nickel-free gold plating resists everyday dullness',
      'Extender links adapt smoothly from choker to princess length',
    ],
    care: 'Avoid direct water or hairspray; wipe gently after wear and store flat to prevent tangling.',
    variants: ['14 in', '16 in', '18 in'],
    occasions: ['everyday', 'party', 'evening', 'minimal'],
    tags: ['necklace', 'choker', 'pendant', 'gold', 'celestial', 'star', 'diamond'],
    isTrending: true,
    isBestseller: true,
  },
  {
    key: 'necklace-triple-layer-pearl-drop',
    type: 'necklace',
    brand: 'Serein Atelier',
    origin: 'France / India',
    name: 'Triple-Layer Pearl Drop Choker Necklace',
    price: 2650,
    originalPrice: 3200,
    image: '/assets/aistudio/1e32235bdbdf4ed38aa7fb7bd5c0e275_218c523f.jpg',
    description:
      'Graceful three-tier gold choker necklace combining alternating seed pearl stations, a fine micro-beaded chain, and delicate teardrop pearl drops that cascade effortlessly along the neckline.',
    materials: '18K Gold Plated Sterling Base, Simulated Freshwater & Teardrop Pearls',
    benefits: [
      'Pre-layered three-strand clasp keeps each tier cleanly spaced',
      'Warm ivory pearls pair seamlessly with linen, silk, and festive silhouettes',
      'Featherlight construction feels effortless from daytime to evening',
    ],
    care: 'Apply fragrance and skincare before clasping; keep dry inside a soft lined jewellery box.',
    variants: ['15 in', '17 in'],
    occasions: ['wedding', 'festive', 'brunch', 'party'],
    tags: ['necklace', 'choker', 'pearl', 'gold', 'layered'],
    isBestseller: true,
  },
  {
    key: 'necklace-dainty-bow-clover-lariat',
    type: 'necklace',
    brand: 'Swarovski',
    origin: 'Austria',
    name: 'Dainty Bow Clover Lariat Necklace',
    price: 3990,
    originalPrice: 4650,
    image: '/assets/aistudio/3abac32387390eaab4dffc56cc7772df_cd4ccc31.jpg',
    description:
      'Romantic gold lariat necklace featuring a pavé crystal ribbon bow tied at the center with twin staggered four-petal clover drops and sparkling crystal bezel stations along the chain.',
    materials: '18K Gold Tone Finish, Precision-Cut Crystal Pavé',
    benefits: [
      'Feminine bow motif creates an elongating Y-shaped neckline drop',
      'High-clarity crystal stones catch soft light from every angle',
      'Gift-ready signature keepsake pouch included',
    ],
    care: 'Polish lightly with a lint-free cloth and keep away from lotions, pools, and direct sprays.',
    variants: ['16 in', '18 in'],
    occasions: ['party', 'evening', 'wedding', 'everyday'],
    tags: ['necklace', 'lariat', 'pendant', 'bow', 'clover', 'gold', 'diamond'],
    isTrending: true,
  },
  {
    key: 'necklace-layered-diamond-clover',
    type: 'necklace',
    brand: 'Melorra',
    origin: 'India',
    name: 'Layered Diamond Clover Station Necklace',
    price: 3299,
    originalPrice: 3899,
    image: '/assets/aistudio/7b7c34d8a96d32711ea03d5251928bd3_126af894.jpg',
    description:
      'Refined double-strand gold station necklace dotted evenly with four-petal marquise diamond clover motifs for luminous, barely-there luxury that elevates open collars and knitwear.',
    materials: '18K Gold Vermeil, Round & Marquise Simulated Diamonds',
    benefits: [
      'Graduated dual chains give an instant curated stacked look',
      'Low-profile prong settings sit flat without flipping or snagging',
      'Timeless minimal brilliance suited for office and evening wear',
    ],
    care: 'Store separately in anti-tarnish pouch and clean gently with mild soapy water when needed.',
    variants: ['16 in', '18 in'],
    occasions: ['everyday', 'minimal', 'office', 'party'],
    tags: ['necklace', 'layered', 'clover', 'gold', 'diamond', 'minimal'],
    isBestseller: true,
  },
  {
    key: 'necklace-crystal-droplet-choker',
    type: 'necklace',
    brand: 'Mejuri',
    origin: 'Canada',
    name: 'Crystal Droplet Beaded Choker Necklace',
    price: 2799,
    originalPrice: 3350,
    image: '/assets/aistudio/8c185b2406aa33e80c8066dc9fa67b8f_4138f3af.jpg',
    description:
      'Minimalist gold satellite beaded choker necklace lined with alternating petite and solitaire crystal droplets that shimmer like morning dew right at the collarbone.',
    materials: '18K Gold Vermeil, High-Brilliance Cubic Zirconia Solitaires',
    benefits: [
      'Alternating crystal sizes add delicate rhythmic sparkle',
      'Fine beaded chain feels supple and breathable on the skin',
      'Ideal focal layer above longer pendant necklaces',
    ],
    care: 'Keep away from humid bathrooms and wipe lightly after wearing to protect the gold luster.',
    variants: ['14 in', '16 in'],
    occasions: ['party', 'everyday', 'minimal', 'evening'],
    tags: ['necklace', 'choker', 'crystal', 'gold', 'diamond', 'minimal'],
    isTrending: true,
  },
  {
    key: 'necklace-layered-curb-oval-solitaire',
    type: 'necklace',
    brand: 'Palmonas',
    origin: 'India',
    name: 'Layered Curb & Oval Solitaire Necklace',
    price: 2499,
    originalPrice: 2999,
    image: '/assets/aistudio/9dda2ae79a0f92b10952a71903e87648_de61c898.jpg',
    description:
      'Modern two-piece layered gold necklace pairing a sleek flat curb choker chain with a delicate box chain suspending a radiant east-west oval solitaire crystal pendant.',
    materials: '18K Waterproof Gold PVD over Stainless Steel, Oval-Cut CZ Solitaire',
    benefits: [
      'Waterproof sweat-safe demi-fine finish built for daily wear',
      'Contrasting curb and box chains lend quiet architectural poise',
      'Crisp east-west oval stone adds contemporary minimal glamour',
    ],
    care: 'Rinse lightly with clean water after workouts and pat dry with a soft cotton cloth.',
    variants: ['16 in', '18 in'],
    occasions: ['everyday', 'minimal', 'office', 'brunch'],
    tags: ['necklace', 'pendant', 'solitaire', 'gold', 'layered', 'diamond', 'minimal'],
    isBestseller: true,
  },

  // ───────── EARRINGS (4) ─────────
  {
    key: 'earrings-sterling-pearl-wing-drop',
    type: 'earrings',
    brand: 'Giva',
    origin: 'India',
    name: '925 Sterling Pearl Wing Drop Earrings',
    price: 1899,
    originalPrice: 2299,
    image: '/assets/aistudio/5700243140a6b3fed46e844b73a4f59a_71c79aad.jpg',
    description:
      'Signature 925 sterling silver rose-gold plated drop earrings crafted with pavé crystal butterfly wing studs suspending lustrous white freshwater pearls.',
    materials: '925 Sterling Silver, Rose Gold Plating, Freshwater Pearl, Cubic Zirconia',
    benefits: [
      'Hypoallergenic 925 sterling posts safe for sensitive lobes',
      'Luminous pearls sway softly with every movement',
      'Compact drop proportion suits office, brunch, and festive looks',
    ],
    care: 'Keep away from direct sprays and store inside the sealed anti-tarnish box after wear.',
    variants: ['Standard Pair'],
    occasions: ['everyday', 'wedding', 'office', 'pearl'],
    tags: ['earrings', 'pearl', 'drop', 'rose gold', 'silver', 'minimal'],
    isBestseller: true,
    isTrending: true,
  },
  {
    key: 'earrings-floral-cluster-pear-hoop',
    type: 'earrings',
    brand: 'Swarovski',
    origin: 'Austria',
    name: 'Floral Cluster Pear Drop Hoop Earrings',
    price: 3650,
    originalPrice: 4299,
    image: '/assets/aistudio/e175a3fb95a649da257f5ddbdb81c9fc_e54b07f6.jpg',
    description:
      'Statement gold pavé huggie hoop earrings cascading into twin marquise-cut crystal blossom clusters and luminous pear-shaped crystal drops for radiant evening sparkle.',
    materials: '18K Gold Tone Finish, Marquise & Pear-Cut Cubic Zirconia',
    benefits: [
      'Secure hinged huggie closure clicks effortlessly into place',
      'Articulated floral segments catch the light with graceful motion',
      'Lightly balanced for comfortable wear through celebrations',
    ],
    care: 'Wipe facets with a dry soft cloth and rest inside a padded tray when not worn.',
    variants: ['Standard Pair'],
    occasions: ['wedding', 'party', 'festive', 'evening'],
    tags: ['earrings', 'hoop', 'drop', 'floral', 'gold', 'diamond'],
    isTrending: true,
    isBestseller: true,
  },
  {
    key: 'earrings-sculpted-baroque-pearl-hoop',
    type: 'earrings',
    brand: 'Serein Atelier',
    origin: 'France / India',
    name: 'Sculpted Baroque Pearl Hoop Earrings',
    price: 2199,
    originalPrice: 2699,
    image: '/assets/aistudio/05db4c69ae8fddf76d10a62885666d9e_8e815406.jpg',
    description:
      'Organic molten gold wavy huggie hoop earrings finished with naturally irregular baroque pearl drops that bring understated Riviera elegance to any outfit.',
    materials: '18K Gold Vermeil, Genuine Baroque Freshwater Pearls',
    benefits: [
      'Each baroque pearl carries a unique organic silhouette and luster',
      'Molten wavy hoop texture elevates crisp shirts and slip dresses alike',
      'Detachable charm feel transitions cleanly from day to night',
    ],
    care: 'Clean pearls gently with a damp soft cloth; avoid soaking or ultrasonic cleaners.',
    variants: ['Standard Pair'],
    occasions: ['everyday', 'brunch', 'wedding', 'minimal'],
    tags: ['earrings', 'hoop', 'pearl', 'gold', 'baroque'],
    isBestseller: true,
  },
  {
    key: 'earrings-pave-open-heart-hoop',
    type: 'earrings',
    brand: 'Mia by Tanishq',
    origin: 'India',
    name: 'Pavé Open Heart Hoop Earrings',
    price: 2399,
    originalPrice: 2899,
    image: '/assets/aistudio/81c3cecc0eb63513ef504c7bb1996aa1_55e34e70.jpg',
    description:
      'Polished gold pavé huggie hoop earrings accented with delicate open heart drop charms fully encrusted with sparkling micro-pavé crystal stones.',
    materials: '18K Gold Plated Brass, Micro-Pavé Cubic Zirconia',
    benefits: [
      'Classic hinged click-top hoop keeps charms secure all day',
      'Openwork heart outline stays light and modern on the ear',
      'Lovely everyday romantic accent or thoughtful keepsake gift',
    ],
    care: 'Store inside an individual soft pouch to keep pavé stones gleaming.',
    variants: ['Standard Pair'],
    occasions: ['everyday', 'party', 'brunch', 'minimal'],
    tags: ['earrings', 'hoop', 'heart', 'gold', 'diamond'],
    isTrending: true,
  },

  // ───────── BRACELETS (5) ─────────
  {
    key: 'bracelet-monogram-clover-pave',
    type: 'bracelet',
    brand: 'Serein Atelier',
    origin: 'France / India',
    name: 'Monogram Clover Pavé Chain Bracelet',
    price: 2999,
    originalPrice: 3599,
    image: '/assets/aistudio/0be7be08c8e83b827bcc08dfd20059b5_2639f5ee.jpg',
    description:
      'Polished gold link chain bracelet alternating sculpted four-petal floral clover silhouettes, open round medallions, and bezel-set crystal stations finished with pavé sparkle.',
    materials: '18K Gold Plated Alloy, Pavé Cubic Zirconia Crystals',
    benefits: [
      'Extender tail chain adjusts easily across wrist sizes',
      'Balanced architectural spacing keeps charms facing outward',
      'Pairs effortlessly next to classic watches and slim bangles',
    ],
    care: 'Wipe with a soft dry cloth after wear and keep away from water and perfumes.',
    variants: ['6.5 in', 'Adjustable'],
    occasions: ['party', 'everyday', 'festive', 'evening'],
    tags: ['bracelet', 'gold', 'clover', 'diamond', 'minimal'],
    isTrending: true,
  },
  {
    key: 'bracelet-twin-blossom-spiral-cuff',
    type: 'bracelet',
    brand: 'Pipa Bella',
    origin: 'India',
    name: 'Twin Blossom Spiral Cuff Bracelet',
    price: 1699,
    originalPrice: 2099,
    image: '/assets/aistudio/7da5c631dc1de0389c5d18fcc92d2999_2c86098c.jpg',
    description:
      'Sculptural gold hammered spiral wrap cuff bracelet topped with twin translucent cream-enamel flower blossoms and delicate golden stamen centers.',
    materials: '18K Gold Plated Brass, Hand-Finished Cream Enamel Petals',
    benefits: [
      'Open flexible wrap slips smoothly over the wrist without a clasp',
      'Translucent pearlescent petals complement sarees, gowns, and linens',
      'Statement botanical design elevates minimalist ensembles instantly',
    ],
    care: 'Avoid bending sharply; store flat in a protective box away from hard items.',
    variants: ['Adjustable Cuff'],
    occasions: ['festive', 'wedding', 'brunch', 'party'],
    tags: ['bracelet', 'cuff', 'bangle', 'gold', 'floral', 'blossom'],
    isTrending: true,
  },
  {
    key: 'bracelet-blush-crystal-4pc-stack',
    type: 'bracelet',
    brand: 'Monica Vinader',
    origin: 'UK',
    name: 'Blush Crystal 4-Piece Bracelet Stack',
    price: 3899,
    originalPrice: 4699,
    image: '/assets/aistudio/9d993467d244150941ff355e8e883ff1_4bbb7086.jpg',
    description:
      'Curated four-piece gold bracelet set showcasing rose-pink crystals across a floral clover link, leafy vine bangle, solitaire heart tennis strand, and delicate ribbon bow bracelet.',
    materials: '18K Gold Tone Finish, Rose-Pink & Clear Cubic Zirconia',
    benefits: [
      'Wear all four together for maximal glamour or style individually',
      'Matching blush gemstone palette coordinates smoothly with neutral wardrobes',
      'Presented as a complete ready-to-gift bracelet wardrobe',
    ],
    care: 'Keep separated inside pouch compartments so crystal settings stay snag-free.',
    variants: ['Set of 4 (Adjustable)'],
    occasions: ['party', 'festive', 'wedding', 'evening'],
    tags: ['bracelet', 'stack', 'gold', 'pink', 'clover', 'heart', 'bow'],
    isBestseller: true,
    isTrending: true,
  },
  {
    key: 'bracelet-whimsical-gold-charm',
    type: 'bracelet',
    brand: 'Pandora',
    origin: 'Denmark',
    name: 'Whimsical Gold Charm Chain Bracelet',
    price: 4250,
    originalPrice: 4999,
    image: '/assets/aistudio/57fc2334a72799dd978f40f4f0502af4_6f8c91a6.jpg',
    description:
      'Playful oval-link gold charm bracelet adorned with blush butterfly, crystal key, pearl drop, heart padlock, white flower, seashell, starfish, and delicate keepsake charms.',
    materials: '18K Gold Plated Brass, Enamel, Simulated Pearl & Pink Crystal Charms',
    benefits: [
      'Curated storybook charm assortment brings joyful movement to the wrist',
      'Lobster clasp with extender beads adapts comfortably to most sizes',
      'Sturdy open oval links maintain structure without twisting',
    ],
    care: 'Keep away from soaps and pools to preserve enamel color and gold sheen.',
    variants: ['6.5 in', '7.5 in'],
    occasions: ['everyday', 'brunch', 'party', 'gift'],
    tags: ['bracelet', 'charm', 'gold', 'pearl', 'butterfly'],
    isBestseller: true,
  },
  {
    key: 'bracelet-sun-moon-celestial-cuff',
    type: 'bracelet',
    brand: 'Missoma',
    origin: 'UK',
    name: 'Sun & Moon Celestial Cuff Bracelet',
    price: 2799,
    originalPrice: 3299,
    image: '/assets/aistudio/884a859deed880913a5a132270499b8d_fc5ecdb7.jpg',
    description:
      'Sleek open-wire gold cuff bangle uniting a radiant pavé sunburst medallion and a gleaming crescent moon finial across the wrist.',
    materials: '18K Gold Vermeil, Pavé Cubic Zirconia Stones',
    benefits: [
      'Minimal open wire band layers cleanly with watches and fine chains',
      'Easy slip-on celestial silhouette balances delicate shimmer and polish',
      'Mirror-polished finish catches light effortlessly day and night',
    ],
    care: 'Buff lightly with a soft cloth and avoid forceful flexing of the open band.',
    variants: ['Adjustable Cuff'],
    occasions: ['everyday', 'minimal', 'party', 'office'],
    tags: ['bracelet', 'cuff', 'bangle', 'gold', 'celestial', 'diamond', 'minimal'],
    isTrending: true,
  },

  // ───────── RINGS (6) ─────────
  {
    key: 'ring-heart-blossom-open-pave',
    type: 'ring',
    brand: 'Giva',
    origin: 'India',
    name: 'Heart & Blossom Open Pavé Ring',
    price: 1599,
    originalPrice: 1999,
    image: '/assets/aistudio/9043a4bb760e98b9731e8a33e88bd72e_72ead826.jpg',
    description:
      'Romantic rose-gold open heart ring delicately rimmed with pavé crystals and framed by twin sculpted floral blossoms along a slender polished band.',
    materials: 'Rose Gold Plated 925 Silver Base, Micro-Pavé Cubic Zirconia',
    benefits: [
      'Airy open heart silhouette flatters slender and stacked hands alike',
      'Smooth rounded inner shank ensures comfortable everyday wear',
      'Delicate floral petals add artisanal texture and dimension',
    ],
    care: 'Remove before washing hands or applying thick hand cream to protect the rose-gold gleam.',
    variants: ['US 6', 'US 7', 'US 8'],
    occasions: ['everyday', 'party', 'gift', 'minimal'],
    tags: ['ring', 'heart', 'rose gold', 'floral', 'diamond'],
    isBestseller: true,
    isTrending: true,
  },
  {
    key: 'ring-cherry-blossom-floral-wrap',
    type: 'ring',
    brand: 'Shaya by CaratLane',
    origin: 'India',
    name: 'Cherry Blossom Floral Wrap Ring',
    price: 1799,
    originalPrice: 2199,
    image: '/assets/aistudio/f89fe8a7a5d1cfee07ebb2cd6257902e_2b1b2940.jpg',
    description:
      'Ethereal silver open spiral wrap ring blossoming with frosted white cherry petals and dainty golden bud centers that coil gracefully across the finger.',
    materials: '925 Silver Tone Finish, Textured Enamel & Gold-Toned Stamen Accents',
    benefits: [
      'Adjustable open wrap band fits effortlessly across multiple fingers',
      'Hand-textured frosted petals shimmer delicately in natural light',
      'Poetic botanical design looks striking worn completely solo',
    ],
    care: 'Store dry in a fabric-lined compartment and avoid contact with harsh sanitizers.',
    variants: ['Adjustable (US 6–8)'],
    occasions: ['brunch', 'wedding', 'everyday', 'festive'],
    tags: ['ring', 'silver', 'floral', 'blossom', 'wrap'],
    isTrending: true,
  },
  {
    key: 'ring-golden-butterfly-enamel-vine',
    type: 'ring',
    brand: 'CaratLane',
    origin: 'India',
    name: 'Golden Butterfly Enamel Vine Ring',
    price: 2299,
    originalPrice: 2799,
    image: '/assets/aistudio/f7213a8d94fe9d9cb93925f3f6850d59_3d59b939.jpg',
    description:
      'Enchanting gold ring featuring a sculpted ivory-enamel butterfly bordered in sparkling pavé stones resting upon an airy split leafy vine band.',
    materials: '18K Gold Vermeil, Translucent White Enamel, Cubic Zirconia',
    benefits: [
      'Delicate split vine silhouette creates refined visual lightness',
      'Shimmering wing border brings subtle jewel-like radiance',
      'Comfortable low-snag profile suitable for day-to-evening styling',
    ],
    care: 'Clean enamel gently with a dry soft cloth; keep clear of ultrasonic cleaners.',
    variants: ['US 6', 'US 7', 'US 8'],
    occasions: ['everyday', 'brunch', 'party', 'wedding'],
    tags: ['ring', 'gold', 'butterfly', 'enamel', 'diamond'],
    isBestseller: true,
  },
  {
    key: 'ring-solitaire-leaf-vine-engagement',
    type: 'ring',
    brand: 'Melorra',
    origin: 'India',
    name: 'Solitaire Leaf Vine Engagement Ring',
    price: 2699,
    originalPrice: 3250,
    image: '/assets/aistudio/8dfc3cd744a87cb0ff13d52d72f6ee08_26243a4f.jpg',
    description:
      'Nature-inspired rose-gold solitaire ring featuring a brilliant round crystal centerpiece flanked on both sides by delicate marquise leaf-vine accents.',
    materials: '18K Rose Gold Plated Finish, Brilliant Round & Marquise CZ Stones',
    benefits: [
      'Timeless nature-inspired shank exudes heirloom elegance',
      'Balanced crown height catches light brilliantly without catching knitwear',
      'Stacks gracefully alongside slender curved eternity bands',
    ],
    care: 'Polish softly with a microfiber cloth and store individually inside its ring box.',
    variants: ['US 6', 'US 7', 'US 8'],
    occasions: ['wedding', 'party', 'everyday', 'evening'],
    tags: ['ring', 'solitaire', 'rose gold', 'diamond', 'leaf', 'minimal'],
    isBestseller: true,
    isTrending: true,
  },
  {
    key: 'ring-lily-blossom-pearl-open',
    type: 'ring',
    brand: 'Serein Atelier',
    origin: 'France / India',
    name: 'Lily Blossom & Pearl Open Ring',
    price: 1999,
    originalPrice: 2450,
    image: '/assets/aistudio/9dbee07ecc116e176affea9fb1d9706e_e2ae36cb.jpg',
    description:
      'Artisanal gold open-band ring showcasing a sculpted blush-ivory lily flower in bloom flanked by twin miniature pearl buds nestled gracefully on curved stems.',
    materials: '18K Gold Vermeil, Hand-Shaded Enamel Lily, Simulated Pearls',
    benefits: [
      'Soft blush enamel petals lend romantic painterly detail',
      'Open bypass stem subtly adjusts for a snug, comfortable fit',
      'Statement floral centerpiece ideal for brunches and celebrations',
    ],
    care: 'Keep away from perfume and soap; wipe delicately with a soft cotton cloth.',
    variants: ['Adjustable (US 6–8)'],
    occasions: ['wedding', 'festive', 'brunch', 'pearl'],
    tags: ['ring', 'gold', 'floral', 'lily', 'pearl'],
    isTrending: true,
  },
  {
    key: 'ring-antique-milgrain-vine-eternity',
    type: 'ring',
    brand: 'Mia by Tanishq',
    origin: 'India',
    name: 'Antique Milgrain Vine Eternity Ring',
    price: 1899,
    originalPrice: 2299,
    image: '/assets/aistudio/71db5a5ef8251d0cd950891c99a4a3f9_04af6766.jpg',
    description:
      'Vintage-inspired rose-gold eternity band intricately sculpted with beaded milgrain leafy vines and twinkling three-stone crystal flower clusters wrapping gracefully around the finger.',
    materials: '18K Rose Gold Vermeil, Round Cubic Zirconia Flower Clusters',
    benefits: [
      'Romantic antique milgrain texture adds rich artisanal charm',
      'Slim comfortable profile stacks cleanly beside solitaire rings',
      'Versatile understated shimmer for everyday elegance',
    ],
    care: 'Store dry in a soft pouch away from harsh chemicals and abrasive surfaces.',
    variants: ['US 6', 'US 7', 'US 8'],
    occasions: ['everyday', 'minimal', 'wedding', 'office'],
    tags: ['ring', 'eternity', 'rose gold', 'vine', 'diamond', 'minimal'],
    isBestseller: true,
  },
];

export function applyCuratedJewelleryOverhaul(db: HerSpaceDB, now: string): boolean {
  let changed = false;

  const ensureBrand = (name: string, origin: string): Brand => {
    const sl = slugify(name);
    const existing = db.brands.find((b) => b.slug === sl || b.name.toLowerCase() === name.toLowerCase());
    if (existing) return existing;
    const nextBrandId = db.brands.length === 0 ? 1 : Math.max(...db.brands.map((b) => b.id)) + 1;
    const created: Brand = {
      id: nextBrandId,
      name,
      slug: sl,
      origin,
      tagline: `Fine & demi-fine jewellery by ${name}`,
      description: `Curated fine and demi-fine jewellery collection from ${name}.`,
      isFeatured: true,
    };
    db.brands.push(created);
    changed = true;
    return created;
  };

  let nextProductId = db.products.length === 0 ? 1 : Math.max(...db.products.map((p) => p.id)) + 1;

  const isAdminProduct = (p: Product) => p.sku.startsWith('HS-ADM-');
  const pool = db.products.filter(
    (p) => p.categoryId === 4 && p.subcategory === 'Jewellery' && !isAdminProduct(p),
  );

  const keptIds = new Set<number>();

  for (const spec of CURATED_JEWELLERY) {
    const sku = `HS-JWL-${spec.key.toUpperCase()}`;
    const brand = ensureBrand(spec.brand, spec.origin);
    const slug = `${slugify(`${spec.brand}-${spec.name}`)}-${slugify(sku)}`;
    const existing = pool.find((p) => p.sku === sku);

    if (existing) {
      keptIds.add(existing.id);
      if (
        existing.name !== spec.name ||
        existing.brandId !== brand.id ||
        existing.price !== spec.price ||
        existing.originalPrice !== spec.originalPrice ||
        existing.description !== spec.description ||
        existing.ingredients !== spec.materials ||
        existing.images[0] !== spec.image ||
        existing.images.length !== 1 ||
        !existing.customImage ||
        existing.imageStatus !== 'VERIFIED' ||
        JSON.stringify(existing.variants) !== JSON.stringify(spec.variants) ||
        JSON.stringify(existing.tags) !== JSON.stringify(spec.tags)
      ) {
        existing.name = spec.name;
        existing.brandId = brand.id;
        existing.price = spec.price;
        existing.originalPrice = spec.originalPrice;
        existing.description = spec.description;
        existing.ingredients = spec.materials;
        existing.benefits = [...spec.benefits];
        existing.howToUse = spec.care;
        existing.variants = [...spec.variants];
        existing.occasions = [...spec.occasions];
        existing.tags = [...spec.tags];
        existing.images = [spec.image];
        existing.customImage = true;
        existing.imageStatus = 'VERIFIED';
        existing.isTrending = Boolean(spec.isTrending);
        existing.isBestseller = Boolean(spec.isBestseller);
        existing.isActive = true;
        changed = true;
      }
    } else {
      const created: Product = {
        id: nextProductId++,
        brandId: brand.id,
        categoryId: 4,
        subcategory: 'Jewellery',
        name: spec.name,
        slug,
        sku,
        price: spec.price,
        originalPrice: spec.originalPrice,
        description: spec.description,
        ingredients: spec.materials,
        benefits: [...spec.benefits],
        howToUse: spec.care,
        variants: [...spec.variants],
        skinTypes: [],
        hairTypes: [],
        occasions: [...spec.occasions],
        tags: [...spec.tags],
        images: [spec.image],
        imageStatus: 'VERIFIED',
        customImage: true,
        imageSearchUrl: `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(`${spec.brand} ${spec.name}`)}`,
        stockQuantity: 28,
        lowStockThreshold: 5,
        ratingAvg: 4.8,
        reviewCount: 42,
        isTrending: Boolean(spec.isTrending),
        isBestseller: Boolean(spec.isBestseller),
        isNewArrival: true,
        isAiRecommended: true,
        isActive: true,
        createdAt: now,
      };
      db.products.push(created);
      keptIds.add(created.id);
      changed = true;
    }
  }

  // Remove legacy placeholder Jewellery products & purge orphaned references
  const removedIds = new Set<number>();
  for (const prod of pool) {
    if (!keptIds.has(prod.id)) {
      removedIds.add(prod.id);
    }
  }
  if (removedIds.size > 0) {
    db.products = db.products.filter((p) => !removedIds.has(p.id));
    db.reviews = db.reviews.filter((r) => !removedIds.has(r.productId));
    db.cartItems = db.cartItems.filter((c) => !removedIds.has(c.productId));
    db.wishlist = db.wishlist.filter((w) => !removedIds.has(w.productId));
    changed = true;
  }

  return changed;
}
