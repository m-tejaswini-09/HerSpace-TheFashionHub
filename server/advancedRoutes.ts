import type { Express, Request, Response, NextFunction } from 'express';
import {
  INITIAL_DISCOVERY_KITS,
  INITIAL_DISCOVERY_SAMPLES,
  INITIAL_FREEBIE_RULES,
} from './advancedData';
import type { HerSpaceDB, MembershipTier, MembershipTransaction } from './types';

interface AuthedReq extends Request {
  user?: { id: number; email: string; fullName: string; role: 'CUSTOMER' | 'ADMIN' };
}

interface Deps {
  getDb: () => HerSpaceDB;
  saveDb: () => void;
  nextId: (items: { id: number }[]) => number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  requireAuth: (req: any, res: Response, next: NextFunction) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  requireAdmin: (req: any, res: Response, next: NextFunction) => void;
}

function ensureAdvancedCollections(db: HerSpaceDB) {
  let dirty = false;
  if (!db.discoverySamples) {
    db.discoverySamples = structuredClone(INITIAL_DISCOVERY_SAMPLES);
    dirty = true;
  }
  if (!db.discoveryKits) {
    db.discoveryKits = structuredClone(INITIAL_DISCOVERY_KITS);
    dirty = true;
  }
  if (!db.savedDiscoveryBoxes) {
    db.savedDiscoveryBoxes = [];
    dirty = true;
  }
  if (!db.wardrobeItems) {
    db.wardrobeItems = [];
    dirty = true;
  }
  if (!db.wardrobeOutfits) {
    db.wardrobeOutfits = [];
    dirty = true;
  }
  if (!db.weeklyPlans) {
    db.weeklyPlans = [];
    dirty = true;
  }
  if (!db.savedTryOnLooks) {
    db.savedTryOnLooks = [];
    dirty = true;
  }
  if (!db.freebieRules) {
    db.freebieRules = structuredClone(INITIAL_FREEBIE_RULES);
    dirty = true;
  }
  if (!db.userSelectedFreebies) {
    db.userSelectedFreebies = {};
    dirty = true;
  }
  if (!db.beautyCalendar) {
    db.beautyCalendar = [];
    dirty = true;
  }
  if (!db.wishlistCollections) {
    db.wishlistCollections = [];
    dirty = true;
  }
  if (!db.beautyShelf) {
    db.beautyShelf = [];
    dirty = true;
  }
  if (!db.claimedRewards) {
    db.claimedRewards = {};
    dirty = true;
  }
  return dirty;
}

function computeUserCartSubtotal(db: HerSpaceDB, userId: number): number {
  return db.cartItems
    .filter((ci) => ci.userId === userId)
    .reduce((sum, ci) => {
      const p = db.products.find((prod) => prod.id === ci.productId);
      return sum + (p ? p.price * ci.quantity : 0);
    }, 0);
}

function computeUserTier(db: HerSpaceDB, userId: number): MembershipTier {
  const spend = db.orders
    .filter(
      (o) =>
        o.userId === userId &&
        o.orderStatus !== 'CANCELLED' &&
        o.orderStatus !== 'RETURNED' &&
        o.paymentStatus !== 'FAILED' &&
        o.paymentStatus !== 'REFUNDED',
    )
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const sorted = [...db.memberships].sort((a, b) => b.minSpend - a.minSpend);
  const matched = sorted.find((m) => spend >= m.minSpend);
  return matched?.tier || 'ROSE';
}

const TIER_RANK: Record<MembershipTier, number> = { ROSE: 1, GOLD: 2, PLATINUM: 3 };

function safeImageUrl(raw: unknown): string | undefined {
  const val = String(raw || '').trim();
  if (!val) return undefined;
  if (val.startsWith('data:image/') && val.length <= 350_000) return val;
  if (val.startsWith('https://') || val.startsWith('/assets/') || val.startsWith('/src/assets/')) return val;
  return undefined;
}

