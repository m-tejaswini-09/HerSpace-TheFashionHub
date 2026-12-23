import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { apiRequest, getAuthToken, setAuthToken } from '../services/api';
import { isLuxuryCategorySlug } from '../config/luxuryCategories';
import { getVariantPricing } from '../utils/variantPricing';
import type {
  ActiveDeliveryLocation,
  Address,
  AppRoute,
  CartItem,
  CartSummary,
  Category,
  Brand,
  Coupon,
  DeliveryServiceability,
  User,
  Product,
  VariantSelectionMeta,
  WishlistEntry,
} from '../types';

interface Toast {
  id: number;
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface StoredGuestCart {
  items: CartItem[];
  couponCode: string;
}

export interface AddressInputPayload {
  label: string;
  recipientName: string;
  phone: string;
  line1: string;
  line2?: string;
  area?: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
  isDefault?: boolean;
}

interface StoreContextValue {
  route: AppRoute;
  navigate: (next: AppRoute) => void;
  goBack: () => void;
  canGoBack: boolean;
  user: User | null;
  authReady: boolean;
  setSession: (token: string | null, user: User | null) => Promise<void>;
  logout: () => Promise<void>;
  categories: Category[];
  brands: Brand[];
  cart: CartSummary;
  refreshCart: () => Promise<void>;
  addToCart: (
    product: Product,
    variantLabel?: string,
    quantity?: number,
    variantMeta?: VariantSelectionMeta,
  ) => Promise<boolean>;
  buyNow: (
    product: Product,
    variantLabel?: string,
    variantMeta?: VariantSelectionMeta,
  ) => Promise<void>;
  updateCartItem: (itemId: number, quantity: number, variantLabel?: string, variantId?: string) => Promise<void>;
  removeCartItem: (itemId: number) => Promise<void>;
  applyCoupon: (code: string) => Promise<boolean>;
  wishlistIds: number[];
  wishlistItems: WishlistEntry[];
  refreshWishlist: () => Promise<void>;
  toggleWishlist: (target: Product | number, variantMeta?: VariantSelectionMeta) => Promise<void>;
  removeFromWishlist: (productId: number) => Promise<void>;
  activeLocation: ActiveDeliveryLocation | null;
  deliveryServiceability: DeliveryServiceability | null;
  checkingDelivery: boolean;
  isLocationModalOpen: boolean;
  openLocationModal: () => void;
  closeLocationModal: () => void;
  selectDeliveryLocation: (loc: ActiveDeliveryLocation | null) => Promise<DeliveryServiceability | null>;
  checkPinAvailability: (pin: string, country?: string) => Promise<DeliveryServiceability>;
  savedAddresses: Address[];
  refreshAddresses: () => Promise<void>;
  saveAddress: (payload: AddressInputPayload) => Promise<Address | null>;
  updateAddress: (id: number, payload: AddressInputPayload) => Promise<Address | null>;
  deleteAddress: (id: number) => Promise<void>;
  setDefaultAddress: (id: number) => Promise<void>;
  isChatOpen: boolean;
  setIsChatOpen: (open: boolean) => void;
  chatSeedPrompt: string;
  openChatWithPrompt: (prompt: string) => void;
  clearChatSeedPrompt: () => void;
  notify: (message: string, tone?: 'success' | 'error' | 'info') => void;
  toasts: Toast[];
  dismissToast: (id: number) => void;
}

const GUEST_CART_STORAGE_KEY = 'herspace_guest_cart_v1';
const GUEST_WISHLIST_STORAGE_KEY = 'herspace_guest_wishlist_v1';
const DELIVERY_LOCATION_STORAGE_KEY = 'herspace_delivery_location_v1';
const FREE_DELIVERY_THRESHOLD = 200;
const STANDARD_DELIVERY_FEE = 30;
const STANDARD_GST_RATE = 18;

const EMPTY_CART: CartSummary = {
  items: [],
  totalQuantity: 0,
  subtotal: 0,
  couponCode: '',
  couponError: '',
  couponDiscount: 0,
  membershipTier: 'ROSE',
  membershipDiscountPercent: 0,
  membershipDiscount: 0,
  deliveryCharge: 0,
  freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
  gstRate: 0,
  gstAmount: 0,
  isFirstThreeOrders: false,
  priorOrderCount: 0,
  totalAmount: 0,
};

const StoreContext = createContext<StoreContextValue | null>(null);

function getAppBasePath(): string {
  const raw =
    ((import.meta as unknown as { env?: Record<string, string> }).env
      ?.BASE_URL || '/');
  return raw === '/' ? '' : raw.replace(/\/+$/, '');
}

function routeToPath(next: AppRoute): string | null {
  const base = getAppBasePath();
  if (next.page === 'home') return `${base}/`;
  if (next.page === 'wishlist') return `${base}/wishlist`;
  if (next.page === 'cart') return `${base}/cart`;
  if (next.page === 'category') return `${base}/${next.slug}`;
  return null;
}

function parseRouteFromLocation(): AppRoute {
  if (typeof window === 'undefined') return { page: 'home' };
  const base = getAppBasePath();
  let pathname = window.location.pathname;
  if (base && pathname.toLowerCase().startsWith(base.toLowerCase())) {
    pathname = pathname.slice(base.length);
  }
  const clean = pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (clean === 'wishlist') return { page: 'wishlist' };
  if (clean === 'cart') return { page: 'cart' };
  if (isLuxuryCategorySlug(clean)) {
    return { page: 'category', slug: clean };
  }
  return { page: 'home' };
}

function readGuestCart(): StoredGuestCart {
  try {
    if (typeof window === 'undefined') return { items: [], couponCode: '' };
    const raw = window.localStorage.getItem(GUEST_CART_STORAGE_KEY);
    if (!raw) return { items: [], couponCode: '' };
    const parsed = JSON.parse(raw) as Partial<StoredGuestCart>;
    return {
      items: Array.isArray(parsed.items) ? parsed.items : [],
      couponCode: typeof parsed.couponCode === 'string' ? parsed.couponCode : '',
    };
  } catch {
    return { items: [], couponCode: '' };
  }
}

function writeGuestCart(data: StoredGuestCart) {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(GUEST_CART_STORAGE_KEY, JSON.stringify(data));
    }
  } catch {
    // Ignore restricted storage errors
  }
}

