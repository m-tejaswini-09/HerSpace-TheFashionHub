import type { HerSpaceDB } from './types';

interface FashionImageOverride {
  images: string[];
  name?: string;
}

/**
 * Verified Fashion, Ethnic wear, Tops, Dresses, Handbags & Footwear photography
 * saved by the user in /public/assets/aistudio/. Marks every product with
 * customImage: true and imageStatus: 'VERIFIED' so studio packshot generation
 * never overwrites these real photos.
 */
const FASHION_IMAGE_MAP: Record<string, FashionImageOverride> = {
  // ───────── ETHNIC WEAR (14) ─────────
  'HS-FSX-018': {
    name: 'Fabindia Cream Floral Anarkali Kurta Set',
    images: ['/assets/aistudio/09221dbaa80dac3d9ba0e885bf40fa0a_8a1945e9.jpg'],
  },
  'HS-FSX-017': {
    name: 'Biba Rose Embroidered Chanderi Anarkali Set',
    images: ['/assets/aistudio/210e85eed940bb2923abc6870def1789_e34f979f.jpg'],
  },
  'HS-D4-0204': {
    name: 'Libas Dusty Rose Embellished Sheer Saree',
    images: ['/assets/aistudio/2754b3ffc5f9d192641467659b06d190_1efabcd8.jpg'],
  },
  'HS-D4-0207': {
    name: 'Soch Blush Pink Embroidered Saree',
    images: ['/assets/aistudio/394dda7900a1ac1699d21b0929a40da0_c23e6d2a.jpg'],
  },
  'HS-D4-0213': {
    name: 'Suta Mauve Shimmer Silk Saree',
    images: ['/assets/aistudio/4750a73893c253fd19f0107a999d6414_bc55e613.jpg'],
  },
  'HS-D4-0216': {
    name: 'Koskii Blush Peach Embroidered Sharara Set',
    images: ['/assets/aistudio/5ea1d08d0900f61126643a5cf4e0182d_67c8b723.jpg'],
  },
  'HS-D4-0210': {
    name: 'Rangriti Fuchsia Gold-Border Silk Saree',
    images: ['/assets/aistudio/8d94f7a3ca9bd0f1868dedb8a624f2bd_2d548c8a.jpg'],
  },
  'HS-D4-0225': {
    name: 'AND Ivory & Black Ombré Saree',
    images: ['/assets/aistudio/a6f76fdb8a4c4e0290fbadee7aa8a992_35638bbd.jpg'],
  },
  'HS-D4-0222': {
    name: 'Forever New Champagne Gold Sequined Saree',
    images: ['/assets/aistudio/d209d85d5fa480f8c0686d736ff778e4_f6ff3b45.jpg'],
  },
  'HS-D4-0228': {
    name: 'Marks & Spencer Blush Floral Net Embellished Saree',
    images: ['/assets/aistudio/d662e917d9b7bb5b49822f14179d6b23_10a3e635.jpg'],
  },
  'HS-D4-0231': {
    name: 'Freakins Mauve Draped Mermaid Gown Saree',
    images: ['/assets/aistudio/download__6__6fee51bb.png'],
  },
  'HS-D4-0234': {
    name: 'Tokyo Talkies Ivory & Black Embroidered Kurta Set',
    images: ['/assets/aistudio/download__7__8582ac97.png'],
  },
  'HS-D4-0237': {
    name: "Levi's Rani Pink Embroidered Festive Saree",
    images: ['/assets/aistudio/download_b7372564.png'],
  },
  'HS-D4-0240': {
    name: 'Aritzia Sage Green Embroidered Saree',
    images: ['/assets/aistudio/e53e05d8830ced4f53527e416888094d_5561d538.jpg'],
  },

  // ───────── TOPS (13) ─────────
  'HS-D4-0203': {
    name: 'Aurelia Taupe Off-Shoulder Lace Bell-Sleeve Top',
    images: ['/assets/aistudio/0d5d98d40e8b8bfb7bb0242007470ff2_25f1bf73.jpg'],
  },
  'HS-D4-0206': {
    name: 'Global Desi Chocolate Lace Off-Shoulder Top',
    images: ['/assets/aistudio/22868915be03e24e1b40a9bece1e6ce2_2c931ef8.jpg'],
  },
  'HS-D4-0209': {
    name: 'Anouk Rust Satin Mock-Neck Draped Top',
    images: ['/assets/aistudio/22c2ea1ed9dc57c21b6a75d2a9e2baa9_dd331b27.jpg'],
  },
  'HS-D4-0212': {
    name: 'House of Masaba White Draped Off-Shoulder Top',
    images: ['/assets/aistudio/351429d95c3c8b909a979218436ed142_2ac8236e.jpg'],
  },
  'HS-D4-0215': {
    name: 'Jaypore Ivory Polka-Dot Halter Ruffle Top',
    images: ['/assets/aistudio/36c16aee618894bb6fd08661a4672532_30ae1ebe.jpg'],
  },
  'HS-FSX-016': {
    name: 'Mango Ivory Satin Button-Front Ruched Top',
    images: ['/assets/aistudio/38be816c694f1b737c29465cc688d795_e808b309.jpg'],
  },
  'HS-D4-0218': {
    name: 'Melange Champagne Satin Wrap Tie Blouse',
    images: ['/assets/aistudio/6c9ef350ccdf48add02362b6088eabe5_cd937c37.jpg'],
  },
  'HS-D4-0224': {
    name: 'Vero Moda Espresso Mesh Bell-Sleeve Corset Top',
    images: ['/assets/aistudio/a39ab5eee6038725ddc75b5a1a2fc68b_014a0768.jpg'],
  },
  'HS-D4-0227': {
    name: 'Westside Sky Blue Asymmetric Draped Blouse',
    images: ['/assets/aistudio/download__2__8c0264e7.png'],
  },
  'HS-D4-0230': {
    name: 'Newme Mauve Ribbed Shrug Top',
    images: ['/assets/aistudio/download__4__0b865b14.png'],
  },
  'HS-D4-0233': {
    name: 'Sassafras Lavender Sheer Mesh Bow-Shoulder Top',
    images: ['/assets/aistudio/download__5__a14dcf6b.png'],
  },
  'HS-D4-0236': {
    name: 'Myntra FWD Chocolate Ring-Detail Sheer Sleeve Top',
    images: ['/assets/aistudio/e0315a2c38aa5db7dd3c5419073e3967_4133ee86.jpg'],
  },
  'HS-D4-0239': {
    name: 'Superdry Cream Belted Waistcoat & Trouser Co-Ord',
    images: ['/assets/aistudio/e5fdf84f853f2ff648d250f0ae73e160_df71d74c.jpg'],
  },

  // ───────── DRESSES (8 unique outfits; 9 photos) ─────────
  'HS-FSX-020': {
    name: 'Mango White Floral Tie-Strap Midi Sundress',
    images: [
      '/assets/aistudio/49e4ab69717fe2c2a0f8f1aa5301616b_708640bf.jpg',
      '/assets/aistudio/262f5ce9d06401285aeff379fe9cfc3b_de077cc0.jpg',
    ],
  },
  'HS-D4-0202': {
    name: 'W for Woman Pink Floral Puff-Sleeve Wrap Dress',
    images: ['/assets/aistudio/32965cfc7e3dc5ae5b6edd617695f3c6_ebaa535b.jpg'],
  },
  'HS-D4-0208': {
    name: 'Manyavar Mohey Emerald Off-Shoulder Ruched Midi Dress',
    images: ['/assets/aistudio/7a50eb8cf526a6f5cf3cc66e3fba9662_7ce2a980.jpg'],
  },
  'HS-D4-0211': {
    name: 'Indya Ivory Halter Botanical Handkerchief Dress',
    images: ['/assets/aistudio/9809328ce398228ec54ee2da2c53a681_74a2bb97.jpg'],
  },
  'HS-FSX-015': {
    name: 'Zara Espresso Strapless Ruched Lace Maxi Dress',
    images: ['/assets/aistudio/dbd29023e5de45e968f9c803746a573a_d5aaac6a.jpg'],
  },
  'HS-D4-0214': {
    name: 'Aachho Sage Knit Halter Resortwear Set',
    images: ['/assets/aistudio/download__1__1cc50f32.png'],
  },
  'HS-D4-0217': {
    name: 'Fashor Powder Blue Floral Tie-Strap Mini Dress',
    images: ['/assets/aistudio/e401ad8c7ae749107b6cd607117fe294_319a27e7.jpg'],
  },
  'HS-D4-0220': {
    name: 'H&M Butter Yellow Floral Halter Mini Dress',
    images: ['/assets/aistudio/ea729d3508111d5a69e428c5ddba1cb4_072cdbe7.jpg'],
  },
  'HS-D4-0223': {
    name: 'ONLY Sage Satin Cowl-Neck Midi Dress',
    images: ['/src/assets/images/fashion_dress_only_1798011302974.jpg'],
  },
  'HS-D4-0226': {
    name: 'Allen Solly Terracotta Linen Belted Shirt Dress',
    images: ['/src/assets/images/fashion_dress_allensolly_1798011303185.jpg'],
  },
  'HS-D4-0229': {
    name: 'Urbanic Lavender Ruched Mesh Midi Dress',
    images: ['/src/assets/images/fashion_dress_urbanic_1798011303185.jpg'],
  },
  'HS-D4-0232': {
    name: 'Outcast Midnight Off-Shoulder Slit Midi Dress',
    images: ['/src/assets/images/fashion_dress_outcast_1798011303208.jpg'],
  },
  'HS-D4-0235': {
    name: 'DressBerry Dusty Rose Pleated Chiffon Midi Dress',
    images: ['/src/assets/images/fashion_dress_dressberry_1798011303052.jpg'],
  },
  'HS-D4-0238': {
    name: 'GAP Navy Poplin Belted Shirt Midi Dress',
    images: ['/src/assets/images/fashion_dress_gap_1798011303768.jpg'],
  },

  // ───────── HANDBAGS (all 32 SKUs — zero repeated bags) ─────────
  'HS-FSH-001': {
    name: 'Pearl & Crystal Floral Beaded Mini Bag',
    images: ['/assets/aistudio/0984580132ec8c25ac0124dc87f319c7_6262185b.jpg'],
  },
  'HS-D4-0326': {
    name: 'Louis Vuitton Monogram Tote with Twilly Scarf',
    images: ['/assets/aistudio/0cc275df9a75566c77e9260c4807f13b_54d80d40.jpg'],
  },
  'HS-FSX-006': {
    name: 'Lavie Sage & Blush Structured Everyday Tote',
    images: ['/assets/aistudio/0edc857f0d237b0ff428cec76aec3a7f_d2a645e3.jpg'],
  },
  'HS-D4-0325': {
    name: 'Prada Black Leather Double-Handle Tote',
    images: ['/assets/aistudio/3389726025247e4ca6ecd67c69bdb243_a8ae0b17.jpg'],
  },
  'HS-D4-0313': {
    name: 'Accessorize London Rose-Gold Crystal Box Clutch',
    images: ['/assets/aistudio/3456517c1999748d71947ec746dce763_e1c40efb.jpg'],
  },
  'HS-D4-0324': {
    name: 'Gucci GG Marmont Quilted Shoulder Bag',
    images: [
      '/assets/aistudio/ace8b5da08a4cd19b563a784352d6dea_52e6d328.jpg',
      '/assets/aistudio/468b534d0334a3add82eb179be4c92eb_096f7728.jpg',
    ],
  },
  'HS-FSX-007': {
    name: 'Baggit Taupe Circular-Clasp Crossbody Satchel',
    images: ['/assets/aistudio/5c6e69e7ebfd191b59f0a0b9954189fc_c4b5b62f.jpg'],
  },
  'HS-D4-0331': {
    name: 'JW PEI Burgundy Patent Shoulder Bag with Cherry Charm',
    images: ['/assets/aistudio/6ed6be1a8cce53bc9e38e82f79e4169b_439feafd.jpg'],
  },
  'HS-D4-0327': {
    name: 'Dior Ivory Gold-Chain Flap Crossbody',
    images: ['/assets/aistudio/76c5d954997a2d5e5a6aafe95b95c1ed_bcc169be.jpg'],
  },
  'HS-FSX-001': {
    name: 'Charles & Keith Cream Wood-Handle Mini Satchel',
    images: ['/assets/aistudio/7d2e6cdc577aec55dcc492d5a375003c_218a0067.jpg'],
  },
  'HS-FSX-002': {
    name: 'Coach Tabby Quilted Chain Shoulder Bag',
    images: [
      '/assets/aistudio/82d2ba82ebe8657eb98cb82727d495a3_476d939f.jpg',
      '/assets/aistudio/8ec2e4780651b4fe6910298d33d64275_3e5396e9.jpg',
    ],
  },
  'HS-D4-0323': {
    name: 'Furla Taupe Lock-Clasp Chain Shoulder Bag',
    images: ['/assets/aistudio/92bb3771a5581f08fd97a1f521846400_3051451b.jpg'],
  },
  'HS-D4-0307': {
    name: 'Esbeda Antique Gold Crystal Beaded Clutch',
    images: ['/assets/aistudio/9cca7db48b4c2db18981fd2899dedcca_5000ca8a.jpg'],
  },
  'HS-D4-0328': {
    name: 'Chanel Ivory Quilted Chain Flap Bag',
    images: ['/assets/aistudio/ac0e8c3c1e548bb98d3b56db5b05d4ea_3b22d8d4.jpg'],
  },
  'HS-D4-0329': {
    name: 'Coccinelle Cognac Monogram Hobo Shoulder Bag',
    images: ['/assets/aistudio/download__9__300d3fbc.png'],
  },
  'HS-D4-0305': {
    name: 'Caprese Black Geometric Gold-Trim Satchel',
    images: ['/assets/aistudio/eddbd57f80af0bc9c1c06a2fbc6c8bcf_2fed6a38.jpg'],
  },
  'HS-FSX-003': {
    name: 'Michael Kors Burgundy Winged Structured Tote',
    images: ['/assets/aistudio/f5c6f294dffbd79caaf90e483774aec4_48a72c14.jpg'],
  },
  'HS-D4-0303': {
    name: 'Zouk Ivory Gold-Embroidered Floral Clutch',
    images: ['/assets/aistudio/f72832d559478ee03a5a09259248f9e3_b9d69d41.jpg'],
  },
  'HS-D4-0304': {
    name: 'Lino Perros Blush Pink Quilted Satchel',
    images: ['/src/assets/images/bag_linoperros_1798011351410.jpg'],
  },
  'HS-D4-0306': {
    name: 'Hidesign Cognac Tan Leather Tote',
    images: ['/src/assets/images/bag_hidesign_1798011351182.jpg'],
  },
  'HS-D4-0308': {
    name: 'Miraggio Emerald Croc Mini Top-Handle Bag',
    images: ['/src/assets/images/bag_miraggio_1798011354445.jpg'],
  },
  'HS-D4-0309': {
    name: 'DailyObjects Mustard & Cream Canvas Work Tote',
    images: ['/src/assets/images/bag_dailyobjects_1798011354026.jpg'],
  },
  'HS-D4-0310': {
    name: 'Mokobara Slate Minimalist Laptop Tote',
    images: ['/src/assets/images/bag_mokobara_1798011355068.jpg'],
  },
  'HS-D4-0311': {
    name: 'Chumbak Teal Embroidered Boho Crossbody',
    images: ['/src/assets/images/bag_chumbak_1798011354396.jpg'],
  },
  'HS-D4-0312': {
    name: 'The House of Tara Olive Canvas Messenger Satchel',
    images: ['/src/assets/images/bag_houseoftara_1798011353623.jpg'],
  },
  'HS-D4-0314': {
    name: 'LULU & SKY Champagne Pleated Bow Shoulder Bag',
    images: ['/src/assets/images/bag_lulusky_1798011355914.jpg'],
  },
  'HS-D4-0320': {
    name: 'Guess Lilac Diamond-Quilted Chain Flap Bag',
    images: ['/src/assets/images/bag_guess_1798011352815.jpg'],
  },
  'HS-D4-0330': {
    name: 'Longchamp Navy Nylon & Leather Folding Tote',
    images: ['/src/assets/images/bag_longchamp_1798011354239.jpg'],
  },
  'HS-D4-0332': {
    name: 'Marc Jacobs Ivory & Noir Mini Box Tote',
    images: ['/src/assets/images/bag_marcjacobs_1798011357849.jpg'],
  },
  'HS-D4-0333': {
    name: 'Polène Camel Curved Crescent Hobo Bag',
    images: ['/src/assets/images/bag_polene_1798011353915.jpg'],
  },
  'HS-FSX-004': {
    name: 'Tory Burch Ivory Kira Chevron Camera Bag',
    images: ['/src/assets/images/bag_toryburch_1798011355403.jpg'],
  },
  'HS-FSX-005': {
    name: 'Kate Spade Sky Blue Knott Pebbled Satchel',
    images: ['/src/assets/images/bag_katespade_1798011357999.jpg'],
  },

  // ───────── FOOTWEAR (all 23 SKUs; all Footwear photos used) ─────────
  'HS-D4-0512': {
    name: 'Nike Air Force 1 Low-Top Sneakers',
    images: [
      '/assets/aistudio/527db1556683db487b218a761b0ad528_18a3f0ed.jpg',
      '/assets/aistudio/f41370be3ba9f38f1647622c151b57d0_eb059cd3.jpg',
    ],
  },
  'HS-D4-0513': {
    name: 'Adidas Superstar Sky-Blue Low-Top Sneakers',
    images: [
      '/assets/aistudio/5af0379d0d3d50db7053376e378e7503_41229fe5.jpg',
      '/assets/aistudio/813c375918d005ce82963b5451c6a1e1_cd6f0e61.jpg',
    ],
  },
  'HS-D4-0514': {
    name: 'Puma Blush Pink Retro Low-Top Sneakers',
    images: ['/assets/aistudio/52d4e0c4d5384a83731bba466a03b22a_dc42ce23.jpg'],
  },
  'HS-D4-0515': {
    name: 'Skechers White & Cocoa Chunky Platform Sneakers',
    images: ['/assets/aistudio/a5e442c500664c3c5d98784d46b04cc4_b46e3e8e.jpg'],
  },
  'HS-D4-0516': {
    name: 'Campus White & Burgundy Platform Sneakers',
    images: ['/assets/aistudio/d5c99a3012414c866ad4af068be7bad2_303bb307.jpg'],
  },
  'HS-D4-0518': {
    name: "Neeman's Featherlight Ice-Blue & Sand Knit Sneakers",
    images: [
      '/assets/aistudio/ea017858f962710eac17ff66dedf6d83_1837f53a.jpg',
      '/assets/aistudio/d96cfa2c435187550a49e1527a79f5fb_9b7ab8b1.jpg',
    ],
  },
  'HS-D4-0511': {
    name: 'Birkenstock Arizona Two-Buckle White Slide Sandals',
    images: ['/assets/aistudio/dd14fc69adebafbba8424a6ad7a77213_b881692f.jpg'],
  },
  'HS-D4-0509': {
    name: 'Clarks Espresso Horsebit Leather Loafers',
    images: ['/assets/aistudio/0ac586e97b5ed90d7e5fd0c2eff80a7a_2f9104ad.jpg'],
  },
  'HS-D4-0523': {
    name: 'Hush Puppies Cream Bit Leather Loafers',
    images: ['/assets/aistudio/844e6a971858ea248119f614c04d5ac7_fa2bbfd7.jpg'],
  },
  'HS-D4-0501': {
    name: 'Bata Beige Tweed Cap-Toe Pointed Flats',
    images: ['/assets/aistudio/0d8a6f254d856f3f6d6229e2cf9e0a4d_3c214e6f.jpg'],
  },
  'HS-D4-0517': {
    name: 'Fizzy Goblet Tan Woven Ankle-Strap Pointed Flats',
    images: ['/assets/aistudio/a31f09a65fa77fd6f21986b7a272e9e6_f65b89ff.jpg'],
  },
  'HS-D4-0522': {
    name: 'FitFlop Embellished Gold T-Strap Flat Sandals',
    images: [
      '/assets/aistudio/acce7f5608bbaa25bc4d3abf9a90bc6d_89382518.jpg',
      '/assets/aistudio/dc360b5372cefd999c0f3ff1e90f783a_336ca03b.jpg',
    ],
  },
  'HS-D4-0519': {
    name: 'Solethreads Taupe Triple-Strap Flat Slides',
    images: ['/assets/aistudio/ee74f27d70fb7545b6daf7bce45f677f_0ca39775.jpg'],
  },
  'HS-D4-0510': {
    name: 'Crocs Ivory Minimal Strappy Flat Slides',
    images: ['/assets/aistudio/7971de2fc8afa9a341b5df6105267122_2b9dc9f7.jpg'],
  },
  'HS-D4-0524': {
    name: 'Melissa Tan V-Cut Pointed Slingback Flats',
    images: ['/assets/aistudio/f5824a7131b0bc6e16bca3d864898dda_98411b51.jpg'],
  },
  'HS-FSX-008': {
    name: 'Aldo Gold Strappy Metallic Block Heels',
    images: ['/assets/aistudio/c0c69389805c986993be1edcb0ba94a9_71321546.jpg'],
  },
  'HS-FSX-009': {
    name: 'Steve Madden Butterfly Ankle-Strap Stiletto Heels',
    images: [
      '/assets/aistudio/3b5e972e355d1703bc50a6deb950a84e_c28df586.jpg',
      '/assets/aistudio/a3c1b1cfd9de3ee4d771f7a05ac68f66_330acd80.jpg',
    ],
  },
  'HS-D4-0505': {
    name: 'Catwalk Hot Pink Heart-Detail Kitten Mules',
    images: ['/assets/aistudio/0b4388b20de32c92f8bd64c59c7c3d8a_051b3371.jpg'],
  },
  'HS-D4-0520': {
    name: 'Tresmode Bridal Pearl & Organza Bow Block Heels',
    images: [
      '/assets/aistudio/0e6fee56ff4d7725392e4ce6717041a5_bc760e8d.jpg',
      '/assets/aistudio/b0bc563dd5657e332d9edda435b23fc4_278e01f6.jpg',
      '/assets/aistudio/fa91b99688afb03f817827f89845486d_3568592b.jpg',
    ],
  },
  'HS-D4-0521': {
    name: 'Dune London Burgundy Bow Crystal-Strap Heels',
    images: ['/assets/aistudio/2ed73c5d9ec2554706fe176b3a4b44e0_a47e8b6b.jpg'],
  },
  'HS-D4-0502': {
    name: 'Metro Shoes Wine Patent Pointed Stiletto Mules',
    images: [
      '/assets/aistudio/4a9ffd9d92a7b719f64d88c52ef612bb_c276459c.jpg',
      '/assets/aistudio/cf4c4ccf89614ac46d1f0d0a17f62ffa_6cae9112.jpg',
    ],
  },
  'HS-D4-0504': {
    name: 'Inc.5 Pastel Lace-Up Strappy Block Heels',
    images: [
      '/assets/aistudio/4cbdc88675c3296743abf9340ee23871_54e8f970.jpg',
      '/assets/aistudio/7c32d9418c0937de349d40f252fb5fb3_e8692957.jpg',
    ],
  },
  'HS-D4-0503': {
    name: 'Mochi Blush Satin Bow Kitten-Heel Mules',
    images: [
      '/assets/aistudio/63b05b47b30b2912aaa57e975fa572a1_0fc5191d.jpg',
      '/assets/aistudio/dd1bbaeedc665d0d5a99fd896ec28292_5dab6d06.jpg',
    ],
  },

  // ───────── WATCHES (all 13 SKUs — distinct straps & dials) ─────────
  'HS-FSH-002': {
    name: 'Aura Mesh Rose-Gold Mother-of-Pearl Watch',
    images: ['/src/assets/images/watch_rosegold_solo_1797916060432.jpg'],
  },
  'HS-FSX-010': {
    name: 'Fossil Carlie Blush Mother-of-Pearl Crystal Watch',
    images: ['/src/assets/images/watch_fossil_motherofpearl_1798011690379.jpg'],
  },
  'HS-D4-0801': {
    name: 'Titan Raga Filigree Gold Bangle Bracelet Watch',
    images: ['/src/assets/images/watch_titan_goldbangle_1798011691390.jpg'],
  },
  'HS-D4-0802': {
    name: 'Fastrack Pastel Lilac Minimalist Analog Watch',
    images: ['/src/assets/images/watch_fastrack_lilac_1798011568443.jpg'],
  },
  'HS-D4-0804': {
    name: 'Casio Vintage Brushed Steel Rectangular Watch',
    images: ['/src/assets/images/watch_casio_vintage_1798011567395.jpg'],
  },
  'HS-D4-0808': {
    name: 'Tommy Hilfiger Midnight Navy Chronograph Leather Watch',
    images: ['/src/assets/images/watch_tommy_navy_1798011568569.jpg'],
  },
  'HS-D4-0809': {
    name: 'Emporio Armani Two-Tone Roman Dial Link Watch',
    images: ['/src/assets/images/watch_armani_twotone_1798011568988.jpg'],
  },
  'HS-D4-0810': {
    name: 'Olivia Burton Blush Floral Leather Strap Watch',
    images: ['/src/assets/images/watch_oliviaburton_floral_1798011622970.jpg'],
  },
  'HS-D4-0811': {
    name: 'Rado Ivory White Ceramic & Gold Bezel Watch',
    images: ['/src/assets/images/watch_rado_ceramic_1798011622418.jpg'],
  },
  'HS-D4-0812': {
    name: 'Tissot Rectangular Gold Tank Roman Watch',
    images: ['/src/assets/images/watch_tissot_tank_1798011622436.jpg'],
  },
  'HS-D4-0814': {
    name: 'Citizen Emerald Sunburst Steel Bracelet Watch',
    images: ['/src/assets/images/watch_citizen_emerald_1798011624202.jpg'],
  },
  'HS-D4-0815': {
    name: 'Timex Heritage Saddle Tan Leather Strap Watch',
    images: ['/src/assets/images/watch_timex_saddle_1798011625447.jpg'],
  },
  'HS-FSX-011': {
    name: 'Daniel Wellington Petite Melrose Black Dial Mesh Watch',
    images: ['/src/assets/images/watch_dw_melrose_1798011625135.jpg'],
  },

  // ───────── SUNGLASSES (all 11 SKUs — distinct frames & tints) ─────────
  'HS-FSX-019': {
    name: 'Charles & Keith Sculpted Tortoiseshell Cat-Eye Sunglasses',
    images: ['/src/assets/images/studio_sunglasses_jewel_1797924168930.jpg'],
  },
  'HS-D4-0901': {
    name: 'Lenskart Jet-Black 90s Narrow Oval Sunglasses',
    images: ['/src/assets/images/sunglass_lenskart_oval_1798011658754.jpg'],
  },
  'HS-D4-0902': {
    name: 'Vincent Chase Crystal Blush Round Polarized Sunglasses',
    images: ['/src/assets/images/sunglass_vincent_round_1798011656450.jpg'],
  },
  'HS-D4-0903': {
    name: 'John Jacobs Amber Tortoiseshell Clubmaster Sunglasses',
    images: ['/src/assets/images/sunglass_johnjacobs_browline_1798011657453.jpg'],
  },
  'HS-D4-0904': {
    name: 'Ray-Ban Iconic Gold Wire G-15 Aviator Sunglasses',
    images: ['/src/assets/images/sunglass_rayban_aviator_1798011660139.jpg'],
  },
  'HS-D4-0905': {
    name: 'Oakley Matte Charcoal Wraparound Sport Shield Sunglasses',
    images: ['/src/assets/images/sunglass_oakley_sport_1798011660860.jpg'],
  },
  'HS-D4-0908': {
    name: 'Vogue Eyewear Burgundy Butterfly Gradient Sunglasses',
    images: ['/src/assets/images/sunglass_vogue_butterfly_1798011660522.jpg'],
  },
  'HS-D4-0909': {
    name: 'Polaroid Olive Acetate Retro Square Sunglasses',
    images: ['/src/assets/images/sunglass_polaroid_olive_1798011687904.jpg'],
  },
  'HS-D4-0910': {
    name: 'IDEE Lavender Tint Rimless Hexagonal Sunglasses',
    images: ['/src/assets/images/sunglass_idee_hexagonal_1798011689583.jpg'],
  },
  'HS-D4-0913': {
    name: 'Carrera Matte Black & Gold Double-Bridge Navigator Sunglasses',
    images: ['/src/assets/images/sunglass_carrera_navigator_1798011689660.jpg'],
  },
  'HS-D4-0915': {
    name: 'Burberry Dark Havana Heritage Square Sunglasses',
    images: ['/src/assets/images/sunglass_burberry_square_1798011691470.jpg'],
  },
};

export function applyCuratedFashionImages(db: HerSpaceDB): boolean {
  let changed = false;

  for (const prod of db.products) {
    if (prod.categoryId !== 4 || prod.sku.startsWith('HS-ADM-')) continue;
    const override = FASHION_IMAGE_MAP[prod.sku];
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

  return changed;
}
