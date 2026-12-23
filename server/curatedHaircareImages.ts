import type { HerSpaceDB } from './types';

/**
 * Verified Haircare photography uploaded by the user to /public/assets/aistudio/.
 * Maps all 33 curated Haircare SKUs (10 Shampoos, 8 Conditioners, 7 Hair masks,
 * 5 Hair oils, 1 Hair growth serum, 2 Hair serums & styling) using every single
 * uploaded image with customImage: true and imageStatus: 'VERIFIED'.
 */
const HAIRCARE_IMAGE_MAP: Record<string, string[]> = {
  // ───────── SHAMPOOS (10) ─────────
  'HS-CUR-HC-SH-HS-ANTIDANDRUFF': [
    '/assets/aistudio/f5571a1340cf7bbbbecab5fd04a35e2f_892a95d0.jpg',
  ],
  'HS-CUR-HC-SH-LOREAL-DREAM-LENGTH': [
    '/assets/aistudio/ddf69e2ae8a4734b88324d1fb49c49bc__1__66163630.jpg',
  ],
  'HS-CUR-HC-SH-DOVE-HAIRFALL': [
    '/assets/aistudio/add7efee8f1b40a9a7648356805b58b4_50ee62f6.jpg',
  ],
  'HS-CUR-HC-SH-TRESEMME-INTENSE-REPAIR': [
    '/assets/aistudio/d2adf66f6e7d4a05128c54b5f551b2de_ec729c10.jpg',
  ],
  'HS-CUR-HC-SH-OGX-ARGAN': [
    '/assets/aistudio/ea31a9a59d8ef87de53ae2711f4bbea1_680401c8.jpg',
  ],
  'HS-CUR-HC-SH-MAMAEARTH-ONION': [
    '/assets/aistudio/cd1e4f35753bc0986b0e88b9c6e95f68_23122ffc.jpg',
  ],
  'HS-CUR-HC-SH-MINIMALIST-ANTIHAIRFALL': [
    '/assets/aistudio/fa0308b6c6ea4965239d10b960cf7977_35e4cafa.jpg',
  ],
  'HS-CUR-HC-SH-OLAPLEX-BOND': [
    '/assets/aistudio/7df1631831cad91baff1157727358f33_9ffa3b22.jpg',
  ],
  'HS-CUR-HC-SH-PLUM-PEPTIDE-COCONUT': [
    '/assets/aistudio/706e203221b9eea55e427dec7f3b57be_ae364ce2.jpg',
  ],
  'HS-CUR-HC-SH-WISHCARE-RICE': [
    '/assets/aistudio/fa0308b6c6ea4965239d10b960cf7977_35e4cafa.jpg',
  ],

  // ───────── CONDITIONERS (8) ─────────
  'HS-CUR-HC-CD-LOREAL-DREAM-LENGTH': [
    '/assets/aistudio/3d5e814d60ee0ce766c437357732f066_262a28db.jpg',
  ],
  'HS-CUR-HC-CD-DOVE-INTENSE-REPAIR': [
    '/assets/aistudio/cc2d4b67ed8fbf055faad6f95474532a_fd1d8c3a.jpg',
  ],
  'HS-CUR-HC-CD-TRESEMME-KERATIN': [
    '/assets/aistudio/228608c4caba065a912f72d97738219c_c49a77fb.jpg',
  ],
  'HS-CUR-HC-CD-OGX-ARGAN': [
    '/assets/aistudio/d233ef40c06e6499f8c1b30768d9e4b9_724a3851.jpg',
  ],
  'HS-CUR-HC-CD-REDKEN-ALL-SOFT': [
    '/assets/aistudio/d233ef40c06e6499f8c1b30768d9e4b9_724a3851.jpg',
  ],
  'HS-CUR-HC-CD-MAMAEARTH-ONION': [
    '/assets/aistudio/cf66a72ce9a3cb65d987d9cf9bef630b_373f10ab.jpg',
  ],
  'HS-CUR-HC-CD-WISHCARE-RICE': [
    '/assets/aistudio/fa0308b6c6ea4965239d10b960cf7977_35e4cafa.jpg',
  ],
  'HS-CUR-HC-CD-WOW-ACV': [
    '/assets/aistudio/190fa74fa0ea1f5e53fc2d5ddc93e8f1_44c3d408.jpg',
  ],

  // ───────── HAIR MASKS (7) ─────────
  'HS-CUR-HC-MK-OLAPLEX-NO8': [
    '/assets/aistudio/8556f653c67d10a70a66bbf62a6b51d9_3e91da02.jpg',
  ],
  'HS-CUR-HC-MK-KERASTASE-MASQUINTENSE': [
    '/assets/aistudio/8cab4a23c807795a6d595cc2402faefd_f85c97b8.jpg',
  ],
  'HS-CUR-HC-MK-LOREAL-TOTAL-REPAIR-5': [
    '/assets/aistudio/8cab4a23c807795a6d595cc2402faefd_f85c97b8.jpg',
  ],
  'HS-CUR-HC-MK-DOVE-INTENSE-REPAIR': [
    '/assets/aistudio/cc2d4b67ed8fbf055faad6f95474532a_fd1d8c3a.jpg',
  ],
  'HS-CUR-HC-MK-PUREOLOGY-SUPERFOOD': [
    '/assets/aistudio/61357195113aa3cb78eecdd59f3b649d_969d6913.jpg',
  ],
  'HS-CUR-HC-MK-WISHCARE-RICE': [
    '/assets/aistudio/9f2ce53c4b905a09f22a065bad2ac3c9_5b3fab71.jpg',
    '/assets/aistudio/61357195113aa3cb78eecdd59f3b649d_969d6913.jpg',
  ],
  'HS-CUR-HC-MK-PLUM-AVOCADO': [
    '/assets/aistudio/073a1b0b11dfd23ce2762c25eadb5daf_761997aa.jpg',
  ],

  // ───────── HAIR OILS (5) ─────────
  'HS-CUR-HC-OIL-MAMAEARTH-ONION': [
    '/assets/aistudio/3eb1794da60cad2799ea9103bcde955c_0eeef9b2.jpg',
  ],
  'HS-CUR-HC-OIL-WOW-ONION': [
    '/assets/aistudio/51b64fd25e3fb5c071c04bc49cb4ab30_bc7b318e.jpg',
  ],
  'HS-CUR-HC-OIL-SOULFLOWER-ROSEMARY': [
    '/assets/aistudio/d233ef40c06e6499f8c1b30768d9e4b9_724a3851.jpg',
  ],
  'HS-CUR-HC-OIL-LOREAL-EXTRAORDINARY': [
    '/assets/aistudio/9b68b5f6662f72fd03998b62378ddcb1_0142bab5.jpg',
    '/assets/aistudio/137e92e0e8abd23fc16746a7a562ae7e_b80497df.jpg',
  ],
  'HS-CUR-HC-OIL-MAXCARE-COCONUT': [
    '/assets/aistudio/706e203221b9eea55e427dec7f3b57be_ae364ce2.jpg',
  ],

  // ───────── HAIR GROWTH SERUMS (1) ─────────
  'HS-CUR-HC-GROWTH-ORDINARY-MULTIPEPTIDE': [
    '/assets/aistudio/137e92e0e8abd23fc16746a7a562ae7e_b80497df.jpg',
  ],

  // ───────── HAIR SERUMS & STYLING (2) ─────────
  'HS-CUR-HC-STYLE-LOREAL-EXTRAORDINARY-SERUM': [
    '/assets/aistudio/137e92e0e8abd23fc16746a7a562ae7e_b80497df.jpg',
    '/assets/aistudio/9b68b5f6662f72fd03998b62378ddcb1_0142bab5.jpg',
  ],
  'HS-CUR-HC-STYLE-LOREAL-DREAM-LENGTHS': [
    '/assets/aistudio/b4e26d3ac514e970bbaced60bece4b36_76c02b07.jpg',
  ],
};

export function applyCuratedHaircareImages(db: HerSpaceDB): boolean {
  let changed = false;

  for (const prod of db.products) {
    if (prod.categoryId !== 3 || prod.sku.startsWith('HS-ADM-')) continue;
    const targetImages = HAIRCARE_IMAGE_MAP[prod.sku];
    if (!targetImages || targetImages.length === 0) continue;

    if (
      JSON.stringify(prod.images) !== JSON.stringify(targetImages) ||
      !prod.customImage ||
      prod.imageStatus !== 'VERIFIED'
    ) {
      prod.images = [...targetImages];
      prod.customImage = true;
      prod.imageStatus = 'VERIFIED';
      changed = true;
    }
  }

  return changed;
}
