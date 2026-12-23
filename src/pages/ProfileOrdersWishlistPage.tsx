import React, { useEffect, useState } from 'react';
import { ArrowRight, Edit3, MapPin, ShoppingBag, Star, Trash2 } from 'lucide-react';
import { apiRequest, formatINR } from '../services/api';
import { resolveAssetUrl } from '../utils/assetUrl';
import { useStore } from '../context/StoreContext';
import { BackButton } from '../components/common/BackButton';
import type {
  Address,
  BeautyShelfItem,
  Coupon,
  FreebieRule,
  MembershipStatus,
  Order,
  Product,
  SavedDiscoveryBox,
  SavedTryOnLook,
  UserProfile,
  WardrobeItem,
  WardrobeOutfit,
} from '../types';

type DashboardTab =
  | 'profile'
  | 'orders'
  | 'wishlist'
  | 'wardrobe'
  | 'discovery'
  | 'rewards'
  | 'freebies'
  | 'looks'
  | 'shelf'
  | 'coupons'
  | 'reviews'
  | 'addresses';

export const ProfileOrdersWishlistPage: React.FC = () => {
  const {
    route,
    user,
    logout,
    navigate,
    addToCart,
    buyNow,
    wishlistItems: storeWishlistItems,
    removeFromWishlist,
    refreshWishlist,
    savedAddresses,
    saveAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    openLocationModal,
    notify,
  } = useStore();
  const initialTab: DashboardTab = route.page === 'profile' ? route.tab || 'profile' : 'profile';
  const [tab, setTab] = useState<DashboardTab>(initialTab);

  const [profile, setProfile] = useState<UserProfile>({
    userId: user?.id || 0,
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
  });
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [orders, setOrders] = useState<Order[]>([]);
  const [recommended, setRecommended] = useState<Product[]>([]);
  const [editingAddrId, setEditingAddrId] = useState<number | null>(null);
  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    recipientName: user?.fullName || '',
    phone: user?.phone || '',
    line1: '',
    area: '',
    city: '',
    state: '',
    postalCode: '',
    isDefault: false,
  });

  // Extended customer hub data
  const [wardrobeItems, setWardrobeItems] = useState<WardrobeItem[]>([]);
  const [wardrobeOutfits, setWardrobeOutfits] = useState<WardrobeOutfit[]>([]);
  const [savedBoxes, setSavedBoxes] = useState<SavedDiscoveryBox[]>([]);
  const [membership, setMembership] = useState<MembershipStatus | null>(null);
  const [freebies, setFreebies] = useState<FreebieRule[]>([]);
  const [savedLooks, setSavedLooks] = useState<SavedTryOnLook[]>([]);
  const [shelfItems, setShelfItems] = useState<BeautyShelfItem[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const loadAll = async () => {
    if (!user) return;
    const [pRes, oRes, , rRes] = await Promise.all([
      apiRequest<{ profile: UserProfile; addresses: Address[] }>('/profile'),
      apiRequest<{ orders: Order[] }>('/orders'),
      refreshWishlist(),
      apiRequest<{ recommendations: Product[] }>('/recommendations'),
    ]);
    setProfile(pRes.profile);
    setOrders(oRes.orders);
    setRecommended(rRes.recommendations);

    // Non-blocking secondary hub summaries
    apiRequest<{ items: WardrobeItem[]; outfits: WardrobeOutfit[] }>('/wardrobe')
      .then((res) => {
        setWardrobeItems(res.items);
        setWardrobeOutfits(res.outfits);
      })
      .catch(() => {});
    apiRequest<{ myBoxes: SavedDiscoveryBox[] }>('/discovery')
      .then((res) => setSavedBoxes(res.myBoxes || []))
      .catch(() => {});
    apiRequest<{ current: MembershipStatus | null }>('/membership')
      .then((res) => setMembership(res.current))
      .catch(() => {});
    apiRequest<{ rules: FreebieRule[] }>('/freebies')
      .then((res) => setFreebies(res.rules || []))
      .catch(() => {});
    apiRequest<{ looks: SavedTryOnLook[] }>('/tryon/looks')
      .then((res) => setSavedLooks(res.looks || []))
      .catch(() => {});
    apiRequest<{ shelf: BeautyShelfItem[] }>('/hub/personal')
      .then((res) => setShelfItems(res.shelf || []))
      .catch(() => {});
    apiRequest<{ rewards: Coupon[] }>('/membership/rewards')
      .then((res) => setCoupons(res.rewards || []))
      .catch(() => {});
  };

  useEffect(() => {
    if (user) loadAll().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-[680px] mx-auto px-4 py-12 space-y-6">
        <BackButton label="Back" currentPageLabel="Your Account" />
        <div className="py-10 text-center space-y-4">
          <h1 className="font-serif text-4xl font-semibold text-[#231C1E]">Your Account</h1>
          <p className="text-sm text-[#5C5053]">Sign in to manage your beauty profile, orders, wishlist and addresses.</p>
          <button type="button" onClick={() => navigate({ page: 'auth', mode: 'login' })} className="px-6 py-3 bg-[#6B243B] text-white text-sm font-medium">
            Sign In
          </button>
        </div>
      </div>
    );
  }

  const toggleChip = (field: 'skinConcerns' | 'hairConcerns' | 'preferredMakeupStyles' | 'productPreferences', val: string) => {
    setProfile((prev) => {
      const list = prev[field] || [];
      return {
        ...prev,
        [field]: list.includes(val) ? list.filter((x) => x !== val) : [...list, val],
      };
    });
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/profile', {
        method: 'PUT',
        body: JSON.stringify({ ...profile, fullName }),
      });
      notify('Beauty profile saved. Recommendations updated.');
      await loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save profile.', 'error');
    }
  };

  const clearPreferences = async () => {
    await apiRequest('/profile/preferences', { method: 'DELETE' });
    notify('Beauty preferences cleared.', 'info');
    await loadAll();
  };

  const handleReturn = async (orderId: number) => {
    try {
      await apiRequest(`/orders/${orderId}/return`, {
        method: 'POST',
        body: JSON.stringify({ reason: 'Customer requested cancellation/return' }),
      });
      notify('Order updated and membership spend recalculated.', 'info');
      await loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Cannot update order.', 'error');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const saved = editingAddrId
      ? await updateAddress(editingAddrId, newAddr)
      : await saveAddress(newAddr);
    if (saved) {
      notify(editingAddrId ? 'Address updated.' : 'Address saved.');
      setEditingAddrId(null);
      setNewAddr({
        label: 'Home',
        recipientName: user.fullName,
        phone: user.phone || '',
        line1: '',
        area: '',
        city: '',
        state: '',
        postalCode: '',
        isDefault: false,
      });
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <BackButton label="Back" currentPageLabel="My Account" />
      <div className="pb-6 border-b border-[#E8E1DC] flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#B78478]">Signed in as {user.email}</p>
          <h1 className="font-serif text-4xl font-semibold text-[#231C1E] mt-1">{user.fullName}</h1>
        </div>
        <div className="flex items-center gap-3">
          {user.role === 'ADMIN' && (
            <button type="button" onClick={() => navigate({ page: 'admin' })} className="px-4 py-2 bg-[#231C1E] text-white text-xs font-medium">
              Open Admin Console
            </button>
          )}
          <button type="button" onClick={logout} className="px-4 py-2 border border-[#E8E1DC] text-xs font-medium text-[#5C5053] hover:text-[#6B243B]">
            Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 border-b border-[#E8E1DC]">
        {(
          [
            { id: 'profile', label: 'Profile' },
            { id: 'orders', label: `Orders (${orders.length})` },
            { id: 'wishlist', label: `Wishlist (${storeWishlistItems.length})` },
            { id: 'wardrobe', label: `Wardrobe (${wardrobeItems.length})` },
            { id: 'discovery', label: `Discovery Boxes (${savedBoxes.length})` },
            { id: 'rewards', label: 'Rewards' },
            { id: 'freebies', label: 'Freebies' },
            { id: 'looks', label: `Saved Looks (${savedLooks.length})` },
            { id: 'shelf', label: `Beauty Shelf (${shelfItems.length})` },
            { id: 'coupons', label: `Coupons (${coupons.length})` },
            { id: 'reviews', label: 'Reviews' },
            { id: 'addresses', label: 'Addresses' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3 py-2.5 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              tab === t.id ? 'border-[#6B243B] text-[#6B243B]' : 'border-transparent text-[#5C5053] hover:text-[#231C1E]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={saveProfile} className="lg:col-span-7 bg-white border border-[#E8E1DC] p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold text-[#231C1E]">Personalized Beauty Profile</h2>
              <button type="button" onClick={clearPreferences} className="text-xs text-[#8A7D80] hover:text-[#6B243B]">Clear Preferences</button>
            </div>
            <p className="text-xs text-[#5C5053]">All preferences are optional. We use them purely to refine recommendations and HerSpace AI advice.</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#231C1E] mb-1">Full Name</label>
                <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3 py-2 border border-[#E8E1DC] text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#231C1E] mb-1">Monthly Beauty Budget (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={profile.shoppingBudget || ''}
                  onChange={(e) => setProfile({ ...profile, shoppingBudget: e.target.value ? Number(e.target.value) : undefined })}
                  placeholder="e.g. 1500"
                  className="w-full px-3 py-2 border border-[#E8E1DC] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#231C1E] mb-1">Skin Type</label>
                <select value={profile.skinType || ''} onChange={(e) => setProfile({ ...profile, skinType: e.target.value })} className="w-full px-3 py-2 border border-[#E8E1DC] text-sm bg-white">
                  <option value="">Not specified</option>
                  {['oily', 'dry', 'combination', 'sensitive', 'normal', 'acne-prone'].map((s) => (
                    <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#231C1E] mb-1">Hair Type</label>
                <select value={profile.hairType || ''} onChange={(e) => setProfile({ ...profile, hairType: e.target.value })} className="w-full px-3 py-2 border border-[#E8E1DC] text-sm bg-white">
                  <option value="">Not specified</option>
                  {['frizzy', 'dry', 'wavy', 'curly', 'fine', 'oily-scalp'].map((h) => (
                    <option key={h} value={h}>{h.charAt(0).toUpperCase() + h.slice(1)}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-[#231C1E]">Skin Concerns</p>
              <div className="flex flex-wrap gap-2">
                {['dullness', 'oil control', 'dryness', 'acne marks', 'sensitivity', 'pores'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleChip('skinConcerns', c)}
                    className={`px-3 py-1.5 text-xs border transition-colors ${
                      profile.skinConcerns.includes(c) ? 'bg-[#6B243B] border-[#6B243B] text-white' : 'border-[#E8E1DC] bg-white text-[#5C5053]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-[#231C1E]">Preferred Makeup Style</p>
              <div className="flex flex-wrap gap-2">
                {['minimal everyday', 'soft glam', 'wedding ready', 'bold lip'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => toggleChip('preferredMakeupStyles', m)}
                    className={`px-3 py-1.5 text-xs border transition-colors ${
                      profile.preferredMakeupStyles.includes(m) ? 'bg-[#6B243B] border-[#6B243B] text-white' : 'border-[#E8E1DC] bg-white text-[#5C5053]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" className="px-6 py-3 bg-[#6B243B] text-white text-sm font-medium hover:bg-[#541B2D]">
              Save Preferences
            </button>
          </form>

          <aside className="lg:col-span-5 space-y-4">
            <h3 className="font-serif text-2xl font-semibold text-[#231C1E]">Matched For You</h3>
            {recommended.slice(0, 4).map((p) => (
              <div key={p.id} className="bg-white border border-[#E8E1DC] p-3 flex items-center gap-3">
                <img src={resolveAssetUrl(p.images[0])} alt={p.name} referrerPolicy="no-referrer" className="w-16 h-16 object-cover bg-[#F4F0ED] shrink-0" />
                <div className="min-w-0 flex-1">
                  <button type="button" onClick={() => navigate({ page: 'product', id: p.slug })} className="text-sm font-semibold text-[#231C1E] hover:text-[#6B243B] text-left truncate block w-full">{p.name}</button>
                  <p className="text-xs text-[#6B243B]">{p.matchReason}</p>
                  <p className="text-xs text-[#5C5053] tabular-nums">{formatINR(p.price)}</p>
                </div>
                <button type="button" onClick={() => addToCart(p)} className="p-2 bg-[#6B243B] text-white shrink-0" aria-label={`Add ${p.name}`}>
                  <ShoppingBag className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </aside>
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <p className="py-12 text-center bg-white border border-[#E8E1DC] text-sm text-[#5C5053]">No orders placed yet.</p>
          ) : (
            orders.map((order) => (
              <div key={order.id} className="bg-white border border-[#E8E1DC] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E8E1DC]">
                  <div>
                    <p className="font-mono text-sm font-semibold text-[#231C1E]">{order.orderNumber}</p>
                    <p className="text-xs text-[#5C5053]">{new Date(order.createdAt).toLocaleDateString('en-IN')} · {order.paymentMethod} · {order.paymentStatus}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-medium text-[#6B243B]">Status: {order.orderStatus}</span>
                    <span className="text-sm font-semibold tabular-nums">{formatINR(order.totalAmount)}</span>
                  </div>
                </div>
                <div className="space-y-2 text-xs text-[#5C5053]">
                  {order.items.map((it, idx) => (
                    <div key={`${it.productId}-${idx}`} className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 min-w-0">
                        {it.variantShadeHex && (
                          <span
                            className="w-3 h-3 rounded-full border border-[#231C1E]/20 shrink-0"
                            style={{ backgroundColor: it.variantShadeHex }}
                          />
                        )}
                        <span className="truncate">
                          {it.productName} ({it.variantLabel}) × {it.quantity}
                          {it.variantSku ? <span className="ml-2 font-mono text-[10px] text-[#8A7D80]">{it.variantSku}</span> : null}
                        </span>
                      </span>
                      <span className="tabular-nums text-[#231C1E] shrink-0">{formatINR(it.lineTotal)}</span>
                    </div>
                  ))}
                </div>
                {['PLACED', 'CONFIRMED', 'DELIVERED'].includes(order.orderStatus) && (
                  <button type="button" onClick={() => handleReturn(order.id)} className="text-xs text-[#6B243B] hover:underline">
                    {order.orderStatus === 'DELIVERED' ? 'Request Return' : 'Cancel Order'}
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'wishlist' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#231C1E]">Wishlist</h2>
              <p className="text-xs text-[#5C5053]">All the things you love, saved in one place.</p>
            </div>
            <button
              type="button"
              onClick={() => navigate({ page: 'wishlist' })}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#E8E1DC] bg-white text-[#231C1E] text-xs font-medium hover:border-[#6B243B] hover:text-[#6B243B]"
            >
              <span>Open Full Wishlist</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {storeWishlistItems.length === 0 ? (
            <p className="py-12 text-center bg-white border border-[#E8E1DC] text-sm text-[#5C5053]">Your wishlist is empty.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {storeWishlistItems.map((w) => {
                const displayVariant = w.variantLabel || w.product.variants?.[0] || 'Standard';
                const displayPrice = typeof w.unitPrice === 'number' ? w.unitPrice : w.product.price;
                const displayImg = w.variantImageUrl || w.product.images[0];
                const meta = {
                  variantId: w.variantId,
                  variantSku: w.variantSku,
                  variantLabel: w.variantLabel,
                  variantOptions: w.variantOptions,
                  variantImageUrl: w.variantImageUrl,
                  variantShadeHex: w.variantShadeHex,
                };
                return (
                  <div key={w.id} className="bg-white border border-[#E8E1DC] rounded-2xl overflow-hidden flex flex-col">
                    <img src={resolveAssetUrl(displayImg)} alt={w.product.name} referrerPolicy="no-referrer" className="aspect-[4/3] w-full object-cover bg-[#F4F0ED]" />
                    <div className="p-4 flex-1 flex flex-col gap-3">
                      <div>
                        <p className="text-xs text-[#5C5053]">{w.product.brandName}</p>
                        <button type="button" onClick={() => navigate({ page: 'product', id: w.product.slug })} className="font-serif text-lg font-semibold text-[#231C1E] text-left hover:text-[#6B243B]">
                          {w.product.name}
                        </button>
                        <div className="inline-flex items-center gap-1.5 mt-1.5 px-2.5 py-0.5 rounded-md bg-[#FCFBF9] border border-[#E8E1DC] text-[11px] text-[#5C5053]">
                          {w.variantShadeHex && (
                            <span className="w-2.5 h-2.5 rounded-full border border-[#231C1E]/20" style={{ backgroundColor: w.variantShadeHex }} />
                          )}
                          <span>{displayVariant}</span>
                        </div>
                        <p className="text-sm font-semibold tabular-nums mt-2">{formatINR(displayPrice)}</p>
                      </div>
                      <div className="mt-auto flex gap-2">
                        <button
                          type="button"
                          onClick={() => addToCart(w.product, displayVariant, 1, meta)}
                          className="flex-1 py-2 rounded-full bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D]"
                        >
                          Add to Cart
                        </button>
                        <button
                          type="button"
                          onClick={() => buyNow(w.product, displayVariant, meta)}
                          className="flex-1 py-2 rounded-full border border-[#E8E1DC] bg-white text-[#231C1E] text-xs font-medium hover:border-[#6B243B]"
                        >
                          Buy Now
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromWishlist(w.productId)}
                          className="p-2 rounded-full border border-[#E8E1DC] text-[#5C5053] hover:text-[#6B243B]"
                          aria-label="Remove from wishlist"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'addresses' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 space-y-3">
            <div className="flex items-center justify-between gap-2 pb-1">
              <h2 className="font-serif text-xl font-semibold text-[#231C1E]">Saved Delivery Addresses</h2>
              <button
                type="button"
                onClick={openLocationModal}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B243B] hover:underline"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Detect / Search Location</span>
              </button>
            </div>
            {savedAddresses.length === 0 ? (
              <p className="bg-white border border-[#E8E1DC] p-6 text-sm text-[#5C5053]">No saved addresses yet.</p>
            ) : (
              savedAddresses.map((a) => (
                <div
                  key={a.id}
                  className={`bg-white border p-4 flex justify-between gap-4 rounded-xl ${
                    a.isDefault ? 'border-[#6B243B] bg-[#FDF5F7]/40' : 'border-[#E8E1DC]'
                  }`}
                >
                  <div className="text-xs text-[#5C5053] space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-[#231C1E]">{a.label} — {a.recipientName}</p>
                      {a.isDefault && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#6B243B] text-white text-[10px]">
                          <Star className="w-2.5 h-2.5" fill="currentColor" />
                          Default
                        </span>
                      )}
                    </div>
                    <p>
                      {[a.line1, a.area || a.line2, a.city, a.state].filter(Boolean).join(', ')} -{' '}
                      <span className="font-mono text-[#231C1E]">{a.postalCode}</span>
                    </p>
                    <p>{a.phone}</p>
                  </div>
                  <div className="flex items-start gap-1 shrink-0">
                    {!a.isDefault && (
                      <button
                        type="button"
                        onClick={() => setDefaultAddress(a.id)}
                        className="px-2.5 py-1 rounded-full border border-[#E8E1DC] text-[11px] text-[#5C5053] hover:border-[#6B243B] hover:text-[#6B243B]"
                      >
                        Set Default
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAddrId(a.id);
                        setNewAddr({
                          label: a.label,
                          recipientName: a.recipientName,
                          phone: a.phone,
                          line1: a.line1,
                          area: a.area || '',
                          city: a.city,
                          state: a.state,
                          postalCode: a.postalCode,
                          isDefault: a.isDefault,
                        });
                      }}
                      aria-label="Edit address"
                      className="p-1.5 text-[#5C5053] hover:text-[#6B243B]"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteAddress(a.id)}
                      aria-label="Delete address"
                      className="p-1.5 text-[#8A7D80] hover:text-[#6B243B]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
          <form onSubmit={handleAddAddress} className="lg:col-span-6 bg-white border border-[#E8E1DC] rounded-xl p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-semibold text-[#231C1E]">
                {editingAddrId ? 'Edit Address' : 'Add New Address'}
              </h3>
              {editingAddrId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingAddrId(null);
                    setNewAddr({
                      label: 'Home',
                      recipientName: user.fullName,
                      phone: user.phone || '',
                      line1: '',
                      area: '',
                      city: '',
                      state: '',
                      postalCode: '',
                      isDefault: false,
                    });
                  }}
                  className="text-xs text-[#6B243B] hover:underline"
                >
                  Cancel Edit
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2 flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-[#5C5053] mr-1">Address Type:</span>
                {(['Home', 'Work', 'Other'] as const).map((type) => {
                  const isOther = type === 'Other';
                  const selected = isOther
                    ? newAddr.label !== 'Home' && newAddr.label !== 'Work'
                    : newAddr.label === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setNewAddr({ ...newAddr, label: type })}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                        selected
                          ? 'border-[#6B243B] bg-[#6B243B] text-white'
                          : 'border-[#E8E1DC] bg-[#FCFBF9] text-[#231C1E] hover:border-[#6B243B]'
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
                {newAddr.label !== 'Home' && newAddr.label !== 'Work' && (
                  <input
                    type="text"
                    placeholder="Custom label (optional)"
                    value={newAddr.label === 'Other' ? '' : newAddr.label}
                    onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value || 'Other' })}
                    className="flex-1 min-w-[150px] px-3 py-1.5 border border-[#E8E1DC] text-xs"
                  />
                )}
              </div>
              <input type="text" required placeholder="Recipient name" value={newAddr.recipientName} onChange={(e) => setNewAddr({ ...newAddr, recipientName: e.target.value })} className="px-3 py-2 border border-[#E8E1DC] text-sm" />
              <input type="tel" required placeholder="Phone" value={newAddr.phone} onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })} className="px-3 py-2 border border-[#E8E1DC] text-sm" />
              <input type="text" required placeholder="Street address" value={newAddr.line1} onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })} className="sm:col-span-2 px-3 py-2 border border-[#E8E1DC] text-sm" />
              <input type="text" placeholder="Area / locality" value={newAddr.area} onChange={(e) => setNewAddr({ ...newAddr, area: e.target.value })} className="px-3 py-2 border border-[#E8E1DC] text-sm" />
              <input type="text" required placeholder="PIN code" value={newAddr.postalCode} onChange={(e) => setNewAddr({ ...newAddr, postalCode: e.target.value })} className="px-3 py-2 border border-[#E8E1DC] text-sm font-mono" />
              <input type="text" required placeholder="City" value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} className="px-3 py-2 border border-[#E8E1DC] text-sm" />
              <input type="text" required placeholder="State" value={newAddr.state} onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })} className="px-3 py-2 border border-[#E8E1DC] text-sm" />
              <label className="sm:col-span-2 inline-flex items-center gap-2 text-xs text-[#5C5053] cursor-pointer">
                <input
                  type="checkbox"
                  checked={newAddr.isDefault}
                  onChange={(e) => setNewAddr({ ...newAddr, isDefault: e.target.checked })}
                  className="accent-[#6B243B]"
                />
                <span>Set as default delivery address</span>
              </label>
            </div>
            <button type="submit" className="px-5 py-2.5 bg-[#6B243B] text-white text-xs font-medium">
              {editingAddrId ? 'Update Address' : 'Save Address'}
            </button>
          </form>
        </div>
      )}
      {tab === 'wardrobe' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#231C1E]">My Digital Wardrobe</h2>
              <p className="text-xs text-[#5C5053]">{wardrobeItems.length} closet items · {wardrobeOutfits.length} saved outfits</p>
            </div>
            <button type="button" onClick={() => navigate({ page: 'wardrobe' })} className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#6B243B] text-white text-xs font-medium">
              <span>Open Full Wardrobe</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {wardrobeItems.length === 0 ? (
            <p className="py-10 text-center bg-white border border-[#E8E1DC] text-sm text-[#5C5053]">No closet pieces added yet. Upload tops, sarees, heels or bags in your Digital Wardrobe.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {wardrobeItems.slice(0, 8).map((item) => (
                <div key={item.id} className="bg-white border border-[#E8E1DC] p-3 space-y-2">
                  {item.imageDataUrl && <img src={item.imageDataUrl} alt={item.name} className="w-full aspect-square object-cover bg-[#F4F0ED]" />}
                  <p className="text-sm font-medium text-[#231C1E] truncate">{item.name}</p>
                  <p className="text-[11px] text-[#5C5053]">{item.category} · {item.color}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'discovery' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-semibold text-[#231C1E]">My Discovery Boxes</h2>
            <button type="button" onClick={() => navigate({ page: 'discovery' })} className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#6B243B] text-white text-xs font-medium">
              <span>Curate a New Box</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {savedBoxes.length === 0 ? (
            <p className="py-10 text-center bg-white border border-[#E8E1DC] text-sm text-[#5C5053]">You have not saved a Discovery Box yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedBoxes.map((box) => (
                <div key={box.id} className="bg-white border border-[#E8E1DC] p-5 space-y-2">
                  <div className="flex justify-between text-xs text-[#6B243B]">
                    <span>{box.status}</span>
                    <span className="tabular-nums">{formatINR(box.boxPrice)}</span>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-[#231C1E]">{box.kitName}</h3>
                  <p className="text-xs text-[#5C5053]">{box.sampleIds.length} samples · {box.totalPoints} trial pts · Freebie: {box.freebieName}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'rewards' && (
        <div className="bg-white border border-[#E8E1DC] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs text-[#B78478]">Current Membership</p>
              <h2 className="font-serif text-3xl font-semibold text-[#231C1E]">{membership?.displayName || 'Glow Member'}</h2>
            </div>
            <button type="button" onClick={() => navigate({ page: 'membership' })} className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#6B243B] text-white text-xs font-medium">
              <span>Manage Points &amp; Redeem</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-sm text-[#5C5053] tabular-nums">
            Points balance: <strong className="text-[#231C1E]">{Math.max(0, (membership?.transactions || []).reduce((s, t) => s + Number(t.amount || 0), 0)).toLocaleString('en-IN')} pts</strong> · Eligible spend: <strong className="text-[#231C1E]">{formatINR(membership?.eligibleSpend || 0)}</strong>
          </p>
          {(membership?.transactions || []).slice(0, 6).map((t) => (
            <div key={t.id} className="flex justify-between text-xs border-t border-[#E8E1DC] pt-2.5">
              <span className="text-[#5C5053]">{t.description}</span>
              <span className="font-semibold text-[#6B243B] tabular-nums">{t.amount >= 0 ? `+${t.amount}` : t.amount} pts</span>
            </div>
          ))}
        </div>
      )}

      {tab === 'freebies' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-semibold text-[#231C1E]">Eligible Freebies &amp; Milestones</h2>
            <button type="button" onClick={() => navigate({ page: 'freebies' })} className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#6B243B] text-white text-xs font-medium">
              <span>Open Freebie Studio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {freebies.map((f) => (
              <div key={f.id} className="bg-white border border-[#E8E1DC] p-4 space-y-1.5">
                <div className="flex justify-between text-[11px]">
                  <span className={f.eligible ? 'text-[#2C6B4E] font-semibold' : 'text-[#8A7D80]'}>
                    {f.eligible ? 'Eligible now' : `Spend ${formatINR(f.remaining || 0)} more`}
                  </span>
                  <span className="text-[#8A7D80]">{f.isConfiguredByAdmin ? 'Active rule' : 'Demo preview'}</span>
                </div>
                <p className="font-serif text-lg font-semibold text-[#231C1E]">{f.title}</p>
                <p className="text-xs text-[#5C5053]">{f.giftDescription}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'looks' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-semibold text-[#231C1E]">Saved Virtual Try-On Looks</h2>
            <button type="button" onClick={() => navigate({ page: 'tryon' })} className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#6B243B] text-white text-xs font-medium">
              <span>Open Try-On Studio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {savedLooks.length === 0 ? (
            <p className="py-10 text-center bg-white border border-[#E8E1DC] text-sm text-[#5C5053]">No saved looks yet. Try shades, jewellery or sunglasses in the Virtual Try-On Studio.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {savedLooks.map((l) => (
                <div key={l.id} className="bg-white border border-[#E8E1DC] p-3 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full border border-[#E8E1DC]" style={{ backgroundColor: l.shadeHex }} />
                    <span className="text-xs font-semibold text-[#231C1E] truncate">{l.shadeName}</span>
                  </div>
                  <p className="text-xs text-[#5C5053] truncate">{l.itemName} · {l.category}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'shelf' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-semibold text-[#231C1E]">My Beauty Shelf</h2>
            <button type="button" onClick={() => navigate({ page: 'hub', tab: 'shelf' })} className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#6B243B] text-white text-xs font-medium">
              <span>Manage Beauty Shelf</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {shelfItems.length === 0 ? (
            <p className="py-10 text-center bg-white border border-[#E8E1DC] text-sm text-[#5C5053]">Track opened skincare, favourites, and empties inside your Beauty Shelf.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {shelfItems.map((s) => (
                <div key={s.id} className="bg-white border border-[#E8E1DC] p-4 space-y-1">
                  <p className="text-[11px] text-[#6B243B] font-medium">{s.status.replace('_', ' ')}</p>
                  <p className="font-serif text-lg font-semibold text-[#231C1E]">{s.name}</p>
                  <p className="text-xs text-[#5C5053]">{s.brandName} · {s.category}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'coupons' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-semibold text-[#231C1E]">Available Coupons</h2>
            <button type="button" onClick={() => navigate({ page: 'offers' })} className="text-xs text-[#6B243B] hover:underline">
              Open Deal Vault →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {coupons.map((c) => (
              <div key={c.id} className="bg-white border border-[#E8E1DC] p-5 space-y-1.5">
                <p className="font-mono text-sm font-semibold text-[#6B243B]">{c.code}</p>
                <p className="text-sm font-semibold text-[#231C1E]">{c.title}</p>
                <p className="text-xs text-[#5C5053]">{c.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'reviews' && (
        <div className="bg-white border border-[#E8E1DC] p-6 space-y-3">
          <h2 className="font-serif text-2xl font-semibold text-[#231C1E]">Reviews &amp; Trial Notes</h2>
          <p className="text-sm text-[#5C5053]">
            Review Discovery Box trial samples to earn +20 bonus points per note, or share verified reflections on product pages.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button type="button" onClick={() => navigate({ page: 'discovery' })} className="px-4 py-2 bg-[#6B243B] text-white text-xs font-medium">
              Review Discovery Samples
            </button>
            <button type="button" onClick={() => navigate({ page: 'catalog', category: 'all' })} className="px-4 py-2 border border-[#E8E1DC] text-xs font-medium text-[#231C1E]">
              Browse Products
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
