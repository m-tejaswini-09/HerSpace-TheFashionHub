import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, SlidersHorizontal, X } from 'lucide-react';
import { apiRequest } from '../services/api';
import { resolveAssetUrl } from '../utils/assetUrl';
import { useStore } from '../context/StoreContext';
import {
  getLuxuryCategory,
  LUXURY_CATEGORIES,
  type LuxuryCategoryConfig,
} from '../config/luxuryCategories';
import { CategoryVideoBanner } from '../components/category/CategoryVideoBanner';
import { ProductCard } from '../components/products/ProductCard';
import type { Brand, Product } from '../types';

type SortOption = 'popular' | 'newest' | 'price_asc' | 'price_desc' | 'rating' | 'discount';

const ShelfRow: React.FC<{
  eyebrow: string;
  title: string;
  products: Product[];
}> = ({ eyebrow, title, products }) => {
  const rowRef = useRef<HTMLDivElement | null>(null);
  if (products.length === 0) return null;

  const scroll = (dir: 'prev' | 'next') => {
    const el = rowRef.current;
    if (!el) return;
    const distance = Math.max(280, Math.round(el.clientWidth * 0.78));
    el.scrollBy({ left: dir === 'next' ? distance : -distance, behavior: 'smooth' });
  };

  return (
    <section className="space-y-5">
      <div className="flex items-end justify-between gap-4 border-b border-[#E8E1DC] pb-4">
        <div>
          <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#B78478]">
            {eyebrow}
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#231C1E] mt-1">
            {title}
          </h2>
        </div>
        {products.length > 3 && (
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => scroll('prev')}
              aria-label={`Scroll previous ${title}`}
              className="p-2 rounded-full border border-[#E8E1DC] bg-white text-[#231C1E] hover:border-[#6B243B] hover:text-[#6B243B] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scroll('next')}
              aria-label={`Scroll next ${title}`}
              className="p-2 rounded-full border border-[#E8E1DC] bg-white text-[#231C1E] hover:border-[#6B243B] hover:text-[#6B243B] transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      <div
        ref={rowRef}
        className="flex gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2 -mx-1 px-1"
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="snap-start shrink-0 w-[265px] sm:w-[285px] lg:w-[295px]"
          >
            <ProductCard product={product} compact />
          </div>
        ))}
      </div>
    </section>
  );
};

