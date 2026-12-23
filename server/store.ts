import fs from 'fs';
import path from 'path';
import { createInitialSeed } from './seed';
import { buildAllSkincareBrands, buildAllSkincareProducts } from './skincareCatalog';
import {
  EXPANDED_CATEGORY_META,
  buildExpandedBrands,
  buildExpandedProducts,
} from './expandedCatalog';
import {
  ALL_NEW_CATEGORY_DEFS,
  buildAllDirectoryData,
  expandVolumeVariants,
} from './brandDirectory';
import { getOfficialBrandUrl } from './officialBrandRefs';
import { buildFaceWashAndLipstickAdditions } from './faceWashAndLipstickCatalog';
import { buildSkincareMoisturizerSunscreenAdditions } from './skincareMoisturizerSunscreenCatalog';
import { syncVerifiedUploadedImages } from './verifiedUploadedImages';
import { applyCuratedCatalogOverhaul } from './curatedCatalogOverhaul';
import { applyCuratedJewelleryOverhaul } from './curatedJewelleryOverhaul';
import { applyCuratedHaircareImages } from './curatedHaircareImages';
import { applyCuratedPersonalCareImages } from './curatedPersonalCareImages';
import { applyCuratedFashionImages } from './curatedFashionImages';
import { applyCuratedMakeupOverhaul } from './curatedMakeupOverhaul';
import { applyCuratedAccessoriesAndDedup } from './curatedAccessoriesAndDedup';
import { applyUniversalVariants } from './universalVariants';
import { DEFAULT_SIZE_CHARTS } from './sizeCharts';
import { ensureStudioProductImagesOnDisk, getStudioImagePublicPath } from './studioCatalogImages';
import type { HerSpaceDB } from './types';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'runtime-db.json');

let memoryDb: HerSpaceDB | null = null;

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

/**
 * Ensures all 8 departments, all 14 requested brand lists, expanded volume/mL
 * variants, and matched studio photography are synced without overwriting
 * existing users, carts, wishlists, or orders.
 */
