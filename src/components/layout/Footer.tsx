import React, { useState } from 'react';
import { apiRequest } from '../../services/api';
import { useStore } from '../../context/StoreContext';
import { resolveAssetUrl } from '../../utils/assetUrl';

export const Footer: React.FC = () => {
  const { navigate, notify } = useStore();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string }>('/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      notify(res.message);
      setEmail('');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to subscribe.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#F4F0ED] border-t border-[#E8E1DC] mt-20">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#E8E1DC]">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <h2 className="font-serif text-3xl font-semibold text-[#231C1E]">HerSpace</h2>
            <p className="text-sm text-[#5C5053] leading-relaxed max-w-xs">
              Her Beauty. Her Style. Her Space. Thoughtfully curated skincare, makeup, haircare, fashion and personal care.
            </p>
            <form onSubmit={handleSubscribe} className="pt-2 space-y-2 max-w-sm">
              <label htmlFor="newsletter-email" className="block text-xs font-medium text-[#231C1E]">
                Join the Beauty Journal
              </label>
              <div className="flex border border-[#D4C9C2] bg-white">
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="flex-1 px-3 py-2.5 text-sm bg-transparent focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2.5 bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D] transition-colors whitespace-nowrap shrink-0"
                >
                  {submitting ? 'Saving...' : 'Subscribe'}
                </button>
              </div>
            </form>
          </div>

          {/* Shop Links */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-sans text-xs font-semibold text-[#231C1E] tracking-wide">Shop</h3>
            <ul className="space-y-2.5 text-sm text-[#5C5053]">
              <li><button type="button" onClick={() => navigate({ page: 'catalog', category: 'skincare' })} className="hover:text-[#6B243B]">Skincare</button></li>
              <li><button type="button" onClick={() => navigate({ page: 'catalog', category: 'makeup' })} className="hover:text-[#6B243B]">Makeup</button></li>
              <li><button type="button" onClick={() => navigate({ page: 'catalog', category: 'haircare' })} className="hover:text-[#6B243B]">Haircare</button></li>
              <li><button type="button" onClick={() => navigate({ page: 'catalog', category: 'fashion' })} className="hover:text-[#6B243B]">Fashion & Accessories</button></li>
              <li><button type="button" onClick={() => navigate({ page: 'catalog', category: 'personal-care' })} className="hover:text-[#6B243B]">Personal Care</button></li>
            </ul>
          </div>

          {/* Discover */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-sans text-xs font-semibold text-[#231C1E] tracking-wide">Discover</h3>
            <ul className="space-y-2.5 text-sm text-[#5C5053]">
              <li><button type="button" onClick={() => navigate({ page: 'catalog', filter: 'new' })} className="hover:text-[#6B243B]">New Arrivals</button></li>
              <li><button type="button" onClick={() => navigate({ page: 'offers' })} className="hover:text-[#6B243B]">Offers & Bundles</button></li>
              <li><button type="button" onClick={() => navigate({ page: 'membership' })} className="hover:text-[#6B243B]">Rose, Gold & Platinum Rewards</button></li>
              <li><button type="button" onClick={() => navigate({ page: 'community' })} className="hover:text-[#6B243B]">Beauty Community</button></li>
              <li>
                <a
                  href={resolveAssetUrl('/assets/aistudio/HerSpace_Brand_and_Product_Image_Reference_d21931bf.pdf')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#6B243B]"
                >
                  Brand Reference Catalogue (PDF)
                </a>
              </li>
              <li><button type="button" onClick={() => navigate({ page: 'admin' })} className="hover:text-[#6B243B]">Admin Console</button></li>
            </ul>
          </div>

          {/* Customer Support */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-sans text-xs font-semibold text-[#231C1E] tracking-wide">Customer Care</h3>
            <ul className="space-y-2.5 text-sm text-[#5C5053]">
              <li>Mon – Sat, 10:00 AM – 7:00 PM IST</li>
              <li>care@herspace.example</li>
              <li>Free delivery above ₹200 (₹30 otherwise · First 3 orders free &amp; no GST)</li>
              <li>14-day easy returns on sealed items</li>
              <li>Sandbox payments active for preview</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5C5053]">
          <p>© {new Date().getFullYear()} HerSpace. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Privacy Policy</span>
            <span>Terms of Use</span>
            <span>Shipping & Returns</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