export const CategoryPage: React.FC = () => {
  const { route, navigate, brands } = useStore();
  const slug = route.page === 'category' ? route.slug : 'skincare';
  const category: LuxuryCategoryConfig = getLuxuryCategory(slug) || LUXURY_CATEGORIES[0];

  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeSubKey, setActiveSubKey] = useState<string>('all');
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [selectedConcern, setSelectedConcern] = useState<string>('all');
  const [minRating, setMinRating] = useState<number>(0);
  const [priceBand, setPriceBand] = useState<'all' | 'under500' | '500to1500' | '1500to3000' | 'over3000'>('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const gridRef = useRef<HTMLDivElement | null>(null);

  // Sync route-level subcategory/brand params whenever category changes
  useEffect(() => {
    setActiveSubKey(route.page === 'category' && route.subcategory ? route.subcategory : 'all');
    setSelectedBrand(route.page === 'category' && route.brand ? route.brand : 'all');
    setSelectedConcern('all');
    setMinRating(0);
    setPriceBand('all');
    setInStockOnly(false);
    setSortBy('popular');
  }, [category.slug, route.page === 'category' ? route.subcategory : undefined, route.page === 'category' ? route.brand : undefined]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    params.set('category', category.queryCategory);
    if (category.allowedSubcategories.length > 0) {
      params.set('subcategories', category.allowedSubcategories.join(','));
    }

    apiRequest<{ products: Product[] }>(`/products?${params.toString()}`)
      .then((res) => {
        if (!active) return;
        setAllProducts(res.products || []);
      })
      .catch(() => {
        if (!active) return;
        setAllProducts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category.slug, category.queryCategory, category.allowedSubcategories]);

  // Brands genuinely stocked in this category
  const categoryBrands = useMemo(() => {
    const counts = new Map<string, { slug: string; name: string; count: number; origin: string }>();
    const originMap = new Map<string, Brand>(brands.map((b) => [b.slug, b]));
    for (const p of allProducts) {
      const existing = counts.get(p.brandSlug);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(p.brandSlug, {
          slug: p.brandSlug,
          name: p.brandName,
          count: 1,
          origin: originMap.get(p.brandSlug)?.origin || '',
        });
      }
    }
    return Array.from(counts.values()).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [allProducts, brands]);

  // Curated shelves computed directly from category's live DB products
  const popularProducts = useMemo(() => {
    return [...allProducts]
      .sort((a, b) => b.reviewCount - a.reviewCount || b.ratingAvg - a.ratingAvg)
      .slice(0, 8);
  }, [allProducts]);

  const trendingProducts = useMemo(() => {
    const flagged = allProducts.filter((p) => p.isTrending);
    if (flagged.length >= 4) return flagged.slice(0, 8);
    return [...allProducts]
      .sort((a, b) => Number(b.isTrending) - Number(a.isTrending) || Number(b.isNewArrival) - Number(a.isNewArrival) || b.ratingAvg - a.ratingAvg)
      .slice(0, 8);
  }, [allProducts]);

  const bestsellerProducts = useMemo(() => {
    const flagged = allProducts.filter((p) => p.isBestseller);
    if (flagged.length >= 4) return flagged.slice(0, 8);
    return [...allProducts]
      .sort((a, b) => Number(b.isBestseller) - Number(a.isBestseller) || b.ratingAvg - a.ratingAvg)
      .slice(0, 8);
  }, [allProducts]);

  const activeSubTab = useMemo(
    () => category.subcategoryTabs.find((t) => t.key === activeSubKey) || category.subcategoryTabs[0],
    [category.subcategoryTabs, activeSubKey],
  );

  // Filtered + sorted product grid
  const filteredProducts = useMemo(() => {
    let items = [...allProducts];

    if (activeSubTab && activeSubTab.key !== 'all') {
      const subSet = new Set(activeSubTab.matchSubcategories.map((s) => s.toLowerCase()));
      const kws = (activeSubTab.matchKeywords || []).map((k) => k.toLowerCase());
      items = items.filter((p) => {
        if (subSet.size > 0) {
          return subSet.has(p.subcategory.toLowerCase());
        }
        if (kws.length > 0) {
          const hay = `${p.name} ${p.subcategory} ${p.description} ${p.tags.join(' ')}`.toLowerCase();
          return kws.some((kw) => {
            const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            return new RegExp(`\\b${escaped}s?\\b`, 'i').test(hay);
          });
        }
        return false;
      });
    }

    if (selectedBrand !== 'all') {
      items = items.filter((p) => p.brandSlug === selectedBrand);
    }

    if (selectedConcern !== 'all') {
      const c = selectedConcern.toLowerCase();
      items = items.filter((p) => {
        const hay = [
          ...p.skinTypes,
          ...p.hairTypes,
          ...p.occasions,
          ...p.tags,
          ...p.benefits,
          p.finish || '',
          p.description,
          p.ingredients,
        ]
          .join(' ')
          .toLowerCase();
        return hay.includes(c);
      });
    }

    if (minRating > 0) {
      items = items.filter((p) => p.ratingAvg >= minRating);
    }

    if (priceBand === 'under500') items = items.filter((p) => p.price < 500);
    if (priceBand === '500to1500') items = items.filter((p) => p.price >= 500 && p.price <= 1500);
    if (priceBand === '1500to3000') items = items.filter((p) => p.price > 1500 && p.price <= 3000);
    if (priceBand === 'over3000') items = items.filter((p) => p.price > 3000);

    if (inStockOnly) {
      items = items.filter((p) => p.inStock && p.stockQuantity > 0);
    }

    switch (sortBy) {
      case 'newest':
        items.sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival) || b.id - a.id);
        break;
      case 'price_asc':
        items.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        items.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        items.sort((a, b) => b.ratingAvg - a.ratingAvg || b.reviewCount - a.reviewCount);
        break;
      case 'discount':
        items.sort((a, b) => b.discountPercent - a.discountPercent);
        break;
      case 'popular':
      default:
        items.sort(
          (a, b) =>
            Number(b.isBestseller) - Number(a.isBestseller) ||
            b.reviewCount - a.reviewCount ||
            b.ratingAvg - a.ratingAvg,
        );
    }

    return items;
  }, [allProducts, activeSubTab, selectedBrand, selectedConcern, minRating, priceBand, inStockOnly, sortBy]);

  const hasActiveFilters =
    activeSubKey !== 'all' ||
    selectedBrand !== 'all' ||
    selectedConcern !== 'all' ||
    minRating > 0 ||
    priceBand !== 'all' ||
    inStockOnly;

  const resetFilters = () => {
    setActiveSubKey('all');
    setSelectedBrand('all');
    setSelectedConcern('all');
    setMinRating(0);
    setPriceBand('all');
    setInStockOnly(false);
    setSortBy('popular');
  };

  const scrollToGrid = () => {
    gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const FilterControls = (
    <div className="space-y-6">
      {/* Subcategory / Product Type */}
      <div className="space-y-2.5">
        <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5053]">
          Product Type
        </label>
        <select
          value={activeSubKey}
          onChange={(e) => setActiveSubKey(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-[#E8E1DC] bg-white text-xs text-[#231C1E] focus:border-[#6B243B] focus:outline-none"
        >
          {category.subcategoryTabs.map((tab) => (
            <option key={tab.key} value={tab.key}>
              {tab.label}
            </option>
          ))}
        </select>
      </div>

      {/* Brand */}
      <div className="space-y-2.5">
        <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5053]">
          Brand
        </label>
        <select
          value={selectedBrand}
          onChange={(e) => setSelectedBrand(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-[#E8E1DC] bg-white text-xs text-[#231C1E] focus:border-[#6B243B] focus:outline-none"
        >
          <option value="all">All Brands ({categoryBrands.length})</option>
          {categoryBrands.map((b) => (
            <option key={b.slug} value={b.slug}>
              {b.name} ({b.count})
            </option>
          ))}
        </select>
      </div>

      {/* Price */}
      <div className="space-y-2.5">
        <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5053]">
          Price Range
        </label>
        <div className="space-y-1.5 text-xs">
          {[
            { id: 'all', label: 'Any Price' },
            { id: 'under500', label: 'Under ₹500' },
            { id: '500to1500', label: '₹500 – ₹1,500' },
            { id: '1500to3000', label: '₹1,500 – ₹3,000' },
            { id: 'over3000', label: 'Above ₹3,000' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPriceBand(opt.id as typeof priceBand)}
              className={`block w-full text-left px-3 py-1.5 rounded-lg transition-colors ${
                priceBand === opt.id
                  ? 'bg-[#6B243B] text-white font-medium'
                  : 'text-[#5C5053] hover:bg-[#F4F0ED] hover:text-[#231C1E]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Concern / Skin Type */}
      <div className="space-y-2.5">
        <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5053]">
          {category.concernLabel}
        </label>
        <select
          value={selectedConcern}
          onChange={(e) => setSelectedConcern(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-[#E8E1DC] bg-white text-xs text-[#231C1E] focus:border-[#6B243B] focus:outline-none"
        >
          <option value="all">All Concerns</option>
          {category.concerns.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Minimum Rating */}
      <div className="space-y-2.5">
        <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5053]">
          Minimum Rating
        </label>
        <div className="space-y-1.5 text-xs">
          {[
            { value: 0, label: 'All Ratings' },
            { value: 4.5, label: '4.5 ★ & above' },
            { value: 4, label: '4.0 ★ & above' },
            { value: 3.5, label: '3.5 ★ & above' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setMinRating(opt.value)}
              className={`block w-full text-left px-3 py-1.5 rounded-lg transition-colors tabular-nums ${
                minRating === opt.value
                  ? 'bg-[#6B243B] text-white font-medium'
                  : 'text-[#5C5053] hover:bg-[#F4F0ED] hover:text-[#231C1E]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* In-stock toggle */}
      <label className="flex items-center gap-2.5 text-xs text-[#231C1E] cursor-pointer pt-2 border-t border-[#E8E1DC]">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
          className="accent-[#6B243B] w-4 h-4 rounded"
        />
        <span>In-stock items only</span>
      </label>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={resetFilters}
          className="w-full py-2 rounded-full border border-[#6B243B] text-xs font-medium text-[#6B243B] hover:bg-[#FDF5F7] transition-colors"
        >
          Clear All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="bg-[#FCFBF9] text-[#231C1E] min-h-screen">
      {/* 1. Top Luxury Category Promotional Banner */}
      <CategoryVideoBanner
        category={category}
        productCount={allProducts.length}
        onBack={() => navigate({ page: 'home' })}
        onShopNow={scrollToGrid}
      />

      {/* Quick Category Switcher Strip */}
      <div className="border-b border-[#E8E1DC] bg-[#F7F3EF]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-5 overflow-x-auto no-scrollbar">
          {LUXURY_CATEGORIES.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => navigate({ page: 'category', slug: c.slug })}
              className={`text-xs whitespace-nowrap shrink-0 pb-1 border-b transition-colors ${
                c.slug === category.slug
                  ? 'border-[#6B243B] text-[#6B243B] font-semibold'
                  : 'border-transparent text-[#5C5053] hover:text-[#231C1E]'
              }`}
            >
              {c.title}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-14">
        {/* 2. Subcategory Navigation Tabs */}
        <section aria-label={`${category.title} subcategories`} className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#B78478]">
                Browse by Type
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#231C1E] mt-0.5">
                {category.title} Collections
              </h2>
            </div>
            <p className="text-xs text-[#5C5053] tabular-nums">
              {allProducts.length} products across {categoryBrands.length} brands
            </p>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {category.subcategoryTabs.map((tab) => {
              const isActive = activeSubKey === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setActiveSubKey(tab.key);
                    scrollToGrid();
                  }}
                  className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap shrink-0 border transition-colors ${
                    isActive
                      ? 'bg-[#6B243B] border-[#6B243B] text-white'
                      : 'bg-white border-[#E8E1DC] text-[#231C1E] hover:border-[#6B243B] hover:text-[#6B243B]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {category.subcategoryTabs.some((t) => Boolean(t.imageUrl)) && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 pt-2">
              {category.subcategoryTabs
                .filter((t) => Boolean(t.imageUrl))
                .map((tab) => {
                  const isActive = activeSubKey === tab.key;
                  const subCount = allProducts.filter((p) => {
                    const subSet = new Set(tab.matchSubcategories.map((s) => s.toLowerCase()));
                    if (subSet.size > 0) return subSet.has(p.subcategory.toLowerCase());
                    return false;
                  }).length;
                  return (
                    <button
                      key={`card-${tab.key}`}
                      type="button"
                      onClick={() => {
                        setActiveSubKey(tab.key);
                        scrollToGrid();
                      }}
                      className={`group text-left bg-white border rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                        isActive ? 'border-[#6B243B] ring-1 ring-[#6B243B]' : 'border-[#E8E1DC]'
                      }`}
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden bg-[#F4F0ED]">
                        <img
                          src={resolveAssetUrl(tab.imageUrl)}
                          alt={tab.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                      </div>
                      <div className="p-3 flex items-center justify-between gap-2">
                        <span className={`font-serif text-base font-semibold truncate ${isActive ? 'text-[#6B243B]' : 'text-[#231C1E]'}`}>
                          {tab.label}
                        </span>
                        <span className="text-[11px] text-[#5C5053] tabular-nums shrink-0">
                          {subCount} {subCount === 1 ? 'item' : 'items'}
                        </span>
                      </div>
                    </button>
                  );
                })}
            </div>
          )}
        </section>

        {/* 3. Shop by Brand (stocked in this category) */}
        {categoryBrands.length > 0 && (
          <section aria-label={`Brands in ${category.title}`} className="space-y-4">
            <div className="flex items-end justify-between gap-4 border-b border-[#E8E1DC] pb-3.5">
              <div>
                <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#B78478]">
                  Shop by Brand
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#231C1E] mt-0.5">
                  Featured Houses in {category.title}
                </h2>
              </div>
              {selectedBrand !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSelectedBrand('all')}
                  className="text-xs font-medium text-[#6B243B] hover:underline whitespace-nowrap shrink-0"
                >
                  Show all brands
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {categoryBrands.slice(0, 12).map((brand) => {
                const isSelected = selectedBrand === brand.slug;
                return (
                  <button
                    key={brand.slug}
                    type="button"
                    onClick={() => {
                      setSelectedBrand(isSelected ? 'all' : brand.slug);
                      scrollToGrid();
                    }}
                    className={`p-3.5 rounded-xl border text-center transition-colors ${
                      isSelected
                        ? 'bg-[#6B243B] border-[#6B243B] text-white'
                        : 'bg-white border-[#E8E1DC] text-[#231C1E] hover:border-[#6B243B]'
                    }`}
                  >
                    <span className="block font-serif text-base sm:text-lg font-semibold leading-tight truncate">
                      {brand.name}
                    </span>
                    <span
                      className={`block text-[11px] mt-0.5 tabular-nums ${
                        isSelected ? 'text-[#F4ECEE]' : 'text-[#5C5053]'
                      }`}
                    >
                      {brand.count} {brand.count === 1 ? 'item' : 'items'}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* 4, 5, 6. Popular, Trending & Bestsellers shelves */}
        {!loading && allProducts.length > 0 && (
          <div className="space-y-12">
            <ShelfRow eyebrow="Most Reviewed" title={`Popular in ${category.title}`} products={popularProducts} />
            <ShelfRow eyebrow="Rising Now" title={`Trending ${category.title}`} products={trendingProducts} />
            <ShelfRow eyebrow="Iconic Picks" title={`${category.title} Bestsellers`} products={bestsellerProducts} />
          </div>
        )}

        {/* 7, 8, 9. Full Filterable & Sortable Product Grid */}
        <section ref={gridRef} className="pt-4 scroll-mt-24 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E8E1DC] pb-4">
            <div>
              <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#B78478]">
                Full Edit
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#231C1E] mt-0.5">
                {activeSubTab && activeSubTab.key !== 'all' ? activeSubTab.label : `All ${category.title}`}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E8E1DC] bg-white text-xs font-medium text-[#231C1E]"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filters</span>
              </button>

              <span className="text-xs text-[#5C5053] tabular-nums mr-1">
                {filteredProducts.length} {filteredProducts.length === 1 ? 'result' : 'results'}
              </span>

              <select
                aria-label="Sort products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="px-3.5 py-2 rounded-full border border-[#E8E1DC] bg-white text-xs font-medium text-[#231C1E] focus:border-[#6B243B] focus:outline-none"
              >
                <option value="popular">Sort: Popularity</option>
                <option value="newest">Sort: Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
                <option value="discount">Biggest Savings</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Desktop Sidebar Filters */}
            <aside className="hidden lg:block lg:col-span-3 sticky top-24 bg-white border border-[#E8E1DC] rounded-2xl p-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-serif text-xl font-semibold text-[#231C1E]">Refine</h3>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-[11px] font-medium text-[#6B243B] hover:underline"
                  >
                    Reset
                  </button>
                )}
              </div>
              {FilterControls}
            </aside>

            {/* Product Grid */}
            <div className="lg:col-span-9">
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="h-[390px] rounded-2xl bg-[#F4F0ED] border border-[#E8E1DC] animate-pulse"
                    />
                  ))}
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="bg-white border border-[#E8E1DC] rounded-2xl p-12 text-center space-y-3">
                  <p className="font-serif text-2xl font-semibold text-[#231C1E]">
                    No {category.title.toLowerCase()} items match these filters
                  </p>
                  <p className="text-sm text-[#5C5053]">
                    Try broadening your price band, concern, or product type to view more pieces in this collection.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-2 px-6 py-2.5 rounded-full bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D] transition-colors"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {filteredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div
            className="absolute inset-0 bg-[#1C1416]/50 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 w-full max-w-xs bg-[#FCFBF9] h-full overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#E8E1DC]">
              <h3 className="font-serif text-2xl font-semibold text-[#231C1E]">Filters</h3>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="p-1.5 text-[#231C1E]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterControls}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full py-2.5 rounded-full bg-[#6B243B] text-white text-xs font-medium"
            >
              View {filteredProducts.length} Results
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
