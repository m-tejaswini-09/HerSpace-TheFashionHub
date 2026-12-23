import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CalendarHeart,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Gift,
  Package,
  Pause,
  Play,
  Search,
  Shirt,
  Sparkles,
  Star,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { resolveAssetUrl } from '../utils/assetUrl';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/products/ProductCard';
import { LuxuryCategoryTile } from '../components/category/LuxuryCategoryTile';
import { EntryBalloons } from '../components/common/EntryBalloons';
import { LUXURY_CATEGORIES } from '../config/luxuryCategories';
import type {
  AppRoute,
  BeautyArticle,
  Brand,
  Category,
  Coupon,
  MembershipConfig,
  Product,
  ProductReview,
} from '../types';

interface HeroPromoSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  offerText: string;
  couponCode: string;
  image: string;
  primaryLabel: string;
  primaryRoute: AppRoute;
  secondaryLabel: string;
  secondaryRoute: AppRoute;
}

const HERO_PROMO_BANNERS: HeroPromoSlide[] = [
  {
    id: 'luxury-beauty-edit',
    eyebrow: 'HerSpace Skincare & Beauty Edit',
    title: 'Luminous Rituals for Every Day',
    subtitle:
      'Frosted glass serums, cloud-soft creams, velvet lip colour, and fine fragrance curated for radiant daily rituals.',
    offerText: 'Flat 15% Off Beauty',
    couponCode: 'BEAUTY15',
    image: '/src/assets/images/banner_entry_luxury_edit_1798034803687.jpg',
    primaryLabel: 'Shop Now',
    primaryRoute: { page: 'category', slug: 'skincare' },
    secondaryLabel: 'Explore All Offers',
    secondaryRoute: { page: 'offers' },
  },
  {
    id: 'makeup-atelier-edit',
    eyebrow: 'Atelier Colour Cosmetics',
    title: 'Velvet Lipsticks & Soft-Focus Glow',
    subtitle:
      'Shade-rich matte lipsticks, luminous coral blushes, pastel palettes, and satin foundations across 30+ shades.',
    offerText: 'Flat 15% Off Makeup',
    couponCode: 'BEAUTY15',
    image: '/src/assets/images/banner_promo_makeup_atelier_1798034803814.jpg',
    primaryLabel: 'Shop Makeup',
    primaryRoute: { page: 'category', slug: 'makeup' },
    secondaryLabel: 'Virtual Try-On',
    secondaryRoute: { page: 'tryon' },
  },
  {
    id: 'fashion-soiree-edit',
    eyebrow: 'Womenswear & Signature Carryalls',
    title: 'Silk Silhouettes & Quilted Classics',
    subtitle:
      'Fluid slip dresses, tailored blazers, quilted leather handbags, and sculpted heels in luminous pastel hues.',
    offerText: 'Flat 20% Off Fashion',
    couponCode: 'FASHION20',
    image: '/src/assets/images/banner_promo_fashion_soiree_1798034806698.jpg',
    primaryLabel: 'Shop Fashion',
    primaryRoute: { page: 'category', slug: 'fashion' },
    secondaryLabel: 'Shop Handbags',
    secondaryRoute: { page: 'category', slug: 'handbags' },
  },
];

type CarouselTab = 'trending' | 'skincare' | 'makeup' | 'haircare' | 'fashion' | 'personalCare';

interface HomePayload {
  categories: Category[];
  categoryCounts?: Record<string, number>;
  totalBrands?: number;
  totalProducts?: number;
  brands: Brand[];
  trending: Product[];
  bestsellers: Product[];
  newArrivals: Product[];
  departmentShelves?: {
    skincare: Product[];
    makeup: Product[];
    haircare: Product[];
    fashion: Product[];
    personalCare: Product[];
  };
  coupons: Coupon[];
  memberships: MembershipConfig[];
  articles: BeautyArticle[];
  reviews: ProductReview[];
}

