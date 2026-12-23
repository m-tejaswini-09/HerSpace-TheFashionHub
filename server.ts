import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { getDb, saveDb, nextId } from './server/store';
import { ensureStudioProductImagesOnDisk, getStudioImagePublicPath } from './server/studioCatalogImages';
import { generateBeautyConsultation, matchRelevantProducts } from './server/gemini';
import { registerAdvancedRoutes } from './server/advancedRoutes';
import { getVariantPricing } from './server/variantPricing';
import { DEFAULT_SIZE_CHARTS, resolveSizeChartForProduct } from './server/sizeCharts';
import { checkPinServiceability, reverseGeocodeCoords, searchLocations } from './server/locationService';
import type {
  User,
  UserRole,
  MembershipTier,
  OrderStatus,
  Product,
  Coupon,
  Order,
} from './server/types';

const app = express();
app.use(express.json({ limit: '2mb' }));

const PORT = Number(process.env.PORT || 3000);
function resolveTokenSecret(): string {
  const fromEnv = process.env.JWT_SECRET?.trim();
  if (fromEnv) return fromEnv;
  const secretDir = path.resolve(process.cwd(), 'data');
  const secretPath = path.join(secretDir, '.token-secret');
  try {
    if (fs.existsSync(secretPath)) {
      const existing = fs.readFileSync(secretPath, 'utf-8').trim();
      if (existing.length >= 32) return existing;
    }
    if (!fs.existsSync(secretDir)) fs.mkdirSync(secretDir, { recursive: true });
    const generated = crypto.randomBytes(32).toString('hex');
    fs.writeFileSync(secretPath, generated, { mode: 0o600 });
    return generated;
  } catch {
    return crypto.randomBytes(32).toString('hex');
  }
}
const TOKEN_SECRET = resolveTokenSecret();
const FREE_DELIVERY_THRESHOLD = 200;
const STANDARD_DELIVERY_FEE = 30;
const STANDARD_GST_RATE = 18;

// Password hashing via scrypt
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const actual = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

// Signed Bearer token (HMAC-SHA256)
interface TokenPayload {
  userId: number;
  role: UserRole;
  exp: number;
}

function createToken(user: User): string {
  const payload: TokenPayload = {
    userId: user.id,
    role: user.role,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as TokenPayload;
    if (!payload.userId || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

interface AuthedRequest extends Request {
  user?: User;
}

function attachUser(req: AuthedRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    const token = header.slice(7).trim();
    const payload = verifyToken(token);
    if (payload) {
      const db = getDb();
      const user = db.users.find((u) => u.id === payload.userId && u.isActive);
      if (user) req.user = user;
    }
  }
  next();
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({ error: 'Please sign in to continue.' });
    return;
  }
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  if (req.user.role !== 'ADMIN') {
    res.status(403).json({ error: 'Administrator access required.' });
    return;
  }
  next();
}

app.use(attachUser);

// Helpers
function sanitizeUser(u: User) {
  return {
    id: u.id,
    email: u.email,
    fullName: u.fullName,
    phone: u.phone || '',
    role: u.role,
    createdAt: u.createdAt,
  };
}

function enrichProduct(p: Product) {
  const db = getDb();
  const brand = db.brands.find((b) => b.id === p.brandId);
  const category = db.categories.find((c) => c.id === p.categoryId);
  const discountPercent = p.originalPrice > p.price
    ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
    : 0;
  return {
    ...p,
    brandName: brand?.name || 'HerSpace',
    brandSlug: brand?.slug || 'herspace',
    brandOfficialUrl: brand?.officialUrl,
    categoryName: category?.name || 'Beauty',
    categorySlug: category?.slug || 'all',
    imageStatus: p.imageStatus || (p.images.length > 0 ? 'VERIFIED' : 'PLACEHOLDER'),
    discountPercent,
    inStock: p.stockQuantity > 0,
    resolvedSizeChart: resolveSizeChartForProduct(p, brand?.slug, db.sizeCharts),
  };
}

function getEligibleSpendForUser(userId: number): number {
  const db = getDb();
  return db.orders
    .filter(
      (o) =>
        o.userId === userId &&
        o.orderStatus !== 'CANCELLED' &&
        o.orderStatus !== 'RETURNED' &&
        o.paymentStatus !== 'FAILED' &&
        o.paymentStatus !== 'REFUNDED',
    )
    .reduce((sum, o) => sum + o.totalAmount, 0);
}

function computeMembershipStatus(userId: number) {
  const db = getDb();
  const tiers = [...db.memberships].sort((a, b) => a.minSpend - b.minSpend);
  const eligibleSpend = Math.round(getEligibleSpendForUser(userId) * 100) / 100;

  let current = tiers[0];
  let nextTier = tiers[1] || null;
  for (let i = 0; i < tiers.length; i++) {
    if (eligibleSpend >= tiers[i].minSpend) {
      current = tiers[i];
      nextTier = tiers[i + 1] || null;
    }
  }

  const remainingToNext = nextTier ? Math.max(0, Math.round((nextTier.minSpend - eligibleSpend) * 100) / 100) : 0;
  const progressPercent = nextTier
    ? Math.min(100, Math.max(0, Math.round(((eligibleSpend - current.minSpend) / Math.max(1, nextTier.minSpend - current.minSpend)) * 100)))
    : 100;

  return {
    tier: current.tier as MembershipTier,
    displayName: current.displayName,
    discountPercent: current.discountPercent,
    benefits: current.benefits,
    samplePerks: current.samplePerks,
    eligibleSpend,
    nextTier: nextTier ? { tier: nextTier.tier, displayName: nextTier.displayName, minSpend: nextTier.minSpend } : null,
    remainingToNext,
    progressPercent,
    allTiers: tiers,
    transactions: db.membershipTransactions
      .filter((t) => t.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  };
}

function evaluateCoupon(
  codeRaw: string | undefined,
  subtotal: number,
  userId: number,
  membershipTier: MembershipTier,
  itemCount: number,
  cartItems: Array<{ lineTotal: number; product: { categorySlug?: string; subcategory?: string } }> = [],
): { coupon: Coupon | null; discount: number; freeShipping: boolean; error?: string } {
  if (!codeRaw || !codeRaw.trim()) {
    return { coupon: null, discount: 0, freeShipping: false };
  }
  const db = getDb();
  const code = codeRaw.trim().toUpperCase();
  const coupon = db.coupons.find((c) => c.code.toUpperCase() === code && c.isActive);
  if (!coupon) {
    return { coupon: null, discount: 0, freeShipping: false, error: 'Coupon code not found or inactive.' };
  }
  const today = new Date().toISOString().slice(0, 10);
  if (today < coupon.validFrom) {
    return { coupon: null, discount: 0, freeShipping: false, error: `${coupon.code} is not active yet (starts ${coupon.validFrom}).` };
  }
  if (today > coupon.validUntil) {
    return { coupon: null, discount: 0, freeShipping: false, error: `${coupon.code} expired on ${coupon.validUntil}.` };
  }
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    return { coupon: null, discount: 0, freeShipping: false, error: 'This coupon has reached its usage limit.' };
  }
  if (subtotal < coupon.minOrderAmount) {
    return {
      coupon: null,
      discount: 0,
      freeShipping: false,
      error: `Minimum order of ₹${coupon.minOrderAmount} required for ${coupon.code}.`,
    };
  }
  if (coupon.firstOrderOnly) {
    const priorOrders = db.orders.filter((o) => o.userId === userId && o.orderStatus !== 'CANCELLED').length;
    if (priorOrders > 0) {
      return { coupon: null, discount: 0, freeShipping: false, error: `${coupon.code} is valid only on your first order.` };
    }
  }
  if (coupon.minTier) {
    const rank: Record<MembershipTier, number> = { ROSE: 1, GOLD: 2, PLATINUM: 3 };
    if (rank[membershipTier] < rank[coupon.minTier]) {
      return { coupon: null, discount: 0, freeShipping: false, error: `${coupon.code} requires ${coupon.minTier} membership.` };
    }
  }
  if (coupon.discountType === 'BOGO' && itemCount < 2) {
    return { coupon: null, discount: 0, freeShipping: false, error: `Add at least 2 items to unlock ${coupon.code}.` };
  }

  // Category/subcategory eligibility check when scoped
  const hasCatScope = Array.isArray(coupon.applicableCategorySlugs) && coupon.applicableCategorySlugs.length > 0;
  const hasSubScope = Array.isArray(coupon.applicableSubcategories) && coupon.applicableSubcategories.length > 0;
  let eligibleSubtotal = subtotal;

  if ((hasCatScope || hasSubScope) && cartItems.length > 0) {
    const catSet = new Set((coupon.applicableCategorySlugs || []).map((s) => s.toLowerCase()));
    const subSet = new Set((coupon.applicableSubcategories || []).map((s) => s.toLowerCase()));
    eligibleSubtotal = cartItems.reduce((sum, ci) => {
      const catSlug = (ci.product.categorySlug || '').toLowerCase();
      const sub = (ci.product.subcategory || '').toLowerCase();
      const match =
        hasSubScope && hasCatScope
          ? subSet.has(sub) || (catSet.has(catSlug) && !subSet.size)
          : hasSubScope
            ? subSet.has(sub)
            : catSet.has(catSlug);
      return match ? sum + ci.lineTotal : sum;
    }, 0);

    if (eligibleSubtotal <= 0) {
      return {
        coupon: null,
        discount: 0,
        freeShipping: false,
        error: `${coupon.code} does not apply to the items currently in your bag.`,
      };
    }
  }

  if (coupon.discountType === 'FREE_SHIPPING') {
    return { coupon, discount: 0, freeShipping: true };
  }

  let discount = 0;
  if (coupon.discountType === 'PERCENTAGE') {
    discount = (eligibleSubtotal * coupon.discountValue) / 100;
  } else {
    discount = coupon.discountValue;
  }
  if (coupon.maxDiscountAmount > 0) {
    discount = Math.min(discount, coupon.maxDiscountAmount);
  }
  discount = Math.min(eligibleSubtotal, Math.round(discount * 100) / 100);
  return { coupon, discount, freeShipping: false };
}

function calculateCartResponse(userId: number) {
  const db = getDb();
  const rawItems = db.cartItems.filter((ci) => ci.userId === userId);
  const items = rawItems
    .map((ci) => {
      const product = db.products.find((p) => p.id === ci.productId && p.isActive);
      if (!product) return null;
      const enriched = enrichProduct(product);
      const matchedPV =
        (ci.variantId && product.productVariants?.find((v) => v.id === ci.variantId)) ||
        product.productVariants?.find((v) => v.label === ci.variantLabel);
      const pricing = matchedPV
        ? { price: matchedPV.price, originalPrice: matchedPV.originalPrice }
        : getVariantPricing(product.price, product.originalPrice, product.variants, ci.variantLabel);
      return {
        id: ci.id,
        productId: ci.productId,
        variantId: matchedPV?.id || ci.variantId,
        variantSku: matchedPV?.sku || ci.variantSku || product.sku,
        variantLabel: matchedPV?.label || ci.variantLabel,
        variantOptions: matchedPV?.options || ci.variantOptions,
        variantImageUrl: matchedPV?.images?.[0] || ci.variantImageUrl || product.images[0],
        variantShadeHex: matchedPV?.shadeHex || ci.variantShadeHex,
        quantity: ci.quantity,
        unitPrice: pricing.price,
        lineTotal: pricing.price * ci.quantity,
        product: enriched,
      };
    })
    .filter((i): i is NonNullable<typeof i> => i !== null);

  const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
  const totalQuantity = items.reduce((sum, i) => sum + i.quantity, 0);
  const membership = computeMembershipStatus(userId);
  const membershipDiscount = Math.round(((subtotal * membership.discountPercent) / 100) * 100) / 100;

  const priorOrderCount = db.orders.filter(
    (o) => o.userId === userId && o.orderStatus !== 'CANCELLED',
  ).length;
  const isFirstThreeOrders = priorOrderCount < 3;

  const savedCode = db.userCartCoupons[String(userId)];
  const couponEval = evaluateCoupon(savedCode, subtotal, userId, membership.tier, totalQuantity, items);
  const afterDiscounts = Math.max(0, subtotal - membershipDiscount - couponEval.discount);
  const deliveryCharge =
    subtotal === 0
      ? 0
      : isFirstThreeOrders || couponEval.freeShipping || afterDiscounts > FREE_DELIVERY_THRESHOLD
        ? 0
        : STANDARD_DELIVERY_FEE;
  const gstRate = subtotal === 0 || isFirstThreeOrders ? 0 : STANDARD_GST_RATE;
  const gstAmount =
    subtotal === 0 || isFirstThreeOrders
      ? 0
      : Math.round(((afterDiscounts * STANDARD_GST_RATE) / 100) * 100) / 100;
  const totalAmount = Math.round((afterDiscounts + deliveryCharge + gstAmount) * 100) / 100;
  const freeGiftNote =
    subtotal >= 2000
      ? 'Complimentary HerSpace Velvet Mini Pouch included'
      : membership.tier === 'PLATINUM' && subtotal >= 1000
        ? 'Complimentary Platinum deluxe travel mini included'
        : undefined;

  return {
    items,
    totalQuantity,
    subtotal,
    couponCode: couponEval.coupon?.code || '',
    couponError: couponEval.error || '',
    couponDiscount: couponEval.discount,
    membershipTier: membership.tier,
    membershipDiscountPercent: membership.discountPercent,
    membershipDiscount,
    deliveryCharge,
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    gstRate,
    gstAmount,
    isFirstThreeOrders,
    priorOrderCount,
    totalAmount,
    freeGiftNote,
  };
}

// =====================================================================
// AUTH & ADMIN BOOTSTRAP ROUTES
// =====================================================================

app.get('/api/auth/admin-status', (_req, res) => {
  const db = getDb();
  const hasAdmin = db.users.some((u) => u.role === 'ADMIN');
  const envConfigured = Boolean(process.env.ADMIN_BOOTSTRAP_PASSCODE?.trim());
  res.json({
    adminExists: hasAdmin,
    bootstrapAvailable: !hasAdmin && !envConfigured,
    envPasscodeConfigured: envConfigured,
  });
});

app.post('/api/auth/bootstrap-admin', (req, res) => {
  const db = getDb();
  const envConfigured = Boolean(process.env.ADMIN_BOOTSTRAP_PASSCODE?.trim());
  const existingAdmin = db.users.find((u) => u.role === 'ADMIN');
  if (existingAdmin || envConfigured) {
    res.status(409).json({ error: 'Administrator setup is already locked.' });
    return;
  }
  const { fullName, email, password } = req.body || {};
  if (!fullName || !email || !password || String(password).length < 8) {
    res.status(400).json({ error: 'Provide full name, valid email, and a password of at least 8 characters.' });
    return;
  }
  const cleanEmail = String(email).trim().toLowerCase();
  if (db.users.some((u) => u.email === cleanEmail)) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }
  const user: User = {
    id: nextId(db.users),
    email: cleanEmail,
    passwordHash: hashPassword(String(password)),
    fullName: String(fullName).trim(),
    role: 'ADMIN',
    isActive: true,
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  saveDb();
  const token = createToken(user);
  res.status(201).json({ token, user: sanitizeUser(user) });
});

app.post('/api/auth/register', (req, res) => {
  const db = getDb();
  const { fullName, email, password, phone } = req.body || {};
  if (!fullName || !email || !password) {
    res.status(400).json({ error: 'Name, email, and password are required.' });
    return;
  }
  const cleanEmail = String(email).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (String(password).length < 6) {
    res.status(400).json({ error: 'Password must be at least 6 characters.' });
    return;
  }
  if (db.users.some((u) => u.email === cleanEmail)) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }
  const user: User = {
    id: nextId(db.users),
    email: cleanEmail,
    passwordHash: hashPassword(String(password)),
    fullName: String(fullName).trim(),
    phone: phone ? String(phone).trim() : '',
    role: 'CUSTOMER',
    isActive: true,
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  saveDb();
  const token = createToken(user);
  res.status(201).json({ token, user: sanitizeUser(user) });
});

app.post('/api/auth/login', (req, res) => {
  const db = getDb();
  const { email, password } = req.body || {};
  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }
  const cleanEmail = String(email).trim().toLowerCase();
  const envAdminPass = process.env.ADMIN_BOOTSTRAP_PASSCODE?.trim();

  // Support env-configured admin passcode login if set
  if (envAdminPass && cleanEmail === 'admin@herspace.local' && password === envAdminPass) {
    let adminUser = db.users.find((u) => u.email === cleanEmail);
    if (!adminUser) {
      adminUser = {
        id: nextId(db.users),
        email: cleanEmail,
        passwordHash: hashPassword(envAdminPass),
        fullName: 'HerSpace Administrator',
        role: 'ADMIN',
        isActive: true,
        createdAt: new Date().toISOString(),
      };
      db.users.push(adminUser);
      saveDb();
    }
    const token = createToken(adminUser);
    res.json({ token, user: sanitizeUser(adminUser) });
    return;
  }

  const user = db.users.find((u) => u.email === cleanEmail && u.isActive);
  if (!user || !verifyPassword(String(password), user.passwordHash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }
  const token = createToken(user);
  res.json({ token, user: sanitizeUser(user) });
});

app.post('/api/auth/logout', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/auth/forgot-password', (req, res) => {
  const db = getDb();
  const cleanEmail = String(req.body?.email || '').trim().toLowerCase();
  const user = db.users.find((u) => u.email === cleanEmail);
  if (user) {
    const rawToken = crypto.randomBytes(16).toString('hex');
    user.resetTokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    user.resetTokenExpiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    saveDb();
    // In production, send via email service; return confirmation without leaking account status
    res.json({
      message: 'If an account matches that email, a reset link has been prepared.',
      sandboxResetToken: process.env.NODE_ENV !== 'production' ? rawToken : undefined,
    });
    return;
  }
  res.json({ message: 'If an account matches that email, a reset link has been prepared.' });
});