function syncBrandedSkincareCatalog(db: HerSpaceDB): boolean {
  let changed = false;

  // Append newly added departments (6: Innerwear & Sleepwear, 7: Activewear, 8: Beauty Tools)
  for (const newCat of ALL_NEW_CATEGORY_DEFS) {
    if (!db.categories.some((c) => c.id === newCat.id || c.slug === newCat.slug)) {
      db.categories.push({ ...newCat });
      changed = true;
    }
  }

  // Update category hero images, descriptions & full subcategory lists for departments 1..5
  for (const cat of db.categories) {
    const meta = EXPANDED_CATEGORY_META[cat.id];
    if (!meta) continue;
    if (cat.heroImageUrl !== meta.heroImageUrl) {
      cat.heroImageUrl = meta.heroImageUrl;
      changed = true;
    }
    if (cat.description !== meta.description) {
      cat.description = meta.description;
      changed = true;
    }
    if (JSON.stringify(cat.subcategories) !== JSON.stringify(meta.subcategories)) {
      cat.subcategories = [...meta.subcategories];
      changed = true;
    }
  }

  // Sync skincare 50 + expanded brands
  const allNewBrands = [...buildAllSkincareBrands(), ...buildExpandedBrands()];
  for (const b of allNewBrands) {
    if (!db.brands.some((existing) => existing.id === b.id || existing.slug === b.slug)) {
      db.brands.push(b);
      changed = true;
    }
  }

  // Sync skincare 50 + expanded products
  const now = '2026-12-01T09:00:00.000Z';
  const allNewProducts = [...buildAllSkincareProducts(now), ...buildExpandedProducts(now)];
  for (const sp of allNewProducts) {
    const existing = db.products.find((p) => p.id === sp.id || p.sku === sp.sku);
    if (!existing) {
      db.products.push(sp);
      changed = true;
    }
  }

  // Sync all 14 requested brand directory lists (deduplicated)
  const dir = buildAllDirectoryData(db.brands, db.products, now);
  if (dir.newBrands.length > 0) {
    db.brands.push(...dir.newBrands);
    changed = true;
  }
  if (dir.newProducts.length > 0) {
    db.products.push(...dir.newProducts);
    changed = true;
  }

  // Sync PDF 20-brand Face Wash directory + additional Indian brands + multi-shade Lipsticks
  const fwLip = buildFaceWashAndLipstickAdditions(db.brands, db.products, now);
  if (fwLip.newBrands.length > 0) {
    db.brands.push(...fwLip.newBrands);
    changed = true;
  }
  if (fwLip.newProducts.length > 0) {
    db.products.push(...fwLip.newProducts);
    changed = true;
  }
  if (fwLip.updatedExisting) {
    changed = true;
  }

  // Sync PDF 20-brand Moisturizers, Sunscreens & Serums directory
  const moisSun = buildSkincareMoisturizerSunscreenAdditions(db.brands, db.products, now);
  if (moisSun.newBrands.length > 0) {
    db.brands.push(...moisSun.newBrands);
    changed = true;
  }
  if (moisSun.newProducts.length > 0) {
    db.products.push(...moisSun.newProducts);
    changed = true;
  }
  if (moisSun.updatedExisting) {
    changed = true;
  }

  // Sync all verified uploaded product packshots from /public/assets/aistudio/
  const uploaded = syncVerifiedUploadedImages(db.brands, db.products, now);
  if (uploaded.newBrands.length > 0) {
    db.brands.push(...uploaded.newBrands);
    changed = true;
  }
  if (uploaded.newProducts.length > 0) {
    db.products.push(...uploaded.newProducts);
    changed = true;
  }
  if (uploaded.changed) {
    changed = true;
  }

  // Ensure Kaya Botanica brand and all its products/references are completely removed
  const removedBrandIds = new Set(
    db.brands
      .filter((b) => b.slug === 'kaya-botanica' || b.name.toLowerCase() === 'kaya botanica')
      .map((b) => b.id),
  );
  if (removedBrandIds.size > 0) {
    db.brands = db.brands.filter((b) => !removedBrandIds.has(b.id));
    changed = true;
  }
  const removedProductIds = new Set(
    db.products
      .filter(
        (p) =>
          p.brandId === 1 ||
          removedBrandIds.has(p.brandId) ||
          p.name.toLowerCase().includes('kaya botanica') ||
          p.slug.includes('kaya-botanica'),
      )
      .map((p) => p.id),
  );
  if (removedProductIds.size > 0) {
    db.products = db.products.filter((p) => !removedProductIds.has(p.id));
    db.reviews = db.reviews.filter((r) => !removedProductIds.has(r.productId));
    db.cartItems = db.cartItems.filter((c) => !removedProductIds.has(c.productId));
    db.wishlist = db.wishlist.filter((w) => !removedProductIds.has(w.productId));
    changed = true;
  }

  // Curate Face washes to exactly 25 verified non-admin products
  // (Moisturizers, Sunscreens, Toners, Serums, Masks, Exfoliants, Eye creams, Lip care,
  // and Haircare are owned stably by applyCuratedCatalogOverhaul below.)
  const CURATED_SUBCATEGORY_NAMES: Record<string, string[]> = {
    'Face washes': [
      'Cetaphil Gentle Skin Cleanser',
      'Cetaphil Oily Skin Cleanser',
      'Simple Kind to Skin Refreshing Facial Wash',
      'CeraVe Foaming Facial Cleanser',
      'CeraVe Hydrating Facial Cleanser',
      'Minimalist 2% Salicylic Acid + LHA Cleanser',
      'Minimalist Oat Extract Gentle Cleanser',
      'Garnier Bright Complete Vitamin C Face Wash',
      'Himalaya Purifying Neem Face Wash',
      'Bioderma Sébium Gel Moussant',
      'Plum Rice Water & 2% Niacinamide Simply Bright Face Wash',
      'Aqualogica Glow+ Smoothie Face Wash',
      'Pilgrim Vitamin C Brightening Gel Face Wash',
      'Ponds Bright Beauty Anti-Dullness Facewash',
      'Ponds Hydra Miracle Gentle Gel Facewash',
      'Kaya Clinic White Lumenis Brightening Beads Cleanser',
      'Neutrogena Hydro Boost Water Gel Cleanser',
      'The Derma Co 1% Salicylic Acid Gel Face Wash',
      'Dot & Key Barrier Repair Hydrating Gentle Face Wash',
      'Mamaearth Ubtan Face Wash',
      'Foxtale Let It Glow Super Glow Face Wash',
      "L'Oréal Paris Revitalift Hyaluronic Acid Hydrating Gel Cleanser",
      'La Roche-Posay Effaclar Purifying Foaming Gel',
      'COSRX Low pH Good Morning Gel Cleanser',
      'The Face Shop Rice Water Bright Foaming Cleanser',
    ],
  };

  const curatedNormLookup = new Map(
    Object.entries(CURATED_SUBCATEGORY_NAMES).map(([sub, names]) => [
      sub,
      new Set(names.map((n) => n.toLowerCase())),
    ]),
  );

  const prunedIds = new Set<number>();
  db.products = db.products.filter((prod) => {
    const keepSet = curatedNormLookup.get(prod.subcategory);
    if (!keepSet) return true;
    if (prod.sku.startsWith('HS-ADM-')) return true;
    if (keepSet.has(prod.name.toLowerCase())) return true;
    prunedIds.add(prod.id);
    changed = true;
    return false;
  });

  if (prunedIds.size > 0) {
    db.reviews = db.reviews.filter((r) => !prunedIds.has(r.productId));
    db.cartItems = db.cartItems.filter((c) => !prunedIds.has(c.productId));
    db.wishlist = db.wishlist.filter((w) => !prunedIds.has(w.productId));
  }

  // Apply user's curated Skincare (Toners, Serums, Moisturizers, Sunscreens, Face masks,
  // Exfoliants, Under-eye creams, Lip care) and complete Haircare overhaul
  if (applyCuratedCatalogOverhaul(db, now)) {
    changed = true;
  }

  // Apply user's curated 22-piece Jewellery collection with real uploaded photos
  if (applyCuratedJewelleryOverhaul(db, now)) {
    changed = true;
  }

  // Apply all 25 uploaded Haircare photographs across all 33 curated Haircare items
  if (applyCuratedHaircareImages(db)) {
    changed = true;
  }

  // Apply all 16 unique uploaded Bath & Body / Personal Care photographs
  if (applyCuratedPersonalCareImages(db, now)) {
    changed = true;
  }

  // Apply all saved Fashion, Ethnic wear, Tops, Dresses, Handbags & Footwear photographs
  if (applyCuratedFashionImages(db)) {
    changed = true;
  }

  // Apply curated 5 Primers and 6 Foundations (90 exact shades) with verified photography
  if (applyCuratedMakeupOverhaul(db, now)) {
    changed = true;
  }

  // Add 6 new luxury accessory products, deduplicate Skincare/Haircare images, and sync coupons
  if (applyCuratedAccessoriesAndDedup(db, now)) {
    changed = true;
  }

  // Seed editable reference size charts if missing
  if (!Array.isArray(db.sizeCharts) || db.sizeCharts.length === 0) {
    db.sizeCharts = DEFAULT_SIZE_CHARTS.map((c) => ({ ...c }));
    changed = true;
  }

  // Sync official brand product/image reference URLs from the HerSpace reference PDF
  for (const b of db.brands) {
    const officialUrl = getOfficialBrandUrl(b.name) || getOfficialBrandUrl(b.slug);
    if (officialUrl && b.officialUrl !== officialUrl) {
      b.officialUrl = officialUrl;
      changed = true;
    }
  }

  // Upgrade display labels to Glow Member, Luxe Member, Elite Member (preserving ROSE/GOLD/PLATINUM keys)
  const tierNames: Record<string, string> = {
    ROSE: 'Glow Member',
    GOLD: 'Luxe Member',
    PLATINUM: 'Elite Member',
  };
  for (const m of db.memberships) {
    const targetName = tierNames[m.tier];
    if (targetName && m.displayName !== targetName) {
      m.displayName = targetName;
      changed = true;
    }
  }

  const houseSeedById = new Map(
    createInitialSeed()
      .products.filter((hp) => hp.brandId <= 5)
      .map((hp) => [hp.id, hp]),
  );

  // Heal any mismatched titles and ensure every product without a custom Admin override
  // displays a unique, packaging-matched, brand-tinted studio photograph.
  db.products.forEach((prod) => {
    if (prod.name === 'Wet Brush Ceramic Ionic Hair Styler & Dryer') {
      prod.name = 'Wet Brush Original Detangling Paddle Brush';
      prod.subcategory = 'Hair brushes';
      changed = true;
    }
    if (prod.name === 'Dyson Ultra-Soft Artistry Brush Kit') {
      prod.name = 'Dyson Airwrap Multi-Styler & Ionic Hair Dryer';
      prod.subcategory = 'Hair stylers';
      changed = true;
    }
    if (prod.name === 'Birkenstock Cloud-Cushion Low-Top Sneakers') {
      prod.name = 'Birkenstock Arizona Comfort Flat Slide Sandals';
      changed = true;
    }
    if (
      !prod.shades?.length &&
      !prod.sku.startsWith('HS-FND-') &&
      !prod.sku.startsWith('HS-PRM-') &&
      !prod.sku.startsWith('HS-CNC-') &&
      !prod.sku.startsWith('HS-CMP-') &&
      !prod.sku.startsWith('HS-HLT-') &&
      !prod.sku.startsWith('HS-LIP-') &&
      !prod.sku.startsWith('HS-BLS-')
    ) {
      const expandedVariants = expandVolumeVariants(prod.categoryId, prod.subcategory, prod.variants);
      if (JSON.stringify(expandedVariants) !== JSON.stringify(prod.variants)) {
        prod.variants = expandedVariants;
        changed = true;
      }
    }

    // Preserve explicit custom Admin image overrides forever
    if (prod.customImage && Array.isArray(prod.images) && prod.images.length > 0) {
      if (prod.imageStatus !== 'VERIFIED') {
        prod.imageStatus = 'VERIFIED';
        changed = true;
      }
      return;
    }

    // Keep distinct HerSpace house studio shots (brandId <= 5) updated cleanly
    const houseProd = houseSeedById.get(prod.id);
    if (houseProd && prod.brandId <= 5 && houseProd.images.length > 0) {
      if (JSON.stringify(prod.images) !== JSON.stringify(houseProd.images) || prod.imageStatus !== 'VERIFIED') {
        prod.images = [...houseProd.images];
        prod.imageStatus = 'VERIFIED';
        changed = true;
      }
      return;
    }

    // All other products automatically receive their dedicated studio packshot URL
    const studioUrl = getStudioImagePublicPath(prod.slug);
    if (prod.images[0] !== studioUrl || prod.images.length !== 1 || prod.imageStatus !== 'VERIFIED') {
      prod.images = [studioUrl];
      prod.imageStatus = 'VERIFIED';
      changed = true;
    }
  });

  // Generate universal multi-option variants, SKUs, stock, and sizeChartKey for all products
  if (applyUniversalVariants(db)) {
    changed = true;
  }

  // Render any missing /assets/studio-products/<slug>.jpg files on disk cleanly
  ensureStudioProductImagesOnDisk(db.products, db.brands);

  return changed;
}

export function getDb(): HerSpaceDB {
  if (memoryDb) {
    return memoryDb;
  }
  ensureDir();
  if (fs.existsSync(DB_PATH)) {
    try {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      memoryDb = JSON.parse(raw) as HerSpaceDB;
      if (syncBrandedSkincareCatalog(memoryDb)) {
        saveDb();
      }
      return memoryDb;
    } catch {
      // Fall back to fresh seed if file is corrupted
    }
  }
  memoryDb = createInitialSeed();
  syncBrandedSkincareCatalog(memoryDb);
  saveDb();
  return memoryDb;
}

export function saveDb(): void {
  if (!memoryDb) return;
  ensureDir();
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(memoryDb, null, 2), 'utf-8');
  fs.renameSync(tmpPath, DB_PATH);
}

export function nextId(items: { id: number }[]): number {
  return items.length === 0 ? 1 : Math.max(...items.map((item) => item.id)) + 1;
}