function readGuestWishlist(): WishlistEntry[] {
  try {
    if (typeof window === 'undefined') return [];
    const raw = window.localStorage.getItem(GUEST_WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeGuestWishlist(items: WishlistEntry[]) {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(GUEST_WISHLIST_STORAGE_KEY, JSON.stringify(items));
    }
  } catch {
    // Ignore restricted storage errors
  }
}

function readStoredDeliveryLocation(): ActiveDeliveryLocation | null {
  try {
    if (typeof window === 'undefined') return null;
    const raw = window.localStorage.getItem(DELIVERY_LOCATION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ActiveDeliveryLocation>;
    if (!parsed || (!parsed.city && !parsed.postalCode)) return null;
    return {
      label: parsed.label,
      area: parsed.area || '',
      city: parsed.city || '',
      state: parsed.state || '',
      postalCode: parsed.postalCode || '',
      country: parsed.country || 'India',
      addressId: parsed.addressId,
      formattedAddress: parsed.formattedAddress,
      source: parsed.source || 'search',
    };
  } catch {
    return null;
  }
}

function writeStoredDeliveryLocation(loc: ActiveDeliveryLocation | null) {
  try {
    if (typeof window === 'undefined') return;
    if (!loc) {
      window.localStorage.removeItem(DELIVERY_LOCATION_STORAGE_KEY);
    } else {
      window.localStorage.setItem(DELIVERY_LOCATION_STORAGE_KEY, JSON.stringify(loc));
    }
  } catch {
    // Ignore restricted storage errors
  }
}

function evaluateGuestCoupon(
  codeRaw: string,
  subtotal: number,
  totalQuantity: number,
  items: CartItem[],
  coupons: Coupon[],
): { code: string; discount: number; freeShipping: boolean; error: string } {
  const clean = codeRaw.trim().toUpperCase();
  if (!clean) return { code: '', discount: 0, freeShipping: false, error: '' };
  if (coupons.length === 0) return { code: clean, discount: 0, freeShipping: false, error: '' };

  const coupon = coupons.find((c) => c.code.toUpperCase() === clean && c.isActive);
  if (!coupon) {
    return { code: '', discount: 0, freeShipping: false, error: 'Coupon code not found or inactive.' };
  }
  const today = new Date().toISOString().slice(0, 10);
  if (today < coupon.validFrom || today > coupon.validUntil) {
    return { code: '', discount: 0, freeShipping: false, error: `${coupon.code} is not valid today.` };
  }
  if (subtotal < coupon.minOrderAmount) {
    return {
      code: '',
      discount: 0,
      freeShipping: false,
      error: `Minimum order of ₹${coupon.minOrderAmount} required for ${coupon.code}.`,
    };
  }
  if (coupon.discountType === 'BOGO' && totalQuantity < 2) {
    return { code: '', discount: 0, freeShipping: false, error: `Add at least 2 items to unlock ${coupon.code}.` };
  }

  const hasCatScope = Array.isArray(coupon.applicableCategorySlugs) && coupon.applicableCategorySlugs.length > 0;
  const hasSubScope = Array.isArray(coupon.applicableSubcategories) && coupon.applicableSubcategories.length > 0;
  let eligibleSubtotal = subtotal;

  if ((hasCatScope || hasSubScope) && items.length > 0) {
    const catSet = new Set((coupon.applicableCategorySlugs || []).map((s) => s.toLowerCase()));
    const subSet = new Set((coupon.applicableSubcategories || []).map((s) => s.toLowerCase()));
    eligibleSubtotal = items.reduce((sum, ci) => {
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
        code: '',
        discount: 0,
        freeShipping: false,
        error: `${coupon.code} does not apply to the items currently in your bag.`,
      };
    }
  }

  if (coupon.discountType === 'FREE_SHIPPING') {
    return { code: coupon.code, discount: 0, freeShipping: true, error: '' };
  }

  let discount = coupon.discountType === 'PERCENTAGE' ? (eligibleSubtotal * coupon.discountValue) / 100 : coupon.discountValue;
  if (coupon.maxDiscountAmount > 0) discount = Math.min(discount, coupon.maxDiscountAmount);
  discount = Math.min(eligibleSubtotal, Math.round(discount * 100) / 100);
  return { code: coupon.code, discount, freeShipping: false, error: '' };
}

function buildGuestCartSummary(stored: StoredGuestCart, coupons: Coupon[]): CartSummary {
  const items = stored.items.map((ci) => {
    const matchedPV =
      (ci.variantId && ci.product.productVariants?.find((v) => v.id === ci.variantId)) ||
      ci.product.productVariants?.find((v) => v.label === ci.variantLabel);
    const pricing = matchedPV
      ? { price: matchedPV.price, originalPrice: matchedPV.originalPrice }
      : getVariantPricing(ci.product.price, ci.product.originalPrice, ci.product.variants, ci.variantLabel);
    return {
      ...ci,
      variantId: matchedPV?.id || ci.variantId,
      variantSku: matchedPV?.sku || ci.variantSku || ci.product.sku,
      variantLabel: matchedPV?.label || ci.variantLabel,
      variantOptions: matchedPV?.options || ci.variantOptions,
      variantImageUrl: matchedPV?.images?.[0] || ci.variantImageUrl || ci.product.images[0],
      variantShadeHex: matchedPV?.shadeHex || ci.variantShadeHex,
      unitPrice: pricing.price,
      lineTotal: pricing.price * ci.quantity,
    };
  });

  const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
  const totalQuantity = items.reduce((sum, i) => sum + i.quantity, 0);
  const couponEval = evaluateGuestCoupon(stored.couponCode, subtotal, totalQuantity, items, coupons);
  const afterDiscounts = Math.max(0, subtotal - couponEval.discount);
  const deliveryCharge =
    subtotal === 0
      ? 0
      : couponEval.freeShipping || afterDiscounts > FREE_DELIVERY_THRESHOLD
        ? 0
        : STANDARD_DELIVERY_FEE;
  const gstRate = subtotal === 0 ? 0 : STANDARD_GST_RATE;
  const gstAmount =
    subtotal === 0 ? 0 : Math.round(((afterDiscounts * STANDARD_GST_RATE) / 100) * 100) / 100;
  const totalAmount = Math.round((afterDiscounts + deliveryCharge + gstAmount) * 100) / 100;
  const freeGiftNote =
    subtotal >= 2000 ? 'Complimentary HerSpace Velvet Mini Pouch included' : undefined;

  return {
    items,
    totalQuantity,
    subtotal,
    couponCode: couponEval.code,
    couponError: couponEval.error,
    couponDiscount: couponEval.discount,
    membershipTier: 'ROSE',
    membershipDiscountPercent: 0,
    membershipDiscount: 0,
    deliveryCharge,
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    gstRate,
    gstAmount,
    isFirstThreeOrders: false,
    priorOrderCount: 0,
    totalAmount,
    freeGiftNote,
  };
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<AppRoute>(() => parseRouteFromLocation());
  const [history, setHistory] = useState<AppRoute[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [couponsCatalog, setCouponsCatalog] = useState<Coupon[]>([]);
  const [cart, setCart] = useState<CartSummary>(() => buildGuestCartSummary(readGuestCart(), []));
  const [wishlistItems, setWishlistItems] = useState<WishlistEntry[]>(() => readGuestWishlist());

  const [activeLocation, setActiveLocation] = useState<ActiveDeliveryLocation | null>(() =>
    readStoredDeliveryLocation(),
  );
  const [deliveryServiceability, setDeliveryServiceability] = useState<DeliveryServiceability | null>(null);
  const [checkingDelivery, setCheckingDelivery] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatSeedPrompt, setChatSeedPrompt] = useState('');
  const [toasts, setToasts] = useState<Toast[]>([]);

  const userRef = useRef<User | null>(user);
  userRef.current = user;
  const cartRef = useRef<CartSummary>(cart);
  cartRef.current = cart;
  const couponsRef = useRef<Coupon[]>(couponsCatalog);
  couponsRef.current = couponsCatalog;
  const activeLocationRef = useRef<ActiveDeliveryLocation | null>(activeLocation);
  activeLocationRef.current = activeLocation;

  const wishlistIds = wishlistItems.map((w) => w.productId);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((message: string, tone: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const checkPinAvailability = useCallback(async (pin: string, country?: string): Promise<DeliveryServiceability> => {
    const clean = pin.replace(/\s+/g, '').trim();
    const params = new URLSearchParams({ pin: clean });
    if (country) params.set('country', country);
    try {
      return await apiRequest<DeliveryServiceability>(`/location/serviceability?${params.toString()}`);
    } catch (err) {
      return {
        serviceable: false,
        postalCode: clean,
        country: country || 'India',
        city: '',
        state: '',
        area: '',
        estimatedDaysMin: 0,
        estimatedDaysMax: 0,
        estimatedDeliveryRange: '',
        codAvailable: false,
        dispatchTier: '',
        verificationError: true,
        message: err instanceof Error ? err.message : 'Unable to check delivery availability for this PIN code.',
      };
    }
  }, []);

  const selectDeliveryLocation = useCallback(
    async (loc: ActiveDeliveryLocation | null): Promise<DeliveryServiceability | null> => {
      if (!loc) {
        activeLocationRef.current = null;
        setActiveLocation(null);
        setDeliveryServiceability(null);
        writeStoredDeliveryLocation(null);
        return null;
      }

      activeLocationRef.current = loc;
      setActiveLocation(loc);
      writeStoredDeliveryLocation(loc);

      if (!loc.postalCode) {
        setDeliveryServiceability({
          serviceable: false,
          postalCode: '',
          country: loc.country || 'India',
          city: loc.city,
          state: loc.state,
          area: loc.area,
          estimatedDaysMin: 0,
          estimatedDaysMax: 0,
          estimatedDeliveryRange: '',
          codAvailable: false,
          dispatchTier: '',
          message: `Selected ${loc.city || loc.area}. Enter a 6-digit PIN code to verify courier delivery dates.`,
        });
        return null;
      }

      setCheckingDelivery(true);
      try {
        const svc = await checkPinAvailability(loc.postalCode, loc.country);
        // Only update if user has not already changed location
        if (activeLocationRef.current?.postalCode === loc.postalCode) {
          setDeliveryServiceability(svc);
          if (svc.serviceable && (!loc.city || !loc.state)) {
            const enriched: ActiveDeliveryLocation = {
              ...loc,
              city: loc.city || svc.city,
              state: loc.state || svc.state,
              area: loc.area || svc.area,
              country: svc.country || loc.country,
            };
            activeLocationRef.current = enriched;
            setActiveLocation(enriched);
            writeStoredDeliveryLocation(enriched);
          }
        }
        return svc;
      } finally {
        setCheckingDelivery(false);
      }
    },
    [checkPinAvailability],
  );

  // Verify persisted location PIN availability on initial load
  useEffect(() => {
    const initial = readStoredDeliveryLocation();
    if (initial && initial.postalCode) {
      setCheckingDelivery(true);
      checkPinAvailability(initial.postalCode, initial.country)
        .then((svc) => {
          if (activeLocationRef.current?.postalCode === initial.postalCode) {
            setDeliveryServiceability(svc);
          }
        })
        .finally(() => setCheckingDelivery(false));
    }
  }, [checkPinAvailability]);

  const refreshAddresses = useCallback(async () => {
    if (!userRef.current) {
      setSavedAddresses([]);
      return;
    }
    try {
      const res = await apiRequest<{ addresses: Address[] }>('/addresses');
      const list = res.addresses || [];
      setSavedAddresses(list);
      // If user has no active location yet, populate from their own saved DB default address
      if (!activeLocationRef.current && list.length > 0) {
        const preferred = list.find((a) => a.isDefault) || list[0];
        await selectDeliveryLocation({
          label: preferred.label,
          area: preferred.area || preferred.line2 || '',
          city: preferred.city,
          state: preferred.state,
          postalCode: preferred.postalCode,
          country: preferred.country || 'India',
          addressId: preferred.id,
          source: 'saved_address',
        });
      }
    } catch {
      // Ignore unauthorized
    }
  }, [selectDeliveryLocation]);

  const saveAddress = useCallback(
    async (payload: AddressInputPayload): Promise<Address | null> => {
      try {
        const res = await apiRequest<{ address: Address; addresses: Address[] }>('/addresses', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setSavedAddresses(res.addresses || []);
        if (payload.isDefault || !activeLocationRef.current) {
          await selectDeliveryLocation({
            label: res.address.label,
            area: res.address.area || res.address.line2 || '',
            city: res.address.city,
            state: res.address.state,
            postalCode: res.address.postalCode,
            country: res.address.country || 'India',
            addressId: res.address.id,
            source: 'saved_address',
          });
        }
        return res.address;
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Unable to save address.', 'error');
        return null;
      }
    },
    [notify, selectDeliveryLocation],
  );

  const updateAddress = useCallback(
    async (id: number, payload: AddressInputPayload): Promise<Address | null> => {
      try {
        const res = await apiRequest<{ address: Address; addresses: Address[] }>(`/addresses/${id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setSavedAddresses(res.addresses || []);
        if (activeLocationRef.current?.addressId === id || payload.isDefault) {
          await selectDeliveryLocation({
            label: res.address.label,
            area: res.address.area || res.address.line2 || '',
            city: res.address.city,
            state: res.address.state,
            postalCode: res.address.postalCode,
            country: res.address.country || 'India',
            addressId: res.address.id,
            source: 'saved_address',
          });
        }
        return res.address;
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Unable to update address.', 'error');
        return null;
      }
    },
    [notify, selectDeliveryLocation],
  );

  const deleteAddress = useCallback(
    async (id: number) => {
      try {
        const res = await apiRequest<{ addresses: Address[] }>(`/addresses/${id}`, { method: 'DELETE' });
        setSavedAddresses(res.addresses || []);
        if (activeLocationRef.current?.addressId === id) {
          const next = (res.addresses || []).find((a) => a.isDefault) || res.addresses?.[0] || null;
          if (next) {
            await selectDeliveryLocation({
              label: next.label,
              area: next.area || next.line2 || '',
              city: next.city,
              state: next.state,
              postalCode: next.postalCode,
              country: next.country || 'India',
              addressId: next.id,
              source: 'saved_address',
            });
          } else {
            await selectDeliveryLocation(null);
          }
        }
        notify('Address deleted.', 'info');
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Unable to delete address.', 'error');
      }
    },
    [notify, selectDeliveryLocation],
  );

  const setDefaultAddress = useCallback(
    async (id: number) => {
      try {
        const res = await apiRequest<{ address: Address; addresses: Address[] }>(`/addresses/${id}/default`, {
          method: 'PATCH',
        });
        setSavedAddresses(res.addresses || []);
        await selectDeliveryLocation({
          label: res.address.label,
          area: res.address.area || res.address.line2 || '',
          city: res.address.city,
          state: res.address.state,
          postalCode: res.address.postalCode,
          country: res.address.country || 'India',
          addressId: res.address.id,
          source: 'saved_address',
        });
        notify('Default delivery address updated.');
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Unable to set default address.', 'error');
      }
    },
    [notify, selectDeliveryLocation],
  );

  const openLocationModal = useCallback(() => setIsLocationModalOpen(true), []);
  const closeLocationModal = useCallback(() => setIsLocationModalOpen(false), []);

  const navigate = useCallback((next: AppRoute) => {
    setRoute((current) => {
      setHistory((prev) => [...prev.slice(-20), current]);
      try {
        const targetPath = routeToPath(next);
        if (targetPath) {
          window.history.pushState({ herspaceRoute: next }, '', targetPath);
        } else {
          window.history.pushState({ herspaceRoute: next }, '');
        }
      } catch {
        // Ignore restricted iframe history errors
      }
      return next;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const goBack = useCallback(() => {
    setHistory((prev) => {
      if (prev.length === 0) {
        try {
          window.history.pushState({ herspaceRoute: { page: 'home' } }, '', `${getAppBasePath()}/`);
        } catch {
          // Ignore iframe history errors
        }
        setRoute({ page: 'home' });
        return prev;
      }
      const nextRoute = prev[prev.length - 1];
      const targetPath = routeToPath(nextRoute);
      try {
        if (targetPath) {
          window.history.pushState({ herspaceRoute: nextRoute }, '', targetPath);
        }
      } catch {
        // Ignore iframe history errors
      }
      setRoute(nextRoute);
      return prev.slice(0, -1);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const handlePop = (event: PopStateEvent) => {
      if (event.state?.herspaceRoute) {
        setRoute(event.state.herspaceRoute as AppRoute);
      } else {
        setRoute(parseRouteFromLocation());
      }
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const loadCatalogMeta = useCallback(async () => {
    try {
      const [catRes, brandRes, offerRes] = await Promise.all([
        apiRequest<{ categories: Category[] }>('/categories'),
        apiRequest<{ brands: Brand[] }>('/brands'),
        apiRequest<{ coupons: Coupon[] }>('/offers'),
      ]);
      setCategories(catRes.categories);
      setBrands(brandRes.brands);
      setCouponsCatalog(offerRes.coupons || []);
    } catch {
      // Retry on mount if initial API calls fail
    }
  }, []);

  useEffect(() => {
    loadCatalogMeta();
  }, [loadCatalogMeta]);

  const refreshCart = useCallback(async () => {
    if (!userRef.current) {
      setCart(buildGuestCartSummary(readGuestCart(), couponsRef.current));
      return;
    }
    try {
      const data = await apiRequest<CartSummary>('/cart');
      setCart(data);
    } catch {
      // Ignore unauthorized
    }
  }, []);

  const refreshWishlist = useCallback(async () => {
    if (!userRef.current) {
      setWishlistItems(readGuestWishlist());
      return;
    }
    try {
      const data = await apiRequest<{ items: WishlistEntry[] }>('/wishlist');
      setWishlistItems(data.items || []);
    } catch {
      // Ignore unauthorized
    }
  }, []);

  // Recompute guest cart when coupons finish loading
  useEffect(() => {
    if (!user) {
      setCart(buildGuestCartSummary(readGuestCart(), couponsCatalog));
    }
  }, [user, couponsCatalog]);

  // Hydrate persisted auth session across page refreshes
  useEffect(() => {
    let active = true;
    const token = getAuthToken();
    if (!token) {
      setAuthReady(true);
      setCart(buildGuestCartSummary(readGuestCart(), couponsRef.current));
      setWishlistItems(readGuestWishlist());
      return;
    }
    apiRequest<{ user: User }>('/auth/me')
      .then((res) => {
        if (!active) return;
        userRef.current = res.user;
        setUser(res.user);
      })
      .catch(() => {
        if (!active) return;
        setAuthToken(null);
        userRef.current = null;
        setUser(null);
        setCart(buildGuestCartSummary(readGuestCart(), couponsRef.current));
        setWishlistItems(readGuestWishlist());
      })
      .finally(() => {
        if (active) setAuthReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (user) {
      refreshCart();
      refreshWishlist();
      refreshAddresses();
    } else if (authReady) {
      setSavedAddresses([]);
      setCart(buildGuestCartSummary(readGuestCart(), couponsRef.current));
      setWishlistItems(readGuestWishlist());
    }
  }, [user, authReady, refreshCart, refreshWishlist, refreshAddresses]);

  const setSession = useCallback(
    async (token: string | null, nextUser: User | null) => {
      setAuthToken(token);
      userRef.current = nextUser;
      setUser(nextUser);

      if (token && nextUser) {
        const guestCart = readGuestCart();
        const guestWishlist = readGuestWishlist();

        if (guestCart.items.length > 0 || guestCart.couponCode || guestWishlist.length > 0) {
          writeGuestCart({ items: [], couponCode: '' });
          writeGuestWishlist([]);

          for (const ci of guestCart.items) {
            try {
              await apiRequest('/cart/items', {
                method: 'POST',
                body: JSON.stringify({
                  productId: ci.productId,
                  variantLabel: ci.variantLabel,
                  quantity: ci.quantity,
                  variantId: ci.variantId,
                  variantSku: ci.variantSku,
                  variantOptions: ci.variantOptions,
                  variantImageUrl: ci.variantImageUrl,
                  variantShadeHex: ci.variantShadeHex,
                }),
              });
            } catch {
              // Skip unavailable/out-of-stock item cleanly
            }
          }

          if (guestCart.couponCode) {
            try {
              await apiRequest('/cart/coupon', {
                method: 'POST',
                body: JSON.stringify({ code: guestCart.couponCode }),
              });
            } catch {
              // Ignore inapplicable coupon after merge
            }
          }

          for (const wi of guestWishlist) {
            try {
              await apiRequest('/wishlist', {
                method: 'POST',
                body: JSON.stringify({
                  productId: wi.productId,
                  variantId: wi.variantId,
                  variantSku: wi.variantSku,
                  variantLabel: wi.variantLabel,
                  variantOptions: wi.variantOptions,
                  variantImageUrl: wi.variantImageUrl,
                  variantShadeHex: wi.variantShadeHex,
                }),
              });
            } catch {
              // Ignore unavailable product
            }
          }
        }

        await Promise.all([refreshCart(), refreshWishlist(), refreshAddresses()]);
      }
    },
    [refreshCart, refreshWishlist, refreshAddresses],
  );

  const logout = useCallback(async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // Ignore logout network issue
    }
    setAuthToken(null);
    userRef.current = null;
    setUser(null);
    setSavedAddresses([]);
    setCart(buildGuestCartSummary(readGuestCart(), couponsRef.current));
    setWishlistItems(readGuestWishlist());
    notify('You have been signed out.', 'info');
    navigate({ page: 'home' });
  }, [navigate, notify]);

  const addToCart = useCallback(
    async (
      product: Product,
      variantLabel?: string,
      quantity = 1,
      variantMeta?: VariantSelectionMeta,
    ): Promise<boolean> => {
      const requestedLabel = variantMeta?.variantLabel || variantLabel || product.variants?.[0] || 'Standard';
      const matchedPV =
        (variantMeta?.variantId && product.productVariants?.find((v) => v.id === variantMeta.variantId)) ||
        product.productVariants?.find((v) => v.label === requestedLabel);

      if (matchedPV) {
        if (matchedPV.availability === 'DISCONTINUED') {
          notify('This variant has been discontinued.', 'error');
          return false;
        }
        if (matchedPV.availability === 'OUT_OF_STOCK' || matchedPV.stockQuantity <= 0) {
          notify(`${matchedPV.label} is currently out of stock.`, 'error');
          return false;
        }
      } else if (!product.inStock || product.stockQuantity <= 0) {
        notify(`${product.name} is currently out of stock.`, 'error');
        return false;
      }

      if (userRef.current) {
        try {
          const updated = await apiRequest<CartSummary>('/cart/items', {
            method: 'POST',
            body: JSON.stringify({
              productId: product.id,
              variantLabel: matchedPV?.label || requestedLabel,
              quantity,
              variantId: matchedPV?.id || variantMeta?.variantId,
              variantSku: matchedPV?.sku || variantMeta?.variantSku,
              variantOptions: matchedPV?.options || variantMeta?.variantOptions,
              variantImageUrl: matchedPV?.images?.[0] || variantMeta?.variantImageUrl || product.images[0],
              variantShadeHex: matchedPV?.shadeHex || variantMeta?.variantShadeHex,
            }),
          });
          setCart(updated);
          notify('Added to your bag!');
          return true;
        } catch (err) {
          notify(err instanceof Error ? err.message : 'Unable to add item.', 'error');
          return false;
        }
      }

      // Guest local cart (deduplicated by productId + variantId/variantLabel)
      const stored = readGuestCart();
      const resolvedLabel = matchedPV?.label || requestedLabel;
      const resolvedVariantId = matchedPV?.id || variantMeta?.variantId;
      const maxStock = matchedPV ? matchedPV.stockQuantity : product.stockQuantity;

      const existing = stored.items.find(
        (ci) =>
          ci.productId === product.id &&
          (resolvedVariantId ? ci.variantId === resolvedVariantId || ci.variantLabel === resolvedLabel : ci.variantLabel === resolvedLabel),
      );

      const qtyToAdd = Math.max(1, Math.min(20, Math.round(quantity)));
      const nextQty = (existing ? existing.quantity : 0) + qtyToAdd;
      if (nextQty > maxStock) {
        notify(`Only ${maxStock} left in stock for ${resolvedLabel}.`, 'error');
        return false;
      }

      const pricing = matchedPV
        ? { price: matchedPV.price, originalPrice: matchedPV.originalPrice }
        : getVariantPricing(product.price, product.originalPrice, product.variants, resolvedLabel);

      if (existing) {
        existing.quantity = nextQty;
        existing.unitPrice = pricing.price;
        existing.lineTotal = pricing.price * nextQty;
        existing.product = product;
        if (matchedPV) {
          existing.variantId = matchedPV.id;
          existing.variantSku = matchedPV.sku;
          existing.variantOptions = matchedPV.options;
          existing.variantImageUrl = matchedPV.images[0] || product.images[0];
          existing.variantShadeHex = matchedPV.shadeHex;
        }
      } else {
        stored.items.push({
          id: Date.now() + Math.floor(Math.random() * 10000),
          productId: product.id,
          variantId: resolvedVariantId,
          variantSku: matchedPV?.sku || variantMeta?.variantSku || product.sku,
          variantLabel: resolvedLabel,
          variantOptions: matchedPV?.options || variantMeta?.variantOptions,
          variantImageUrl: matchedPV?.images?.[0] || variantMeta?.variantImageUrl || product.images[0],
          variantShadeHex: matchedPV?.shadeHex || variantMeta?.variantShadeHex,
          quantity: qtyToAdd,
          unitPrice: pricing.price,
          lineTotal: pricing.price * qtyToAdd,
          product,
        });
      }

      writeGuestCart(stored);
      setCart(buildGuestCartSummary(stored, couponsRef.current));
      notify('Added to your bag!');
      return true;
    },
    [notify],
  );

  const updateCartItem = useCallback(
    async (itemId: number, quantity: number, variantLabel?: string, variantId?: string) => {
      if (userRef.current) {
        try {
          const updated = await apiRequest<CartSummary>(`/cart/items/${itemId}`, {
            method: 'PUT',
            body: JSON.stringify({ quantity, variantLabel, variantId }),
          });
          setCart(updated);
          if (quantity <= 0) notify('Removed item from bag.', 'info');
        } catch (err) {
          notify(err instanceof Error ? err.message : 'Unable to update bag.', 'error');
        }
        return;
      }

      const stored = readGuestCart();
      const idx = stored.items.findIndex((ci) => ci.id === itemId);
      if (idx === -1) return;

      if (quantity <= 0) {
        stored.items = stored.items.filter((ci) => ci.id !== itemId);
        writeGuestCart(stored);
        setCart(buildGuestCartSummary(stored, couponsRef.current));
        notify('Removed item from bag.', 'info');
        return;
      }

      const item = stored.items[idx];
      const product = item.product;
      const targetPV =
        (variantId && product.productVariants?.find((v) => v.id === variantId)) ||
        (variantLabel && product.productVariants?.find((v) => v.label === variantLabel)) ||
        (item.variantId && product.productVariants?.find((v) => v.id === item.variantId));

      const maxAvail = targetPV ? targetPV.stockQuantity : product.stockQuantity ?? 999;
      if (quantity > maxAvail) {
        notify(`Only ${maxAvail} units available.`, 'error');
        return;
      }

      item.quantity = Math.round(quantity);
      if (targetPV) {
        item.variantId = targetPV.id;
        item.variantSku = targetPV.sku;
        item.variantLabel = targetPV.label;
        item.variantOptions = targetPV.options;
        item.variantImageUrl = targetPV.images[0] || product.images[0];
        item.variantShadeHex = targetPV.shadeHex;
      } else if (variantLabel) {
        item.variantLabel = variantLabel;
      }

      const duplicate = stored.items.find(
        (ci) =>
          ci.id !== item.id &&
          ci.productId === item.productId &&
          (item.variantId ? ci.variantId === item.variantId || ci.variantLabel === item.variantLabel : ci.variantLabel === item.variantLabel),
      );
      if (duplicate) {
        duplicate.quantity = Math.min(maxAvail, duplicate.quantity + item.quantity);
        stored.items = stored.items.filter((ci) => ci.id !== item.id);
      }

      writeGuestCart(stored);
      setCart(buildGuestCartSummary(stored, couponsRef.current));
    },
    [notify],
  );

  const removeCartItem = useCallback(
    async (itemId: number) => {
      if (userRef.current) {
        try {
          const updated = await apiRequest<CartSummary>(`/cart/items/${itemId}`, {
            method: 'DELETE',
          });
          setCart(updated);
          notify('Removed item from bag.', 'info');
        } catch (err) {
          notify(err instanceof Error ? err.message : 'Unable to remove item.', 'error');
        }
        return;
      }

      const stored = readGuestCart();
      stored.items = stored.items.filter((ci) => ci.id !== itemId);
      writeGuestCart(stored);
      setCart(buildGuestCartSummary(stored, couponsRef.current));
      notify('Removed item from bag.', 'info');
    },
    [notify],
  );

  const applyCoupon = useCallback(
    async (code: string) => {
      if (userRef.current) {
        try {
          const updated = await apiRequest<CartSummary>('/cart/coupon', {
            method: 'POST',
            body: JSON.stringify({ code }),
          });
          setCart(updated);
          if (code.trim()) {
            notify(`Coupon ${code.trim().toUpperCase()} applied.`);
          } else {
            notify('Coupon removed.', 'info');
          }
          return true;
        } catch (err) {
          notify(err instanceof Error ? err.message : 'Invalid coupon.', 'error');
          return false;
        }
      }

      const clean = code.trim().toUpperCase();
      const stored = readGuestCart();
      if (!clean) {
        stored.couponCode = '';
        writeGuestCart(stored);
        setCart(buildGuestCartSummary(stored, couponsRef.current));
        notify('Coupon removed.', 'info');
        return true;
      }

      const baseSummary = buildGuestCartSummary({ ...stored, couponCode: '' }, couponsRef.current);
      const check = evaluateGuestCoupon(clean, baseSummary.subtotal, baseSummary.totalQuantity, baseSummary.items, couponsRef.current);
      if (check.error) {
        notify(check.error, 'error');
        return false;
      }
      stored.couponCode = clean;
      writeGuestCart(stored);
      setCart(buildGuestCartSummary(stored, couponsRef.current));
      notify(`Coupon ${clean} applied.`);
      return true;
    },
    [notify],
  );

  const buyNow = useCallback(
    async (
      product: Product,
      variantLabel?: string,
      variantMeta?: VariantSelectionMeta,
    ) => {
      const requestedLabel = variantMeta?.variantLabel || variantLabel || product.variants?.[0] || 'Standard';
      const resolvedVariantId = variantMeta?.variantId;
      const alreadyInCart = cartRef.current.items.some(
        (ci) =>
          ci.productId === product.id &&
          (resolvedVariantId ? ci.variantId === resolvedVariantId || ci.variantLabel === requestedLabel : ci.variantLabel === requestedLabel),
      );

      if (!alreadyInCart) {
        const added = await addToCart(product, requestedLabel, 1, variantMeta);
        if (!added) return;
      }
      navigate({ page: 'cart', checkout: true });
    },
    [addToCart, navigate],
  );

  const removeFromWishlist = useCallback(
    async (productId: number) => {
      if (userRef.current) {
        try {
          const res = await apiRequest<{ items?: WishlistEntry[] }>(`/wishlist/${productId}`, { method: 'DELETE' });
          if (Array.isArray(res.items)) {
            setWishlistItems(res.items);
          } else {
            setWishlistItems((prev) => prev.filter((w) => w.productId !== productId));
          }
          notify('Removed from your wishlist.', 'info');
        } catch (err) {
          notify(err instanceof Error ? err.message : 'Could not update wishlist.', 'error');
        }
        return;
      }

      const next = readGuestWishlist().filter((w) => w.productId !== productId);
      writeGuestWishlist(next);
      setWishlistItems(next);
      notify('Removed from your wishlist.', 'info');
    },
    [notify],
  );

  const toggleWishlist = useCallback(
    async (target: Product | number, variantMeta?: VariantSelectionMeta) => {
      const productId = typeof target === 'number' ? target : target.id;
      const isSaved = wishlistItems.some((w) => w.productId === productId);

      if (isSaved) {
        await removeFromWishlist(productId);
        return;
      }

      let productObj: Product | null = typeof target === 'number' ? null : target;
      if (!productObj) {
        try {
          const res = await apiRequest<{ product: Product }>(`/products/${productId}`);
          productObj = res.product;
        } catch {
          notify('Could not find product details.', 'error');
          return;
        }
      }

      const resolvedLabel = variantMeta?.variantLabel || productObj.variants?.[0] || 'Standard';
      const matchedPV =
        (variantMeta?.variantId && productObj.productVariants?.find((v) => v.id === variantMeta.variantId)) ||
        productObj.productVariants?.find((v) => v.label === resolvedLabel);

      const finalLabel = matchedPV?.label || resolvedLabel;
      const finalImage = matchedPV?.images?.[0] || variantMeta?.variantImageUrl || productObj.images[0];
      const finalShadeHex = matchedPV?.shadeHex || variantMeta?.variantShadeHex;
      const finalOptions = matchedPV?.options || variantMeta?.variantOptions;
      const finalPricing = matchedPV
        ? { price: matchedPV.price }
        : getVariantPricing(productObj.price, productObj.originalPrice, productObj.variants, finalLabel);

      if (userRef.current) {
        try {
          const res = await apiRequest<{ items?: WishlistEntry[] }>('/wishlist', {
            method: 'POST',
            body: JSON.stringify({
              productId,
              variantId: matchedPV?.id || variantMeta?.variantId,
              variantSku: matchedPV?.sku || variantMeta?.variantSku,
              variantLabel: finalLabel,
              variantOptions: finalOptions,
              variantImageUrl: finalImage,
              variantShadeHex: finalShadeHex,
            }),
          });
          if (Array.isArray(res.items)) {
            setWishlistItems(res.items);
          } else {
            await refreshWishlist();
          }
          notify('Added to your wishlist!');
        } catch (err) {
          notify(err instanceof Error ? err.message : 'Could not update wishlist.', 'error');
        }
        return;
      }

      // Guest wishlist in localStorage (deduplicated by productId)
      const current = readGuestWishlist();
      if (!current.some((w) => w.productId === productId)) {
        const entry: WishlistEntry = {
          id: Date.now() + Math.floor(Math.random() * 10000),
          productId,
          variantId: matchedPV?.id || variantMeta?.variantId,
          variantSku: matchedPV?.sku || variantMeta?.variantSku || productObj.sku,
          variantLabel: finalLabel,
          variantOptions: finalOptions,
          variantImageUrl: finalImage,
          variantShadeHex: finalShadeHex,
          unitPrice: finalPricing.price,
          createdAt: new Date().toISOString(),
          product: productObj,
        };
        const next = [entry, ...current];
        writeGuestWishlist(next);
        setWishlistItems(next);
      }
      notify('Added to your wishlist!');
    },
    [wishlistItems, removeFromWishlist, refreshWishlist, notify],
  );

  const openChatWithPrompt = useCallback((prompt: string) => {
    setChatSeedPrompt(prompt);
    setIsChatOpen(true);
  }, []);

  const clearChatSeedPrompt = useCallback(() => setChatSeedPrompt(''), []);

  return (
    <StoreContext.Provider
      value={{
        route,
        navigate,
        goBack,
        canGoBack: history.length > 0,
        user,
        authReady,
        setSession,
        logout,
        categories,
        brands,
        cart,
        refreshCart,
        addToCart,
        buyNow,
        updateCartItem,
        removeCartItem,
        applyCoupon,
        wishlistIds,
        wishlistItems,
        refreshWishlist,
        toggleWishlist,
        removeFromWishlist,
        activeLocation,
        deliveryServiceability,
        checkingDelivery,
        isLocationModalOpen,
        openLocationModal,
        closeLocationModal,
        selectDeliveryLocation,
        checkPinAvailability,
        savedAddresses,
        refreshAddresses,
        saveAddress,
        updateAddress,
        deleteAddress,
        setDefaultAddress,
        isChatOpen,
        setIsChatOpen,
        chatSeedPrompt,
        openChatWithPrompt,
        clearChatSeedPrompt,
        notify,
        toasts,
        dismissToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