app.post('/api/auth/reset-password', (req, res) => {
  const db = getDb();
  const { token, newPassword } = req.body || {};
  if (!token || !newPassword || String(newPassword).length < 6) {
    res.status(400).json({ error: 'Valid token and password (6+ characters) are required.' });
    return;
  }
  const tokenHash = crypto.createHash('sha256').update(String(token).trim()).digest('hex');
  const user = db.users.find(
    (u) =>
      u.resetTokenHash === tokenHash &&
      u.resetTokenExpiresAt &&
      new Date(u.resetTokenExpiresAt).getTime() > Date.now(),
  );
  if (!user) {
    res.status(400).json({ error: 'Reset token is invalid or expired.' });
    return;
  }
  user.passwordHash = hashPassword(String(newPassword));
  user.resetTokenHash = undefined;
  user.resetTokenExpiresAt = undefined;
  saveDb();
  res.json({ message: 'Password updated successfully. You may now sign in.' });
});

app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
  res.json({ user: sanitizeUser(req.user!) });
});

// =====================================================================
// USER PROFILE & ADDRESSES
// =====================================================================

app.get('/api/profile', requireAuth, (req: AuthedRequest, res) => {
  const db = getDb();
  const profile = db.userProfiles.find((p) => p.userId === req.user!.id) || {
    userId: req.user!.id,
    skinType: '',
    skinConcerns: [],
    hairType: '',
    hairConcerns: [],
    preferredMakeupStyles: [],
    favouriteBrands: [],
    productPreferences: [],
    shoppingBudget: undefined,
    preferredColours: [],
    fashionPreferences: [],
    updatedAt: '',
  };
  const addresses = db.addresses
    .filter((a) => a.userId === req.user!.id)
    .sort((a, b) => Number(b.isDefault) - Number(a.isDefault) || b.id - a.id);
  res.json({ user: sanitizeUser(req.user!), profile, addresses });
});

app.put('/api/profile', requireAuth, (req: AuthedRequest, res) => {
  const db = getDb();
  const body = req.body || {};
  if (body.fullName) req.user!.fullName = String(body.fullName).trim();
  if (typeof body.phone === 'string') req.user!.phone = body.phone.trim();

  const existing = db.userProfiles.find((p) => p.userId === req.user!.id);
  const toArray = (v: unknown) =>
    Array.isArray(v) ? v.map((x) => String(x).trim()).filter(Boolean) : [];

  const updated = {
    userId: req.user!.id,
    skinType: body.skinType ? String(body.skinType).trim() : '',
    skinConcerns: toArray(body.skinConcerns),
    hairType: body.hairType ? String(body.hairType).trim() : '',
    hairConcerns: toArray(body.hairConcerns),
    preferredMakeupStyles: toArray(body.preferredMakeupStyles),
    favouriteBrands: toArray(body.favouriteBrands),
    productPreferences: toArray(body.productPreferences),
    shoppingBudget: body.shoppingBudget ? Math.max(0, Number(body.shoppingBudget)) : undefined,
    preferredColours: toArray(body.preferredColours),
    fashionPreferences: toArray(body.fashionPreferences),
    updatedAt: new Date().toISOString(),
  };

  if (existing) {
    Object.assign(existing, updated);
  } else {
    db.userProfiles.push(updated);
  }
  saveDb();
  res.json({ user: sanitizeUser(req.user!), profile: updated });
});

app.delete('/api/profile/preferences', requireAuth, (req: AuthedRequest, res) => {
  const db = getDb();
  db.userProfiles = db.userProfiles.filter((p) => p.userId !== req.user!.id);
  saveDb();
  res.json({ ok: true });
});

function getUserAddressesSorted(userId: number) {
  const db = getDb();
  return db.addresses
    .filter((a) => a.userId === userId)
    .sort((a, b) => Number(b.isDefault) - Number(a.isDefault) || b.id - a.id);
}

app.get('/api/addresses', requireAuth, (req: AuthedRequest, res) => {
  res.json({ addresses: getUserAddressesSorted(req.user!.id) });
});

