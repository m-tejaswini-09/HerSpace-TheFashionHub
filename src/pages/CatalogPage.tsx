import React, { useEffect, useState } from 'react';
import { ExternalLink, SlidersHorizontal, X } from 'lucide-react';
import { apiRequest } from '../services/api';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/products/ProductCard';
import { BackButton } from '../components/common/BackButton';
import type { Product } from '../types';

export const CatalogPage: React.FC = () => {
  const { route, categories, brands } = useStore();
  const initialCat = route.page === 'catalog' ? route.category || 'all' : 'all';
  const initialSub = route.page === 'catalog' ? route.subcategory || 'all' : 'all';
  const initialBrand = route.page === 'catalog' ? route.brand || 'all' : 'all';
  const initialQuery = route.page === 'catalog' ? route.q || '' : '';
  const initialFilter = route.page === 'catalog' ? route.filter || '' : '';
  const initialMaxPrice = route.page === 'catalog' && route.maxPrice ? route.maxPrice : 5000;
  const initialMinPrice = route.page === 'catalog' && route.minPrice ? route.minPrice : 0;

  const [category, setCategory] = useState(initialCat);
  const [subcategory, setSubcategory] = useState(initialSub);
  const [brand, setBrand] = useState(initialBrand);
  const [search, setSearch] = useState(initialQuery);
  const [minPrice, setMinPrice] = useState(initialMinPrice);
  const [maxPrice, setMaxPrice] = useState(initialMaxPrice);
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState('featured');
  const [products, setProducts] = useState<Product[]>([]);
  const [brandSubcategories, setBrandSubcategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  useEffect(() => {
    setCategory(initialCat);
    setSubcategory(initialSub);
    setBrand(initialBrand);
    setSearch(initialQuery);
    setMinPrice(initialMinPrice);
    setMaxPrice(initialMaxPrice);
  }, [initialCat, initialSub, initialBrand, initialQuery, initialMinPrice, initialMaxPrice]);

  useEffect(() => {
    if (!brand || brand === 'all') {
      setBrandSubcategories([]);
      return;
    }
    let active = true;
    apiRequest<{ products: Product[] }>(`/products?brand=${encodeURIComponent(brand)}`)
      .then((res) => {
        if (!active) return;
        const uniqueSubs = Array.from(new Set(res.products.map((p) => p.subcategory).filter(Boolean)));
        setBrandSubcategories(uniqueSubs);
      })
      .catch(() => {
        if (active) setBrandSubcategories([]);
      });
    return () => {
      active = false;
    };
  }, [brand]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (category && category !== 'all') params.set('category', category);
    if (subcategory && subcategory !== 'all') params.set('subcategory', subcategory);
    if (brand && brand !== 'all') params.set('brand', brand);
    if (search.trim()) params.set('q', search.trim());
    if (minPrice > 0) params.set('minPrice', String(minPrice));
    if (maxPrice < 5000) params.set('maxPrice', String(maxPrice));
    if (minRating > 0) params.set('minRating', String(minRating));
    if (inStockOnly) params.set('inStockOnly', 'true');
    if (initialFilter) params.set('filter', initialFilter);
    params.set('sort', sort);

    apiRequest<{ products: Product[] }>(`/products?${params.toString()}`)
      .then((res) => {
        if (active) setProducts(res.products);
      })
      .catch(() => {
        if (active) setProducts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category, subcategory, brand, search, minPrice, maxPrice, minRating, inStockOnly, sort, initialFilter]);

  const activeCategoryObj = categories.find((c) => c.slug === category);
  const activeBrandObj = brands.find((b) => b.slug === brand);

  const resetFilters = () => {
    setCategory('all');
    setSubcategory('all');
    setBrand('all');
    setSearch('');
    setMinPrice(0);
    setMaxPrice(5000);
    setMinRating(0);
    setInStockOnly(false);
    setSort('featured');
  };

  const filterPanel = (
    <div className="space-y-6 text-sm">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xl font-semibold text-[#231C1E]">Refine</h2>
        <button type="button" onClick={resetFilters} className="text-xs text-[#6B243B] hover:underline">
          Reset
        </button>
      </div>

      {/* Category */}
      <div className="space-y-2 border-t border-[#E8E1DC] pt-4">
        <p className="text-xs font-semibold text-[#231C1E]">Category</p>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setSubcategory('all');
            }}
            className={`block text-left text-xs ${category === 'all' ? 'text-[#6B243B] font-semibold' : 'text-[#5C5053] hover:text-[#231C1E]'}`}
          >
            All Categories
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setCategory(c.slug);
                setSubcategory('all');
              }}
              className={`block text-left text-xs ${category === c.slug ? 'text-[#6B243B] font-semibold' : 'text-[#5C5053] hover:text-[#231C1E]'}`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Subcategory */}
      {activeCategoryObj && (
        <div className="space-y-2 border-t border-[#E8E1DC] pt-4">
          <p className="text-xs font-semibold text-[#231C1E]">Product Type</p>
          <select
            value={subcategory}
            onChange={(e) => setSubcategory(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-[#E8E1DC] text-xs focus:border-[#6B243B] focus:outline-none"
          >
            <option value="all">All {activeCategoryObj.name}</option>
            {activeCategoryObj.subcategories.map((sub) => (
              <option key={sub} value={sub}>{sub}</option>
            ))}
          </select>
        </div>
      )}

      {/* Brand */}
      <div className="space-y-2 border-t border-[#E8E1DC] pt-4">
        <p className="text-xs font-semibold text-[#231C1E]">Brand ({brands.length})</p>
        <select
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          className="w-full px-3 py-2 bg-white border border-[#E8E1DC] text-xs focus:border-[#6B243B] focus:outline-none"
        >
          <option value="all">All Brands</option>
          {[...brands]
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((b) => (
              <option key={b.id} value={b.slug}>{b.name} ({b.origin})</option>
            ))}
        </select>
      </div>

      {/* Max Price */}
      <div className="space-y-2 border-t border-[#E8E1DC] pt-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[#231C1E]">Max Price</span>
          <span className="tabular-nums text-[#5C5053]">₹{maxPrice.toLocaleString('en-IN')}</span>
        </div>
        <input
          type="range"
          min={300}
          max={5000}
          step={100}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#6B243B]"
        />
      </div>

      {/* Rating */}
      <div className="space-y-2 border-t border-[#E8E1DC] pt-4">
        <p className="text-xs font-semibold text-[#231C1E]">Customer Rating</p>
        <div className="flex flex-wrap gap-2">
          {[0, 4, 4.5, 4.8].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setMinRating(r)}
              className={`px-2.5 py-1 text-xs border transition-colors ${
                minRating === r
                  ? 'border-[#6B243B] bg-[#6B243B] text-white'
                  : 'border-[#E8E1DC] bg-white text-[#5C5053]'
              }`}
            >
              {r === 0 ? 'All' : `${r}+`}
            </button>
          ))}
        </div>
      </div>

      {/* Availability */}
      <label className="flex items-center gap-2 border-t border-[#E8E1DC] pt-4 text-xs text-[#231C1E] cursor-pointer">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
          className="accent-[#6B243B]"
        />
        <span>In stock only</span>
      </label>
    </div>
  );

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <BackButton
        label="Back"
        currentPageLabel={
          activeBrandObj
            ? activeBrandObj.name
            : subcategory !== 'all'
              ? subcategory
              : activeCategoryObj
                ? activeCategoryObj.name
                : search
                  ? `Search: ${search}`
                  : 'Shop All'
        }
      />
      <div className="pb-6 border-b border-[#E8E1DC] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#B78478]">
            {activeBrandObj
              ? `${activeBrandObj.origin} · Shop by Brand`
              : search
                ? `Search results for "${search}"`
                : initialFilter === 'new'
                  ? 'Freshly Added'
                  : activeCategoryObj && subcategory !== 'all'
                    ? activeCategoryObj.name
                    : 'HerSpace Edit'}
          </p>
          <h1 className="font-serif text-4xl font-semibold text-[#231C1E] mt-1">
            {activeBrandObj
              ? activeBrandObj.name
              : subcategory !== 'all'
                ? subcategory
                : activeCategoryObj
                  ? activeCategoryObj.name
                  : 'All Beauty & Lifestyle'}
          </h1>
          {activeBrandObj ? (
            <p className="text-sm text-[#5C5053] mt-1 max-w-2xl">{activeBrandObj.description}</p>
          ) : (
            activeCategoryObj && (
              <p className="text-sm text-[#5C5053] mt-1 max-w-2xl">{activeCategoryObj.description}</p>
            )
          )}
        </div>

        <div className="flex items-center gap-3 self-start sm:self-end">
          <button
            type="button"
            onClick={() => setShowFiltersMobile((v) => !v)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 border border-[#E8E1DC] bg-white text-xs font-medium"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
          </button>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort products"
            className="px-3 py-2 bg-white border border-[#E8E1DC] text-xs font-medium text-[#231C1E] focus:border-[#6B243B] focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="discount">Biggest Savings</option>
          </select>
        </div>
      </div>

      {/* Inline Product-Type Quick Tabs for Active Category OR Brand */}
      {activeCategoryObj ? (
        <div className="flex flex-wrap items-center gap-1.5 pb-1">
          <button
            type="button"
            onClick={() => setSubcategory('all')}
            className={`px-3.5 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap ${
              subcategory === 'all'
                ? 'border-[#6B243B] bg-[#6B243B] text-white'
                : 'border-[#E8E1DC] bg-white text-[#5C5053] hover:text-[#231C1E]'
            }`}
          >
            All {activeCategoryObj.name}
          </button>
          {activeCategoryObj.subcategories.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setSubcategory(sub)}
              className={`px-3.5 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap ${
                subcategory === sub
                  ? 'border-[#6B243B] bg-[#6B243B] text-white'
                  : 'border-[#E8E1DC] bg-white text-[#5C5053] hover:text-[#231C1E]'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      ) : (
        activeBrandObj &&
        brandSubcategories.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pb-1">
            <button
              type="button"
              onClick={() => setSubcategory('all')}
              className={`px-3.5 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap ${
                subcategory === 'all'
                  ? 'border-[#6B243B] bg-[#6B243B] text-white'
                  : 'border-[#E8E1DC] bg-white text-[#5C5053] hover:text-[#231C1E]'
              }`}
            >
              All {activeBrandObj.name}
            </button>
            {brandSubcategories.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSubcategory(sub)}
                className={`px-3.5 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap ${
                  subcategory === sub
                    ? 'border-[#6B243B] bg-[#6B243B] text-white'
                    : 'border-[#E8E1DC] bg-white text-[#5C5053] hover:text-[#231C1E]'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        )
      )}

      {/* Inline Search Refinement */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search moisturizer, SPF 50 sunscreen, serum, face wash, Minimalist, Matte..."
          className="w-full max-w-md px-3.5 py-2 bg-white border border-[#E8E1DC] text-sm focus:border-[#6B243B] focus:outline-none"
        />
        <span className="text-xs text-[#5C5053] tabular-nums whitespace-nowrap">
          {products.length} {products.length === 1 ? 'item' : 'items'}
        </span>
        {activeBrandObj?.officialUrl && (
          <a
            href={activeBrandObj.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B243B] hover:underline whitespace-nowrap"
          >
            <span>Official {activeBrandObj.name} Site</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>

      {showFiltersMobile && (
        <div className="lg:hidden p-5 bg-white border border-[#E8E1DC] relative">
          <button
            type="button"
            onClick={() => setShowFiltersMobile(false)}
            aria-label="Close filters"
            className="absolute top-3 right-3 p-1 text-[#5C5053]"
          >
            <X className="w-4 h-4" />
          </button>
          {filterPanel}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="hidden lg:block lg:col-span-3">{filterPanel}</aside>

        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-[340px] bg-[#F4F0ED] border border-[#E8E1DC]" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="py-16 text-center bg-white border border-[#E8E1DC] space-y-3">
              <p className="font-serif text-2xl text-[#231C1E]">No matching pieces found</p>
              <p className="text-sm text-[#5C5053]">Try widening your price range or clearing filters.</p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-5 py-2.5 bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D]"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
