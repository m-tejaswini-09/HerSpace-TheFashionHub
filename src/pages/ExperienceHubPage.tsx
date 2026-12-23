import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Check,
  Gift,
  Heart,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { apiRequest, formatINR } from '../services/api';
import { useStore } from '../context/StoreContext';
import { BackButton } from '../components/common/BackButton';
import type {
  BeautyCalendarEntry,
  BeautyShelfItem,
  Product,
  WishlistCollection,
} from '../types';

type HubTab = 'style-match' | 'occasions' | 'calendar' | 'collections' | 'shelf' | 'gifts';

const OCCASIONS = ['Birthday', 'Wedding', 'College', 'Office', 'Vacation', 'Festival'];
const STYLE_MOODS = ['Champagne Ivory', 'Burgundy Evening', 'Soft Pastel Blush', 'Minimal Everyday'];

export const ExperienceHubPage: React.FC = () => {
  const { route, user, navigate, notify, addToCart, openChatWithPrompt } = useStore();
  const initialTab = route.page === 'hub' && route.tab ? route.tab : 'style-match';
  const [tab, setTab] = useState<HubTab>(initialTab);

  // Catalog picks
  const [matchMood, setMatchMood] = useState(STYLE_MOODS[0]);
  const [occasion, setOccasion] = useState(OCCASIONS[0]);
  const [catalogPicks, setCatalogPicks] = useState<Product[]>([]);

  // Gift finder
  const [giftRecipient, setGiftRecipient] = useState('Best Friend');
  const [giftOccasion, setGiftOccasion] = useState('Birthday');
  const [giftBudget, setGiftBudget] = useState(2000);
  const [giftResults, setGiftResults] = useState<Product[]>([]);

  // Personal Hub data
  const [calendar, setCalendar] = useState<BeautyCalendarEntry[]>([]);
  const [collections, setCollections] = useState<WishlistCollection[]>([]);
  const [shelf, setShelf] = useState<BeautyShelfItem[]>([]);

  const [calForm, setCalForm] = useState({ title: '', routineType: 'AM Skincare', productName: '', notes: '' });
  const [colForm, setColForm] = useState({ name: '', occasion: 'Wedding' });
  const [shelfForm, setShelfForm] = useState({ name: '', brandName: '', category: 'Skincare', status: 'IN_USE', notes: '' });

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const loadPersonal = async () => {
    if (!user) return;
    const res = await apiRequest<{
      calendar: BeautyCalendarEntry[];
      collections: WishlistCollection[];
      shelf: BeautyShelfItem[];
    }>('/hub/personal');
    setCalendar(res.calendar);
    setCollections(res.collections);
    setShelf(res.shelf);
  };

  useEffect(() => {
    loadPersonal().catch(() => {});
    apiRequest<{ products: Product[] }>('/products?sort=rating')
      .then((r) => setCatalogPicks((r.products || []).slice(0, 24)))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  useEffect(() => {
    apiRequest<{ products: Product[] }>(`/products?maxPrice=${giftBudget}&sort=rating`)
      .then((r) => setGiftResults((r.products || []).slice(0, 6)))
      .catch(() => {});
  }, [giftBudget, giftOccasion, giftRecipient]);

  const findDeptPick = (slug: string, idx = 0) =>
    catalogPicks.filter((p) => p.categorySlug === slug)[idx] || catalogPicks[idx];

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      <BackButton label="Back" currentPageLabel="HerSpace World Hub" />

      <header className="pb-6 border-b border-[#E8E1DC] space-y-2">
        <p className="text-xs font-medium tracking-[0.16em] text-[#B78478]">Curated Experiences</p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#231C1E]">
          Style, Occasion &amp; Beauty Hub
        </h1>
        <p className="text-sm text-[#5C5053] max-w-2xl">
          Match complete outfits, plan every occasion, track your skincare calendar, organize wishlists, manage your beauty shelf, and discover thoughtful gifts.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'style-match', label: 'Style Match' },
          { id: 'occasions', label: 'Occasion Planner' },
          { id: 'calendar', label: 'Beauty Calendar' },
          { id: 'collections', label: 'Wishlist Collections' },
          { id: 'shelf', label: 'My Beauty Shelf' },
          { id: 'gifts', label: 'Gift Finder' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as HubTab)}
            className={`px-4 py-2 rounded-full text-xs font-medium border transition-colors ${
              tab === t.id
                ? 'bg-[#6B243B] border-[#6B243B] text-white'
                : 'bg-white border-[#E8E1DC] text-[#5C5053] hover:text-[#231C1E]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* A. STYLE MATCH */}
      {tab === 'style-match' && (
        <section className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {STYLE_MOODS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMatchMood(m)}
                className={`px-4 py-2 rounded-full text-xs border ${
                  matchMood === m ? 'bg-[#231C1E] border-[#231C1E] text-white' : 'bg-white border-[#E8E1DC] text-[#5C5053]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {['fashion', 'makeup', 'personal-care', 'skincare'].map((slug, idx) => {
              const item = findDeptPick(slug, STYLE_MOODS.indexOf(matchMood) + idx);
              if (!item) return null;
              return (
                <article key={`${slug}-${item.id}`} className="bg-white border border-[#E8E1DC] rounded-2xl p-5 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-[#B78478]">
                      {idx === 0 ? 'Hero Outfit / Bag' : idx === 1 ? 'Matching Makeup' : idx === 2 ? 'Finishing Scent' : 'Skin Prep'}
                    </p>
                    <p className="text-xs text-[#5C5053] mt-1">{item.brandName}</p>
                    <h3 className="font-serif text-xl font-semibold text-[#231C1E] mt-0.5">{item.name}</h3>
                    <p className="text-sm font-semibold text-[#231C1E] mt-2 tabular-nums">{formatINR(item.price)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addToCart(item, item.variants?.[0])}
                    className="inline-flex items-center justify-center gap-1.5 py-2 rounded-full bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D]"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Add to Cart</span>
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* B. OCCASION PLANNER */}
      {tab === 'occasions' && (
        <section className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {OCCASIONS.map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => setOccasion(o)}
                className={`px-4 py-2 rounded-full text-xs border ${
                  occasion === o ? 'bg-[#231C1E] border-[#231C1E] text-white' : 'bg-white border-[#E8E1DC] text-[#5C5053]'
                }`}
              >
                {o}
              </button>
            ))}
          </div>
          <div className="bg-[#F4F0ED] border border-[#E8E1DC] rounded-3xl p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs text-[#6B243B] font-medium">Complete Look Blueprint</p>
              <h2 className="font-serif text-3xl font-semibold text-[#231C1E] mt-1">{occasion} Styling Edit</h2>
              <p className="text-sm text-[#5C5053] mt-1">
                Ask HerSpace Muse to curate dress silhouettes, jewellery, handbag, footwear, fragrance &amp; makeup tailored for {occasion.toLowerCase()}.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                openChatWithPrompt(`Plan a complete ${occasion} look with outfit, jewellery, handbag, footwear, makeup, and perfume within ₹3,500.`)
              }
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D] whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              <span>Plan With Muse</span>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {catalogPicks.slice(OCCASIONS.indexOf(occasion), OCCASIONS.indexOf(occasion) + 6).map((p) => (
              <div key={p.id} className="bg-white border border-[#E8E1DC] rounded-2xl p-5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] text-[#8A7D80] truncate">{p.brandName} · {p.subcategory}</p>
                  <h3 className="font-serif text-lg font-semibold text-[#231C1E] truncate">{p.name}</h3>
                  <p className="text-xs font-semibold text-[#231C1E] tabular-nums">{formatINR(p.price)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => addToCart(p, p.variants?.[0])}
                  className="px-3.5 py-2 rounded-full bg-[#6B243B] text-white text-xs font-medium shrink-0"
                >
                  Add
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* C. BEAUTY CALENDAR */}
      {tab === 'calendar' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!user) {
                navigate({ page: 'auth', mode: 'login' });
                return;
              }
              await apiRequest('/hub/calendar', { method: 'POST', body: JSON.stringify(calForm) });
              setCalForm({ title: '', routineType: 'AM Skincare', productName: '', notes: '' });
              notify('Routine added to your Beauty Calendar.');
              await loadPersonal();
            }}
            className="lg:col-span-4 bg-white border border-[#E8E1DC] rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-serif text-2xl font-semibold text-[#231C1E]">Add Routine Reminder</h2>
            <input
              type="text"
              required
              placeholder="Step (e.g., Sunday Hair Mask)"
              value={calForm.title}
              onChange={(e) => setCalForm((p) => ({ ...p, title: e.target.value }))}
              className="w-full px-3.5 py-2.5 border border-[#E8E1DC] rounded-lg text-sm"
            />
            <select
              value={calForm.routineType}
              onChange={(e) => setCalForm((p) => ({ ...p, routineType: e.target.value }))}
              className="w-full px-3 py-2.5 border border-[#E8E1DC] rounded-lg text-xs bg-white"
            >
              <option>AM Skincare</option>
              <option>PM Skincare</option>
              <option>Haircare</option>
              <option>Product Reminder</option>
            </select>
            <input
              type="text"
              placeholder="Product name"
              value={calForm.productName}
              onChange={(e) => setCalForm((p) => ({ ...p, productName: e.target.value }))}
              className="w-full px-3.5 py-2.5 border border-[#E8E1DC] rounded-lg text-sm"
            />
            <button type="submit" className="w-full py-2.5 rounded-full bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D]">
              Save Reminder
            </button>
          </form>
          <div className="lg:col-span-8 space-y-4">
            {calendar.length === 0 ? (
              <div className="bg-[#F4F0ED] border border-[#E8E1DC] rounded-2xl p-10 text-center text-sm text-[#5C5053]">
                {user ? 'No beauty reminders yet. Add your AM/PM skincare or hair wash day schedule.' : 'Sign in to track your personal Beauty Calendar.'}
              </div>
            ) : (
              calendar.map((entry) => {
                const doneToday = entry.completedDates.includes(today);
                return (
                  <div key={entry.id} className="bg-white border border-[#E8E1DC] rounded-2xl p-5 flex items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <Calendar className="w-5 h-5 text-[#6B243B] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-[11px] font-medium text-[#B78478]">{entry.routineType}</p>
                        <h3 className="font-serif text-xl font-semibold text-[#231C1E]">{entry.title}</h3>
                        <p className="text-xs text-[#5C5053]">{entry.productName}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await apiRequest(`/hub/calendar/${entry.id}/toggle`, { method: 'PUT', body: JSON.stringify({ date: today }) });
                          await loadPersonal();
                        }}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs border ${
                          doneToday ? 'bg-[#2C6B4E] border-[#2C6B4E] text-white' : 'border-[#E8E1DC] text-[#231C1E]'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{doneToday ? 'Done' : 'Mark Done'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await apiRequest(`/hub/calendar/${entry.id}`, { method: 'DELETE' });
                          await loadPersonal();
                        }}
                        aria-label="Delete reminder"
                        className="p-2 text-[#8A7D80] hover:text-[#6B243B]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      )}

      {/* D. WISHLIST COLLECTIONS */}
      {tab === 'collections' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!user) {
                navigate({ page: 'auth', mode: 'login' });
                return;
              }
              await apiRequest('/hub/collections', { method: 'POST', body: JSON.stringify(colForm) });
              setColForm({ name: '', occasion: 'Wedding' });
              notify('Wishlist collection created.');
              await loadPersonal();
            }}
            className="lg:col-span-4 bg-white border border-[#E8E1DC] rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-serif text-2xl font-semibold text-[#231C1E]">Create Wishlist Collection</h2>
            <input
              type="text"
              required
              placeholder="e.g., My Wedding Wishlist"
              value={colForm.name}
              onChange={(e) => setColForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full px-3.5 py-2.5 border border-[#E8E1DC] rounded-lg text-sm"
            />
            <select
              value={colForm.occasion}
              onChange={(e) => setColForm((p) => ({ ...p, occasion: e.target.value }))}
              className="w-full px-3 py-2.5 border border-[#E8E1DC] rounded-lg text-xs bg-white"
            >
              {OCCASIONS.concat(['Everyday Essentials']).map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
            <button type="submit" className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full bg-[#6B243B] text-white text-xs font-medium">
              <Plus className="w-3.5 h-3.5" />
              <span>Create List</span>
            </button>
          </form>
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {collections.length === 0 ? (
              <div className="sm:col-span-2 bg-[#F4F0ED] border border-[#E8E1DC] rounded-2xl p-10 text-center text-sm text-[#5C5053]">
                {user ? 'Create separate lists like My Wedding Wishlist, Everyday Essentials, or Birthday Wishlist.' : 'Sign in to create custom wishlist collections.'}
              </div>
            ) : (
              collections.map((col) => (
                <article key={col.id} className="bg-white border border-[#E8E1DC] rounded-2xl p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[11px] font-medium text-[#B78478]">{col.occasion}</p>
                      <h3 className="font-serif text-xl font-semibold text-[#231C1E]">{col.name}</h3>
                    </div>
                    <Heart className="w-4 h-4 text-[#6B243B]" />
                  </div>
                  <p className="text-xs text-[#5C5053]">{col.productIds.length} saved items</p>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/hub/collections/${col.id}`, { method: 'DELETE' });
                      await loadPersonal();
                    }}
                    className="text-xs text-[#8A7D80] hover:text-[#6B243B]"
                  >
                    Delete Collection
                  </button>
                </article>
              ))
            )}
          </div>
        </section>
      )}

      {/* E. MY BEAUTY SHELF */}
      {tab === 'shelf' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!user) {
                navigate({ page: 'auth', mode: 'login' });
                return;
              }
              await apiRequest('/hub/shelf', { method: 'POST', body: JSON.stringify(shelfForm) });
              setShelfForm({ name: '', brandName: '', category: 'Skincare', status: 'IN_USE', notes: '' });
              notify('Added to your Beauty Shelf.');
              await loadPersonal();
            }}
            className="lg:col-span-4 bg-white border border-[#E8E1DC] rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-serif text-2xl font-semibold text-[#231C1E]">Add to Beauty Shelf</h2>
            <input
              type="text"
              required
              placeholder="Product name"
              value={shelfForm.name}
              onChange={(e) => setShelfForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full px-3.5 py-2.5 border border-[#E8E1DC] rounded-lg text-sm"
            />
            <input
              type="text"
              placeholder="Brand name"
              value={shelfForm.brandName}
              onChange={(e) => setShelfForm((p) => ({ ...p, brandName: e.target.value }))}
              className="w-full px-3.5 py-2.5 border border-[#E8E1DC] rounded-lg text-sm"
            />
            <select
              value={shelfForm.status}
              onChange={(e) => setShelfForm((p) => ({ ...p, status: e.target.value }))}
              className="w-full px-3 py-2.5 border border-[#E8E1DC] rounded-lg text-xs bg-white"
            >
              <option value="IN_USE">Currently Using</option>
              <option value="FAVORITE">Holy Grail Favourite</option>
              <option value="FINISHED">Empty / Repurchase</option>
            </select>
            <button type="submit" className="w-full py-2.5 rounded-full bg-[#6B243B] text-white text-xs font-medium">
              Save to Shelf
            </button>
          </form>
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {shelf.length === 0 ? (
              <div className="sm:col-span-2 bg-[#F4F0ED] border border-[#E8E1DC] rounded-2xl p-10 text-center text-sm text-[#5C5053]">
                {user ? 'Keep track of every serum, shampoo, perfume, and lipstick currently on your vanity.' : 'Sign in to manage your Beauty Shelf.'}
              </div>
            ) : (
              shelf.map((s) => (
                <article key={s.id} className="bg-white border border-[#E8E1DC] rounded-2xl p-5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-medium text-[#6B243B]">{s.status.replace('_', ' ')} · {s.brandName}</p>
                    <h3 className="font-serif text-xl font-semibold text-[#231C1E]">{s.name}</h3>
                    <p className="text-xs text-[#5C5053]">{s.category} · Opened {s.openedDate}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/hub/shelf/${s.id}`, { method: 'DELETE' });
                      await loadPersonal();
                    }}
                    className="p-2 text-[#8A7D80] hover:text-[#6B243B]"
                    aria-label="Remove shelf item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </article>
              ))
            )}
          </div>
        </section>
      )}

      {/* F. GIFT FINDER */}
      {tab === 'gifts' && (
        <section className="space-y-6">
          <div className="bg-[#F4F0ED] border border-[#E8E1DC] rounded-3xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <label className="space-y-1 text-xs">
              <span className="font-medium text-[#231C1E]">Who is it for?</span>
              <select value={giftRecipient} onChange={(e) => setGiftRecipient(e.target.value)} className="w-full px-3 py-2.5 bg-white border border-[#E8E1DC] rounded-lg">
                {['Best Friend', 'Sister', 'Mother', 'Partner', 'Colleague', 'Self-Gift'].map((r) => <option key={r}>{r}</option>)}
              </select>
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-medium text-[#231C1E]">Occasion</span>
              <select value={giftOccasion} onChange={(e) => setGiftOccasion(e.target.value)} className="w-full px-3 py-2.5 bg-white border border-[#E8E1DC] rounded-lg">
                {OCCASIONS.concat(['Thank You', 'Anniversary']).map((o) => <option key={o}>{o}</option>)}
              </select>
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-medium text-[#231C1E]">Max Budget: {formatINR(giftBudget)}</span>
              <input type="range" min={500} max={5000} step={250} value={giftBudget} onChange={(e) => setGiftBudget(Number(e.target.value))} className="w-full accent-[#6B243B]" />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {giftResults.map((p) => (
              <article key={p.id} className="bg-white border border-[#E8E1DC] rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] text-[#B78478]">
                    <Gift className="w-3.5 h-3.5" />
                    <span>Ideal for {giftRecipient} · {giftOccasion}</span>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-[#231C1E] mt-1">{p.name}</h3>
                  <p className="text-xs text-[#5C5053]">{p.brandName} · {p.subcategory}</p>
                  <p className="text-sm font-semibold text-[#231C1E] mt-2 tabular-nums">{formatINR(p.price)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => addToCart(p, p.variants?.[0])}
                  className="py-2 rounded-full bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D]"
                >
                  Add Gift to Bag
                </button>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