app.post('/api/addresses', requireAuth, (req: AuthedRequest, res) => {
  const db = getDb();
  const { label, recipientName, phone, line1, line2, area, city, state, postalCode, country, isDefault } = req.body || {};
  if (!recipientName || !phone || !line1 || !city || !state || !postalCode) {
    res.status(400).json({ error: 'All required shipping fields must be completed.' });
    return;
  }
  if (isDefault) {
    db.addresses.filter((a) => a.userId === req.user!.id).forEach((a) => {
      a.isDefault = false;
    });
  }
  const address = {
    id: nextId(db.addresses),
    userId: req.user!.id,
    label: String(label || 'Home').trim(),
    recipientName: String(recipientName).trim(),
    phone: String(phone).trim(),
    line1: String(line1).trim(),
    line2: line2 ? String(line2).trim() : '',
    area: area ? String(area).trim() : '',
    city: String(city).trim(),
    state: String(state).trim(),
    postalCode: String(postalCode).trim(),
    country: country ? String(country).trim() : 'India',
    isDefault: Boolean(isDefault || !db.addresses.some((a) => a.userId === req.user!.id)),
  };
  db.addresses.push(address);
  saveDb();
  res.status(201).json({ address, addresses: getUserAddressesSorted(req.user!.id) });
});

app.put('/api/addresses/:id', requireAuth, (req: AuthedRequest, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const existing = db.addresses.find((a) => a.id === id && a.userId === req.user!.id);
  if (!existing) {
    res.status(404).json({ error: 'Address not found.' });
    return;
  }
  const { label, recipientName, phone, line1, line2, area, city, state, postalCode, country, isDefault } = req.body || {};
  if (!recipientName || !phone || !line1 || !city || !state || !postalCode) {
    res.status(400).json({ error: 'All required shipping fields must be completed.' });
    return;
  }
  if (isDefault) {
    db.addresses.filter((a) => a.userId === req.user!.id).forEach((a) => {
      a.isDefault = false;
    });
    existing.isDefault = true;
  }
  existing.label = String(label || existing.label || 'Home').trim();
  existing.recipientName = String(recipientName).trim();
  existing.phone = String(phone).trim();
  existing.line1 = String(line1).trim();
  existing.line2 = typeof line2 === 'string' ? line2.trim() : existing.line2 || '';
  existing.area = typeof area === 'string' ? area.trim() : existing.area || '';
  existing.city = String(city).trim();
  existing.state = String(state).trim();
  existing.postalCode = String(postalCode).trim();
  existing.country = country ? String(country).trim() : existing.country || 'India';
  saveDb();
  res.json({ address: existing, addresses: getUserAddressesSorted(req.user!.id) });
});

app.patch('/api/addresses/:id/default', requireAuth, (req: AuthedRequest, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const target = db.addresses.find((a) => a.id === id && a.userId === req.user!.id);
  if (!target) {
    res.status(404).json({ error: 'Address not found.' });
    return;
  }
  db.addresses.filter((a) => a.userId === req.user!.id).forEach((a) => {
    a.isDefault = a.id === id;
  });
  saveDb();
  res.json({ address: target, addresses: getUserAddressesSorted(req.user!.id) });
});

app.delete('/api/addresses/:id', requireAuth, (req: AuthedRequest, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const removed = db.addresses.find((a) => a.id === id && a.userId === req.user!.id);
  db.addresses = db.addresses.filter((a) => !(a.id === id && a.userId === req.user!.id));
  if (removed?.isDefault) {
    const firstRemaining = db.addresses.find((a) => a.userId === req.user!.id);
    if (firstRemaining) firstRemaining.isDefault = true;
  }
  saveDb();
  res.json({ ok: true, addresses: getUserAddressesSorted(req.user!.id) });
});

// =====================================================================
// LOCATION DETECTION, SEARCH & PIN DELIVERY SERVICEABILITY
// =====================================================================

app.get('/api/location/reverse', async (req, res) => {
  const lat = Number(req.query.lat);
  const lon = Number(req.query.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    res.status(400).json({ error: 'Valid latitude and longitude coordinates are required.' });
    return;
  }
  try {
    const location = await reverseGeocodeCoords(lat, lon);
    res.json({ location });
  } catch (err) {
    res.status(502).json({ error: err instanceof Error ? err.message : 'Unable to detect address from GPS.' });
  }
});

app.get('/api/location/search', async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (q.length < 2) {
    res.json({ suggestions: [] });
    return;
  }
  try {
    const suggestions = await searchLocations(q);
    res.json({ suggestions });
  } catch {
    res.json({ suggestions: [] });
  }
});

app.get('/api/location/serviceability', async (req, res) => {
  const pin = String(req.query.pin || '').trim();
  const country = typeof req.query.country === 'string' ? req.query.country.trim() : undefined;
  const result = await checkPinServiceability(pin, country);
  res.status(result.verificationError ? 503 : 200).json(result);
});

// =====================================================================
// CATALOG: CATEGORIES, BRANDS, PRODUCTS, REVIEWS, BANNERS
// =====================================================================

app.get('/api/home', (req: AuthedRequest, res) => {
  const db = getDb();
  const activeProducts = db.products.filter((p) => p.isActive).map(enrichProduct);
  const profile = req.user ? db.userProfiles.find((p) => p.userId === req.user!.id) : undefined;

  const personalized = profile
    ? matchRelevantProducts(
        `${profile.skinType || ''} ${profile.skinConcerns.join(' ')} ${profile.hairType || ''} ${profile.hairConcerns.join(' ')}`,
        db.products,
        db.brands,
        db.categories,
        profile,
      ).map(enrichProduct)
    : activeProducts.filter((p) => p.isBestseller).slice(0, 6);

  const categoryCounts: Record<string, number> = {};
  for (const cat of db.categories) {
    categoryCounts[cat.slug] = activeProducts.filter((p) => p.categoryId === cat.id).length;
  }

  const pickDept = (catId: number, limit = 6) =>
    activeProducts
      .filter((p) => p.categoryId === catId)
      .sort((a, b) => Number(b.isBestseller) - Number(a.isBestseller) || b.ratingAvg - a.ratingAvg)
      .slice(0, limit);

  res.json({
    promoBanners: db.promoBanners.filter((b) => b.isActive),
    categories: db.categories,
    categoryCounts,
    totalBrands: db.brands.length,
    totalProducts: activeProducts.length,
    brands: db.brands.filter((b) => b.isFeatured),
    trending: activeProducts.filter((p) => p.isTrending).slice(0, 8),
    bestsellers: activeProducts.filter((p) => p.isBestseller).slice(0, 8),
    newArrivals: activeProducts.filter((p) => p.isNewArrival).slice(0, 8),
    departmentShelves: {
      skincare: pickDept(1, 8),
      makeup: pickDept(2, 8),
      haircare: pickDept(3, 8),
      fashion: pickDept(4, 8),
      personalCare: pickDept(5, 8),
    },
    personalized: personalized.slice(0, 4),
    coupons: db.coupons.filter((c) => c.isActive),
    memberships: db.memberships,
    articles: db.articles.filter((a) => a.isPublished).slice(0, 3),
    reviews: db.reviews.filter((r) => r.status === 'APPROVED').slice(0, 3),
  });
});

app.get('/api/categories', (_req, res) => {
  res.json({ categories: getDb().categories });
});

app.get('/api/categories/:id', (req, res) => {
  const db = getDb();
  const param = req.params.id;
  const cat = db.categories.find((c) => String(c.id) === param || c.slug === param);
  if (!cat) {
    res.status(404).json({ error: 'Category not found.' });
    return;
  }
  res.json({ category: cat });
});

app.get('/api/brands', (_req, res) => {
  const db = getDb();
  const activeBrandIds = new Set(db.products.filter((p) => p.isActive).map((p) => p.brandId));
  res.json({ brands: db.brands.filter((b) => activeBrandIds.has(b.id)) });
});

app.get('/api/products', (req, res) => {
  const db = getDb();
  let items = db.products.filter((p) => p.isActive).map(enrichProduct);

  const {
    category,
    subcategory,
    subcategories,
    brand,
    q,
    minPrice,
    maxPrice,
    minRating,
    inStockOnly,
    filter,
    sort,
  } = req.query;

  if (category && category !== 'all') {
    const cStr = String(category).toLowerCase();
    items = items.filter((p) => p.categorySlug.toLowerCase() === cStr || String(p.categoryId) === cStr);
  }
  if (subcategories) {
    const allowed = String(subcategories)
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    if (allowed.length > 0) {
      const allowedSet = new Set(allowed);
      items = items.filter((p) => allowedSet.has(p.subcategory.toLowerCase()));
    }
  }
  if (subcategory && subcategory !== 'all') {
    const sStr = String(subcategory).toLowerCase();
    items = items.filter((p) => p.subcategory.toLowerCase() === sStr);
  }
  if (brand && brand !== 'all') {
    const bStr = String(brand).toLowerCase();
    items = items.filter((p) => p.brandSlug.toLowerCase() === bStr || String(p.brandId) === bStr);
  }
  if (q) {
    const query = String(q).toLowerCase().trim();
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.brandName.toLowerCase().includes(query) ||
        p.categoryName.toLowerCase().includes(query) ||
        p.subcategory.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.ingredients.toLowerCase().includes(query) ||
        (p.finish && p.finish.toLowerCase().includes(query)) ||
        (p.shades && p.shades.some((s) => s.name.toLowerCase().includes(query))) ||
        p.skinTypes.some((s) => s.toLowerCase().includes(query)) ||
        p.hairTypes.some((h) => h.toLowerCase().includes(query)) ||
        p.occasions.some((o) => o.toLowerCase().includes(query)) ||
        p.tags.some((t) => t.toLowerCase().includes(query)),
    );
  }
  if (minPrice) items = items.filter((p) => p.price >= Number(minPrice));
  if (maxPrice) items = items.filter((p) => p.price <= Number(maxPrice));
  if (minRating) items = items.filter((p) => p.ratingAvg >= Number(minRating));
  if (inStockOnly === 'true') items = items.filter((p) => p.stockQuantity > 0);
  if (filter === 'new') items = items.filter((p) => p.isNewArrival);
  if (filter === 'trending') items = items.filter((p) => p.isTrending);
  if (filter === 'bestseller') items = items.filter((p) => p.isBestseller);

  switch (String(sort || 'featured')) {
    case 'price_asc':
      items.sort((a, b) => a.price - b.price);
      break;
    case 'price_desc':
      items.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      items.sort((a, b) => b.ratingAvg - a.ratingAvg);
      break;
    case 'discount':
      items.sort((a, b) => b.discountPercent - a.discountPercent);
      break;
    default: {
      if (q) {
        const query = String(q).toLowerCase().trim();
        const score = (p: (typeof items)[number]) => {
          const b = p.brandName.toLowerCase();
          const n = p.name.toLowerCase();
          const s = p.subcategory.toLowerCase();
          if (b === query) return 100;
          if (b.startsWith(query)) return 80;
          if (b.includes(query)) return 60;
          if (s === query || s.includes(query)) return 40;
          if (n.startsWith(query)) return 30;
          return 10;
        };
        items.sort(
          (a, b) =>
            score(b) - score(a) ||
            Number(b.isBestseller) - Number(a.isBestseller) ||
            b.ratingAvg - a.ratingAvg,
        );
      } else {
        items.sort((a, b) => Number(b.isBestseller) - Number(a.isBestseller) || b.ratingAvg - a.ratingAvg);
      }
    }
  }

  res.json({ products: items, total: items.length });
});

