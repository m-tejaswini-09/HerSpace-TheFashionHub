import React, { useEffect, useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { apiRequest } from '../services/api';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/products/ProductCard';
import { BackButton } from '../components/common/BackButton';
import type { Coupon, Product, PromoBanner } from '../types';

export const OffersPage: React.FC = () => {
  const { notify, navigate } = useStore();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [banners, setBanners] = useState<PromoBanner[]>([]);
  const [bundles, setBundles] = useState<Product[]>([]);
  const [copied, setCopied] = useState('');

  useEffect(() => {
    apiRequest<{ coupons: Coupon[]; banners: PromoBanner[]; bundles: Product[] }>('/offers')
      .then((res) => {
        setCoupons(res.coupons);
        setBanners(res.banners);
        setBundles(res.bundles);
      })
      .catch(() => {});
  }, []);

  const copyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(code);
    notify(`Copied coupon ${code}. Apply it in your bag.`);
    window.setTimeout(() => setCopied(''), 2000);
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-14">
      <BackButton label="Back" currentPageLabel="Offers & Coupons" />
      <div className="pb-6 border-b border-[#E8E1DC] space-y-2">
        <p className="text-xs font-medium text-[#B78478]">Curated Privileges</p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#231C1E]">Offers & Coupons</h1>
        <p className="text-sm text-[#5C5053]">All coupon eligibility and discount ceilings are verified securely at checkout.</p>
      </div>

      {/* Banners */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {banners.map((b) => (
          <div key={b.id} className="bg-[#F4F0ED] border border-[#E8E1DC] p-8 space-y-3">
            <p className="text-xs font-medium text-[#6B243B]">{b.kicker}</p>
            <h2 className="font-serif text-3xl font-semibold text-[#231C1E]">{b.title}</h2>
            <p className="text-sm text-[#5C5053]">{b.subtitle}</p>
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate({ page: 'catalog', category: 'all' })}
                className="px-5 py-2.5 bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D]"
              >
                {b.ctaLabel}
              </button>
              {b.couponCode && (
                <button
                  type="button"
                  onClick={() => copyCode(b.couponCode!)}
                  className="text-xs font-mono text-[#231C1E] underline"
                >
                  Use {b.couponCode}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Active & Archive Coupons */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <h2 className="font-serif text-3xl font-semibold text-[#231C1E]">Coupons &amp; Offer Codes</h2>
          <p className="text-xs text-[#5C5053]">
            Demo promotional codes · One coupon allowed per order · Automatically verified at checkout
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...coupons]
            .sort((a, b) => {
              const today = new Date().toISOString().slice(0, 10);
              const aValid = a.isActive && today >= a.validFrom && today <= a.validUntil ? 0 : 1;
              const bValid = b.isActive && today >= b.validFrom && today <= b.validUntil ? 0 : 1;
              if (aValid !== bValid) return aValid - bValid;
              const order = ['HERSPACE10', 'BEAUTY15', 'FASHION20', 'ACCESSORY10', 'FREESHIP', 'LUXURY25'];
              const ia = order.indexOf(a.code.toUpperCase());
              const ib = order.indexOf(b.code.toUpperCase());
              return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
            })
            .map((c) => {
              const today = new Date().toISOString().slice(0, 10);
              const isExpired = !c.isActive || today > c.validUntil || today < c.validFrom;
              return (
                <div
                  key={c.id}
                  className={`border p-5 flex flex-col justify-between gap-4 rounded-xl ${
                    isExpired ? 'bg-[#F8F5F3] border-[#E8E1DC] opacity-75' : 'bg-white border-[#E8E1DC]'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className={`font-mono text-base font-semibold ${isExpired ? 'text-[#8A7D80] line-through' : 'text-[#6B243B]'}`}>
                        {c.code}
                      </p>
                      <span className={`text-[11px] font-medium ${isExpired ? 'text-[#8B2E3C]' : 'text-[#2C6B4E]'}`}>
                        {isExpired ? 'Expired' : 'Valid'}
                      </span>
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-[#231C1E]">{c.title}</h3>
                    <p className="text-xs text-[#5C5053] leading-relaxed">{c.description}</p>
                    <div className="text-[11px] text-[#8A7D80] pt-1 space-y-0.5 tabular-nums">
                      <p>
                        Min. order ₹{c.minOrderAmount}
                        {c.maxDiscountAmount > 0 && c.discountType !== 'FREE_SHIPPING' ? ` · Max discount ₹${c.maxDiscountAmount}` : ''}
                      </p>
                      <p>
                        {isExpired ? `Expired on ${c.validUntil}` : `Valid until ${c.validUntil}`}
                        {c.firstOrderOnly ? ' · First order only' : ''}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={isExpired}
                    onClick={() => copyCode(c.code)}
                    className={`inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg border text-xs font-medium transition-colors ${
                      isExpired
                        ? 'border-[#E8E1DC] text-[#8A7D80] cursor-not-allowed bg-[#FCFBF9]'
                        : 'border-[#6B243B] text-[#6B243B] hover:bg-[#6B243B] hover:text-white'
                    }`}
                  >
                    {isExpired ? (
                      <span>Offer Expired</span>
                    ) : (
                      <>
                        {copied === c.code ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copied === c.code ? 'Copied Coupon' : 'Copy Coupon'}</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
        </div>
      </section>

      {/* Value Picks */}
      <section className="space-y-6">
        <h2 className="font-serif text-3xl font-semibold text-[#231C1E]">Seasonal Markdowns</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {bundles.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
};
