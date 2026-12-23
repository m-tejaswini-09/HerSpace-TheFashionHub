import React, { useEffect, useState } from 'react';
import { Check, Gift, Package, Sparkles, Star } from 'lucide-react';
import { apiRequest, formatINR } from '../services/api';
import { useStore } from '../context/StoreContext';
import { BackButton } from '../components/common/BackButton';
import type { DiscoveryKit, DiscoverySample, Product, SavedDiscoveryBox } from '../types';

const SAMPLE_CATS = ['All', 'Skincare', 'Makeup', 'Haircare', 'Fragrance', 'Body Care'];

export const DiscoveryBoxPage: React.FC = () => {
  const { user, navigate, notify, addToCart } = useStore();
  const [samples, setSamples] = useState<DiscoverySample[]>([]);
  const [kits, setKits] = useState<DiscoveryKit[]>([]);
  const [myBoxes, setMyBoxes] = useState<SavedDiscoveryBox[]>([]);
  const [activeKit, setActiveKit] = useState<DiscoveryKit | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [catFilter, setCatFilter] = useState('All');
  const [reviewSampleId, setReviewSampleId] = useState<number | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [fullSizes, setFullSizes] = useState<Product[]>([]);

  const loadData = async () => {
    const res = await apiRequest<{
      samples: DiscoverySample[];
      kits: DiscoveryKit[];
      myBoxes: SavedDiscoveryBox[];
    }>('/discovery');
    setSamples(res.samples);
    setKits(res.kits);
    setMyBoxes(res.myBoxes);
    if (!activeKit && res.kits[0]) {
      setActiveKit(res.kits[0]);
      setSelectedIds(res.kits[0].sampleIds);
    }
  };

  useEffect(() => {
    loadData().catch(() => {});
    apiRequest<{ products: Product[] }>('/products?category=skincare&sort=rating')
      .then((r) => setFullSizes((r.products || []).slice(0, 6)))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const maxSamples = activeKit?.maxSamples || 8;
  const maxPoints = activeKit?.pointsAllowance || 12;
  const usedPoints = selectedIds.reduce((sum, id) => {
    const found = samples.find((s) => s.id === id);
    return sum + (found?.pointsRequired || 0);
  }, 0);
  const remainingPoints = maxPoints - usedPoints;

  const toggleSample = (sample: DiscoverySample) => {
    if (selectedIds.includes(sample.id)) {
      setSelectedIds((prev) => prev.filter((id) => id !== sample.id));
      return;
    }
    if (selectedIds.length >= maxSamples) {
      notify(`This kit holds up to ${maxSamples} samples. Remove one to swap.`, 'info');
      return;
    }
    if (sample.pointsRequired > remainingPoints) {
      notify(`Not enough trial points remaining (${remainingPoints} left).`, 'info');
      return;
    }
    setSelectedIds((prev) => [...prev, sample.id]);
  };

  const handleSaveKit = async () => {
    if (!user) {
      notify('Please sign in to save your Discovery Box.', 'info');
      navigate({ page: 'auth', mode: 'login' });
      return;
    }
    if (selectedIds.length < 5) {
      notify('Please pick at least 5 samples to complete your box.', 'info');
      return;
    }
    try {
      await apiRequest('/discovery/boxes', {
        method: 'POST',
        body: JSON.stringify({
          kitName: activeKit?.name || 'Custom Discovery Box',
          sampleIds: selectedIds,
          freebieName: activeKit?.freebieName || 'HerSpace Mini Pouch',
          boxPrice: activeKit?.price || 349,
        }),
      });
      notify('Discovery Box saved to your account (+25 Trial Points earned!).');
      await loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save box.', 'error');
    }
  };

  const handleSubmitReview = async (sampleId: number) => {
    if (!user) {
      notify('Sign in to review trial samples.', 'info');
      navigate({ page: 'auth', mode: 'login' });
      return;
    }
    if (!reviewText.trim()) return;
    try {
      await apiRequest(`/discovery/samples/${sampleId}/reviews`, {
        method: 'POST',
        body: JSON.stringify({ rating: reviewRating, comment: reviewText }),
      });
      setReviewSampleId(null);
      setReviewText('');
      notify('Trial review posted (+20 Reward Points!).');
      await loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not post review.', 'error');
    }
  };

  const visibleSamples = catFilter === 'All' ? samples : samples.filter((s) => s.category === catFilter);

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      <BackButton label="Back" currentPageLabel="Discovery Box" />

      <header className="pb-6 border-b border-[#E8E1DC] space-y-2">
        <p className="text-xs font-medium tracking-[0.16em] text-[#B78478]">Try Before You Buy</p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#231C1E]">
          HerSpace Discovery Box
        </h1>
        <p className="text-sm text-[#5C5053] max-w-2xl">
          Curate 5–8 deluxe sample-size icons across skincare, makeup, haircare, fragrance, and body care using your HerSpace Trial Points.
        </p>
      </header>

      {/* Themed Kits */}
      <section className="space-y-4">
        <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#231C1E]">Choose a Themed Kit</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {kits.map((kit) => {
            const active = activeKit?.id === kit.id;
            return (
              <button
                key={kit.id}
                type="button"
                onClick={() => {
                  setActiveKit(kit);
                  setSelectedIds(kit.sampleIds);
                }}
                className={`text-left p-5 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                  active
                    ? 'bg-[#6B243B] border-[#6B243B] text-white'
                    : 'bg-white border-[#E8E1DC] text-[#231C1E] hover:border-[#B78478]'
                }`}
              >
                <div className="space-y-1">
                  <Package className={`w-4 h-4 ${active ? 'text-[#E6CFAF]' : 'text-[#6B243B]'}`} />
                  <h3 className="font-serif text-xl font-semibold leading-tight">{kit.name}</h3>
                  <p className={`text-xs leading-relaxed ${active ? 'text-[#F4E6EA]' : 'text-[#5C5053]'}`}>{kit.tagline}</p>
                </div>
                <div className={`text-[11px] pt-2 border-t ${active ? 'border-white/20 text-[#E6CFAF]' : 'border-[#E8E1DC] text-[#6B243B]'}`}>
                  {formatINR(kit.price)} · {kit.maxSamples} slots · {kit.pointsAllowance} pts
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Live Counter Bar */}
      <section className="bg-[#F4F0ED] border border-[#E8E1DC] rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <p className="text-[11px] text-[#5C5053] uppercase tracking-wider">Selected Minis</p>
            <p className="font-serif text-3xl font-semibold text-[#231C1E] tabular-nums">
              {selectedIds.length} / {maxSamples}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#5C5053] uppercase tracking-wider">Trial Points Left</p>
            <p className="font-serif text-3xl font-semibold text-[#6B243B] tabular-nums">
              {remainingPoints} / {maxPoints}
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#231C1E] bg-white px-3.5 py-2 rounded-full border border-[#E8E1DC]">
            <Gift className="w-4 h-4 text-[#B78478]" />
            <span>Freebie: <strong>{activeKit?.freebieName}</strong></span>
          </div>
        </div>

        <button
          type="button"
          disabled={selectedIds.length < 5}
          onClick={handleSaveKit}
          className="px-6 py-3 rounded-full bg-[#6B243B] text-white text-xs sm:text-sm font-medium hover:bg-[#541B2D] disabled:bg-[#D4C9C2] whitespace-nowrap"
        >
          {selectedIds.length < 5 ? `Select ${5 - selectedIds.length} More Minis` : `Save Kit (${formatINR(activeKit?.price || 349)})`}
        </button>
      </section>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {SAMPLE_CATS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCatFilter(c)}
            className={`px-3.5 py-1.5 rounded-full text-xs border transition-colors ${
              catFilter === c ? 'bg-[#231C1E] border-[#231C1E] text-white' : 'bg-white border-[#E8E1DC] text-[#5C5053]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Samples Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleSamples.map((sample) => {
          const picked = selectedIds.includes(sample.id);
          return (
            <article
              key={sample.id}
              className={`bg-white border rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all ${
                picked ? 'border-[#6B243B] shadow-sm' : 'border-[#E8E1DC]'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#B78478] font-medium">{sample.category} · {sample.sampleSize}</span>
                  <span className="inline-flex items-center gap-1 text-[#231C1E] tabular-nums">
                    <Star className="w-3 h-3 text-[#B78478]" fill="currentColor" />
                    {sample.ratingAvg.toFixed(1)}
                  </span>
                </div>
                <p className="text-xs text-[#5C5053]">{sample.brandName}</p>
                <h3 className="font-serif text-xl font-semibold text-[#231C1E] leading-snug">{sample.name}</h3>
                <p className="text-xs text-[#5C5053] leading-relaxed">{sample.description}</p>
                <p className="text-[11px] text-[#8A7D80]">Key ingredients: {sample.ingredients}</p>
              </div>

              <div className="space-y-3 pt-3 border-t border-[#E8E1DC]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#6B243B]">{sample.pointsRequired} Trial Pts</span>
                  <button
                    type="button"
                    onClick={() => toggleSample(sample)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium transition-colors ${
                      picked
                        ? 'bg-[#231C1E] text-white'
                        : 'bg-[#6B243B] text-white hover:bg-[#541B2D]'
                    }`}
                  >
                    {picked && <Check className="w-3.5 h-3.5" />}
                    <span>{picked ? 'In Box' : 'Add Sample'}</span>
                  </button>
                </div>

                {/* Inline Trial Review */}
                <button
                  type="button"
                  onClick={() => setReviewSampleId(reviewSampleId === sample.id ? null : sample.id)}
                  className="text-[11px] text-[#5C5053] hover:text-[#6B243B] underline"
                >
                  {sample.reviews.length > 0 ? `${sample.reviews.length} trial reviews · Add yours` : 'Write trial review (+20 pts)'}
                </button>

                {reviewSampleId === sample.id && (
                  <div className="bg-[#FCFBF9] border border-[#E8E1DC] rounded-xl p-3 space-y-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span>Rating:</span>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setReviewRating(n)}
                          className={n <= reviewRating ? 'text-[#B78478]' : 'text-[#D4C9C2]'}
                        >
                          <Star className="w-3.5 h-3.5" fill="currentColor" />
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={2}
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      placeholder="How did this trial work for you?"
                      className="w-full px-2.5 py-1.5 bg-white border border-[#E8E1DC] rounded-lg text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleSubmitReview(sample.id)}
                      className="px-3 py-1 rounded-full bg-[#6B243B] text-white text-[11px]"
                    >
                      Post Review
                    </button>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </section>

      {/* Saved Boxes */}
      {myBoxes.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-serif text-3xl font-semibold text-[#231C1E]">My Saved Discovery Boxes</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {myBoxes.map((b) => (
              <div key={b.id} className="bg-[#F3F0F7] border border-[#E8E1DC] rounded-2xl p-5 space-y-2">
                <p className="text-[11px] font-medium text-[#6B243B]">{b.status} · {b.totalPoints} pts</p>
                <h3 className="font-serif text-xl font-semibold text-[#231C1E]">{b.kitName}</h3>
                <p className="text-xs text-[#5C5053]">{b.sampleIds.length} miniatures · Freebie: {b.freebieName}</p>
                <p className="text-sm font-semibold text-[#231C1E] tabular-nums">{formatINR(b.boxPrice)}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Full-Size Upgrade Picks */}
      {fullSizes.length > 0 && (
        <section className="space-y-5 pt-6 border-t border-[#E8E1DC]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#B78478]" />
            <h2 className="font-serif text-3xl font-semibold text-[#231C1E]">Loved a Sample? Shop Full Size</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {fullSizes.map((p) => (
              <div key={p.id} className="bg-white border border-[#E8E1DC] rounded-2xl p-5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[11px] text-[#8A7D80] truncate">{p.brandName}</p>
                  <h3 className="font-serif text-lg font-semibold text-[#231C1E] line-clamp-1">{p.name}</h3>
                  <p className="text-xs font-semibold text-[#231C1E] mt-1 tabular-nums">{formatINR(p.price)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => addToCart(p, p.variants?.[0])}
                  className="px-4 py-2 rounded-full bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D] whitespace-nowrap shrink-0"
                >
                  Add Full Size
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