app.get('/api/products/search', (req, res) => {
  const db = getDb();
  const query = String(req.query.q || '').toLowerCase().trim();
  const matches = query
    ? db.products
        .filter((p) => p.isActive)
        .map(enrichProduct)
        .filter(
          (p) =>
            p.name.toLowerCase().includes(query) ||
            p.brandName.toLowerCase().includes(query) ||
            p.categoryName.toLowerCase().includes(query) ||
            p.subcategory.toLowerCase().includes(query) ||
            p.ingredients.toLowerCase().includes(query) ||
            (p.finish && p.finish.toLowerCase().includes(query)) ||
            (p.shades && p.shades.some((s) => s.name.toLowerCase().includes(query))) ||
            p.skinTypes.some((s) => s.toLowerCase().includes(query)) ||
            p.hairTypes.some((h) => h.toLowerCase().includes(query)) ||
            p.tags.some((t) => t.toLowerCase().includes(query)),
        )
        .sort((a, b) => {
          const score = (p: typeof a) => {
            const br = p.brandName.toLowerCase();
            if (br === query) return 100;
            if (br.startsWith(query)) return 80;
            if (br.includes(query)) return 60;
            if (p.subcategory.toLowerCase().includes(query)) return 40;
            if (p.name.toLowerCase().startsWith(query)) return 30;
            return 10;
          };
          return score(b) - score(a) || b.ratingAvg - a.ratingAvg;
        })
    : [];
  res.json({ products: matches, total: matches.length });
});

app.get('/api/products/category/:categoryId', (req, res) => {
  const db = getDb();
  const param = String(req.params.categoryId).toLowerCase();
  const items = db.products
    .filter((p) => p.isActive)
    .map(enrichProduct)
    .filter((p) => p.categorySlug.toLowerCase() === param || String(p.categoryId) === param);
  res.json({ products: items });
});

app.get('/api/products/:id', (req, res) => {
  const db = getDb();
  const param = req.params.id;
  const product = db.products.find((p) => (String(p.id) === param || p.slug === param) && p.isActive);
  if (!product) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  const reviews = db.reviews
    .filter((r) => r.productId === product.id && r.status === 'APPROVED')
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const similar = db.products
    .filter((p) => p.isActive && p.id !== product.id && (p.categoryId === product.categoryId || p.subcategory === product.subcategory))
    .slice(0, 4)
    .map(enrichProduct);

  const frequentlyBoughtTogether = db.products
    .filter((p) => p.isActive && p.id !== product.id && p.categoryId !== product.categoryId)
    .slice(0, 3)
    .map(enrichProduct);

  res.json({
    product: enrichProduct(product),
    reviews,
    similar,
    frequentlyBoughtTogether,
  });
});

app.post('/api/products/:id/reviews', requireAuth, (req: AuthedRequest, res) => {
  const db = getDb();
  const productId = Number(req.params.id);
  const product = db.products.find((p) => p.id === productId);
  if (!product) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  const { rating, title, comment } = req.body || {};
  const numericRating = Math.min(5, Math.max(1, Math.round(Number(rating || 5))));
  if (!title || !comment) {
    res.status(400).json({ error: 'Please include both a headline and review comment.' });
    return;
  }
  const verified = db.orders.some(
    (o) =>
      o.userId === req.user!.id &&
      o.orderStatus !== 'CANCELLED' &&
      o.items.some((it) => it.productId === productId),
  );
  const review = {
    id: nextId(db.reviews),
    productId,
    userId: req.user!.id,
    reviewerName: req.user!.fullName,
    rating: numericRating,
    title: String(title).trim(),
    comment: String(comment).trim(),
    isVerifiedPurchase: verified,
    status: 'APPROVED' as const,
    createdAt: new Date().toISOString(),
  };
  db.reviews.push(review);
  const approved = db.reviews.filter((r) => r.productId === productId && r.status === 'APPROVED');
  product.reviewCount = approved.length;
  product.ratingAvg = Math.round((approved.reduce((s, r) => s + r.rating, 0) / approved.length) * 10) / 10;
  saveDb();
  res.status(201).json({ review });
});

