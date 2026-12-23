import React, { useEffect, useState } from 'react';
import { apiRequest, formatINR } from '../services/api';
import { resolveAssetUrl } from '../utils/assetUrl';
import { useStore } from '../context/StoreContext';
import { BackButton } from '../components/common/BackButton';
import { VariantManagerPanel } from '../components/admin/VariantManagerPanel';
import type { CommunityPost, Coupon, MembershipConfig, Order, Product, ProductReview } from '../types';

interface AnalyticsData {
  totalOrders: number;
  totalCustomers: number;
  totalProducts: number;
  revenue: number;
  lowStockProducts: Product[];
  bestsellers: { id: number; name: string; unitsSold: number; price: number }[];
  membershipDistribution: Record<string, number>;
}

export const AdminDashboardPage: React.FC = () => {
  const { user, navigate, notify, categories, brands } = useStore();
  const [tab, setTab] = useState<'analytics' | 'products' | 'orders' | 'coupons' | 'memberships' | 'moderation'>('analytics');

  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [memberships, setMemberships] = useState<MembershipConfig[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [editingImagesId, setEditingImagesId] = useState<number | null>(null);
  const [editingImagesText, setEditingImagesText] = useState('');
  const [editingVariantsId, setEditingVariantsId] = useState<number | null>(null);
  const [productSearch, setProductSearch] = useState('');

  // Bulk Image Import states
  const [bulkMode, setBulkMode] = useState<'mapping' | 'auto-match' | 'upload'>('mapping');
  const [bulkInput, setBulkInput] = useState('');
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkResult, setBulkResult] = useState<{
    summary: string;
    matched: { productName: string; imageUrl: string }[];
    unmatched: string[];
  } | null>(null);

  const [newProd, setNewProd] = useState({
    name: '',
    brandId: 2,
    categoryId: 1,
    subcategory: 'Serums',
    price: 799,
    originalPrice: 999,
    stockQuantity: 25,
    description: '',
    ingredients: '',
  });
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    title: '',
    discountType: 'PERCENTAGE',
    discountValue: 10,
    minOrderAmount: 999,
  });

  const loadAll = async () => {
    if (!user || user.role !== 'ADMIN') return;
    const [a, p, o, c, m, mod] = await Promise.all([
      apiRequest<AnalyticsData>('/admin/analytics'),
      apiRequest<{ products: Product[] }>('/admin/products'),
      apiRequest<{ orders: Order[] }>('/admin/orders'),
      apiRequest<{ coupons: Coupon[] }>('/admin/coupons'),
      apiRequest<{ memberships: MembershipConfig[] }>('/admin/memberships'),
      apiRequest<{ reviews: ProductReview[]; communityPosts: CommunityPost[] }>('/admin/moderation'),
    ]);
    setAnalytics(a);
    setProducts(p.products);
    setOrders(o.orders);
    setCoupons(c.coupons);
    setMemberships(m.memberships);
    setReviews(mod.reviews);
    setPosts(mod.communityPosts);
  };

  useEffect(() => {
    loadAll().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="max-w-[560px] mx-auto px-4 py-12 space-y-6">
        <BackButton label="Back" currentPageLabel="Admin Console" />
        <div className="py-10 text-center space-y-4">
          <h1 className="font-serif text-4xl font-semibold text-[#231C1E]">Admin Console</h1>
          <p className="text-sm text-[#5C5053]">
            Administrator access is required to manage products, inventory, orders, coupons, and memberships.
          </p>
          <button
            type="button"
            onClick={() => navigate({ page: 'auth', mode: 'login' })}
            className="px-6 py-3 bg-[#6B243B] text-white text-sm font-medium hover:bg-[#541B2D]"
          >
            Sign In as Administrator
          </button>
        </div>
      </div>
    );
  }

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/admin/products', { method: 'POST', body: JSON.stringify(newProd) });
      setNewProd({ ...newProd, name: '', description: '', ingredients: '' });
      notify('Product added to catalog.');
      await loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to add product.', 'error');
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/admin/coupons', { method: 'POST', body: JSON.stringify(newCoupon) });
      setNewCoupon({ code: '', title: '', discountType: 'PERCENTAGE', discountValue: 10, minOrderAmount: 999 });
      notify('Coupon created.');
      await loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to create coupon.', 'error');
    }
  };

  const handleBulkMappingImport = async () => {
    if (!bulkInput.trim()) {
      notify('Paste CSV/JSON mappings or load a mapping file first.', 'error');
      return;
    }
    setBulkBusy(true);
    setBulkResult(null);
    try {
      const res = await apiRequest<{
        submittedCount: number;
        updatedCount: number;
        notFound: string[];
        updated: { productName: string; imageUrl: string }[];
      }>('/admin/products/bulk-images', {
        method: 'POST',
        body: JSON.stringify({ mode: 'mapping', csvOrJson: bulkInput }),
      });
      setBulkResult({
        summary: `Updated ${res.updatedCount} of ${res.submittedCount} mappings.`,
        matched: res.updated || [],
        unmatched: res.notFound || [],
      });
      notify(`Updated ${res.updatedCount} product images.`);
      await loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Bulk import failed.', 'error');
    } finally {
      setBulkBusy(false);
    }
  };

  const handleAutoMatchAssets = async () => {
    setBulkBusy(true);
    setBulkResult(null);
    try {
      const res = await apiRequest<{
        scannedFilesCount: number;
        updatedCount: number;
        matched: { productName: string; imageUrl: string }[];
        unmatchedFiles: string[];
      }>('/admin/products/bulk-images', {
        method: 'POST',
        body: JSON.stringify({ mode: 'auto-match-assets' }),
      });
      setBulkResult({
        summary: `Scanned ${res.scannedFilesCount} files in public/assets/ and matched ${res.updatedCount} products.`,
        matched: res.matched || [],
        unmatched: res.unmatchedFiles || [],
      });
      notify(`Auto-matched ${res.updatedCount} product images.`);
      await loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Auto-match failed.', 'error');
    } finally {
      setBulkBusy(false);
    }
  };

  const handleUploadAndMatchFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = Array.from(e.target.files || []);
    if (fileList.length === 0) return;
    setBulkBusy(true);
    setBulkResult(null);
    try {
      const encoded = await Promise.all(
        fileList.map(
          (file) =>
            new Promise<{ filename: string; dataUrl: string }>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve({ filename: file.name, dataUrl: String(reader.result || '') });
              reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
              reader.readAsDataURL(file);
            })
        )
      );
      const res = await apiRequest<{
        uploadedCount: number;
        updatedCount: number;
        matched: { productName: string; imageUrl: string }[];
        unmatchedFiles: string[];
      }>('/admin/products/upload-assets', {
        method: 'POST',
        body: JSON.stringify({ files: encoded }),
      });
      setBulkResult({
        summary: `Uploaded ${res.uploadedCount} images to public/assets/uploads/ and auto-matched ${res.updatedCount} products.`,
        matched: res.matched || [],
        unmatched: res.unmatchedFiles || [],
      });
      notify(`Uploaded & matched ${res.updatedCount} product images.`);
      await loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setBulkBusy(false);
      e.target.value = '';
    }
  };

  const handleLoadMappingFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setBulkInput(String(reader.result || ''));
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleDownloadTemplateCsv = () => {
    const header = 'productName,imageUrl,slug';
    const rows = products
      .slice(0, 50)
      .map((p) => `"${p.name.replace(/"/g, '""')}","${p.images[0] || ''}","${p.slug}"`);
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'herspace-product-images-sample.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <BackButton label="Back" currentPageLabel="Admin Console" />
      <div className="pb-6 border-b border-[#E8E1DC] flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#B78478]">Store Management</p>
          <h1 className="font-serif text-4xl font-semibold text-[#231C1E] mt-1">HerSpace Admin Console</h1>
        </div>
        <div className="flex flex-wrap gap-1 bg-[#F4F0ED] p-1 border border-[#E8E1DC]">
          {(
            [
              { id: 'analytics', label: 'Analytics' },
              { id: 'products', label: 'Products & AI' },
              { id: 'orders', label: 'Orders' },
              { id: 'coupons', label: 'Coupons' },
              { id: 'memberships', label: 'Memberships' },
              { id: 'moderation', label: 'Moderation' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                tab === t.id ? 'bg-white text-[#6B243B]' : 'text-[#5C5053] hover:text-[#231C1E]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'analytics' && analytics && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white border border-[#E8E1DC] p-6">
              <p className="text-xs text-[#5C5053]">Revenue</p>
              <p className="font-serif text-3xl font-semibold tabular-nums mt-1">{formatINR(analytics.revenue)}</p>
            </div>
            <div className="bg-white border border-[#E8E1DC] p-6">
              <p className="text-xs text-[#5C5053]">Total Orders</p>
              <p className="font-serif text-3xl font-semibold tabular-nums mt-1">{analytics.totalOrders}</p>
            </div>
            <div className="bg-white border border-[#E8E1DC] p-6">
              <p className="text-xs text-[#5C5053]">Customers</p>
              <p className="font-serif text-3xl font-semibold tabular-nums mt-1">{analytics.totalCustomers}</p>
            </div>
            <div className="bg-white border border-[#E8E1DC] p-6">
              <p className="text-xs text-[#5C5053]">Active Products</p>
              <p className="font-serif text-3xl font-semibold tabular-nums mt-1">{analytics.totalProducts}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-[#E8E1DC] p-6 space-y-3">
              <h2 className="font-serif text-2xl font-semibold text-[#231C1E]">Low Stock Alerts</h2>
              {analytics.lowStockProducts.length === 0 ? (
                <p className="text-xs text-[#5C5053]">All products are well stocked.</p>
              ) : (
                analytics.lowStockProducts.map((p) => (
                  <div key={p.id} className="flex justify-between text-xs border-b border-[#E8E1DC] pb-2">
                    <span className="text-[#231C1E]">{p.name}</span>
                    <span className="font-semibold text-[#6B243B] tabular-nums">{p.stockQuantity} left</span>
                  </div>
                ))
              )}
            </div>

            <div className="bg-white border border-[#E8E1DC] p-6 space-y-3">
              <h2 className="font-serif text-2xl font-semibold text-[#231C1E]">Membership Distribution</h2>
              {Object.entries(analytics.membershipDistribution).map(([tier, count]) => (
                <div key={tier} className="flex justify-between text-sm border-b border-[#E8E1DC] pb-2">
                  <span>{tier}</span>
                  <span className="font-semibold tabular-nums">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'products' && (
        <div className="space-y-8">
          <form onSubmit={handleCreateProduct} className="bg-white border border-[#E8E1DC] p-6 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#231C1E]">Add New Product</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input type="text" required placeholder="Product name" value={newProd.name} onChange={(e) => setNewProd({ ...newProd, name: e.target.value })} className="px-3 py-2 border border-[#E8E1DC] text-sm" />
              <select value={newProd.brandId} onChange={(e) => setNewProd({ ...newProd, brandId: Number(e.target.value) })} className="px-3 py-2 border border-[#E8E1DC] text-sm bg-white">
                {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
              <select value={newProd.categoryId} onChange={(e) => setNewProd({ ...newProd, categoryId: Number(e.target.value) })} className="px-3 py-2 border border-[#E8E1DC] text-sm bg-white">
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <input type="text" placeholder="Subcategory" value={newProd.subcategory} onChange={(e) => setNewProd({ ...newProd, subcategory: e.target.value })} className="px-3 py-2 border border-[#E8E1DC] text-sm" />
              <input type="number" required placeholder="Price ₹" value={newProd.price} onChange={(e) => setNewProd({ ...newProd, price: Number(e.target.value) })} className="px-3 py-2 border border-[#E8E1DC] text-sm tabular-nums" />
              <input type="number" required placeholder="MRP ₹" value={newProd.originalPrice} onChange={(e) => setNewProd({ ...newProd, originalPrice: Number(e.target.value) })} className="px-3 py-2 border border-[#E8E1DC] text-sm tabular-nums" />
              <input type="number" required placeholder="Stock" value={newProd.stockQuantity} onChange={(e) => setNewProd({ ...newProd, stockQuantity: Number(e.target.value) })} className="px-3 py-2 border border-[#E8E1DC] text-sm tabular-nums" />
              <input type="text" placeholder="Short description" value={newProd.description} onChange={(e) => setNewProd({ ...newProd, description: e.target.value })} className="px-3 py-2 border border-[#E8E1DC] text-sm" />
            </div>
            <button type="submit" className="px-5 py-2.5 bg-[#6B243B] text-white text-xs font-medium">Create Product</button>
          </form>

          {/* Bulk Image Import Panel */}
          <div className="bg-white border border-[#E8E1DC] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#231C1E]">Bulk Image Import</h2>
                <p className="text-xs text-[#5C5053] mt-0.5">
                  Update hundreds of product images in one click via CSV/JSON mapping or by matching files in <code className="font-mono">public/assets/</code> by product slug.
                </p>
              </div>
              <div className="flex items-center gap-1 bg-[#F4F0ED] p-1 border border-[#E8E1DC]">
                {(
                  [
                    { id: 'mapping', label: 'CSV / JSON Mapping' },
                    { id: 'auto-match', label: 'Auto-Match public/assets/' },
                    { id: 'upload', label: 'Upload & Match Files' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setBulkMode(m.id);
                      setBulkResult(null);
                    }}
                    className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      bulkMode === m.id ? 'bg-white text-[#6B243B]' : 'text-[#5C5053] hover:text-[#231C1E]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {bulkMode === 'mapping' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-[#5C5053]">
                    Paste CSV (<code className="font-mono">productName,imageUrl</code>) or JSON (<code className="font-mono">[&#123;&quot;productName&quot;:&quot;...&quot;,&quot;imageUrl&quot;:&quot;https://...&quot;&#125;]</code>). Multiple URLs per product can be separated by <code className="font-mono">|</code>.
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="px-3 py-1.5 border border-[#E8E1DC] bg-[#FCFBF9] text-[#231C1E] text-xs font-medium cursor-pointer hover:border-[#6B243B]">
                      Load .csv / .json File
                      <input type="file" accept=".csv,.json,.txt" onChange={handleLoadMappingFile} className="hidden" />
                    </label>
                    <button
                      type="button"
                      onClick={handleDownloadTemplateCsv}
                      className="px-3 py-1.5 border border-[#E8E1DC] bg-[#FCFBF9] text-[#231C1E] text-xs font-medium hover:border-[#6B243B]"
                    >
                      Download Sample CSV
                    </button>
                  </div>
                </div>
                <textarea
                  rows={5}
                  value={bulkInput}
                  onChange={(e) => setBulkInput(e.target.value)}
                  placeholder={'productName,imageUrl\nGentle Skin Cleanser,https://example.com/cetaphil-gentle.jpg\n2% Salicylic Acid + LHA Cleanser,/assets/uploads/minimalist-salicylic.jpg'}
                  className="w-full px-3 py-2 bg-[#FCFBF9] border border-[#E8E1DC] text-xs font-mono focus:border-[#6B243B] focus:outline-none"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={bulkBusy}
                    onClick={handleBulkMappingImport}
                    className="px-5 py-2 bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D] disabled:opacity-50"
                  >
                    {bulkBusy ? 'Applying...' : 'Import & Override Images'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setBulkInput(
                        `productName,imageUrl\nGentle Skin Cleanser,/assets/studio-products/cetaphil-gentle-skin-cleanser-200.jpg\n2% Salicylic Acid + LHA Cleanser,/assets/studio-products/minimalist-2-salicylic-acid-lha-cleanser-226.jpg`
                      )
                    }
                    className="px-3 py-2 border border-[#E8E1DC] text-xs text-[#5C5053] hover:text-[#231C1E]"
                  >
                    Insert Example
                  </button>
                </div>
              </div>
            )}

            {bulkMode === 'auto-match' && (
              <div className="space-y-3 text-xs text-[#5C5053]">
                <p>
                  Place product images inside <code className="font-mono">public/assets/</code> (for example <code className="font-mono">public/assets/uploads/gentle-skin-cleanser.jpg</code>) named by product slug or name, then click below to match and verify them automatically.
                </p>
                <button
                  type="button"
                  disabled={bulkBusy}
                  onClick={handleAutoMatchAssets}
                  className="px-5 py-2.5 bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D] disabled:opacity-50"
                >
                  {bulkBusy ? 'Scanning public/assets/...' : 'Scan & Auto-Match public/assets/'}
                </button>
              </div>
            )}

            {bulkMode === 'upload' && (
              <div className="space-y-3 text-xs text-[#5C5053]">
                <p>
                  Select multiple product image files from your computer named after each product slug or product name (e.g. <code className="font-mono">ruby-woo-retro-matte.jpg</code>). They are uploaded into <code className="font-mono">public/assets/uploads/</code> and mapped automatically in one click.
                </p>
                <label className="inline-block px-5 py-2.5 bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D] cursor-pointer">
                  {bulkBusy ? 'Uploading & Matching...' : 'Select Image Files to Upload & Match'}
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    disabled={bulkBusy}
                    onChange={handleUploadAndMatchFiles}
                    className="hidden"
                  />
                </label>
              </div>
            )}

            {bulkResult && (
              <div className="p-4 bg-[#FCFBF9] border border-[#E8E1DC] space-y-2 text-xs">
                <p className="font-semibold text-[#231C1E]">{bulkResult.summary}</p>
                {bulkResult.matched.length > 0 && (
                  <p className="text-[#2C6B4E]">
                    Updated sample: {bulkResult.matched.slice(0, 6).map((m) => m.productName).join(', ')}
                    {bulkResult.matched.length > 6 ? ` (+${bulkResult.matched.length - 6} more)` : ''}
                  </p>
                )}
                {bulkResult.unmatched.length > 0 && (
                  <p className="text-[#8B2E3C]">
                    Unmatched entries ({bulkResult.unmatched.length}): {bulkResult.unmatched.slice(0, 8).join(', ')}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="bg-white border border-[#E8E1DC] overflow-x-auto">
            <div className="p-4 border-b border-[#E8E1DC] flex flex-wrap items-center justify-between gap-3">
              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder={`Filter ${products.length} products by name, brand, or slug...`}
                className="w-full max-w-sm px-3 py-2 bg-[#FCFBF9] border border-[#E8E1DC] text-xs focus:border-[#6B243B] focus:outline-none"
              />
              <span className="text-xs text-[#5C5053] tabular-nums">
                Showing {
                  products.filter((p) => {
                    const q = productSearch.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      p.name.toLowerCase().includes(q) ||
                      p.brandName.toLowerCase().includes(q) ||
                      p.slug.toLowerCase().includes(q)
                    );
                  }).length
                } products
              </span>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F4F0ED] text-[#231C1E]">
                <tr>
                  <th className="p-3 font-semibold">Product</th>
                  <th className="p-3 font-semibold">Category</th>
                  <th className="p-3 font-semibold">Price</th>
                  <th className="p-3 font-semibold">Stock</th>
                  <th className="p-3 font-semibold">Variants</th>
                  <th className="p-3 font-semibold">Images</th>
                  <th className="p-3 font-semibold">HerSpace AI</th>
                </tr>
              </thead>
              <tbody>
                {products
                  .filter((p) => {
                    const q = productSearch.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      p.name.toLowerCase().includes(q) ||
                      p.brandName.toLowerCase().includes(q) ||
                      p.slug.toLowerCase().includes(q)
                    );
                  })
                  .map((p) => (
                  <React.Fragment key={p.id}>
                    <tr className="border-t border-[#E8E1DC]">
                      <td className="p-3 font-medium text-[#231C1E]">
                        <div className="flex items-center gap-2.5">
                          {p.images[0] && (
                            <img
                              src={resolveAssetUrl(p.images[0])}
                              alt=""
                              className="w-9 h-7 object-cover rounded border border-[#E8E1DC] shrink-0"
                            />
                          )}
                          <div>
                            <p>{p.name}</p>
                            <p className="text-[11px] text-[#8A7D80] font-normal">{p.brandName} · {p.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3 text-[#5C5053]">{p.categoryName}</td>
                      <td className="p-3 tabular-nums">{formatINR(p.price)}</td>
                      <td className="p-3 tabular-nums">
                        <input
                          type="number"
                          defaultValue={p.stockQuantity}
                          onBlur={async (e) => {
                            await apiRequest(`/admin/products/${p.id}`, {
                              method: 'PUT',
                              body: JSON.stringify({ stockQuantity: Number(e.target.value) }),
                            });
                            notify('Inventory updated.');
                          }}
                          className="w-16 px-2 py-1 border border-[#E8E1DC] tabular-nums"
                        />
                      </td>
                      <td className="p-3">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingImagesId(null);
                            setEditingVariantsId(editingVariantsId === p.id ? null : p.id);
                          }}
                          className={`px-2.5 py-1 border text-[11px] whitespace-nowrap ${
                            editingVariantsId === p.id
                              ? 'border-[#6B243B] bg-[#6B243B] text-white'
                              : 'border-[#E8E1DC] text-[#231C1E] hover:border-[#6B243B]'
                          }`}
                        >
                          Manage ({p.productVariants?.length || p.variants?.length || 1})
                        </button>
                      </td>
                      <td className="p-3">
                        <button
                          type="button"
                          onClick={() => {
                            if (editingImagesId === p.id) {
                              setEditingImagesId(null);
                            } else {
                              setEditingImagesId(p.id);
                              setEditingImagesText((p.images || []).join('\n'));
                            }
                          }}
                          className={`px-2.5 py-1 border text-[11px] whitespace-nowrap ${
                            p.customImage
                              ? 'border-[#6B243B] text-[#6B243B]'
                              : p.imageStatus === 'VERIFIED'
                                ? 'border-[#2C6B4E] text-[#2C6B4E]'
                                : 'border-[#E8E1DC] text-[#5C5053]'
                          }`}
                        >
                          {p.customImage ? `Custom (${p.images.length})` : `Studio Auto (${p.images.length})`}
                        </button>
                      </td>
                      <td className="p-3">
                        <button
                          type="button"
                          onClick={async () => {
                            await apiRequest(`/admin/products/${p.id}`, {
                              method: 'PUT',
                              body: JSON.stringify({ isAiRecommended: !p.isAiRecommended }),
                            });
                            await loadAll();
                          }}
                          className={`px-2.5 py-1 border text-[11px] ${
                            p.isAiRecommended ? 'border-[#6B243B] text-[#6B243B]' : 'border-[#E8E1DC] text-[#8A7D80]'
                          }`}
                        >
                          {p.isAiRecommended ? 'Enabled' : 'Paused'}
                        </button>
                      </td>
                    </tr>
                    {editingVariantsId === p.id && (
                      <tr className="border-t border-[#E8E1DC]">
                        <td colSpan={7} className="p-0">
                          <VariantManagerPanel
                            product={p}
                            onClose={() => setEditingVariantsId(null)}
                            onSaved={loadAll}
                            notify={notify}
                          />
                        </td>
                      </tr>
                    )}
                    {editingImagesId === p.id && (
                      <tr className="bg-[#FCFBF9] border-t border-[#E8E1DC]">
                        <td colSpan={7} className="p-4 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-[11px] text-[#5C5053]">
                              Paste verified, permitted image URLs (one per line, https:// or /assets/...). Clear and save to revert to automatic studio packaging photography.
                            </p>
                            {p.brandOfficialUrl && (
                              <a
                                href={p.brandOfficialUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] text-[#6B243B] font-medium hover:underline"
                              >
                                Official {p.brandName} reference ↗
                              </a>
                            )}
                          </div>
                          <textarea
                            rows={3}
                            value={editingImagesText}
                            onChange={(e) => setEditingImagesText(e.target.value)}
                            placeholder="https://..."
                            className="w-full px-3 py-2 bg-white border border-[#E8E1DC] text-xs font-mono focus:border-[#6B243B] focus:outline-none"
                          />
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={async () => {
                                const urls = editingImagesText
                                  .split('\n')
                                  .map((line) => line.trim())
                                  .filter(Boolean);
                                await apiRequest(`/admin/products/${p.id}`, {
                                  method: 'PUT',
                                  body: JSON.stringify({ images: urls }),
                                });
                                setEditingImagesId(null);
                                notify(urls.length > 0 ? 'Custom product images saved.' : 'Restored automatic studio image.');
                                await loadAll();
                              }}
                              className="px-3.5 py-1.5 bg-[#6B243B] text-white text-[11px] font-medium hover:bg-[#541B2D]"
                            >
                              Save Images
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await apiRequest(`/admin/products/${p.id}`, {
                                  method: 'PUT',
                                  body: JSON.stringify({ images: [] }),
                                });
                                setEditingImagesId(null);
                                notify('Restored automatic studio image.');
                                await loadAll();
                              }}
                              className="px-3 py-1.5 border border-[#E8E1DC] bg-white text-[#231C1E] text-[11px] hover:border-[#6B243B]"
                            >
                              Reset to Studio Default
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingImagesId(null)}
                              className="px-3 py-1.5 border border-[#E8E1DC] bg-white text-[#5C5053] text-[11px]"
                            >
                              Cancel
                            </button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="bg-white border border-[#E8E1DC] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F0ED]">
              <tr>
                <th className="p-3">Order</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Total</th>
                <th className="p-3">Payment</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr><td colSpan={5} className="p-6 text-center text-[#5C5053]">No orders yet.</td></tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.id} className="border-t border-[#E8E1DC]">
                    <td className="p-3 font-mono font-medium">{o.orderNumber}</td>
                    <td className="p-3">{o.shippingAddress.recipientName}</td>
                    <td className="p-3 tabular-nums">{formatINR(o.totalAmount)}</td>
                    <td className="p-3">{o.paymentStatus}</td>
                    <td className="p-3">
                      <select
                        value={o.orderStatus}
                        onChange={async (e) => {
                          await apiRequest(`/admin/orders/${o.id}/status`, {
                            method: 'PUT',
                            body: JSON.stringify({ status: e.target.value }),
                          });
                          notify('Order status updated.');
                          await loadAll();
                        }}
                        className="px-2 py-1 border border-[#E8E1DC] bg-white"
                      >
                        {['PLACED', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RETURNED'].map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'coupons' && (
        <div className="space-y-6">
          <form onSubmit={handleCreateCoupon} className="bg-white border border-[#E8E1DC] p-6 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
            <input type="text" required placeholder="CODE" value={newCoupon.code} onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })} className="px-3 py-2 border border-[#E8E1DC] text-xs font-mono" />
            <input type="text" required placeholder="Offer Title" value={newCoupon.title} onChange={(e) => setNewCoupon({ ...newCoupon, title: e.target.value })} className="px-3 py-2 border border-[#E8E1DC] text-xs" />
            <select value={newCoupon.discountType} onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value })} className="px-3 py-2 border border-[#E8E1DC] text-xs bg-white">
              <option value="PERCENTAGE">Percentage</option>
              <option value="FIXED">Fixed ₹</option>
              <option value="BOGO">BOGO</option>
            </select>
            <input type="number" required placeholder="Value" value={newCoupon.discountValue} onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: Number(e.target.value) })} className="px-3 py-2 border border-[#E8E1DC] text-xs tabular-nums" />
            <button type="submit" className="py-2 bg-[#6B243B] text-white text-xs font-medium">Add Coupon</button>
          </form>

          <div className="bg-white border border-[#E8E1DC] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F4F0ED]">
                <tr><th className="p-3">Code</th><th className="p-3">Title</th><th className="p-3">Min Order</th><th className="p-3">Used</th><th className="p-3">State</th></tr>
              </thead>
              <tbody>
                {coupons.map((c) => (
                  <tr key={c.id} className="border-t border-[#E8E1DC]">
                    <td className="p-3 font-mono font-semibold text-[#6B243B]">{c.code}</td>
                    <td className="p-3">{c.title}</td>
                    <td className="p-3 tabular-nums">{formatINR(c.minOrderAmount)}</td>
                    <td className="p-3 tabular-nums">{c.usedCount}</td>
                    <td className="p-3">
                      <button
                        type="button"
                        onClick={async () => {
                          await apiRequest(`/admin/coupons/${c.id}`, { method: 'PUT', body: JSON.stringify({ isActive: !c.isActive }) });
                          await loadAll();
                        }}
                        className="underline text-[#6B243B]"
                      >
                        {c.isActive ? 'Disable' : 'Enable'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'memberships' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {memberships.map((m) => (
            <div key={m.tier} className="bg-white border border-[#E8E1DC] p-6 space-y-3">
              <h3 className="font-serif text-2xl font-semibold">{m.displayName}</h3>
              <label className="block text-xs text-[#5C5053]">
                Min Eligible Spend (₹)
                <input
                  type="number"
                  defaultValue={m.minSpend}
                  onBlur={async (e) => {
                    await apiRequest(`/admin/memberships/${m.tier}`, { method: 'PUT', body: JSON.stringify({ minSpend: Number(e.target.value) }) });
                    notify(`${m.displayName} updated.`);
                  }}
                  className="mt-1 w-full px-3 py-2 border border-[#E8E1DC] text-sm tabular-nums"
                />
              </label>
              <label className="block text-xs text-[#5C5053]">
                Discount (%)
                <input
                  type="number"
                  defaultValue={m.discountPercent}
                  onBlur={async (e) => {
                    await apiRequest(`/admin/memberships/${m.tier}`, { method: 'PUT', body: JSON.stringify({ discountPercent: Number(e.target.value) }) });
                    notify(`${m.displayName} updated.`);
                  }}
                  className="mt-1 w-full px-3 py-2 border border-[#E8E1DC] text-sm tabular-nums"
                />
              </label>
            </div>
          ))}
        </div>
      )}

      {tab === 'moderation' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E8E1DC] p-6 space-y-3">
            <h2 className="font-serif text-2xl font-semibold">Product Reviews</h2>
            {reviews.map((r) => (
              <div key={r.id} className="border-t border-[#E8E1DC] pt-3 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="font-semibold">{r.reviewerName}: {r.title}</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/admin/reviews/${r.id}`, { method: 'PUT', body: JSON.stringify({ status: r.status === 'APPROVED' ? 'REJECTED' : 'APPROVED' }) });
                      await loadAll();
                    }}
                    className="text-[#6B243B] underline"
                  >
                    {r.status === 'APPROVED' ? 'Hide' : 'Approve'}
                  </button>
                </div>
                <p className="text-[#5C5053]">{r.comment}</p>
              </div>
            ))}
          </div>

          <div className="bg-white border border-[#E8E1DC] p-6 space-y-3">
            <h2 className="font-serif text-2xl font-semibold">Community Posts</h2>
            {posts.map((p) => (
              <div key={p.id} className="border-t border-[#E8E1DC] pt-3 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="font-semibold">{p.authorName}: {p.title}</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/admin/community/${p.id}`, { method: 'PUT', body: JSON.stringify({ status: p.status === 'APPROVED' ? 'REJECTED' : 'APPROVED' }) });
                      await loadAll();
                    }}
                    className="text-[#6B243B] underline"
                  >
                    {p.status === 'APPROVED' ? 'Hide' : 'Approve'}
                  </button>
                </div>
                <p className="text-[#5C5053]">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
