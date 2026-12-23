import React, { useCallback, useEffect, useState } from 'react';
import { Award, Check, Copy, Gift, Sparkles, Star, Users } from 'lucide-react';
import { apiRequest, formatINR } from '../services/api';
import { useStore } from '../context/StoreContext';
import { BackButton } from '../components/common/BackButton';
import type { Coupon, MembershipConfig, MembershipStatus } from '../types';

export const MembershipPage: React.FC = () => {
  const { user, navigate, notify } = useStore();
  const [tiers, setTiers] = useState<MembershipConfig[]>([]);
  const [current, setCurrent] = useState<MembershipStatus | null>(null);
  const [rewards, setRewards] = useState<Coupon[]>([]);
  const [busyActivity, setBusyActivity] = useState<string>('');
  const [redeeming, setRedeeming] = useState(false);
  const [voucherCode, setVoucherCode] = useState<string>('');
  const [copiedVoucher, setCopiedVoucher] = useState(false);

  const loadMembership = useCallback(() => {
    apiRequest<{ tiers: MembershipConfig[]; current: MembershipStatus | null }>('/membership')
      .then((res) => {
        setTiers(res.tiers);
        setCurrent(res.current);
      })
      .catch(() => {});
    if (user) {
      apiRequest<{ rewards: Coupon[] }>('/membership/rewards')
        .then((res) => setRewards(res.rewards))
        .catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    loadMembership();
  }, [loadMembership]);

  const pointsBalance = current
    ? Math.max(0, current.transactions.reduce((sum, t) => sum + Number(t.amount || 0), 0))
    : 0;

  const handleClaimActivity = async (activity: 'BIRTHDAY' | 'REFERRAL' | 'REVIEW') => {
    setBusyActivity(activity);
    try {
      const res = await apiRequest<{ awarded: number; description: string }>('/membership/claim-activity', {
        method: 'POST',
        body: JSON.stringify({ activity }),
      });
      notify(`+${res.awarded} points added — ${res.description}.`);
      loadMembership();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to claim reward.', 'error');
    } finally {
      setBusyActivity('');
    }
  };

  const handleRedeem = async () => {
    setRedeeming(true);
    try {
      const res = await apiRequest<{ voucherCode: string; remainingPoints: number }>('/membership/redeem', {
        method: 'POST',
        body: JSON.stringify({ points: 200 }),
      });
      setVoucherCode(res.voucherCode);
      notify(`Voucher ${res.voucherCode} unlocked! Remaining points: ${res.remainingPoints}.`);
      loadMembership();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to redeem points.', 'error');
    } finally {
      setRedeeming(false);
    }
  };

  const copyVoucher = () => {
    if (!voucherCode) return;
    navigator.clipboard?.writeText(voucherCode).catch(() => {});
    setCopiedVoucher(true);
    notify(`Code ${voucherCode} copied.`);
    window.setTimeout(() => setCopiedVoucher(false), 2000);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      <BackButton label="Back" currentPageLabel="Membership & Rewards" />
      <div className="pb-6 border-b border-[#E8E1DC] space-y-2">
        <p className="text-xs font-medium tracking-[0.14em] text-[#B78478]">HerSpace Loyalty Program</p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#231C1E]">
          Membership &amp; Rewards
        </h1>
        <p className="text-sm text-[#5C5053] max-w-2xl">
          Progress across Glow, Luxe, and Elite Member tiers from eligible purchases — and earn extra points through Discovery Boxes, reviews, referrals, and birthday perks.
        </p>
      </div>

      {/* Live Progress Dashboard */}
      {current ? (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-[#F3F0F7] border border-[#E8E1DC] p-7 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs text-[#6B243B] font-medium">Current Level</p>
                <h2 className="font-serif text-3xl font-semibold text-[#231C1E]">{current.displayName}</h2>
                <p className="text-xs text-[#5C5053] mt-1">{current.samplePerks}</p>
              </div>
              <div className="text-left sm:text-right tabular-nums">
                <p className="text-xs text-[#5C5053]">Eligible Cumulative Spend</p>
                <p className="font-serif text-3xl font-semibold text-[#231C1E]">{formatINR(current.eligibleSpend)}</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="w-full h-2.5 bg-white border border-[#E8E1DC] overflow-hidden">
                <div
                  className="h-full bg-[#6B243B] transition-transform duration-300 origin-left"
                  style={{ transform: `scaleX(${current.progressPercent / 100})` }}
                />
              </div>
              <p className="text-xs text-[#5C5053] tabular-nums">
                {current.nextTier
                  ? `Spend ${formatINR(current.remainingToNext)} more to unlock ${current.nextTier.displayName} (${formatINR(current.nextTier.minSpend)} threshold).`
                  : 'You have reached our highest membership tier — Elite Member.'}
              </p>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white border border-[#E8E1DC] p-7 flex flex-col justify-between gap-5">
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B78478]">
                <Award className="w-4 h-4" />
                <span>Points Balance</span>
              </p>
              <p className="font-serif text-4xl font-semibold text-[#231C1E] tabular-nums">
                {pointsBalance.toLocaleString('en-IN')} <span className="text-base font-sans font-normal text-[#5C5053]">pts</span>
              </p>
              <p className="text-xs text-[#5C5053]">Redeem 200 points for a ₹100 demo voucher code.</p>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                disabled={redeeming || pointsBalance < 200}
                onClick={handleRedeem}
                className="w-full py-2.5 px-4 bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D] disabled:bg-[#D4C9C2] transition-colors"
              >
                {redeeming ? 'Generating Voucher...' : 'Redeem 200 pts → ₹100 Voucher'}
              </button>

              {voucherCode && (
                <button
                  type="button"
                  onClick={copyVoucher}
                  className="w-full flex items-center justify-between px-3 py-2 border border-[#6B243B]/40 bg-[#FDF5F7] text-xs"
                >
                  <span className="font-mono font-semibold text-[#6B243B]">{voucherCode}</span>
                  <span className="inline-flex items-center gap-1 text-[#5C5053]">
                    {copiedVoucher ? <Check className="w-3.5 h-3.5 text-[#2C6B4E]" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedVoucher ? 'Copied' : 'Copy'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </section>
      ) : (
        <section className="bg-[#F3F0F7] border border-[#E8E1DC] p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#231C1E]">Join Glow Membership for Free</h2>
            <p className="text-sm text-[#5C5053] mt-1">Sign in or register to track eligible spend, earn points, and unlock member savings.</p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'auth', mode: 'register' })}
            className="px-6 py-3 bg-[#6B243B] text-white text-sm font-medium hover:bg-[#541B2D] whitespace-nowrap"
          >
            Create Account
          </button>
        </section>
      )}

      {/* Earn Bonus Points */}
      {current && (
        <section className="space-y-4">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] text-[#B78478]">Bonus Activities</p>
            <h2 className="font-serif text-3xl font-semibold text-[#231C1E]">Earn Extra Points</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                id: 'REFERRAL' as const,
                title: 'Invite a Friend',
                pts: '+150 pts',
                desc: 'Claim a demo referral welcome bonus for sharing HerSpace.',
                icon: Users,
                action: 'Claim Referral Bonus',
              },
              {
                id: 'REVIEW' as const,
                title: 'Share a Product Review',
                pts: '+50 pts',
                desc: 'Reward points for helping the community pick favourites.',
                icon: Star,
                action: 'Claim Review Reward',
              },
              {
                id: 'BIRTHDAY' as const,
                title: 'Birthday Month Gift',
                pts: '+200 pts',
                desc: 'Once-a-year birthday celebration points for members.',
                icon: Gift,
                action: 'Claim Birthday Gift',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.id} className="bg-white border border-[#E8E1DC] p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Icon className="w-5 h-5 text-[#6B243B]" strokeWidth={1.6} />
                      <span className="text-xs font-semibold text-[#6B243B] tabular-nums">{item.pts}</span>
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-[#231C1E]">{item.title}</h3>
                    <p className="text-xs text-[#5C5053] leading-relaxed">{item.desc}</p>
                  </div>
                  <button
                    type="button"
                    disabled={busyActivity === item.id}
                    onClick={() => handleClaimActivity(item.id)}
                    className="w-full py-2 border border-[#6B243B] text-[#6B243B] text-xs font-medium hover:bg-[#6B243B] hover:text-white transition-colors disabled:opacity-50"
                  >
                    {busyActivity === item.id ? 'Updating...' : item.action}
                  </button>
                </div>
              );
            })}
          </div>
          <p className="text-[11px] text-[#8A7D80] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Bonus activity claims and voucher redemption run in interactive demo mode and persist to your account history.</span>
          </p>
        </section>
      )}

      {/* Tier Comparison */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {tiers.map((tier) => {
          const isCurrent = current?.tier === tier.tier;
          return (
            <div
              key={tier.tier}
              className={`p-7 border space-y-4 ${
                isCurrent ? 'bg-white border-[#6B243B]' : 'bg-white border-[#E8E1DC]'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#B78478] font-medium">
                  {tier.minSpend === 0 ? 'Free Registration' : `Unlock at ${formatINR(tier.minSpend)}`}
                </span>
                {isCurrent && <span className="text-[#6B243B] font-semibold">Current</span>}
              </div>
              <h3 className="font-serif text-3xl font-semibold text-[#231C1E]">{tier.displayName}</h3>
              <p className="text-sm font-semibold text-[#6B243B]">
                {tier.discountPercent > 0 ? `${tier.discountPercent}% Automatic Discount` : 'Welcome Privileges'}
              </p>
              <ul className="space-y-2 text-xs text-[#5C5053] pt-3 border-t border-[#E8E1DC]">
                {tier.benefits.map((b) => (
                  <li key={b}>· {b}</li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>

      {current && rewards.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-serif text-3xl font-semibold text-[#231C1E]">Available Rewards</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {rewards.map((c) => (
              <div key={c.id} className="bg-white border border-[#E8E1DC] p-5 space-y-1.5">
                <p className="font-mono text-sm font-semibold text-[#6B243B]">{c.code}</p>
                <p className="text-sm font-semibold text-[#231C1E]">{c.title}</p>
                <p className="text-xs text-[#5C5053]">{c.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Points & Activity History */}
      {current && (
        <section className="space-y-4">
          <h2 className="font-serif text-3xl font-semibold text-[#231C1E]">Points &amp; Spend History</h2>
          {current.transactions.length === 0 ? (
            <p className="bg-white border border-[#E8E1DC] p-6 text-sm text-[#5C5053]">
              No points activity yet. Claim a bonus above or place an order to begin earning.
            </p>
          ) : (
            <div className="bg-white border border-[#E8E1DC] divide-y divide-[#E8E1DC]">
              {current.transactions.slice(0, 15).map((tx) => (
                <div key={tx.id} className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-medium text-[#231C1E]">{tx.description}</p>
                    <p className="text-[#8A7D80]">{new Date(tx.createdAt).toLocaleDateString('en-IN')} · {tx.transactionType.replace(/_/g, ' ')}</p>
                  </div>
                  <span className={`font-semibold tabular-nums ${tx.amount < 0 ? 'text-[#5C5053]' : 'text-[#6B243B]'}`}>
                    {tx.amount >= 0 ? `+${tx.amount}` : tx.amount} pts
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};