app.get('/api/recommendations', (req: AuthedRequest, res) => {
  const db = getDb();
  const profile = req.user ? db.userProfiles.find((p) => p.userId === req.user!.id) : undefined;
  const budget = req.query.budget ? Number(req.query.budget) : profile?.shoppingBudget;
  const skinType = String(req.query.skinType || profile?.skinType || '').toLowerCase();
  const hairType = String(req.query.hairType || profile?.hairType || '').toLowerCase();

  const matches = db.products
    .filter((p) => p.isActive && (!budget || p.price <= budget))
    .map((p) => {
      const enriched = enrichProduct(p);
      let score = p.ratingAvg * 2;
      const reasons: string[] = [];
      if (skinType && p.skinTypes.includes(skinType)) {
        score += 10;
        reasons.push(`Suited for ${skinType} skin`);
      }
      if (hairType && p.hairTypes.includes(hairType)) {
        score += 10;
        reasons.push(`Formulated for ${hairType} hair`);
      }
      if (budget && p.price <= budget) {
        score += 3;
        reasons.push(`Within your ₹${budget} budget`);
      }
      if (p.isBestseller) {
        score += 2;
        reasons.push('Top-rated bestseller');
      }
      if (reasons.length === 0) {
        reasons.push('Popular pick in ' + enriched.categoryName);
      }
      return { ...enriched, matchScore: score, matchReason: reasons[0] };
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 6);

  res.json({ recommendations: matches });
});

app.get('/api/offers', (_req, res) => {
  const db = getDb();
  res.json({
    coupons: db.coupons.filter((c) => c.isActive),
    banners: db.promoBanners.filter((b) => b.isActive),
    bundles: db.products.filter((p) => p.isActive && p.originalPrice - p.price >= 200).slice(0, 6).map(enrichProduct),
  });
});

// =====================================================================
// CART & COUPONS
// =====================================================================

app.get('/api/cart', requireAuth, (req: AuthedRequest, res) => {
  res.json(calculateCartResponse(req.user!.id));
});

app.get('/api/size-charts', (_req, res) => {
  const db = getDb();
  const charts = Array.isArray(db.sizeCharts) && db.sizeCharts.length > 0 ? db.sizeCharts : DEFAULT_SIZE_CHARTS;
  res.json({ sizeCharts: charts });
});

app.put('/api/admin/size-charts/:categoryKey', requireAdmin, (req, res) => {
  const db = getDb();
  const key = String(req.params.categoryKey || '').trim().toLowerCase();
  const body = req.body || {};
  if (!key || !Array.isArray(body.columns) || !Array.isArray(body.rows)) {
    res.status(400).json({ error: 'categoryKey, columns, and rows are required.' });
    return;
  }
  if (!Array.isArray(db.sizeCharts)) db.sizeCharts = DEFAULT_SIZE_CHARTS.map((c) => ({ ...c }));
  const brandSlug = body.brandSlug ? String(body.brandSlug).trim() : undefined;
  const idx = db.sizeCharts.findIndex((c) => c.categoryKey === key && (c.brandSlug || undefined) === brandSlug);
  const updated = {
    id: idx >= 0 ? db.sizeCharts[idx].id : `adm-${key}-${brandSlug || 'default'}`,
    categoryKey: key,
    title: String(body.title || key),
    brandSlug,
    note: body.note ? String(body.note) : undefined,
    columns: body.columns.map(String),
    rows: body.rows,
    isAdminConfigured: true,
  };
  if (idx >= 0) db.sizeCharts[idx] = updated;
  else db.sizeCharts.push(updated);
  saveDb();
  res.json({ sizeChart: updated });
});

app.post('/api/cart/items', requireAuth, (req: AuthedRequest, res) => {
  const db = getDb();
  const { productId, variantLabel, quantity, variantId, variantSku, variantOptions, variantImageUrl, variantShadeHex } = req.body || {};
  const pid = Number(productId);
  const qty = Math.max(1, Math.min(20, Math.round(Number(quantity || 1))));
  const product = db.products.find((p) => p.id === pid && p.isActive);
  if (!product) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  const matchedPV =
    (variantId && product.productVariants?.find((v) => v.id === String(variantId))) ||
    (variantLabel && product.productVariants?.find((v) => v.label === String(variantLabel)));

  if (matchedPV) {
    if (matchedPV.availability === 'DISCONTINUED') {
      res.status(400).json({ error: 'This variant has been discontinued.' });
      return;
    }
    if (matchedPV.availability === 'OUT_OF_STOCK' || matchedPV.stockQuantity <= 0) {
      res.status(400).json({ error: `${matchedPV.label} is currently out of stock.` });
      return;
    }
  }

  const variant = matchedPV?.label || String(variantLabel || product.variants[0] || 'Standard');
  const maxStock = matchedPV ? matchedPV.stockQuantity : product.stockQuantity;
  const existing = db.cartItems.find(
    (ci) =>
      ci.userId === req.user!.id &&
      ci.productId === pid &&
      (matchedPV ? ci.variantId === matchedPV.id || ci.variantLabel === variant : ci.variantLabel === variant),
  );
  const nextQty = (existing ? existing.quantity : 0) + qty;
  if (nextQty > maxStock) {
    res.status(400).json({ error: `Only ${maxStock} left in stock for ${variant}.` });
    return;
  }
  if (existing) {
    existing.quantity = nextQty;
    if (matchedPV) {
      existing.variantId = matchedPV.id;
      existing.variantSku = matchedPV.sku;
      existing.variantOptions = matchedPV.options;
      existing.variantImageUrl = matchedPV.images[0] || product.images[0];
      existing.variantShadeHex = matchedPV.shadeHex;
    }
  } else {
    db.cartItems.push({
      id: nextId(db.cartItems),
      userId: req.user!.id,
      productId: pid,
      variantId: matchedPV?.id || (variantId ? String(variantId) : undefined),
      variantSku: matchedPV?.sku || (variantSku ? String(variantSku) : undefined),
      variantLabel: variant,
      variantOptions: matchedPV?.options || variantOptions,
      variantImageUrl: matchedPV?.images[0] || (variantImageUrl ? String(variantImageUrl) : undefined),
      variantShadeHex: matchedPV?.shadeHex || (variantShadeHex ? String(variantShadeHex) : undefined),
      quantity: qty,
    });
  }
  saveDb();
  res.status(201).json(calculateCartResponse(req.user!.id));
});

app.put('/api/cart/items/:id', requireAuth, (req: AuthedRequest, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const item = db.cartItems.find((ci) => ci.id === id && ci.userId === req.user!.id);
  if (!item) {
    res.status(404).json({ error: 'Cart item not found.' });
    return;
  }
  const { quantity, variantLabel, variantId } = req.body || {};
  const product = db.products.find((p) => p.id === item.productId);
  const targetPV =
    product &&
    ((variantId && product.productVariants?.find((v) => v.id === String(variantId))) ||
      (variantLabel && product.productVariants?.find((v) => v.label === String(variantLabel))) ||
      (item.variantId && product.productVariants?.find((v) => v.id === item.variantId)));

  if (typeof quantity === 'number') {
    if (quantity <= 0) {
      db.cartItems = db.cartItems.filter((ci) => ci.id !== id);
      saveDb();
      res.json(calculateCartResponse(req.user!.id));
      return;
    }
    const maxAvail = targetPV ? targetPV.stockQuantity : product?.stockQuantity ?? 999;
    if (quantity > maxAvail) {
      res.status(400).json({ error: `Only ${maxAvail} units available.` });
      return;
    }
    item.quantity = Math.round(quantity);
  }
  if (targetPV) {
    item.variantId = targetPV.id;
    item.variantSku = targetPV.sku;
    item.variantLabel = targetPV.label;
    item.variantOptions = targetPV.options;
    item.variantImageUrl = targetPV.images[0] || product?.images[0];
    item.variantShadeHex = targetPV.shadeHex;
  } else if (variantLabel) {
    item.variantLabel = String(variantLabel);
  }

  // Merge duplicate row if user switched variant to one already present in their bag
  const duplicateRow = db.cartItems.find(
    (ci) =>
      ci.id !== item.id &&
      ci.userId === req.user!.id &&
      ci.productId === item.productId &&
      (item.variantId ? ci.variantId === item.variantId || ci.variantLabel === item.variantLabel : ci.variantLabel === item.variantLabel),
  );
  if (duplicateRow) {
    const maxAvail = targetPV ? targetPV.stockQuantity : product?.stockQuantity ?? 999;
    duplicateRow.quantity = Math.min(maxAvail, duplicateRow.quantity + item.quantity);
    db.cartItems = db.cartItems.filter((ci) => ci.id !== item.id);
  }

  saveDb();
  res.json(calculateCartResponse(req.user!.id));
});

app.delete('/api/cart/items/:id', requireAuth, (req: AuthedRequest, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  db.cartItems = db.cartItems.filter((ci) => !(ci.id === id && ci.userId === req.user!.id));
  saveDb();
  res.json(calculateCartResponse(req.user!.id));
});

app.post('/api/cart/coupon', requireAuth, (req: AuthedRequest, res) => {
  const db = getDb();
  const code = String(req.body?.code || '').trim().toUpperCase();
  if (!code) {
    delete db.userCartCoupons[String(req.user!.id)];
    saveDb();
    res.json(calculateCartResponse(req.user!.id));
    return;
  }
  const current = calculateCartResponse(req.user!.id);
  const check = evaluateCoupon(code, current.subtotal, req.user!.id, current.membershipTier, current.totalQuantity, current.items);
  if (check.error) {
    res.status(400).json({ error: check.error });
    return;
  }
  db.userCartCoupons[String(req.user!.id)] = code;
  saveDb();
  res.json(calculateCartResponse(req.user!.id));
});

// =====================================================================
// WISHLIST
// =====================================================================

function buildWishlistResponse(userId: number) {
  const db = getDb();
  return db.wishlist
    .filter((w) => w.userId === userId)
    .map((w) => {
      const product = db.products.find((p) => p.id === w.productId && p.isActive);
      if (!product) return null;
      const enriched = enrichProduct(product);
      const matchedPV =
        (w.variantId ? product.productVariants?.find((v) => v.id === w.variantId) : undefined) ||
        (w.variantLabel ? product.productVariants?.find((v) => v.label === w.variantLabel) : undefined);
      const resolvedLabel = matchedPV?.label || w.variantLabel || product.variants[0] || 'Standard';
      const pricing = matchedPV
        ? { price: matchedPV.price, originalPrice: matchedPV.originalPrice }
        : getVariantPricing(product.price, product.originalPrice, product.variants, resolvedLabel);
      return {
        id: w.id,
        productId: w.productId,
        variantId: matchedPV?.id || w.variantId,
        variantSku: matchedPV?.sku || w.variantSku || product.sku,
        variantLabel: resolvedLabel,
        variantOptions: matchedPV?.options || w.variantOptions,
        variantImageUrl: matchedPV?.images?.[0] || w.variantImageUrl || product.images[0],
        variantShadeHex: matchedPV?.shadeHex || w.variantShadeHex,
        unitPrice: pricing.price,
        createdAt: w.createdAt,
        product: enriched,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
}

app.get('/api/wishlist', requireAuth, (req: AuthedRequest, res) => {
  res.json({ items: buildWishlistResponse(req.user!.id) });
});

app.post('/api/wishlist', requireAuth, (req: AuthedRequest, res) => {
  const db = getDb();
  const { productId, variantId, variantSku, variantLabel, variantOptions, variantImageUrl, variantShadeHex } = req.body || {};
  const pid = Number(productId);
  const product = db.products.find((p) => p.id === pid && p.isActive);
  if (!product) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  const matchedPV =
    (variantId ? product.productVariants?.find((v) => v.id === String(variantId)) : undefined) ||
    (variantLabel ? product.productVariants?.find((v) => v.label === String(variantLabel)) : undefined);

  const existing = db.wishlist.find((w) => w.userId === req.user!.id && w.productId === pid);
  if (!existing) {
    db.wishlist.push({
      id: nextId(db.wishlist),
      userId: req.user!.id,
      productId: pid,
      variantId: matchedPV?.id || (variantId ? String(variantId) : undefined),
      variantSku: matchedPV?.sku || (variantSku ? String(variantSku) : undefined),
      variantLabel: matchedPV?.label || (variantLabel ? String(variantLabel) : product.variants[0] || 'Standard'),
      variantOptions: matchedPV?.options || variantOptions,
      variantImageUrl: matchedPV?.images?.[0] || (variantImageUrl ? String(variantImageUrl) : undefined),
      variantShadeHex: matchedPV?.shadeHex || (variantShadeHex ? String(variantShadeHex) : undefined),
      createdAt: new Date().toISOString(),
    });
    saveDb();
  }
  res.status(201).json({ ok: true, items: buildWishlistResponse(req.user!.id) });
});

app.delete('/api/wishlist/:productId', requireAuth, (req: AuthedRequest, res) => {
  const db = getDb();
  const pid = Number(req.params.productId);
  db.wishlist = db.wishlist.filter((w) => !(w.userId === req.user!.id && w.productId === pid));
  saveDb();
  res.json({ ok: true, items: buildWishlistResponse(req.user!.id) });
});

// =====================================================================
// ORDERS & SANDBOX PAYMENT VERIFICATION
// =====================================================================

app.post('/api/orders', requireAuth, async (req: AuthedRequest, res) => {
  const db = getDb();
  const { shippingAddress, paymentMethod, addressId } = req.body || {};

  const cart = calculateCartResponse(req.user!.id);
  if (cart.items.length === 0) {
    res.status(400).json({ error: 'Your shopping bag is empty.' });
    return;
  }

  let addr = shippingAddress;
  if (addressId) {
    const found = db.addresses.find((a) => a.id === Number(addressId) && a.userId === req.user!.id);
    if (found) {
      addr = {
        label: found.label,
        recipientName: found.recipientName,
        phone: found.phone,
        line1: found.line1,
        line2: found.line2,
        area: found.area,
        city: found.city,
        state: found.state,
        postalCode: found.postalCode,
        country: found.country,
      };
    }
  }
  if (!addr || !addr.recipientName || !addr.phone || !addr.line1 || !addr.city || !addr.state || !addr.postalCode) {
    res.status(400).json({ error: 'Please provide a complete shipping address.' });
    return;
  }

  const serviceability = await checkPinServiceability(String(addr.postalCode), addr.country);
  if (!serviceability.serviceable) {
    res.status(serviceability.verificationError ? 503 : 400).json({ error: serviceability.message });
    return;
  }

  const allowedMethods = [
    'COD',
    'UPI',
    'GOOGLE_PAY',
    'PHONEPE',
    'PAYTM',
    'CREDIT_CARD',
    'DEBIT_CARD',
    'NET_BANKING',
    'RAZORPAY_SANDBOX',
    'UPI_SANDBOX',
  ] as const;
  const method = allowedMethods.includes(paymentMethod) ? paymentMethod : 'COD';

  // Verify stock & decrement atomically (variant-aware)
  for (const item of cart.items) {
    const prod = db.products.find((p) => p.id === item.productId);
    if (!prod) {
      res.status(400).json({ error: `Product not found for ${item.product.name}.` });
      return;
    }
    const pv = item.variantId ? prod.productVariants?.find((v) => v.id === item.variantId) : undefined;
    if (pv) {
      if (pv.availability === 'DISCONTINUED' || pv.stockQuantity < item.quantity) {
        res.status(400).json({ error: `Insufficient stock for ${item.product.name} (${pv.label}).` });
        return;
      }
    } else if (prod.stockQuantity < item.quantity) {
      res.status(400).json({ error: `Insufficient stock for ${item.product.name}.` });
      return;
    }
  }
  for (const item of cart.items) {
    const prod = db.products.find((p) => p.id === item.productId)!;
    const pv = item.variantId ? prod.productVariants?.find((v) => v.id === item.variantId) : undefined;
    if (pv) {
      pv.stockQuantity -= item.quantity;
      if (pv.stockQuantity <= 0) pv.availability = 'OUT_OF_STOCK';
    }
    prod.stockQuantity = Math.max(0, prod.stockQuantity - item.quantity);
  }

  const prevMembership = computeMembershipStatus(req.user!.id);
  const now = new Date().toISOString();
  const orderId = nextId(db.orders);
  const orderNumber = `HS-${new Date().getFullYear()}-${String(1000 + orderId)}`;

  const isSandboxOnline = method !== 'COD';
  const order: Order = {
    id: orderId,
    orderNumber,
    userId: req.user!.id,
    shippingAddress: {
      label: String(addr.label || 'Home'),
      recipientName: String(addr.recipientName).trim(),
      phone: String(addr.phone).trim(),
      line1: String(addr.line1).trim(),
      line2: addr.line2 ? String(addr.line2).trim() : '',
      area: addr.area ? String(addr.area).trim() : '',
      city: String(addr.city).trim(),
      state: String(addr.state).trim(),
      postalCode: String(addr.postalCode).trim(),
      country: addr.country ? String(addr.country).trim() : 'India',
    },
    items: cart.items.map((ci) => ({
      productId: ci.productId,
      productName: ci.product.name,
      brandName: ci.product.brandName,
      imageUrl: ci.variantImageUrl || ci.product.images[0] || '',
      variantId: ci.variantId,
      variantSku: ci.variantSku,
      variantLabel: ci.variantLabel,
      variantOptions: ci.variantOptions,
      variantShadeHex: ci.variantShadeHex,
      unitPrice: ci.unitPrice ?? ci.product.price,
      quantity: ci.quantity,
      lineTotal: ci.lineTotal,
    })),
    subtotal: cart.subtotal,
    couponCode: cart.couponCode || undefined,
    couponDiscount: cart.couponDiscount,
    membershipDiscount: cart.membershipDiscount,
    deliveryCharge: cart.deliveryCharge,
    gstRate: cart.gstRate,
    gstAmount: cart.gstAmount,
    isFirstThreeOrders: cart.isFirstThreeOrders,
    totalAmount: cart.totalAmount,
    orderStatus: isSandboxOnline ? 'PLACED' : 'CONFIRMED',
    paymentStatus: isSandboxOnline ? 'PENDING' : 'COD_PENDING',
    paymentMethod: method,
    freeGiftNote: cart.freeGiftNote,
    createdAt: now,
    updatedAt: now,
  };

  db.orders.push(order);

  // Payment record (never stores card details)
  const providerOrderId = `order_sbx_${crypto.randomBytes(6).toString('hex')}`;
  const payment = {
    id: nextId(db.payments),
    orderId: order.id,
    provider: method,
    providerOrderId,
    amount: order.totalAmount,
    currency: 'INR' as const,
    status: 'CREATED' as const,
    signatureVerified: false,
    createdAt: now,
  };
  db.payments.push(payment);

  if (cart.couponCode) {
    const coupon = db.coupons.find((c) => c.code === cart.couponCode);
    if (coupon) coupon.usedCount += 1;
  }

  db.membershipTransactions.push({
    id: nextId(db.membershipTransactions),
    userId: req.user!.id,
    orderId: order.id,
    transactionType: 'ORDER_SPEND',
    amount: order.totalAmount,
    description: `Eligible spend recorded for ${orderNumber}`,
    createdAt: now,
  });

  // Clear cart & coupon
  db.cartItems = db.cartItems.filter((ci) => ci.userId !== req.user!.id);
  delete db.userCartCoupons[String(req.user!.id)];

  const newMembership = computeMembershipStatus(req.user!.id);
  if (newMembership.tier !== prevMembership.tier) {
    db.membershipTransactions.push({
      id: nextId(db.membershipTransactions),
      userId: req.user!.id,
      orderId: order.id,
      transactionType: 'TIER_UPGRADE',
      amount: 0,
      description: `Upgraded to ${newMembership.displayName}`,
      createdAt: now,
    });
  }

  saveDb();

  const gatewayConfigured = Boolean(process.env.RAZORPAY_KEY_ID?.trim() && process.env.RAZORPAY_KEY_SECRET?.trim());
  res.status(201).json({
    order,
    payment: {
      provider: payment.provider,
      providerOrderId: payment.providerOrderId,
      amount: payment.amount,
      currency: payment.currency,
      gatewayConfigured,
      sandboxMode: !gatewayConfigured,
      requiresGatewayConfirmation: isSandboxOnline,
    },
    membership: newMembership,
  });
});

app.post('/api/orders/:id/verify-sandbox-payment', requireAuth, (req: AuthedRequest, res) => {
  const db = getDb();
  const order = db.orders.find((o) => o.id === Number(req.params.id) && o.userId === req.user!.id);
  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  const payment = db.payments.find((p) => p.orderId === order.id);
  if (!payment) {
    res.status(404).json({ error: 'Payment session not found.' });
    return;
  }
  const action = req.body?.action === 'FAIL' ? 'FAIL' : 'APPROVE_SANDBOX';
  if (action === 'FAIL') {
    payment.status = 'FAILED';
    order.paymentStatus = 'FAILED';
    order.orderStatus = 'CANCELLED';
    order.updatedAt = new Date().toISOString();
    saveDb();
    res.json({ order, payment, message: 'Sandbox payment declined. Order cancelled.' });
    return;
  }
  payment.status = 'VERIFIED';
  payment.signatureVerified = true;
  payment.providerPaymentId = `pay_sbx_${crypto.randomBytes(6).toString('hex')}`;
  order.paymentStatus = 'CAPTURED';
  order.orderStatus = 'CONFIRMED';
  order.updatedAt = new Date().toISOString();
  saveDb();
  res.json({ order, payment, message: 'Sandbox payment signature verified.' });
});

app.get('/api/orders', requireAuth, (req: AuthedRequest, res) => {
  const db = getDb();
  const orders = db.orders
    .filter((o) => o.userId === req.user!.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json({ orders });
});

app.get('/api/orders/:id', requireAuth, (req: AuthedRequest, res) => {
  const db = getDb();
  const order = db.orders.find((o) => o.id === Number(req.params.id) && (o.userId === req.user!.id || req.user!.role === 'ADMIN'));
  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  res.json({ order });
});

app.post('/api/orders/:id/return', requireAuth, (req: AuthedRequest, res) => {
  const db = getDb();
  const order = db.orders.find((o) => o.id === Number(req.params.id) && o.userId === req.user!.id);
  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  if (!['DELIVERED', 'PLACED', 'CONFIRMED'].includes(order.orderStatus)) {
    res.status(400).json({ error: 'This order cannot be cancelled or returned at its current stage.' });
    return;
  }
  const reason = String(req.body?.reason || 'Customer request').trim();
  const wasDelivered = order.orderStatus === 'DELIVERED';
  order.orderStatus = wasDelivered ? 'RETURNED' : 'CANCELLED';
  order.returnReason = reason;
  order.updatedAt = new Date().toISOString();

  // Reverse stock & record membership reversal
  for (const item of order.items) {
    const prod = db.products.find((p) => p.id === item.productId);
    if (prod) prod.stockQuantity += item.quantity;
  }
  db.membershipTransactions.push({
    id: nextId(db.membershipTransactions),
    userId: order.userId,
    orderId: order.id,
    transactionType: 'REFUND_REVERSAL',
    amount: -order.totalAmount,
    description: `Eligible spend reversed (${order.orderStatus.toLowerCase()}) for ${order.orderNumber}`,
    createdAt: new Date().toISOString(),
  });
  saveDb();
  res.json({ order, membership: computeMembershipStatus(req.user!.id) });
});

// =====================================================================
// MEMBERSHIP
// =====================================================================

app.get('/api/membership', (req: AuthedRequest, res) => {
  const db = getDb();
  if (!req.user) {
    res.json({
      authenticated: false,
      tiers: db.memberships,
      current: null,
    });
    return;
  }
  res.json({
    authenticated: true,
    tiers: db.memberships,
    current: computeMembershipStatus(req.user.id),
  });
});

app.get('/api/membership/progress', requireAuth, (req: AuthedRequest, res) => {
  res.json(computeMembershipStatus(req.user!.id));
});

app.get('/api/membership/rewards', requireAuth, (req: AuthedRequest, res) => {
  const db = getDb();
  const status = computeMembershipStatus(req.user!.id);
  const rank: Record<MembershipTier, number> = { ROSE: 1, GOLD: 2, PLATINUM: 3 };
  const eligibleCoupons = db.coupons.filter(
    (c) => c.isActive && (!c.minTier || rank[status.tier] >= rank[c.minTier]),
  );
  res.json({ tier: status.tier, samplePerks: status.samplePerks, rewards: eligibleCoupons });
});

// =====================================================================
// HERSPACE AI CHATBOT (SERVER-SIDE GEMINI INTERACTIONS API)
// =====================================================================

function resolveSessionKey(req: AuthedRequest): string {
  if (req.user) return `user-${req.user.id}`;
  const headerKey = String(req.headers['x-session-key'] || '').trim();
  return headerKey && /^[a-zA-Z0-9_-]{8,80}$/.test(headerKey) ? headerKey : 'guest-default';
}

app.get('/api/chatbot/history', (req: AuthedRequest, res) => {
  const db = getDb();
  const key = resolveSessionKey(req);
  const messages = db.chatMessages
    .filter((m) => m.sessionKey === key)
    .slice(-40)
    .map((m) => ({
      ...m,
      recommendedProducts: m.recommendedProductIds
        .map((id) => db.products.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p))
        .map(enrichProduct),
    }));
  res.json({ messages });
});

app.post('/api/chatbot/message', async (req: AuthedRequest, res) => {
  const db = getDb();
  const key = resolveSessionKey(req);
  const message = String(req.body?.message || '').trim();
  if (!message || message.length > 1000) {
    res.status(400).json({ error: 'Please enter a message up to 1,000 characters.' });
    return;
  }

  const userMsg = {
    id: nextId(db.chatMessages),
    sessionKey: key,
    userId: req.user?.id,
    role: 'user' as const,
    content: message,
    recommendedProductIds: [],
    createdAt: new Date().toISOString(),
  };
  db.chatMessages.push(userMsg);

  const profile = req.user ? db.userProfiles.find((p) => p.userId === req.user!.id) : undefined;
  const matchedProducts = matchRelevantProducts(message, db.products, db.brands, db.categories, profile);
  const priorHistory = db.chatMessages
    .filter((m) => m.sessionKey === key && m.id !== userMsg.id)
    .slice(-6)
    .map((m) => ({ role: m.role, content: m.content }));

  try {
    const result = await generateBeautyConsultation({
      message,
      history: priorHistory,
      matchedProducts,
      brands: db.brands,
      categories: db.categories,
      profile,
    });

    const botMsg = {
      id: nextId(db.chatMessages),
      sessionKey: key,
      userId: req.user?.id,
      role: 'assistant' as const,
      content: result.reply,
      recommendedProductIds: result.recommendedProductIds,
      createdAt: new Date().toISOString(),
    };
    db.chatMessages.push(botMsg);
    saveDb();

    res.json({
      message: {
        ...botMsg,
        recommendedProducts: result.recommendedProductIds
          .map((id) => db.products.find((p) => p.id === id))
          .filter((p): p is Product => Boolean(p))
          .map(enrichProduct),
      },
    });
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : String(err);
    let userFacingError = 'HerSpace AI is momentarily busy. Please try again in a few seconds.';
    let status = 502;
    if (errMsg.includes('GEMINI_API_KEY_MISSING')) {
      userFacingError = 'HerSpace AI is not connected right now. Please ensure GEMINI_API_KEY is configured in Settings > Secrets.';
      status = 503;
    } else if (errMsg.includes('429') || errMsg.includes('RESOURCE_EXHAUSTED')) {
      userFacingError = 'HerSpace AI is experiencing high demand. Please retry shortly.';
      status = 429;
    }
    saveDb();
    res.status(status).json({ error: userFacingError });
  }
});

app.delete('/api/chatbot/history', (req: AuthedRequest, res) => {
  const db = getDb();
  const key = resolveSessionKey(req);
  db.chatMessages = db.chatMessages.filter((m) => m.sessionKey !== key);
  saveDb();
  res.json({ ok: true });
});

// =====================================================================
// BEAUTY COMMUNITY & NEWSLETTER
// =====================================================================

app.get('/api/community', (req, res) => {
  const db = getDb();
  const category = String(req.query.category || 'all').toLowerCase();
  const q = String(req.query.q || '').toLowerCase().trim();

  let articles = db.articles.filter((a) => a.isPublished);
  let posts = db.communityPosts.filter((p) => p.status === 'APPROVED');

  if (category !== 'all') {
    articles = articles.filter((a) => a.category.toLowerCase().includes(category));
    posts = posts.filter((p) => p.category.toLowerCase().includes(category));
  }
  if (q) {
    articles = articles.filter((a) => a.title.toLowerCase().includes(q) || a.excerpt.toLowerCase().includes(q));
    posts = posts.filter((p) => p.title.toLowerCase().includes(q) || p.body.toLowerCase().includes(q));
  }
  res.json({
    articles,
    posts: posts.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  });
});

app.post('/api/community/posts', requireAuth, (req: AuthedRequest, res) => {
  const db = getDb();
  const { title, category, body } = req.body || {};
  if (!title || !body) {
    res.status(400).json({ error: 'Please include both a title and your beauty tip.' });
    return;
  }
  const post = {
    id: nextId(db.communityPosts),
    userId: req.user!.id,
    authorName: req.user!.fullName,
    category: String(category || 'Skincare Tips').trim(),
    title: String(title).trim(),
    body: String(body).trim(),
    likesCount: 0,
    status: 'APPROVED' as const,
    createdAt: new Date().toISOString(),
  };
  db.communityPosts.push(post);
  saveDb();
  res.status(201).json({ post });
});

app.post('/api/community/posts/:id/like', (req, res) => {
  const db = getDb();
  const post = db.communityPosts.find((p) => p.id === Number(req.params.id));
  if (!post) {
    res.status(404).json({ error: 'Post not found.' });
    return;
  }
  post.likesCount += 1;
  saveDb();
  res.json({ likesCount: post.likesCount });
});

app.post('/api/newsletter', (req, res) => {
  const db = getDb();
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (!db.newsletter.some((n) => n.email === email)) {
    db.newsletter.push({ id: nextId(db.newsletter), email, createdAt: new Date().toISOString() });
    saveDb();
  }
  res.json({ message: 'Thank you for joining the HerSpace journal.' });
});

// =====================================================================
// ADMIN ROUTES (RBAC PROTECTED)
// =====================================================================

app.get('/api/admin/analytics', requireAdmin, (_req, res) => {
  const db = getDb();
  const validOrders = db.orders.filter((o) => o.orderStatus !== 'CANCELLED' && o.orderStatus !== 'RETURNED');
  const revenue = Math.round(validOrders.reduce((sum, o) => sum + o.totalAmount, 0) * 100) / 100;
  const lowStock = db.products.filter((p) => p.isActive && p.stockQuantity <= p.lowStockThreshold).map(enrichProduct);

  const productSales: Record<number, number> = {};
  for (const o of validOrders) {
    for (const item of o.items) {
      productSales[item.productId] = (productSales[item.productId] || 0) + item.quantity;
    }
  }
  const bestsellers = Object.entries(productSales)
    .map(([pid, units]) => {
      const p = db.products.find((x) => x.id === Number(pid));
      return p ? { id: p.id, name: p.name, unitsSold: units, price: p.price } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .sort((a, b) => b.unitsSold - a.unitsSold)
    .slice(0, 5);

  const tierDist: Record<MembershipTier, number> = { ROSE: 0, GOLD: 0, PLATINUM: 0 };
  for (const u of db.users.filter((x) => x.role === 'CUSTOMER')) {
    const t = computeMembershipStatus(u.id).tier;
    tierDist[t] += 1;
  }

  res.json({
    totalOrders: db.orders.length,
    totalCustomers: db.users.filter((u) => u.role === 'CUSTOMER').length,
    totalProducts: db.products.filter((p) => p.isActive).length,
    revenue,
    lowStockProducts: lowStock,
    bestsellers,
    membershipDistribution: tierDist,
  });
});

app.get('/api/admin/products', requireAdmin, (_req, res) => {
  res.json({ products: getDb().products.map(enrichProduct) });
});

app.post('/api/admin/products', requireAdmin, (req, res) => {
  const db = getDb();
  const b = req.body || {};
  if (!b.name || !b.brandId || !b.categoryId || !b.price) {
    res.status(400).json({ error: 'Name, brand, category and price are required.' });
    return;
  }
  const price = Math.max(0, Number(b.price));
  const originalPrice = Math.max(price, Number(b.originalPrice || price));
  const id = nextId(db.products);
  const slug = String(b.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + `-${id}`;
  const customImgs = Array.isArray(b.images)
    ? b.images.map((u: unknown) => String(u || '').trim()).filter(Boolean)
    : [];
  const product: Product = {
    id,
    sku: `HS-ADM-${100 + id}`,
    name: String(b.name).trim(),
    slug,
    brandId: Number(b.brandId),
    categoryId: Number(b.categoryId),
    subcategory: String(b.subcategory || 'Essentials').trim(),
    price,
    originalPrice,
    description: String(b.description || '').trim(),
    ingredients: String(b.ingredients || '').trim(),
    benefits: Array.isArray(b.benefits) ? b.benefits : ['Curated HerSpace quality'],
    howToUse: String(b.howToUse || 'Use as directed.').trim(),
    variants: Array.isArray(b.variants) && b.variants.length > 0 ? b.variants : ['Standard'],
    skinTypes: Array.isArray(b.skinTypes) ? b.skinTypes : ['all'],
    hairTypes: Array.isArray(b.hairTypes) ? b.hairTypes : [],
    occasions: Array.isArray(b.occasions) ? b.occasions : ['everyday'],
    tags: Array.isArray(b.tags) ? b.tags : [],
    images: customImgs.length > 0 ? customImgs : [getStudioImagePublicPath(slug)],
    imageStatus: 'VERIFIED',
    customImage: customImgs.length > 0,
    stockQuantity: Math.max(0, Number(b.stockQuantity ?? 20)),
    lowStockThreshold: Math.max(0, Number(b.lowStockThreshold ?? 8)),
    ratingAvg: 5,
    reviewCount: 0,
    isTrending: Boolean(b.isTrending),
    isBestseller: Boolean(b.isBestseller),
    isNewArrival: Boolean(b.isNewArrival ?? true),
    isAiRecommended: Boolean(b.isAiRecommended ?? true),
    isActive: true,
    createdAt: new Date().toISOString(),
  };
  db.products.push(product);
  if (!product.customImage) {
    ensureStudioProductImagesOnDisk([product], db.brands);
  }
  saveDb();
  res.status(201).json({ product: enrichProduct(product) });
});

app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
  const db = getDb();
  const product = db.products.find((p) => p.id === Number(req.params.id));
  if (!product) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  const b = req.body || {};
  if (typeof b.price === 'number') product.price = Math.max(0, b.price);
  if (typeof b.originalPrice === 'number') product.originalPrice = Math.max(product.price, b.originalPrice);
  if (typeof b.stockQuantity === 'number') product.stockQuantity = Math.max(0, Math.round(b.stockQuantity));
  if (typeof b.isAiRecommended === 'boolean') product.isAiRecommended = b.isAiRecommended;
  if (typeof b.isTrending === 'boolean') product.isTrending = b.isTrending;
  if (typeof b.isActive === 'boolean') product.isActive = b.isActive;
  if (b.name) product.name = String(b.name).trim();
  if (Array.isArray(b.variants)) {
    product.variants = b.variants.map((v: unknown) => String(v || '').trim()).filter(Boolean);
  }
  if (Array.isArray(b.optionDefinitions)) {
    product.optionDefinitions = b.optionDefinitions;
  }
  if (Array.isArray(b.productVariants)) {
    const skus = new Set<string>();
    for (const v of b.productVariants) {
      const k = String(v?.sku || '').trim().toLowerCase();
      if (!k || skus.has(k)) {
        res.status(400).json({ error: `Duplicate or missing variant SKU: ${v?.sku || '(empty)'}` });
        return;
      }
      skus.add(k);
    }
    product.productVariants = b.productVariants;
  }
  if (b.customSizeChart) {
    product.customSizeChart = b.customSizeChart;
  }
  if (typeof b.sizeChartKey === 'string') {
    product.sizeChartKey = b.sizeChartKey || undefined;
  }
  if (Array.isArray(b.images)) {
    const cleanImages = b.images
      .map((u: unknown) => String(u || '').trim())
      .filter(
        (u: string) =>
          u.startsWith('https://') ||
          u.startsWith('http://') ||
          u.startsWith('/assets/') ||
          u.startsWith('/src/assets/')
      );
    if (cleanImages.length > 0 && b.imageStatus !== 'PLACEHOLDER') {
      product.images = cleanImages;
      product.imageStatus = 'VERIFIED';
      product.customImage = true;
    } else {
      product.customImage = false;
      product.images = [getStudioImagePublicPath(product.slug)];
      product.imageStatus = 'VERIFIED';
      ensureStudioProductImagesOnDisk([product], db.brands);
    }
  } else if (b.imageStatus === 'PLACEHOLDER' || b.imageStatus === 'VERIFIED') {
    product.imageStatus = b.imageStatus;
  }
  saveDb();
  res.json({ product: enrichProduct(product) });
});

function slugifyLookup(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  cells.push(cur.trim());
  return cells;
}

function isValidImageUrl(url: string): boolean {
  return (
    url.startsWith('https://') ||
    url.startsWith('http://') ||
    url.startsWith('/assets/') ||
    url.startsWith('/src/assets/')
  );
}

function findProductByLookup(
  db: ReturnType<typeof getDb>,
  keyRaw: string
): Product | undefined {
  const key = keyRaw.trim();
  if (!key) return undefined;
  const lower = key.toLowerCase();
  const slugKey = slugifyLookup(key);
  const brandById = new Map(db.brands.map((b) => [b.id, b]));

  return (
    db.products.find((p) => p.slug.toLowerCase() === lower) ||
    db.products.find((p) => p.sku.toLowerCase() === lower) ||
    db.products.find((p) => p.name.toLowerCase() === lower) ||
    db.products.find((p) => p.slug.replace(/-\d+$/, '').toLowerCase() === slugKey) ||
    db.products.find((p) => slugifyLookup(p.name) === slugKey) ||
    db.products.find((p) => {
      const b = brandById.get(p.brandId);
      return b ? slugifyLookup(`${b.name} ${p.name}`) === slugKey : false;
    })
  );
}

function scanPublicAssetsFiles(): { publicUrl: string; stem: string }[] {
  const assetsRoot = path.resolve(process.cwd(), 'public/assets');
  if (!fs.existsSync(assetsRoot)) return [];
  const exts = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);
  const results: { publicUrl: string; stem: string }[] = [];

  const walk = (dir: string, relPrefix: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (entry.name === 'aistudio' || entry.name === 'studio-products') continue;
        walk(path.join(dir, entry.name), `${relPrefix}/${entry.name}`);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (!exts.has(ext)) continue;
        results.push({
          publicUrl: `/assets${relPrefix}/${entry.name}`,
          stem: path.basename(entry.name, ext),
        });
      }
    }
  };
  walk(assetsRoot, '');
  return results;
}

app.post('/api/admin/products/bulk-images', requireAdmin, (req, res) => {
  const db = getDb();
  const body = req.body || {};
  const mode = String(body.mode || 'mapping');

  if (mode === 'auto-match-assets') {
    const files = scanPublicAssetsFiles();
    const matched: { productId: number; productName: string; imageUrl: string }[] = [];
    const unmatchedFiles: string[] = [];

    for (const f of files) {
      const product = findProductByLookup(db, f.stem);
      if (product) {
        product.images = [f.publicUrl];
        product.imageStatus = 'VERIFIED';
        product.customImage = true;
        matched.push({ productId: product.id, productName: product.name, imageUrl: f.publicUrl });
      } else {
        unmatchedFiles.push(f.publicUrl);
      }
    }
    if (matched.length > 0) saveDb();
    res.json({
      mode,
      scannedFilesCount: files.length,
      updatedCount: matched.length,
      matched: matched.slice(0, 50),
      unmatchedFiles: unmatchedFiles.slice(0, 30),
    });
    return;
  }

  // mode === 'mapping': parse CSV text, JSON text, or explicit array
  const parsedEntries: { lookup: string; urls: string[] }[] = [];

  if (Array.isArray(body.mappings)) {
    for (const row of body.mappings) {
      const lookup = String(row?.productName || row?.name || row?.slug || row?.sku || '').trim();
      const rawUrls: string[] = Array.isArray(row?.images)
        ? row.images.map((u: unknown) => String(u || '').trim())
        : String(row?.imageUrl || row?.url || '')
            .split(/[;|]/)
            .map((u) => u.trim());
      const urls = rawUrls.filter(isValidImageUrl);
      if (lookup && urls.length > 0) parsedEntries.push({ lookup, urls });
    }
  } else if (typeof body.csvOrJson === 'string' && body.csvOrJson.trim()) {
    const raw = body.csvOrJson.trim();
    if (raw.startsWith('{') || raw.startsWith('[')) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          for (const row of parsed) {
            const lookup = String(row?.productName || row?.name || row?.slug || row?.sku || '').trim();
            const rawUrls: string[] = Array.isArray(row?.images)
              ? row.images.map((u: unknown) => String(u || '').trim())
              : String(row?.imageUrl || row?.url || '')
                  .split(/[;|]/)
                  .map((u) => u.trim());
            const urls = rawUrls.filter(isValidImageUrl);
            if (lookup && urls.length > 0) parsedEntries.push({ lookup, urls });
          }
        } else if (parsed && typeof parsed === 'object') {
          for (const [key, val] of Object.entries(parsed as Record<string, unknown>)) {
            const urls = (Array.isArray(val) ? val : String(val || '').split(/[;|]/))
              .map((u) => String(u || '').trim())
              .filter(isValidImageUrl);
            if (key.trim() && urls.length > 0) parsedEntries.push({ lookup: key.trim(), urls });
          }
        }
      } catch {
        res.status(400).json({ error: 'Invalid JSON syntax in mapping input.' });
        return;
      }
    } else {
      const lines = raw.split(/\r?\n/).map((l: string) => l.trim()).filter(Boolean);
      for (let i = 0; i < lines.length; i++) {
        const cols = parseCsvLine(lines[i]);
        if (cols.length < 2) continue;
        if (
          i === 0 &&
          /product|name|slug|sku/i.test(cols[0]) &&
          /image|url/i.test(cols[1])
        ) {
          continue;
        }
        const lookup = cols[0];
        const urls = cols.slice(1).join('|').split(/[;|]/).map((u) => u.trim()).filter(isValidImageUrl);
        if (lookup && urls.length > 0) parsedEntries.push({ lookup, urls });
      }
    }
  }

  if (parsedEntries.length === 0) {
    res.status(400).json({
      error: 'Provide valid CSV/JSON entries pairing productName (or slug/sku) with https:// or /assets/ image URLs.',
    });
    return;
  }

  const updated: { productId: number; productName: string; imageUrl: string }[] = [];
  const notFound: string[] = [];

  for (const entry of parsedEntries) {
    const product = findProductByLookup(db, entry.lookup);
    if (!product) {
      notFound.push(entry.lookup);
      continue;
    }
    product.images = entry.urls;
    product.imageStatus = 'VERIFIED';
    product.customImage = true;
    updated.push({ productId: product.id, productName: product.name, imageUrl: entry.urls[0] });
  }

  if (updated.length > 0) saveDb();
  res.json({
    mode,
    submittedCount: parsedEntries.length,
    updatedCount: updated.length,
    notFound,
    updated: updated.slice(0, 50),
  });
});

