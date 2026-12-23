import React, { useEffect, useState } from 'react';
import { Check, Gift, Lock, Sparkles } from 'lucide-react';
import { apiRequest, formatINR } from '../services/api';
import { useStore } from '../context/StoreContext';
import { BackButton } from '../components/common/BackButton';
import type { FreebieRule, MembershipTier } from '../types';

export const FreebieStudioPage: React.FC = () => {
  const { user, navigate, notify } = useStore();
  const [rules, setRules] = useState<FreebieRule[]>([]);
  const [cartSubtotal, setCartSubtotal] = useState(0);
  const [currentTier, setCurrentTier] = useState<MembershipTier>('ROSE');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [nextUnlock, setNextUnlock] = useState<FreebieRule | null>(null);

  const loadFreebies = async () => {
    const res = await apiRequest<{
      rules: FreebieRule[];
      cartSubtotal: number;
      currentTier: MembershipTier;
      selectedFreebieId: number | null;
      nextUnlock: FreebieRule | null;
    }>('/freebies');
    setRules(res.rules);
    setCartSubtotal(res.cartSubtotal);
    setCurrentTier(res.currentTier);
    setSelectedId(res.selectedFreebieId);
    setNextUnlock(res.nextUnlock);
  };

  useEffect(() => {
    loadFreebies().catch(() => {});
  }, [user?.id]);

  const handleSelect = async (rule: FreebieRule) => {
    if (!user) {
      notify('Please sign in to choose your freebie.', 'info');
      navigate({ page: 'auth', mode: 'login' });
      return;
    }
    try {
      await apiRequest('/freebies/select', {
        method: 'POST',
        body: JSON.stringify({ ruleId: rule.id }),
      });
      setSelectedId(rule.id);
      notify(`Selected "${rule.title}" for your checkout bag.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to select gift.', 'error');
    }
  };

  const tierLabel = currentTier === 'PLATINUM' ? 'Elite Member' : currentTier === 'GOLD' ? 'Luxe Member' : 'Glow Member';
  const progressPercent = nextUnlock
    ? Math.min(100, Math.round((cartSubtotal / Math.max(1, nextUnlock.minCartValue)) * 100))
    : 100;

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      <BackButton label="Back" currentPageLabel="Freebie Studio" />

      <header className="pb-6 border-b border-[#E8E1DC] space-y-2">
        <p className="text-xs font-medium tracking-[0.16em] text-[#B78478]">Surprise Gifts & Samples</p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#231C1E]">
          HerSpace Freebie Studio
        </h1>
        <p className="text-sm text-[#5C5053] max-w-2xl">
          Track complimentary samples, birthday treats, mystery beauty boxes, and member gifts unlocked by your bag value. Eligibility rules marked as demo require administrator confirmation before fulfilment.
        </p>
      </header>

      {/* Progress Meter */}
      <section className="bg-gradient-to-br from-[#F8F2F4] to-[#F4F0ED] border border-[#E8E1DC] rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs text-[#6B243B] font-medium">{tierLabel} · Current Bag Subtotal</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#231C1E] tabular-nums">
              {formatINR(cartSubtotal)}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'catalog', category: 'all' })}
            className="px-5 py-2.5 rounded-full bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D]"
          >
            Shop to Unlock More
          </button>
        </div>

        <div className="space-y-2">
          <div className="w-full h-3 rounded-full bg-white border border-[#E8E1DC] overflow-hidden">
            <div
              className="h-full bg-[#6B243B] transition-all duration-500 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="text-xs text-[#5C5053]">
            {nextUnlock
              ? `Add ${formatINR(Math.max(0, nextUnlock.minCartValue - cartSubtotal))} more to unlock "${nextUnlock.title}" (${formatINR(nextUnlock.minCartValue)} threshold).`
              : 'All spend-based freebie tiers unlocked for your current bag!'}
          </p>
        </div>
      </section>

      {/* Freebie Rules Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {rules.map((rule) => {
          const isSelected = selectedId === rule.id;
          return (
            <article
              key={rule.id}
              className={`bg-white border rounded-2xl p-6 flex flex-col justify-between gap-5 ${
                isSelected ? 'border-[#6B243B] shadow-sm' : 'border-[#E8E1DC]'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-medium uppercase tracking-wider text-[#B78478]">{rule.type.replace('_', ' ')}</span>
                  <span className={rule.isConfiguredByAdmin ? 'text-[#2C6B4E]' : 'text-[#8A7D80]'}>
                    {rule.isConfiguredByAdmin ? 'Active rule' : 'Demo preview'}
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-[#F4F0ED] text-[#6B243B] shrink-0">
                    {rule.eligible ? <Gift className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
                  </div>
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-[#231C1E]">{rule.title}</h3>
                    <p className="text-xs text-[#5C5053] mt-1 leading-relaxed">{rule.giftDescription}</p>
                  </div>
                </div>
                <p className="text-[11px] text-[#8A7D80] border-t border-[#E8E1DC] pt-3">{rule.eligibilityNote}</p>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-[#231C1E]">
                  {rule.minCartValue > 0 ? `Min. ${formatINR(rule.minCartValue)}` : rule.minTier ? `${rule.minTier === 'PLATINUM' ? 'Elite' : 'Luxe'} Tier` : 'Member Perk'}
                </span>
                <button
                  type="button"
                  disabled={!rule.eligible}
                  onClick={() => handleSelect(rule)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium transition-colors ${
                    isSelected
                      ? 'bg-[#231C1E] text-white'
                      : rule.eligible
                        ? 'bg-[#6B243B] text-white hover:bg-[#541B2D]'
                        : 'bg-[#F4F0ED] text-[#8A7D80] cursor-not-allowed'
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5" />}
                  <span>
                    {isSelected
                      ? 'Selected'
                      : rule.eligible
                        ? 'Choose Gift'
                        : rule.remaining && rule.remaining > 0
                          ? `Add ${formatINR(rule.remaining)}`
                          : 'Locked'}
                  </span>
                </button>
              </div>
            </article>
          );
        })}
      </section>

      <div className="bg-[#FCFBF9] border border-[#E8E1DC] rounded-2xl p-5 flex items-center gap-3 text-xs text-[#5C5053]">
        <Sparkles className="w-4 h-4 text-[#B78478] shrink-0" />
        <p>Selected freebies are saved to your account and shown during checkout. Physical fulfilment depends on store inventory and active administrator settings.</p>
      </div>
    </div>
  );
};
