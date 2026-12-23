import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Heart,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  Check,
  Edit3,
  ShoppingBag,
} from 'lucide-react';
import { apiRequest, formatINR } from '../services/api';
import { useStore } from '../context/StoreContext';
import { BackButton } from '../components/common/BackButton';
import type { Product, WardrobeItem, WardrobeOutfit, WeeklyOutfitPlan } from '../types';

const CATEGORIES = [
  'All',
  'Tops',
  'Dresses',
  'Jeans',
  'Ethnic Wear',
  'Western Wear',
  'Footwear',
  'Handbags',
  'Accessories',
];
const SEASONS = ['All-Season', 'Summer', 'Monsoon', 'Winter', 'Festive'];
const OCCASIONS = ['College', 'Office', 'Brunch', 'Birthday', 'Wedding', 'Vacation', 'Festival'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const max = 560;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(String(reader.result));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const WardrobePage: React.FC = () => {
  const { user, navigate, notify, openChatWithPrompt, addToCart } = useStore();
  const [tab, setTab] = useState<'closet' | 'outfits' | 'planner' | 'match'>('closet');
  const [items, setItems] = useState<WardrobeItem[]>([]);
  const [outfits, setOutfits] = useState<WardrobeOutfit[]>([]);
  const [weeklyPlan, setWeeklyPlan] = useState<WeeklyOutfitPlan>({ userId: user?.id || 0, days: {} });
  const [catFilter, setCatFilter] = useState('All');
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [form, setForm] = useState({
    name: '',
    category: 'Tops',
    color: 'Ivory',
    brand: '',
    season: 'All-Season',
    imageDataUrl: '',
    notes: '',
  });
  const [outfitForm, setOutfitForm] = useState({
    name: '',
    occasion: 'Brunch',
    itemIds: [] as number[],
    notes: '',
  });

  const loadWardrobe = async () => {
    if (!user) return;
    const res = await apiRequest<{
      items: WardrobeItem[];
      outfits: WardrobeOutfit[];
      weeklyPlan: WeeklyOutfitPlan;
    }>('/wardrobe');
    setItems(res.items);
    setOutfits(res.outfits);
    setWeeklyPlan(res.weeklyPlan);
  };

  useEffect(() => {
    loadWardrobe().catch(() => {});
    apiRequest<{ products: Product[] }>('/products?category=fashion&sort=rating')
      .then((r) => setSuggestions((r.products || []).slice(0, 6)))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  if (!user) {
    return (
      <div className="max-w-[820px] mx-auto px-4 sm:px-6 py-12 space-y-6">
        <BackButton label="Back" currentPageLabel="Digital Wardrobe" />
        <div className="bg-[#F4F0ED] border border-[#E8E1DC] rounded-3xl p-10 text-center space-y-4">
          <p className="text-xs tracking-[0.16em] text-[#6B243B] font-medium">MY HERSPACE</p>
          <h1 className="font-serif text-4xl font-semibold text-[#231C1E]">Digital Wardrobe</h1>
          <p className="text-sm text-[#5C5053] max-w-md mx-auto leading-relaxed">
            Sign in to upload photos of your own clothes, build occasion outfits, plan your week, and get HerSpace Muse pairing ideas.
          </p>
          <button
            type="button"
            onClick={() => navigate({ page: 'auth', mode: 'login' })}
            className="px-7 py-3 rounded-full bg-[#6B243B] text-white text-sm font-medium hover:bg-[#541B2D]"
          >
            Sign In to Open Your Closet
          </button>
        </div>
      </div>
    );
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImage(file);
      setForm((prev) => ({ ...prev, imageDataUrl: dataUrl }));
      notify('Photo added to item form.');
    } catch {
      notify('Could not process that image. Please try another file.', 'error');
    }
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await apiRequest(`/wardrobe/items/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        });
        notify('Wardrobe item updated.');
      } else {
        await apiRequest('/wardrobe/items', {
          method: 'POST',
          body: JSON.stringify(form),
        });
        notify('Added to your Digital Wardrobe.');
      }
      setEditingId(null);
      setForm({ name: '', category: 'Tops', color: 'Ivory', brand: '', season: 'All-Season', imageDataUrl: '', notes: '' });
      await loadWardrobe();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save item.', 'error');
    }
  };

  const handleCreateOutfit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/wardrobe/outfits', {
        method: 'POST',
        body: JSON.stringify(outfitForm),
      });
      setOutfitForm({ name: '', occasion: 'Brunch', itemIds: [], notes: '' });
      notify('Outfit combination saved.');
      await loadWardrobe();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save outfit.', 'error');
    }
  };

  const filteredItems = catFilter === 'All' ? items : items.filter((i) => i.category === catFilter);

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      <BackButton label="Back" currentPageLabel="Digital Wardrobe" />

      <header className="pb-6 border-b border-[#E8E1DC] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2">
          <p className="text-xs font-medium tracking-[0.16em] text-[#B78478]">My HerSpace Closet</p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#231C1E]">
            Digital Wardrobe
          </h1>
          <p className="text-sm text-[#5C5053] max-w-2xl">
            Organize the clothes you already own, combine signature looks, plan your week, and match pieces with HerSpace Muse.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            openChatWithPrompt(
              items.length > 0
                ? `Suggest outfit combinations and matching jewellery, bags, and makeup using items in my closet: ${items
                    .slice(0, 8)
                    .map((i) => `${i.color} ${i.name} (${i.category})`)
                    .join(', ')}.`
                : 'Suggest a versatile capsule wardrobe for college, office, and weekend brunches under ₹4,000.',
            )
          }
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#6B243B] text-white text-xs sm:text-sm font-medium hover:bg-[#541B2D] whitespace-nowrap self-start lg:self-end"
        >
          <Sparkles className="w-4 h-4" />
          <span>Ask HerSpace Muse</span>
        </button>
      </header>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'closet', label: `My Closet (${items.length})` },
          { id: 'outfits', label: `Outfit Builder (${outfits.length})` },
          { id: 'planner', label: 'Weekly Planner' },
          { id: 'match', label: 'Discover Matches' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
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

      {/* MY CLOSET */}
      {tab === 'closet' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Add / Edit Item Form */}
          <form onSubmit={handleSaveItem} className="lg:col-span-4 bg-white border border-[#E8E1DC] rounded-2xl p-6 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#231C1E]">
              {editingId ? 'Edit Closet Piece' : 'Add to Your Closet'}
            </h2>

            <label className="block border border-dashed border-[#D4C9C2] rounded-xl p-4 text-center cursor-pointer hover:border-[#6B243B] bg-[#FCFBF9] transition-colors">
              {form.imageDataUrl ? (
                <img src={form.imageDataUrl} alt="Preview" className="w-full h-40 object-cover rounded-lg mb-2" />
              ) : (
                <div className="py-5 flex flex-col items-center gap-2 text-[#5C5053]">
                  <Upload className="w-5 h-5 text-[#6B243B]" />
                  <span className="text-xs font-medium">Upload photo of your piece</span>
                  <span className="text-[11px] text-[#8A7D80]">Compressed automatically for fast saving</span>
                </div>
              )}
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>

            <input
              type="text"
              required
              placeholder="Item name (e.g., Cream Satin Shirt)"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full px-3.5 py-2.5 border border-[#E8E1DC] rounded-lg text-sm focus:border-[#6B243B] focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="px-3 py-2.5 border border-[#E8E1DC] rounded-lg text-xs bg-white focus:border-[#6B243B] focus:outline-none"
              >
                {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <select
                value={form.season}
                onChange={(e) => setForm((p) => ({ ...p, season: e.target.value }))}
                className="px-3 py-2.5 border border-[#E8E1DC] rounded-lg text-xs bg-white focus:border-[#6B243B] focus:outline-none"
              >
                {SEASONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Color (e.g., Blush)"
                value={form.color}
                onChange={(e) => setForm((p) => ({ ...p, color: e.target.value }))}
                className="px-3 py-2.5 border border-[#E8E1DC] rounded-lg text-xs focus:border-[#6B243B] focus:outline-none"
              />
              <input
                type="text"
                placeholder="Brand (optional)"
                value={form.brand}
                onChange={(e) => setForm((p) => ({ ...p, brand: e.target.value }))}
                className="px-3 py-2.5 border border-[#E8E1DC] rounded-lg text-xs focus:border-[#6B243B] focus:outline-none"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{editingId ? 'Save Changes' : 'Add Piece'}</span>
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setForm({ name: '', category: 'Tops', color: 'Ivory', brand: '', season: 'All-Season', imageDataUrl: '', notes: '' });
                  }}
                  className="px-4 py-2.5 rounded-full border border-[#E8E1DC] text-xs text-[#5C5053]"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* Visual Closet Grid */}
          <div className="lg:col-span-8 space-y-5">
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCatFilter(c)}
                  className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${
                    catFilter === c
                      ? 'bg-[#231C1E] border-[#231C1E] text-white'
                      : 'bg-white border-[#E8E1DC] text-[#5C5053] hover:text-[#231C1E]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            {filteredItems.length === 0 ? (
              <div className="bg-[#F4F0ED] border border-[#E8E1DC] rounded-2xl p-12 text-center space-y-2">
                <p className="font-serif text-2xl text-[#231C1E]">Your closet shelf is empty</p>
                <p className="text-xs text-[#5C5053]">Upload your favourite tops, sarees, jeans, bags or footwear to start building outfits.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                {filteredItems.map((item) => (
                  <article key={item.id} className="bg-white border border-[#E8E1DC] rounded-2xl overflow-hidden flex flex-col">
                    <div className="aspect-[4/3] bg-[#F4F0ED] overflow-hidden flex items-center justify-center">
                      {item.imageDataUrl ? (
                        <img src={item.imageDataUrl} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="text-center px-4">
                          <p className="font-serif text-lg text-[#6B243B]">{item.category}</p>
                          <p className="text-[11px] text-[#5C5053] mt-0.5">{item.color}</p>
                        </div>
                      )}
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <p className="text-[11px] text-[#8A7D80]">{item.brand} · {item.season}</p>
                        <h3 className="font-serif text-lg font-semibold text-[#231C1E] leading-snug mt-0.5">{item.name}</h3>
                        <p className="text-xs text-[#5C5053] mt-1">{item.category} · {item.color}</p>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-[#E8E1DC]">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(item.id);
                            setForm({
                              name: item.name,
                              category: item.category,
                              color: item.color,
                              brand: item.brand,
                              season: item.season,
                              imageDataUrl: item.imageDataUrl || '',
                              notes: item.notes || '',
                            });
                          }}
                          className="inline-flex items-center gap-1 text-xs text-[#5C5053] hover:text-[#6B243B]"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await apiRequest(`/wardrobe/items/${item.id}`, { method: 'DELETE' });
                            notify('Removed from closet.');
                            await loadWardrobe();
                          }}
                          className="inline-flex items-center gap-1 text-xs text-[#8A7D80] hover:text-[#6B243B]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* OUTFIT BUILDER */}
      {tab === 'outfits' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form onSubmit={handleCreateOutfit} className="lg:col-span-5 bg-white border border-[#E8E1DC] rounded-2xl p-6 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#231C1E]">Combine a Look</h2>
            <input
              type="text"
              required
              placeholder="Outfit title (e.g., Sunday Brunch Neutral)"
              value={outfitForm.name}
              onChange={(e) => setOutfitForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full px-3.5 py-2.5 border border-[#E8E1DC] rounded-lg text-sm focus:border-[#6B243B] focus:outline-none"
            />
            <select
              value={outfitForm.occasion}
              onChange={(e) => setOutfitForm((p) => ({ ...p, occasion: e.target.value }))}
              className="w-full px-3 py-2.5 border border-[#E8E1DC] rounded-lg text-xs bg-white"
            >
              {OCCASIONS.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              <p className="text-xs font-medium text-[#5C5053]">Select closet items ({outfitForm.itemIds.length})</p>
              {items.length === 0 ? (
                <p className="text-xs text-[#8A7D80]">Add pieces in My Closet first to combine outfits.</p>
              ) : (
                items.map((item) => {
                  const selected = outfitForm.itemIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        setOutfitForm((p) => ({
                          ...p,
                          itemIds: selected ? p.itemIds.filter((id) => id !== item.id) : [...p.itemIds, item.id],
                        }))
                      }
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-xs transition-colors ${
                        selected ? 'border-[#6B243B] bg-[#FDF5F7] text-[#6B243B]' : 'border-[#E8E1DC] bg-[#FCFBF9] text-[#231C1E]'
                      }`}
                    >
                      <span>{item.name} · {item.category}</span>
                      {selected && <Check className="w-3.5 h-3.5" />}
                    </button>
                  );
                })
              )}
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-full bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D]"
            >
              Save Outfit Collection
            </button>
          </form>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {outfits.length === 0 ? (
              <div className="sm:col-span-2 bg-[#F4F0ED] border border-[#E8E1DC] rounded-2xl p-12 text-center text-sm text-[#5C5053]">
                No saved outfits yet. Combine pieces from your closet on the left.
              </div>
            ) : (
              outfits.map((outfit) => (
                <article key={outfit.id} className="bg-white border border-[#E8E1DC] rounded-2xl p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-medium text-[#B78478]">{outfit.occasion}</p>
                      <h3 className="font-serif text-xl font-semibold text-[#231C1E]">{outfit.name}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiRequest(`/wardrobe/outfits/${outfit.id}/favorite`, { method: 'PUT' });
                        await loadWardrobe();
                      }}
                      aria-label="Toggle favorite outfit"
                      className={outfit.isFavorite ? 'text-[#6B243B]' : 'text-[#8A7D80]'}
                    >
                      <Heart className="w-4 h-4" fill={outfit.isFavorite ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <div className="space-y-1 text-xs text-[#5C5053]">
                    {outfit.itemIds.map((id) => {
                      const found = items.find((it) => it.id === id);
                      return found ? <p key={id}>· {found.color} {found.name} ({found.category})</p> : null;
                    })}
                  </div>
                  <div className="pt-2 border-t border-[#E8E1DC] flex justify-end">
                    <button
                      type="button"
                      onClick={async () => {
                        await apiRequest(`/wardrobe/outfits/${outfit.id}`, { method: 'DELETE' });
                        await loadWardrobe();
                      }}
                      className="text-xs text-[#8A7D80] hover:text-[#6B243B]"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      )}

      {/* WEEKLY PLANNER */}
      {tab === 'planner' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {DAYS.map((day) => {
            const slot = weeklyPlan.days?.[day] || {};
            return (
              <div key={day} className="bg-white border border-[#E8E1DC] rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-[#6B243B]">
                  <Calendar className="w-4 h-4" />
                  <h3 className="font-serif text-xl font-semibold text-[#231C1E]">{day}</h3>
                </div>
                <select
                  value={slot.outfitId || ''}
                  onChange={async (e) => {
                    await apiRequest('/wardrobe/weekly-plan', {
                      method: 'PUT',
                      body: JSON.stringify({ day, outfitId: e.target.value ? Number(e.target.value) : undefined, note: slot.note }),
                    });
                    notify(`${day} outfit updated.`);
                    await loadWardrobe();
                  }}
                  className="w-full px-3 py-2 border border-[#E8E1DC] rounded-lg text-xs bg-[#FCFBF9]"
                >
                  <option value="">Choose saved outfit...</option>
                  {outfits.map((o) => (
                    <option key={o.id} value={o.id}>{o.name} ({o.occasion})</option>
                  ))}
                </select>
                <input
                  type="text"
                  defaultValue={slot.note || ''}
                  placeholder="Styling note..."
                  onBlur={async (e) => {
                    await apiRequest('/wardrobe/weekly-plan', {
                      method: 'PUT',
                      body: JSON.stringify({ day, outfitId: slot.outfitId, note: e.target.value }),
                    });
                  }}
                  className="w-full px-3 py-2 border border-[#E8E1DC] rounded-lg text-xs"
                />
              </div>
            );
          })}
        </div>
      )}

      {/* DISCOVER MATCHES */}
      {tab === 'match' && (
        <div className="space-y-6">
          <div className="bg-[#F4F0ED] border border-[#E8E1DC] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#231C1E]">Complete Your Closet</h2>
              <p className="text-xs text-[#5C5053] mt-1">
                Curated HerSpace pieces that pair effortlessly with neutral, pastel, and festive wardrobe staples.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate({ page: 'hub', tab: 'style-match' })}
              className="px-5 py-2.5 rounded-full border border-[#6B243B] text-[#6B243B] text-xs font-medium hover:bg-[#6B243B] hover:text-white whitespace-nowrap"
            >
              Open Style Match
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {suggestions.map((p) => (
              <div key={p.id} className="bg-white border border-[#E8E1DC] rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-[11px] text-[#8A7D80]">{p.brandName} · {p.subcategory}</p>
                  <h3 className="font-serif text-lg font-semibold text-[#231C1E] mt-1">{p.name}</h3>
                  <p className="text-sm font-semibold text-[#231C1E] mt-2 tabular-nums">{formatINR(p.price)}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => addToCart(p, p.variants?.[0])}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-full bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D]"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Add to Cart</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'product', id: p.slug })}
                    className="px-3.5 py-2 rounded-full border border-[#E8E1DC] text-xs text-[#231C1E]"
                  >
                    View
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