export const HomePage: React.FC = () => {
  const { navigate, openChatWithPrompt, user, notify } = useStore();
  const [data, setData] = useState<HomePayload | null>(null);
  const [activeTab, setActiveTab] = useState<CarouselTab>('trending');
  const [heroSearch, setHeroSearch] = useState('');
  const [activePromoIndex, setActivePromoIndex] = useState(0);
  const [promoPaused, setPromoPaused] = useState(false);
  const [copiedCode, setCopiedCode] = useState('');
  const carouselRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    apiRequest<HomePayload>('/home')
      .then(setData)
      .catch(() => {});
  }, [user?.id]);

  useEffect(() => {
    if (promoPaused) return;
    const timer = window.setInterval(() => {
      setActivePromoIndex((prev) => (prev + 1) % HERO_PROMO_BANNERS.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [promoPaused]);

  useEffect(() => {
    if (carouselRef.current) {
      carouselRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  }, [activeTab]);

  const activePromo = HERO_PROMO_BANNERS[activePromoIndex] || HERO_PROMO_BANNERS[0];

  const stepPromo = (dir: 'prev' | 'next') => {
    setActivePromoIndex((prev) =>
      dir === 'next'
        ? (prev + 1) % HERO_PROMO_BANNERS.length
        : (prev - 1 + HERO_PROMO_BANNERS.length) % HERO_PROMO_BANNERS.length,
    );
  };

  const scrollCarousel = (dir: 'prev' | 'next') => {
    const el = carouselRef.current;
    if (!el) return;
    const distance = Math.max(300, Math.round(el.clientWidth * 0.78));
    el.scrollBy({ left: dir === 'next' ? distance : -distance, behavior: 'smooth' });
  };

  const copyCoupon = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    notify(`Coupon ${code} copied. Apply it in your bag.`);
    window.setTimeout(() => setCopiedCode(''), 2000);
  };

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroSearch.trim();
    if (!q) return;
    navigate({ page: 'catalog', category: 'all', q });
  };

  const carouselTabs: { id: CarouselTab; label: string }[] = [
    { id: 'trending', label: 'Trending' },
    { id: 'skincare', label: 'Skincare' },
    { id: 'makeup', label: 'Makeup' },
    { id: 'haircare', label: 'Haircare' },
    { id: 'fashion', label: 'Fashion' },
    { id: 'personalCare', label: 'Perfumes & Body' },
  ];

  const getCarouselProducts = (): Product[] => {
    if (!data) return [];
    if (activeTab === 'trending') return data.trending.length > 0 ? data.trending : data.bestsellers;
    return data.departmentShelves?.[activeTab] || data.bestsellers;
  };

  const carouselProducts = getCarouselProducts();

  return (
    <div className="bg-[#FCFBF9] text-[#231C1E] overflow-x-hidden">
      {/* =================================================================
          INTRODUCTORY SECTION — Minimal Luxury Blush Editorial Welcome
         ================================================================= */}
      <section
        aria-label="Welcome to HerSpace"
        className="relative overflow-hidden bg-gradient-to-b from-[#FCEEF2] via-[#FAF2F4] to-[#FCFBF9] border-b border-[#EFE1E5]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(255,232,239,0.85),transparent_55%),radial-gradient(ellipse_at_top_right,rgba(245,238,252,0.75),transparent_55%),radial-gradient(ellipse_at_bottom,rgba(252,243,232,0.75),transparent_65%)]"
        />
        <EntryBalloons />
        <div className="relative z-10 max-w-[1320px] mx-auto px-12 sm:px-16 md:px-20 py-7 sm:py-9 text-center">
          <div className="max-w-2xl mx-auto space-y-2">
            <div aria-hidden="true" className="w-10 h-px bg-[#C8A97E]/80 mx-auto mb-2.5" />
            <h1 className="font-serif text-[28px] sm:text-[36px] lg:text-[42px] font-semibold tracking-[-0.015em] text-[#231C1E] leading-[1.12]">
              Your World. Your Beauty. Your Style.
            </h1>
            <p className="text-[13px] sm:text-[15px] text-[#5C5053] leading-relaxed max-w-xl mx-auto">
              Discover beauty, fashion and everything that makes you feel uniquely you.
            </p>
          </div>
        </div>
      </section>

      {/* =================================================================
          0. MAIN ENTRY PROMOTIONAL BANNER CAROUSEL
         ================================================================= */}
      <section aria-label="Featured promotional campaigns" className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7 pb-4">
        <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] lg:aspect-[21/9] max-h-[500px] rounded-2xl sm:rounded-3xl overflow-hidden bg-[#FDF6F3] border border-[#EADAD0] shadow-[0_22px_48px_-24px_rgba(107,36,59,0.24)]">
          {HERO_PROMO_BANNERS.map((slide, idx) => (
            <img
              key={slide.id}
              src={resolveAssetUrl(slide.image)}
              alt={slide.title}
              referrerPolicy="no-referrer"
              className={`absolute inset-0 w-full h-full object-cover object-center brightness-[1.03] contrast-[1.03] saturate-[1.06] transition-opacity duration-700 ${
                idx === activePromoIndex ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            />
          ))}

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#1C1316]/84 via-[#1C1316]/40 to-[#1C1316]/10 sm:bg-gradient-to-r sm:from-[#1C1316]/80 sm:via-[#1C1316]/38 sm:to-transparent"
          />

          <div className="relative z-10 h-full flex flex-col justify-end sm:justify-center p-6 sm:p-10 lg:p-14 max-w-2xl space-y-2.5 sm:space-y-3.5">
            <p className="text-[11px] sm:text-xs font-medium tracking-[0.14em] uppercase text-[#F3DADF]">
              {activePromo.eyebrow}
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl lg:text-[52px] font-semibold text-[#FCFBF9] leading-[1.06]">
              {activePromo.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#F7ECEF]/95 max-w-md leading-relaxed">
              {activePromo.subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#E6CFAF]">
              <span>{activePromo.offerText}</span>
              <span aria-hidden="true" className="text-[#FCFBF9]/45">·</span>
              <button
                type="button"
                onClick={() => copyCoupon(activePromo.couponCode)}
                className="inline-flex items-center gap-1.5 font-mono text-xs text-[#FCFBF9] bg-[#FCFBF9]/15 hover:bg-[#FCFBF9]/25 border border-[#FCFBF9]/30 backdrop-blur-sm px-2.5 py-0.5 rounded-md transition-colors"
              >
                <span>Code {activePromo.couponCode}</span>
                {copiedCode === activePromo.couponCode ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => navigate(activePromo.primaryRoute)}
                className="inline-flex items-center gap-2 px-6 py-2.5 sm:py-3 rounded-full bg-[#FCFBF9] text-[#231C1E] text-xs sm:text-sm font-semibold hover:bg-[#FCE8EE] transition-colors whitespace-nowrap shrink-0 shadow-sm"
              >
                <span>{activePromo.primaryLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate(activePromo.secondaryRoute)}
                className="px-5 py-2.5 sm:py-3 rounded-full border border-[#FCFBF9]/45 bg-[#1C1316]/25 backdrop-blur-sm text-[#FCFBF9] text-xs sm:text-sm font-medium hover:bg-[#FCFBF9]/15 transition-colors whitespace-nowrap shrink-0"
              >
                {activePromo.secondaryLabel}
              </button>
            </div>
          </div>

          {/* Slide Navigation Controls */}
          <div className="absolute bottom-4 right-4 z-10 flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#1C1316]/45 backdrop-blur-sm">
              {HERO_PROMO_BANNERS.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActivePromoIndex(idx)}
                  aria-label={`View slide ${idx + 1}: ${slide.title}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === activePromoIndex ? 'w-5 bg-[#FCFBF9]' : 'w-1.5 bg-[#FCFBF9]/45 hover:bg-[#FCFBF9]/75'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => stepPromo('prev')}
              aria-label="Previous promotional banner"
              className="p-2 rounded-full bg-[#1C1316]/50 text-white hover:bg-[#1C1316]/80 backdrop-blur-sm transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => stepPromo('next')}
              aria-label="Next promotional banner"
              className="p-2 rounded-full bg-[#1C1316]/50 text-white hover:bg-[#1C1316]/80 backdrop-blur-sm transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setPromoPaused((p) => !p)}
              aria-label={promoPaused ? 'Resume promotional banner rotation' : 'Pause promotional banner rotation'}
              className="p-2 rounded-full bg-[#1C1316]/50 text-white hover:bg-[#1C1316]/80 backdrop-blur-sm transition-colors"
            >
              {promoPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </section>

      {/* =================================================================
          1. SEARCH & DISCOVERY BAR (No Duplicate Category Cards)
         ================================================================= */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-8 border-b border-[#E8E1DC]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <form onSubmit={handleQuickSearch} className="flex items-center bg-white border border-[#E8E1DC] rounded-full pl-4 pr-1.5 py-1.5 w-full lg:w-96 shadow-[0_6px_18px_-12px_rgba(35,28,30,0.18)]">
            <Search className="w-4 h-4 text-[#8A7D80] shrink-0 mr-2" />
            <input
              type="text"
              value={heroSearch}
              onChange={(e) => setHeroSearch(e.target.value)}
              placeholder="Search face wash, Ruby Woo, Minimalist..."
              className="flex-1 min-w-0 bg-transparent text-xs text-[#231C1E] placeholder-[#8A7D80] focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-1.5 rounded-full bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D] whitespace-nowrap shrink-0 transition-colors"
            >
              Search
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3 text-xs text-[#5C5053]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span><strong className="text-[#231C1E] tabular-nums">{data?.totalBrands || 330}+</strong> Curated Brands</span>
              <span aria-hidden="true">·</span>
              <span><strong className="text-[#231C1E] tabular-nums">{data?.totalProducts || 500}+</strong> Beauty &amp; Fashion SKUs</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => navigate({ page: 'tryon' })}
                className="px-4 py-1.5 rounded-full bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D] whitespace-nowrap"
              >
                Virtual Try-On Studio
              </button>
              <button
                type="button"
                onClick={() => navigate({ page: 'catalog', category: 'makeup', subcategory: 'Lipsticks' })}
                className="px-4 py-1.5 rounded-full border border-[#E8E1DC] bg-white text-[#231C1E] text-xs font-medium hover:border-[#6B243B] hover:text-[#6B243B] whitespace-nowrap"
              >
                Browse Lipstick Shades
              </button>
              <button
                type="button"
                onClick={() => openChatWithPrompt('Suggest a morning and night routine under ₹1,500.')}
                className="px-4 py-1.5 rounded-full border border-[#E8E1DC] bg-white text-[#231C1E] text-xs font-medium hover:border-[#6B243B] hover:text-[#6B243B] whitespace-nowrap"
              >
                Ask HerSpace Muse
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          2. SHOP BY CATEGORY — 10 Luxury Product-Only Category Tiles
         ================================================================= */}
      <section className="relative bg-gradient-to-b from-[#FCFBF9] via-[#FDF6F8]/80 to-[#FCFBF9]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-18 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8">
            <div className="space-y-1">
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#B78478]">
                Curated Departments
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#231C1E]">
                Shop by Category
              </h2>
              <p className="text-xs sm:text-sm text-[#5C5053] max-w-xl">
                Step into ten dedicated luxury destinations — each featuring curated product films, brand edits, and refined filtering.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate({ page: 'catalog', category: 'all' })}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6B243B] hover:underline whitespace-nowrap shrink-0 self-start sm:self-end"
            >
              <span>View Full Catalogue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-4 sm:gap-x-5 gap-y-7">
            {LUXURY_CATEGORIES.map((cat) => (
              <LuxuryCategoryTile
                key={cat.slug}
                category={cat}
                onSelect={(selected) => navigate({ page: 'category', slug: selected.slug })}
              />
            ))}
          </div>

          {/* Dual Homepage Luxury Promotional Banners */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-12">
            {[
              {
                title: 'Botanical Hair & Skin Sanctuary',
                eyebrow: 'Haircare & Skincare Rituals · Flat 15% Off (BEAUTY15)',
                image: '/src/assets/images/banner_promo_haircare_ritual_1798034804899.jpg',
                cta: 'Shop Haircare',
                route: { page: 'category', slug: 'haircare' } as AppRoute,
              },
              {
                title: 'Watches, Eyewear & Silk Accents',
                eyebrow: 'Finishing Touches Edit · Extra 10% Off (ACCESSORY10)',
                image: '/src/assets/images/banner_promo_accessories_edit_1798034805338.jpg',
                cta: 'Shop Accessories',
                route: { page: 'category', slug: 'accessories' } as AppRoute,
              },
            ].map((promo) => (
              <div
                key={promo.title}
                onClick={() => navigate(promo.route)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(promo.route);
                  }
                }}
                className="group relative aspect-[16/9] rounded-2xl overflow-hidden bg-[#FDF6F3] border border-[#EADAD0] shadow-[0_14px_32px_-18px_rgba(107,36,59,0.2)] cursor-pointer text-left"
              >
                <img
                  src={resolveAssetUrl(promo.image)}
                  alt={promo.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center brightness-[1.03] saturate-[1.06] transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-[#1C1316]/82 via-[#1C1316]/44 to-transparent"
                />
                <div className="absolute inset-0 p-6 sm:p-8 flex flex-col justify-end max-w-md space-y-2">
                  <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#E6CFAF]">
                    {promo.eyebrow}
                  </p>
                  <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#FCFBF9] leading-tight">
                    {promo.title}
                  </h3>
                  <div className="pt-1">
                    <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FCFBF9] text-[#231C1E] text-xs font-semibold group-hover:bg-[#FCE8EE] transition-colors">
                      <span>{promo.cta}</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

        {/* Luxury Coupons & Offers Strip */}
        {data?.coupons && data.coupons.length > 0 && (() => {
          const today = new Date().toISOString().slice(0, 10);
          const priority = ['HERSPACE10', 'BEAUTY15', 'FASHION20', 'ACCESSORY10', 'FREESHIP', 'LUXURY25'];
          const featuredCoupons = [...data.coupons]
            .filter((c) => c.isActive && today >= c.validFrom && today <= c.validUntil)
            .sort((a, b) => {
              const ia = priority.indexOf(a.code.toUpperCase());
              const ib = priority.indexOf(b.code.toUpperCase());
              return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
            })
            .slice(0, 6);

          return (
            <div className="mt-12 bg-[#F4F0ED] border border-[#E8E1DC] rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-medium tracking-[0.16em] text-[#B78478]">Coupons &amp; Offers</p>
                  <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#231C1E]">
                    Privileges for Your Bag
                  </h3>
                  <p className="text-xs text-[#5C5053]">
                    One promotional coupon may be applied per order at checkout. Discounts validate automatically.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'offers' })}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B243B] hover:underline whitespace-nowrap shrink-0 self-start sm:self-end"
                >
                  <span>View All Offers</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {featuredCoupons.map((c) => (
                  <div
                    key={c.id}
                    className="bg-white rounded-xl border border-[#E8E1DC] p-4 flex flex-col justify-between gap-3 hover:border-[#C8A97E] transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-sm font-semibold text-[#6B243B]">{c.code}</span>
                        <span className="text-[11px] font-medium text-[#2C6B4E]">Valid</span>
                      </div>
                      <p className="font-serif text-lg font-semibold text-[#231C1E] leading-snug">{c.title}</p>
                      <p className="text-xs text-[#5C5053] leading-relaxed">{c.description}</p>
                      <p className="text-[11px] text-[#8A7D80] pt-1 tabular-nums">
                        Min. ₹{c.minOrderAmount}
                        {c.maxDiscountAmount > 0 && c.discountType !== 'FREE_SHIPPING' ? ` · Up to ₹${c.maxDiscountAmount} off` : ''}
                        {' · '}Valid till {c.validUntil}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyCoupon(c.code)}
                      className="inline-flex items-center justify-center gap-1.5 py-2 border border-[#6B243B] text-[#6B243B] rounded-lg text-xs font-medium hover:bg-[#6B243B] hover:text-white transition-colors"
                    >
                      {copiedCode === c.code ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedCode === c.code ? 'Copied Coupon' : 'Copy Coupon'}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}
        </div>
      </section>

      {/* =================================================================
          3. TRENDING NOW — Interactive Product Carousel
         ================================================================= */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] text-[#B78478]">Most Loved</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#231C1E] mt-1">
              Trending Now
            </h2>
          </div>

          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {carouselTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'bg-[#6B243B] text-white'
                      : 'bg-[#F4F0ED] text-[#5C5053] hover:text-[#231C1E]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => scrollCarousel('prev')}
                aria-label="Scroll previous products"
                className="p-2.5 rounded-full border border-[#E8E1DC] bg-white text-[#231C1E] hover:border-[#6B243B] hover:text-[#6B243B] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel('next')}
                aria-label="Scroll next products"
                className="p-2.5 rounded-full border border-[#E8E1DC] bg-white text-[#231C1E] hover:border-[#6B243B] hover:text-[#6B243B] transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div
          ref={carouselRef}
          className="flex gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-4 -mx-1 px-1"
        >
          {carouselProducts.map((product) => (
            <div
              key={product.id}
              className="snap-start shrink-0 w-[285px] sm:w-[305px] lg:w-[315px]"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </section>

      {/* =================================================================
          4. HERSPACE WORLD — Interactive Experiences Showcase
         ================================================================= */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-7">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] text-[#B78478]">Interactive Experiences</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#231C1E] mt-1">
              More Than Shopping. It&apos;s Your World.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'hub', tab: 'style-match' })}
            className="text-xs font-medium text-[#6B243B] hover:underline whitespace-nowrap shrink-0 self-start sm:self-end"
          >
            Open Style &amp; Occasion Hub →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            {
              title: 'Discovery Box',
              desc: 'Curate 5–8 minis with trial points and unlock full-size upgrades.',
              icon: Package,
              route: { page: 'discovery' } as AppRoute,
              cta: 'Build a Box',
            },
            {
              title: 'Virtual Try-On',
              desc: 'Upload photo or camera to compare lipsticks, blush & eye looks.',
              icon: Sparkles,
              route: { page: 'tryon' } as AppRoute,
              cta: 'Try Shades',
            },
            {
              title: 'Digital Wardrobe',
              desc: 'Upload closet pieces, build outfits and plan your week.',
              icon: Shirt,
              route: { page: 'wardrobe' } as AppRoute,
              cta: 'Open Closet',
            },
            {
              title: 'Freebie Studio',
              desc: 'Track spend milestones and choose eligible checkout gifts.',
              icon: Gift,
              route: { page: 'freebies' } as AppRoute,
              cta: 'View Gifts',
            },
            {
              title: 'Beauty Hub',
              desc: 'Style Match, Occasion Planner, Calendar & Beauty Shelf.',
              icon: CalendarHeart,
              route: { page: 'hub', tab: 'style-match' } as AppRoute,
              cta: 'Explore Hub',
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <button
                key={feat.title}
                type="button"
                onClick={() => navigate(feat.route)}
                className="group bg-white border border-[#E8E1DC] hover:border-[#6B243B] rounded-2xl p-5 text-left flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-0.5"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-full bg-[#FDF5F7] text-[#6B243B] flex items-center justify-center">
                    <Icon className="w-5 h-5" strokeWidth={1.6} />
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-[#231C1E] group-hover:text-[#6B243B] transition-colors">
                    {feat.title}
                  </h3>
                  <p className="text-xs text-[#5C5053] leading-relaxed">{feat.desc}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#6B243B]">
                  <span>{feat.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* =================================================================
          5. PREMIUM MEMBERSHIP PROMOTION — "More Love. More Rewards."
         ================================================================= */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#2C1A21] via-[#4A1D2E] to-[#241A1D] text-[#FCFBF9] p-8 sm:p-12 lg:p-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
            <div className="lg:col-span-5 space-y-5">
              <p className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.18em] text-[#E6CFAF]">
                <Gift className="w-4 h-4" />
                <span>HerSpace Rewards</span>
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-[#FCFBF9] leading-[1.06]">
                More Love. More Rewards.
              </h2>
              <p className="text-sm sm:text-[15px] text-[#F4ECEE]/85 leading-relaxed">
                Every eligible order moves you closer to Glow, Luxe, and Elite privileges — unlocking automatic discounts, birthday surprises, early access, and complimentary beauty gifts.
              </p>
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() => navigate({ page: 'membership' })}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#E6CFAF] text-[#231C1E] text-xs sm:text-sm font-semibold hover:bg-[#FCFBF9] transition-colors whitespace-nowrap"
                >
                  <span>Explore Membership</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                {!user && (
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'auth', mode: 'register' })}
                    className="px-6 py-3 rounded-full border border-[#FCFBF9]/35 text-[#FCFBF9] text-xs sm:text-sm font-medium hover:bg-[#FCFBF9]/10 transition-colors whitespace-nowrap"
                  >
                    Join Free Today
                  </button>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {(data?.memberships || []).map((tier) => (
                <div
                  key={tier.tier}
                  className="rounded-2xl bg-[#FCFBF9]/8 border border-[#E6CFAF]/25 backdrop-blur-sm p-6 space-y-3"
                >
                  <p className="text-xs text-[#E6CFAF] tabular-nums">
                    {tier.minSpend === 0 ? 'Complimentary' : `From ₹${tier.minSpend.toLocaleString('en-IN')}`}
                  </p>
                  <h3 className="font-serif text-2xl font-semibold text-[#FCFBF9]">
                    {tier.displayName}
                  </h3>
                  <p className="text-sm font-medium text-[#EBD4DA]">
                    {tier.discountPercent > 0
                      ? `${tier.discountPercent}% off every order`
                      : '10% off with HERSPACE10'}
                  </p>
                  <ul className="space-y-1.5 text-xs text-[#F4ECEE]/80 pt-3 border-t border-[#FCFBF9]/12">
                    {tier.benefits.slice(0, 3).map((b) => (
                      <li key={b}>· {b}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          6. SHOP BY BRAND, JOURNAL & VERIFIED REVIEWS
         ================================================================= */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-20">
        {/* Shop by Brand */}
        <div className="space-y-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-[#E8E1DC]">
            <div>
              <p className="text-xs font-medium tracking-[0.14em] text-[#B78478]">Shop by Brand</p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#231C1E] mt-1">
                {data?.totalBrands || 330}+ Indian, K-Beauty &amp; Global Brands
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate({ page: 'catalog', category: 'all' })}
              className="text-xs font-medium text-[#6B243B] hover:underline whitespace-nowrap shrink-0"
            >
              Browse All Brands →
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-4 gap-y-4 text-center">
            {(data?.brands || []).slice(0, 24).map((brand) => (
              <button
                key={brand.id}
                type="button"
                onClick={() => navigate({ page: 'catalog', category: 'all', brand: brand.slug })}
                className="group p-3 rounded-xl bg-white border border-[#E8E1DC] hover:border-[#6B243B] transition-colors"
              >
                <span className="block font-serif text-lg font-semibold text-[#231C1E] group-hover:text-[#6B243B] transition-colors leading-tight truncate">
                  {brand.name}
                </span>
                <span className="block text-[11px] text-[#5C5053] mt-0.5 truncate">{brand.origin}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Articles */}
        <div className="space-y-8">
          <div className="flex items-end justify-between gap-4 pb-5 border-b border-[#E8E1DC]">
            <div>
              <p className="text-xs font-medium tracking-[0.14em] text-[#B78478]">Beauty Community</p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#231C1E] mt-1">
                Tutorials &amp; Ritual Guides
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate({ page: 'community' })}
              className="text-sm font-medium text-[#6B243B] hover:underline whitespace-nowrap shrink-0"
            >
              Read Journal
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {(data?.articles || []).map((article) => (
              <article
                key={article.id}
                onClick={() => navigate({ page: 'community' })}
                className="group cursor-pointer space-y-3"
              >
                <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-[#F4F0ED] border border-[#E8E1DC]">
                  <img
                    src={resolveAssetUrl(article.coverImageUrl)}
                    alt={article.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <p className="text-xs text-[#5C5053]">
                  {article.category} · {article.readTimeMinutes} min read
                </p>
                <h3 className="font-serif text-2xl font-semibold text-[#231C1E] group-hover:text-[#6B243B] transition-colors leading-snug">
                  {article.title}
                </h3>
                <p className="text-sm text-[#5C5053] line-clamp-2">{article.excerpt}</p>
              </article>
            ))}
          </div>
        </div>

        {/* Customer Reviews */}
        <div className="pt-8 border-t border-[#E8E1DC] space-y-8">
          <div className="text-center">
            <p className="text-xs font-medium tracking-[0.14em] text-[#B78478]">Community Notes</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#231C1E] mt-1">
              Verified Reflections
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(data?.reviews || []).map((review) => (
              <blockquote
                key={review.id}
                className="bg-white rounded-2xl border border-[#E8E1DC] p-7 space-y-3.5"
              >
                <div
                  className="flex items-center gap-0.5 text-[#C8A97E]"
                  aria-label={`${review.rating} out of 5 stars`}
                >
                  {Array.from({ length: review.rating }).map((_, idx) => (
                    <Star key={idx} className="w-3.5 h-3.5" fill="currentColor" />
                  ))}
                </div>
                <p className="font-serif text-xl font-semibold text-[#231C1E]">{review.title}</p>
                <p className="text-sm text-[#5C5053] leading-relaxed">{review.comment}</p>
                <footer className="text-xs text-[#5C5053] pt-3 border-t border-[#E8E1DC]">
                  {review.reviewerName} · Verified Buyer
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
