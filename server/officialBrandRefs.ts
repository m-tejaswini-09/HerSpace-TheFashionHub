/**
 * Official brand & product image reference directory transcribed from the
 * user-provided HerSpace Brand & Product Image Reference Catalogue PDF.
 * Links are kept strictly as clickable reference sources so users can view
 * official brand packshots without hotlinking or copying copyrighted assets.
 */
export interface OfficialBrandRef {
  name: string;
  url: string;
  aliases?: string[];
}

export const OFFICIAL_BRAND_REFS: OfficialBrandRef[] = [
  // 1. Skincare
  { name: 'Minimalist', url: 'https://beminimalist.co/collections/all' },
  { name: 'CeraVe', url: 'https://www.ceraveindia.com/ceramides-skin-care' },
  { name: 'Cetaphil', url: 'https://www.cetaphil.in/' },
  { name: 'COSRX', url: 'https://www.cosrx.com/' },
  { name: 'Dot & Key', url: 'https://www.dotandkey.com/' },
  { name: 'The Derma Co', url: 'https://thedermaco.com/' },
  { name: 'Plum', url: 'https://plumgoodness.com/', aliases: ['plum-hair', 'plum-bodylovin'] },
  { name: 'Neutrogena', url: 'https://www.neutrogena.in/' },
  { name: 'Mamaearth', url: 'https://mamaearth.in/' },
  { name: 'Simple', url: 'https://www.simpleskincare.in/', aliases: ['simple-kind-to-skin'] },
  { name: 'Aqualogica', url: 'https://aqualogica.in/' },
  { name: 'Foxtale', url: 'https://foxtale.in/' },
  { name: 'Deconstruct', url: 'https://thedeconstruct.in/' },
  { name: "Re'equil", url: 'https://www.reequil.com/', aliases: ['reequil'] },
  { name: "Dr. Sheth's", url: 'https://www.drsheths.com/', aliases: ['dr-sheths'] },
  { name: 'Ponds', url: 'https://www.ponds.in/', aliases: ['pond-s'] },
  { name: 'Biotique', url: 'https://www.biotique.com/' },
  { name: 'Himalaya', url: 'https://himalayawellness.in/' },
  { name: 'Garnier', url: 'https://www.garnier.in/' },

  // 2. Haircare
  { name: "L'Oréal Paris", url: 'https://www.lorealparis.co.in/hair-care-products', aliases: ['l-oreal-paris', 'loreal-paris'] },
  { name: 'Kérastase', url: 'https://www.kerastase.in/', aliases: ['kerastase'] },
  { name: 'Olaplex', url: 'https://olaplex.com/' },
  { name: 'TRESemmé', url: 'https://www.tresemme.com/in/en/home.html', aliases: ['tresemme'] },
  { name: 'Dove', url: 'https://www.dove.com/in/home.html', aliases: ['dove-hair'] },
  { name: 'Schwarzkopf', url: 'https://www.schwarzkopf.in/' },
  { name: 'Matrix', url: 'https://www.matrixprofessional.in/' },
  { name: 'BBlunt', url: 'https://bblunt.com/' },
  { name: 'Indulekha', url: 'https://www.indulekha.co.in/' },
  { name: "L'Oréal Professionnel", url: 'https://www.lorealprofessionnel.in/', aliases: ['l-oreal-professionnel', 'loreal-professionnel'] },

  // 3. Makeup
  { name: 'Maybelline New York', url: 'https://www.maybelline.co.in/all-products', aliases: ['maybelline'] },
  { name: 'M·A·C', url: 'https://www.maccosmetics.in/', aliases: ['mac', 'mac-cosmetics'] },
  { name: 'Lakmé', url: 'https://www.lakmeindia.com/', aliases: ['lakme', 'lakme-makeup'] },
  { name: 'NYX Professional Makeup', url: 'https://www.nyxcosmetics.in/', aliases: ['nyx'] },
  { name: 'Colorbar', url: 'https://www.colorbarcosmetics.com/' },
  { name: 'e.l.f. Cosmetics', url: 'https://www.elfcosmetics.com/', aliases: ['e-l-f-cosmetics', 'elf-cosmetics'] },
  { name: 'Kay Beauty', url: 'https://www.kaybeauty.com/' },
  { name: 'Faces Canada', url: 'https://www.facescanada.com/' },
  { name: 'Swiss Beauty', url: 'https://swissbeauty.in/' },

  // 4. Dresses & clothing
  { name: 'Zara', url: 'https://www.zara.com/in/en/woman-dresses-l1066.html', aliases: ['zara-fragrances'] },
  { name: 'H&M', url: 'https://www2.hm.com/en_in/ladies/shop-by-product/dresses.html', aliases: ['h-m', 'hm'] },
  { name: 'Biba', url: 'https://www.biba.in/' },
  { name: 'Libas', url: 'https://www.libas.in/collections/dresses' },
  { name: 'Fabindia', url: 'https://www.fabindia.com/' },
  { name: 'AND', url: 'https://www.andindia.com/' },
  { name: 'Global Desi', url: 'https://globaldesi.in/' },
  { name: 'W', url: 'https://www.wforwoman.com/', aliases: ['w-for-woman'] },
  { name: 'ONLY', url: 'https://www.only.in/' },
  { name: 'Forever New', url: 'https://www.forevernew.co.in/' },

  // 5. Handbags
  { name: 'Lavie', url: 'https://www.lavieworld.com/' },
  { name: 'Caprese', url: 'https://www.capresebags.com/' },
  { name: 'Accessorize', url: 'https://www.accessorize.com/', aliases: ['accessorize-london'] },
  { name: 'Hidesign', url: 'https://www.hidesign.com/' },
  { name: 'Coach', url: 'https://www.coach.com/' },
  { name: 'Michael Kors', url: 'https://www.michaelkors.com/' },
  { name: 'Charles & Keith', url: 'https://www.charleskeith.com/', aliases: ['charles-keith'] },
  { name: 'Aldo', url: 'https://www.aldoshoes.in/' },
  { name: 'Baggit', url: 'https://baggit.com/' },
  { name: 'Lino Perros', url: 'https://linoperros.com/' },

  // 6. Jewellery
  { name: 'GIVA', url: 'https://www.giva.co/' },
  { name: 'Tanishq', url: 'https://www.tanishq.co.in/' },
  { name: 'Swarovski', url: 'https://www.swarovski.com/' },
  { name: 'CaratLane', url: 'https://www.caratlane.com/' },
  { name: 'BlueStone', url: 'https://www.bluestone.com/' },
  { name: "Kushal's", url: 'https://www.kushals.com/', aliases: ['kushal-s', 'kushals', 'kushal-s-fashion-jewellery'] },
  { name: 'Sukkhi', url: 'https://www.sukkhi.com/' },
  { name: 'Voylla', url: 'https://www.voylla.com/' },
  { name: 'Mia by Tanishq', url: 'https://www.miabytanishq.com/' },

  // 7. Footwear
  { name: 'Bata', url: 'https://www.bata.com/in/women/shoes/' },
  { name: 'Metro', url: 'https://www.metroshoes.com/', aliases: ['metro-shoes'] },
  { name: 'Mochi', url: 'https://www.mochishoes.com/' },
  { name: 'Steve Madden', url: 'https://www.stevemadden.in/' },
  { name: 'Skechers', url: 'https://www.skechers.in/' },
  { name: 'Crocs', url: 'https://www.crocs.in/' },
  { name: 'Puma', url: 'https://in.puma.com/' },
  { name: 'Nike', url: 'https://www.nike.com/in/' },
  { name: 'Adidas', url: 'https://www.adidas.co.in/' },

  // 8. Perfume & fragrance
  { name: 'Kayali', url: 'https://hudabeauty.com/us/en_US/kayali' },
  { name: 'Skinn by Titan', url: 'https://www.skinn.in/', aliases: ['skinn'] },
  { name: 'The Body Shop', url: 'https://www.thebodyshop.in/' },
  { name: 'Bath & Body Works', url: 'https://www.bathandbodyworks.in/', aliases: ['bath-body-works'] },
  { name: 'Ajmal', url: 'https://in.ajmal.com/' },
  { name: 'Forest Essentials', url: 'https://www.forestessentialsindia.com/' },
  { name: 'Nykaa', url: 'https://www.nykaa.com/', aliases: ['nykaa-cosmetics', 'nykaa-fragrance', 'nykaa-wanderlust'] },
  { name: "Victoria's Secret", url: 'https://www.victoriassecret.com/', aliases: ['victoria-s-secret'] },
  { name: 'Bella Vita', url: 'https://bellavitaorganic.com/', aliases: ['bella-vita-luxury', 'bella-vita-organic'] },

  // 9. Watches
  { name: 'Titan', url: 'https://www.titan.co.in/' },
  { name: 'Fastrack', url: 'https://www.fastrack.in/' },
  { name: 'Casio', url: 'https://www.casio.com/in/' },
  { name: 'Fossil', url: 'https://www.fossil.com/en-in/' },
  { name: 'Guess', url: 'https://www.guess.in/' },
  { name: 'Daniel Wellington', url: 'https://www.danielwellington.com/' },
  { name: 'Timex', url: 'https://www.timexindia.com/' },

  // 10. Sunglasses & eyewear
  { name: 'Ray-Ban', url: 'https://www.ray-ban.com/india', aliases: ['ray-ban'] },
  { name: 'Lenskart', url: 'https://www.lenskart.com/', aliases: ['vincent-chase'] },
  { name: 'Vogue Eyewear', url: 'https://www.vogue-eyewear.com/' },
  { name: 'Oakley', url: 'https://www.oakley.com/' },
  { name: 'John Jacobs', url: 'https://www.john-jacobs.com/' },
  { name: 'Carrera', url: 'https://www.carreraworld.com/' },
  { name: 'Polaroid Eyewear', url: 'https://www.polaroideyewear.com/', aliases: ['polaroid'] },

  // 11. Lingerie & sleepwear
  { name: 'Zivame', url: 'https://www.zivame.com/' },
  { name: 'Clovia', url: 'https://www.clovia.com/' },
  { name: 'Jockey', url: 'https://www.jockey.in/' },
  { name: 'Marks & Spencer', url: 'https://www.marksandspencer.in/', aliases: ['marks-spencer'] },
  { name: 'Enamor', url: 'https://www.enamor.co.in/' },
  { name: 'Amante', url: 'https://www.amantelingerie.in/' },
  { name: 'PrettySecrets', url: 'https://www.prettysecrets.com/', aliases: ['pretty-secrets'] },

  // 12. Activewear
  { name: 'HRX', url: 'https://www.myntra.com/hrx' },
  { name: 'Decathlon', url: 'https://www.decathlon.in/' },
  { name: 'Under Armour', url: 'https://www.underarmour.in/' },
  { name: 'Asta', url: 'https://www.astasportswear.com/' },

  // 13. Body care & personal care
  { name: 'Nivea', url: 'https://www.nivea.in/', aliases: ['nivea-body'] },
  { name: 'Vaseline', url: 'https://www.vaseline.com/in/en/' },
  { name: 'Chemist at Play', url: 'https://chemistplay.com/' },

  // 14. Beauty tools & accessories
  { name: 'Vega', url: 'https://www.vega.co.in/' },
  { name: 'Philips', url: 'https://www.philips.co.in/' },
  { name: 'Alan Truman', url: 'https://alantruman.com/' },
  { name: 'Dyson', url: 'https://www.dyson.in/' },
  { name: 'Ikonic Professional', url: 'https://ikonicprofessional.com/', aliases: ['ikonic'] },
  { name: 'Real Techniques', url: 'https://realtechniques.com/' },
  { name: 'Miniso', url: 'https://www.minisoindia.com/' },
];

function normalizeKey(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const REF_MAP = new Map<string, string>();
for (const ref of OFFICIAL_BRAND_REFS) {
  REF_MAP.set(normalizeKey(ref.name), ref.url);
  for (const alias of ref.aliases || []) {
    REF_MAP.set(normalizeKey(alias), ref.url);
  }
}

export function getOfficialBrandUrl(brandNameOrSlug: string): string | undefined {
  return REF_MAP.get(normalizeKey(brandNameOrSlug));
}