export function registerAdvancedRoutes(app: Express, deps: Deps) {
  const { getDb, saveDb, nextId, requireAuth, requireAdmin } = deps;

  // Initialize once on boot / first request
  const withDb = () => {
    const db = getDb();
    if (ensureAdvancedCollections(db)) {
      saveDb();
    }
    return db;
  };

  // =================================================================
  // 1. DISCOVERY BOX — TRY BEFORE YOU BUY
  // =================================================================
  app.get('/api/discovery', (req: AuthedReq, res) => {
    const db = withDb();
    const myBoxes = req.user
      ? (db.savedDiscoveryBoxes || []).filter((b) => b.userId === req.user!.id)
      : [];
    res.json({
      samples: db.discoverySamples || [],
      kits: db.discoveryKits || [],
      myBoxes,
    });
  });

  app.post('/api/discovery/boxes', requireAuth, (req: AuthedReq, res) => {
    const db = withDb();
    const { kitName, sampleIds, freebieName, boxPrice } = req.body || {};
    const ids = Array.isArray(sampleIds) ? sampleIds.map(Number).filter(Boolean) : [];
    if (ids.length < 5 || ids.length > 8) {
      res.status(400).json({ error: 'Please select between 5 and 8 sample-size items for your Discovery Box.' });
      return;
    }
    const samples = (db.discoverySamples || []).filter((s) => ids.includes(s.id));
    const totalPoints = samples.reduce((sum, s) => sum + s.pointsRequired, 0);
    const box = {
      id: nextId(db.savedDiscoveryBoxes!),
      userId: req.user!.id,
      kitName: String(kitName || 'Custom HerSpace Discovery Box').trim(),
      sampleIds: samples.map((s) => s.id),
      totalPoints,
      freebieName: String(freebieName || 'HerSpace Satin Mini Pouch').trim(),
      boxPrice: Number(boxPrice) > 0 ? Number(boxPrice) : 349,
      status: 'SAVED' as const,
      createdAt: new Date().toISOString(),
    };
    db.savedDiscoveryBoxes!.unshift(box);
    // Reward 25 trial activity points
    db.membershipTransactions.unshift({
      id: nextId(db.membershipTransactions),
      userId: req.user!.id,
      transactionType: 'POINTS_EARNED',
      amount: 25,
      description: `Curated Discovery Box: ${box.kitName}`,
      createdAt: new Date().toISOString(),
    });
    saveDb();
    res.status(201).json({ box });
  });

  app.post('/api/discovery/samples/:id/reviews', requireAuth, (req: AuthedReq, res) => {
    const db = withDb();
    const sample = (db.discoverySamples || []).find((s) => s.id === Number(req.params.id));
    if (!sample) {
      res.status(404).json({ error: 'Sample not found.' });
      return;
    }
    const rating = Math.min(5, Math.max(1, Number(req.body?.rating || 5)));
    const comment = String(req.body?.comment || '').trim();
    if (!comment) {
      res.status(400).json({ error: 'Please share a brief trial note.' });
      return;
    }
    sample.reviews.unshift({
      id: nextId(sample.reviews),
      authorName: req.user!.fullName,
      rating,
      comment,
      createdAt: new Date().toISOString(),
    });
    sample.ratingAvg = Number(
      (sample.reviews.reduce((s, r) => s + r.rating, 0) / sample.reviews.length).toFixed(1),
    );
    db.membershipTransactions.unshift({
      id: nextId(db.membershipTransactions),
      userId: req.user!.id,
      transactionType: 'REVIEW_REWARD',
      amount: 20,
      description: `Trial review reward for ${sample.name}`,
      createdAt: new Date().toISOString(),
    });
    saveDb();
    res.status(201).json({ sample });
  });

  // =================================================================
  // 2. DIGITAL WARDROBE
  // =================================================================
  app.get('/api/wardrobe', requireAuth, (req: AuthedReq, res) => {
    const db = withDb();
    const uid = req.user!.id;
    const items = (db.wardrobeItems || []).filter((i) => i.userId === uid);
    const outfits = (db.wardrobeOutfits || []).filter((o) => o.userId === uid);
    const weeklyPlan = (db.weeklyPlans || []).find((w) => w.userId === uid) || { userId: uid, days: {} };
    res.json({ items, outfits, weeklyPlan });
  });

  app.post('/api/wardrobe/items', requireAuth, (req: AuthedReq, res) => {
    const db = withDb();
    const b = req.body || {};
    const name = String(b.name || '').trim();
    if (!name) {
      res.status(400).json({ error: 'Item name is required.' });
      return;
    }
    const item = {
      id: nextId(db.wardrobeItems!),
      userId: req.user!.id,
      name,
      category: String(b.category || 'Tops').trim(),
      color: String(b.color || 'Neutral').trim(),
      brand: String(b.brand || 'Personal Closet').trim(),
      season: String(b.season || 'All-Season').trim(),
      imageDataUrl: safeImageUrl(b.imageDataUrl),
      notes: b.notes ? String(b.notes).trim() : undefined,
      createdAt: new Date().toISOString(),
    };
    db.wardrobeItems!.unshift(item);
    saveDb();
    res.status(201).json({ item });
  });

  app.put('/api/wardrobe/items/:id', requireAuth, (req: AuthedReq, res) => {
    const db = withDb();
    const item = (db.wardrobeItems || []).find(
      (i) => i.id === Number(req.params.id) && i.userId === req.user!.id,
    );
    if (!item) {
      res.status(404).json({ error: 'Wardrobe item not found.' });
      return;
    }
    const b = req.body || {};
    if (b.name) item.name = String(b.name).trim();
    if (b.category) item.category = String(b.category).trim();
    if (b.color) item.color = String(b.color).trim();
    if (b.brand) item.brand = String(b.brand).trim();
    if (b.season) item.season = String(b.season).trim();
    if (typeof b.notes === 'string') item.notes = b.notes.trim();
    if (b.imageDataUrl !== undefined) item.imageDataUrl = safeImageUrl(b.imageDataUrl);
    saveDb();
    res.json({ item });
  });

  app.delete('/api/wardrobe/items/:id', requireAuth, (req: AuthedReq, res) => {
    const db = withDb();
    const id = Number(req.params.id);
    db.wardrobeItems = (db.wardrobeItems || []).filter(
      (i) => !(i.id === id && i.userId === req.user!.id),
    );
    saveDb();
    res.json({ ok: true });
  });

  app.post('/api/wardrobe/outfits', requireAuth, (req: AuthedReq, res) => {
    const db = withDb();
    const b = req.body || {};
    const name = String(b.name || '').trim();
    const itemIds = Array.isArray(b.itemIds) ? b.itemIds.map(Number).filter(Boolean) : [];
    if (!name || itemIds.length === 0) {
      res.status(400).json({ error: 'Name your outfit and select at least one item.' });
      return;
    }
    const outfit = {
      id: nextId(db.wardrobeOutfits!),
      userId: req.user!.id,
      name,
      occasion: String(b.occasion || 'Everyday').trim(),
      itemIds,
      notes: b.notes ? String(b.notes).trim() : undefined,
      isFavorite: Boolean(b.isFavorite),
      createdAt: new Date().toISOString(),
    };
    db.wardrobeOutfits!.unshift(outfit);
    saveDb();
    res.status(201).json({ outfit });
  });

  app.put('/api/wardrobe/outfits/:id/favorite', requireAuth, (req: AuthedReq, res) => {
    const db = withDb();
    const outfit = (db.wardrobeOutfits || []).find(
      (o) => o.id === Number(req.params.id) && o.userId === req.user!.id,
    );
    if (!outfit) {
      res.status(404).json({ error: 'Outfit not found.' });
      return;
    }
    outfit.isFavorite = !outfit.isFavorite;
    saveDb();
    res.json({ outfit });
  });

  app.delete('/api/wardrobe/outfits/:id', requireAuth, (req: AuthedReq, res) => {
    const db = withDb();
    const id = Number(req.params.id);
    db.wardrobeOutfits = (db.wardrobeOutfits || []).filter(
      (o) => !(o.id === id && o.userId === req.user!.id),
    );
    saveDb();
    res.json({ ok: true });
  });

  app.put('/api/wardrobe/weekly-plan', requireAuth, (req: AuthedReq, res) => {
    const db = withDb();
    const uid = req.user!.id;
    let plan = (db.weeklyPlans || []).find((w) => w.userId === uid);
    if (!plan) {
      plan = { userId: uid, days: {} };
      db.weeklyPlans!.push(plan);
    }
    const { day, outfitId, note } = req.body || {};
    if (day) {
      plan.days[String(day)] = {
        outfitId: outfitId ? Number(outfitId) : undefined,
        note: note ? String(note).trim() : undefined,
      };
    }
    saveDb();
    res.json({ weeklyPlan: plan });
  });

  // =================================================================
  // 3. VIRTUAL TRY-ON STUDIO (SAVED LOOKS)
  // =================================================================
  app.get('/api/tryon/looks', requireAuth, (req: AuthedReq, res) => {
    const db = withDb();
    res.json({ looks: (db.savedTryOnLooks || []).filter((l) => l.userId === req.user!.id) });
  });

  app.post('/api/tryon/looks', requireAuth, (req: AuthedReq, res) => {
    const db = withDb();
    const b = req.body || {};
    const look = {
      id: nextId(db.savedTryOnLooks!),
      userId: req.user!.id,
      category: (b.category || 'Makeup') as 'Makeup' | 'Jewellery' | 'Sunglasses' | 'Outfits',
      itemName: String(b.itemName || 'HerSpace Look').trim(),
      shadeName: String(b.shadeName || 'Rosewood').trim(),
      shadeHex: String(b.shadeHex || '#9B4357').trim(),
      photoDataUrl: safeImageUrl(b.photoDataUrl),
      linkedProductId: b.linkedProductId ? Number(b.linkedProductId) : undefined,
      createdAt: new Date().toISOString(),
    };
    db.savedTryOnLooks!.unshift(look);
    saveDb();
    res.status(201).json({ look });
  });

  app.delete('/api/tryon/looks/:id', requireAuth, (req: AuthedReq, res) => {
    const db = withDb();
    const id = Number(req.params.id);
    db.savedTryOnLooks = (db.savedTryOnLooks || []).filter(
      (l) => !(l.id === id && l.userId === req.user!.id),
    );
    saveDb();
    res.json({ ok: true });
  });

  // =================================================================
  // 4. FREEBIE STUDIO
  // =================================================================
  app.get('/api/freebies', (req: AuthedReq, res) => {
    const db = withDb();
    const rules = (db.freebieRules || []).filter((r) => r.isActive);
    const cartSubtotal = req.user ? computeUserCartSubtotal(db, req.user.id) : 0;
    const tier: MembershipTier = req.user ? computeUserTier(db, req.user.id) : 'ROSE';
    const selectedId = req.user ? db.userSelectedFreebies?.[String(req.user.id)] : undefined;

    const evaluated = rules.map((r) => {
      let eligible = cartSubtotal >= r.minCartValue;
      if (r.minTier && TIER_RANK[tier] < TIER_RANK[r.minTier]) eligible = false;
      const remaining = Math.max(0, r.minCartValue - cartSubtotal);
      return { ...r, eligible, remaining };
    });

    const nextThreshold = evaluated
      .filter((r) => r.minCartValue > cartSubtotal)
      .sort((a, b) => a.minCartValue - b.minCartValue)[0] || null;

    res.json({
      rules: evaluated,
      cartSubtotal,
      currentTier: tier,
      selectedFreebieId: selectedId || null,
      nextUnlock: nextThreshold,
    });
  });

  app.post('/api/freebies/select', requireAuth, (req: AuthedReq, res) => {
    const db = withDb();
    const ruleId = Number(req.body?.ruleId);
    const rule = (db.freebieRules || []).find((r) => r.id === ruleId && r.isActive);
    if (!rule) {
      res.status(404).json({ error: 'Freebie option not found.' });
      return;
    }
    const subtotal = computeUserCartSubtotal(db, req.user!.id);
    const tier = computeUserTier(db, req.user!.id);
    if (subtotal < rule.minCartValue) {
      res.status(400).json({ error: `Add ₹${rule.minCartValue - subtotal} more to your bag to unlock this gift.` });
      return;
    }
    if (rule.minTier && TIER_RANK[tier] < TIER_RANK[rule.minTier]) {
      res.status(400).json({ error: 'This gift requires Elite Member tier.' });
      return;
    }
    db.userSelectedFreebies![String(req.user!.id)] = rule.id;
    saveDb();
    res.json({ selectedFreebieId: rule.id, title: rule.title });
  });

  app.put('/api/admin/freebies/:id', requireAdmin, (req, res) => {
    const db = withDb();
    const rule = (db.freebieRules || []).find((r) => r.id === Number(req.params.id));
    if (!rule) {
      res.status(404).json({ error: 'Freebie rule not found.' });
      return;
    }
    const b = req.body || {};
    if (typeof b.minCartValue === 'number') rule.minCartValue = Math.max(0, b.minCartValue);
    if (typeof b.isActive === 'boolean') rule.isActive = b.isActive;
    if (typeof b.isConfiguredByAdmin === 'boolean') rule.isConfiguredByAdmin = b.isConfiguredByAdmin;
    if (b.giftDescription) rule.giftDescription = String(b.giftDescription).trim();
    saveDb();
    res.json({ rule });
  });

  // =================================================================
  // 5. MEMBERSHIP REWARDS ACTIVITIES (REFERRAL, BIRTHDAY, REDEEM)
  // =================================================================
  app.post('/api/membership/claim-activity', requireAuth, (req: AuthedReq, res) => {
    const db = withDb();
    const activity = String(req.body?.activity || '').toUpperCase();
    const key = String(req.user!.id);
    const claimed = db.claimedRewards![key] || [];

    const config: Record<string, { pts: number; desc: string }> = {
      BIRTHDAY: { pts: 200, desc: 'Birthday Month Member Gift Points' },
      REFERRAL: { pts: 150, desc: 'Friend Referral Welcome Bonus (Demo)' },
      REVIEW: { pts: 50, desc: 'Community Product Review Reward' },
    };
    const spec = config[activity];
    if (!spec) {
      res.status(400).json({ error: 'Unknown reward activity.' });
      return;
    }
    if (activity === 'BIRTHDAY' && claimed.includes('BIRTHDAY')) {
      res.status(400).json({ error: 'Birthday reward already claimed for this year.' });
      return;
    }
    if (!claimed.includes(activity) && activity === 'BIRTHDAY') {
      claimed.push(activity);
      db.claimedRewards![key] = claimed;
    }
    db.membershipTransactions.unshift({
      id: nextId(db.membershipTransactions),
      userId: req.user!.id,
      transactionType: activity as MembershipTransaction['transactionType'],
      amount: spec.pts,
      description: spec.desc,
      createdAt: new Date().toISOString(),
    });
    saveDb();
    res.json({ awarded: spec.pts, description: spec.desc });
  });

  app.post('/api/membership/redeem', requireAuth, (req: AuthedReq, res) => {
    const db = withDb();
    const ptsToRedeem = Number(req.body?.points || 200);
    const balance = db.membershipTransactions
      .filter((t) => t.userId === req.user!.id)
      .reduce((sum, t) => sum + t.amount, 0);
    if (balance < ptsToRedeem) {
      res.status(400).json({ error: `You need ${ptsToRedeem} points (current balance: ${balance}).` });
      return;
    }
    const voucherCode = `MUSE${Math.floor(1000 + Math.random() * 9000)}`;
    db.membershipTransactions.unshift({
      id: nextId(db.membershipTransactions),
      userId: req.user!.id,
      transactionType: 'REDEEMED',
      amount: -ptsToRedeem,
      description: `Redeemed for ₹100 voucher (${voucherCode})`,
      createdAt: new Date().toISOString(),
    });
    saveDb();
    res.json({ voucherCode, remainingPoints: balance - ptsToRedeem });
  });

  // =================================================================
  // 6. BEAUTY CALENDAR, WISHLIST COLLECTIONS & BEAUTY SHELF
  // =================================================================
  app.get('/api/hub/personal', requireAuth, (req: AuthedReq, res) => {
    const db = withDb();
    const uid = req.user!.id;
    res.json({
      calendar: (db.beautyCalendar || []).filter((c) => c.userId === uid),
      collections: (db.wishlistCollections || []).filter((w) => w.userId === uid),
      shelf: (db.beautyShelf || []).filter((s) => s.userId === uid),
    });
  });

  app.post('/api/hub/calendar', requireAuth, (req: AuthedReq, res) => {
    const db = withDb();
    const b = req.body || {};
    const entry = {
      id: nextId(db.beautyCalendar!),
      userId: req.user!.id,
      title: String(b.title || 'Daily Skincare Ritual').trim(),
      routineType: b.routineType || 'AM Skincare',
      days: Array.isArray(b.days) && b.days.length > 0 ? b.days : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      productName: String(b.productName || 'HerSpace Essential').trim(),
      notes: b.notes ? String(b.notes).trim() : undefined,
      completedDates: [],
    };
    db.beautyCalendar!.unshift(entry);
    saveDb();
    res.status(201).json({ entry });
  });

  app.put('/api/hub/calendar/:id/toggle', requireAuth, (req: AuthedReq, res) => {
    const db = withDb();
    const entry = (db.beautyCalendar || []).find(
      (c) => c.id === Number(req.params.id) && c.userId === req.user!.id,
    );
    if (!entry) {
      res.status(404).json({ error: 'Calendar entry not found.' });
      return;
    }
    const today = String(req.body?.date || new Date().toISOString().slice(0, 10));
    if (entry.completedDates.includes(today)) {
      entry.completedDates = entry.completedDates.filter((d) => d !== today);
    } else {
      entry.completedDates.push(today);
    }
    saveDb();
    res.json({ entry });
  });

  app.delete('/api/hub/calendar/:id', requireAuth, (req: AuthedReq, res) => {
    const db = withDb();
    const id = Number(req.params.id);
    db.beautyCalendar = (db.beautyCalendar || []).filter(
      (c) => !(c.id === id && c.userId === req.user!.id),
    );
    saveDb();
    res.json({ ok: true });
  });

  app.post('/api/hub/collections', requireAuth, (req: AuthedReq, res) => {
    const db = withDb();
    const b = req.body || {};
    const name = String(b.name || '').trim();
    if (!name) {
      res.status(400).json({ error: 'Collection name is required.' });
      return;
    }
    const col = {
      id: nextId(db.wishlistCollections!),
      userId: req.user!.id,
      name,
      occasion: String(b.occasion || 'Everyday').trim(),
      productIds: Array.isArray(b.productIds) ? b.productIds.map(Number) : [],
      createdAt: new Date().toISOString(),
    };
    db.wishlistCollections!.unshift(col);
    saveDb();
    res.status(201).json({ collection: col });
  });

  app.put('/api/hub/collections/:id/products', requireAuth, (req: AuthedReq, res) => {
    const db = withDb();
    const col = (db.wishlistCollections || []).find(
      (w) => w.id === Number(req.params.id) && w.userId === req.user!.id,
    );
    if (!col) {
      res.status(404).json({ error: 'Collection not found.' });
      return;
    }
    const pid = Number(req.body?.productId);
    if (col.productIds.includes(pid)) {
      col.productIds = col.productIds.filter((id) => id !== pid);
    } else if (pid) {
      col.productIds.push(pid);
    }
    saveDb();
    res.json({ collection: col });
  });

  app.delete('/api/hub/collections/:id', requireAuth, (req: AuthedReq, res) => {
    const db = withDb();
    const id = Number(req.params.id);
    db.wishlistCollections = (db.wishlistCollections || []).filter(
      (w) => !(w.id === id && w.userId === req.user!.id),
    );
    saveDb();
    res.json({ ok: true });
  });

  app.post('/api/hub/shelf', requireAuth, (req: AuthedReq, res) => {
    const db = withDb();
    const b = req.body || {};
    const name = String(b.name || '').trim();
    if (!name) {
      res.status(400).json({ error: 'Product name is required.' });
      return;
    }
    const item = {
      id: nextId(db.beautyShelf!),
      userId: req.user!.id,
      name,
      brandName: String(b.brandName || 'HerSpace').trim(),
      category: String(b.category || 'Skincare').trim(),
      status: (b.status || 'IN_USE') as 'IN_USE' | 'FAVORITE' | 'FINISHED',
      openedDate: b.openedDate ? String(b.openedDate) : new Date().toISOString().slice(0, 10),
      notes: b.notes ? String(b.notes).trim() : undefined,
      createdAt: new Date().toISOString(),
    };
    db.beautyShelf!.unshift(item);
    saveDb();
    res.status(201).json({ item });
  });

  app.delete('/api/hub/shelf/:id', requireAuth, (req: AuthedReq, res) => {
    const db = withDb();
    const id = Number(req.params.id);
    db.beautyShelf = (db.beautyShelf || []).filter(
      (s) => !(s.id === id && s.userId === req.user!.id),
    );
    saveDb();
    res.json({ ok: true });
  });
}