app.post(
  '/api/admin/products/upload-assets',
  express.json({ limit: '25mb' }),
  requireAdmin,
  (req, res) => {
    const db = getDb();
    const filesInput = Array.isArray(req.body?.files) ? req.body.files : [];
    if (filesInput.length === 0) {
      res.status(400).json({ error: 'Select one or more image files to upload.' });
      return;
    }

    const uploadDir = path.resolve(process.cwd(), 'public/assets/uploads');
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

    const matched: { productId: number; productName: string; imageUrl: string }[] = [];
    const savedOnly: string[] = [];

    for (const item of filesInput) {
      const rawName = path.basename(String(item?.filename || '')).replace(/[^a-zA-Z0-9._-]/g, '-');
      const dataUrl = String(item?.dataUrl || '');
      const m = /^data:image\/(png|jpeg|jpg|webp|avif);base64,(.+)$/i.exec(dataUrl);
      if (!rawName || !m) continue;

      const destPath = path.join(uploadDir, rawName);
      fs.writeFileSync(destPath, Buffer.from(m[2], 'base64'));
      const publicUrl = `/assets/uploads/${rawName}`;
      const stem = path.basename(rawName, path.extname(rawName));

      const product = findProductByLookup(db, stem);
      if (product) {
        product.images = [publicUrl];
        product.imageStatus = 'VERIFIED';
        product.customImage = true;
        matched.push({ productId: product.id, productName: product.name, imageUrl: publicUrl });
      } else {
        savedOnly.push(publicUrl);
      }
    }

    if (matched.length > 0) saveDb();
    res.json({
      uploadedCount: matched.length + savedOnly.length,
      updatedCount: matched.length,
      matched: matched.slice(0, 50),
      unmatchedFiles: savedOnly.slice(0, 30),
    });
  }
);

app.get('/api/admin/orders', requireAdmin, (_req, res) => {
  const db = getDb();
  res.json({ orders: [...db.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)) });
});

app.put('/api/admin/orders/:id/status', requireAdmin, (req, res) => {
  const db = getDb();
  const order = db.orders.find((o) => o.id === Number(req.params.id));
  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  const allowed: OrderStatus[] = ['PLACED', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RETURNED'];
  const nextStatus = String(req.body?.status || '').toUpperCase() as OrderStatus;
  if (!allowed.includes(nextStatus)) {
    res.status(400).json({ error: 'Invalid order status.' });
    return;
  }
  order.orderStatus = nextStatus;
  order.updatedAt = new Date().toISOString();
  saveDb();
  res.json({ order });
});

app.get('/api/admin/users', requireAdmin, (_req, res) => {
  const db = getDb();
  const users = db.users.map((u) => ({
    ...sanitizeUser(u),
    membershipTier: computeMembershipStatus(u.id).tier,
    eligibleSpend: computeMembershipStatus(u.id).eligibleSpend,
  }));
  res.json({ users });
});

app.get('/api/admin/coupons', requireAdmin, (_req, res) => {
  res.json({ coupons: getDb().coupons });
});

app.post('/api/admin/coupons', requireAdmin, (req, res) => {
  const db = getDb();
  const b = req.body || {};
  if (!b.code || !b.title || !b.discountValue) {
    res.status(400).json({ error: 'Code, title and discount value are required.' });
    return;
  }
  const code = String(b.code).trim().toUpperCase();
  if (db.coupons.some((c) => c.code === code)) {
    res.status(409).json({ error: 'Coupon code already exists.' });
    return;
  }
  const coupon: Coupon = {
    id: nextId(db.coupons),
    code,
    title: String(b.title).trim(),
    description: String(b.description || '').trim(),
    discountType: b.discountType === 'FIXED' || b.discountType === 'BOGO' ? b.discountType : 'PERCENTAGE',
    discountValue: Math.max(1, Number(b.discountValue)),
    minOrderAmount: Math.max(0, Number(b.minOrderAmount || 0)),
    maxDiscountAmount: Math.max(0, Number(b.maxDiscountAmount || b.discountValue)),
    firstOrderOnly: Boolean(b.firstOrderOnly),
    validFrom: String(b.validFrom || '2026-01-01'),
    validUntil: String(b.validUntil || '2027-12-31'),
    usedCount: 0,
    isActive: true,
  };
  db.coupons.push(coupon);
  saveDb();
  res.status(201).json({ coupon });
});

app.put('/api/admin/coupons/:id', requireAdmin, (req, res) => {
  const db = getDb();
  const coupon = db.coupons.find((c) => c.id === Number(req.params.id));
  if (!coupon) {
    res.status(404).json({ error: 'Coupon not found.' });
    return;
  }
  if (typeof req.body?.isActive === 'boolean') coupon.isActive = req.body.isActive;
  saveDb();
  res.json({ coupon });
});

app.get('/api/admin/memberships', requireAdmin, (_req, res) => {
  res.json({ memberships: getDb().memberships });
});

app.put('/api/admin/memberships/:tier', requireAdmin, (req, res) => {
  const db = getDb();
  const tier = String(req.params.tier).toUpperCase();
  const cfg = db.memberships.find((m) => m.tier === tier);
  if (!cfg) {
    res.status(404).json({ error: 'Membership tier not found.' });
    return;
  }
  if (typeof req.body?.minSpend === 'number') cfg.minSpend = Math.max(0, req.body.minSpend);
  if (typeof req.body?.discountPercent === 'number') cfg.discountPercent = Math.min(50, Math.max(0, req.body.discountPercent));
  if (typeof req.body?.samplePerks === 'string') cfg.samplePerks = req.body.samplePerks.trim();
  saveDb();
  res.json({ membership: cfg });
});

app.get('/api/admin/moderation', requireAdmin, (_req, res) => {
  const db = getDb();
  res.json({
    reviews: db.reviews,
    communityPosts: db.communityPosts,
  });
});

app.put('/api/admin/reviews/:id', requireAdmin, (req, res) => {
  const db = getDb();
  const review = db.reviews.find((r) => r.id === Number(req.params.id));
  if (!review) {
    res.status(404).json({ error: 'Review not found.' });
    return;
  }
  const st = String(req.body?.status || '').toUpperCase();
  if (st === 'APPROVED' || st === 'REJECTED' || st === 'PENDING') {
    review.status = st;
    saveDb();
  }
  res.json({ review });
});

app.put('/api/admin/community/:id', requireAdmin, (req, res) => {
  const db = getDb();
  const post = db.communityPosts.find((p) => p.id === Number(req.params.id));
  if (!post) {
    res.status(404).json({ error: 'Post not found.' });
    return;
  }
  const st = String(req.body?.status || '').toUpperCase();
  if (st === 'APPROVED' || st === 'REJECTED' || st === 'PENDING') {
    post.status = st;
    saveDb();
  }
  res.json({ post });
});

registerAdvancedRoutes(app, { getDb, saveDb, nextId, requireAuth, requireAdmin });

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'HerSpace API' });
});

// =====================================================================
// VITE MIDDLEWARE (DEV) / STATIC DIST (PROD)
// =====================================================================

async function startServer() {
  getDb(); // Initialize persistent seed store

  const distDir = path.resolve(process.cwd(), 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distDir);

  app.use('/assets', express.static(path.resolve(process.cwd(), 'public/assets')));

  if (isProd) {
    app.use(express.static(distDir));
    app.get(/^(?!\/api).*/, (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HerSpace server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start HerSpace server:', err);
  process.exit(1);
});
