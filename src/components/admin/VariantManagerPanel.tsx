import React, { useState } from 'react';
import { Plus, Trash2, Save, X } from 'lucide-react';
import { apiRequest } from '../../services/api';
import type { Product, ProductVariant, VariantAvailability } from '../../types';

interface VariantManagerPanelProps {
  product: Product;
  onClose: () => void;
  onSaved: () => Promise<void>;
  notify: (msg: string, tone?: 'success' | 'error' | 'info') => void;
}

export const VariantManagerPanel: React.FC<VariantManagerPanelProps> = ({
  product,
  onClose,
  onSaved,
  notify,
}) => {
  const [variants, setVariants] = useState<ProductVariant[]>(
    () => (product.productVariants || []).map((v) => ({ ...v, options: { ...v.options }, images: [...(v.images || [])] })),
  );
  const [saving, setSaving] = useState(false);

  const [newVariant, setNewVariant] = useState({
    label: '',
    sku: `${product.sku}-NEW-${(product.productVariants?.length || 0) + 1}`,
    optionKey: product.optionDefinitions?.[0]?.key || 'size',
    price: product.price,
    originalPrice: product.originalPrice,
    stockQuantity: 15,
    availability: 'IN_STOCK' as VariantAvailability,
    shadeHex: '',
    imageUrl: product.images[0] || '',
  });

  const handleAddRow = () => {
    const label = newVariant.label.trim();
    if (!label) {
      notify('Enter a variant label (e.g. "XL / Ivory" or "130 Warm").', 'error');
      return;
    }
    const sku = newVariant.sku.trim();
    if (!sku || variants.some((v) => v.sku.toLowerCase() === sku.toLowerCase())) {
      notify('Each variant must have a unique SKU.', 'error');
      return;
    }
    const row: ProductVariant = {
      id: `${product.sku}-${Date.now()}`,
      productId: product.id,
      sku,
      options: { [newVariant.optionKey]: label },
      label,
      price: Math.max(0, Number(newVariant.price)),
      originalPrice: Math.max(Number(newVariant.price), Number(newVariant.originalPrice)),
      stockQuantity: Math.max(0, Math.round(Number(newVariant.stockQuantity))),
      availability: newVariant.availability,
      images: newVariant.imageUrl.trim() ? [newVariant.imageUrl.trim()] : [...product.images],
      shadeHex: newVariant.shadeHex.trim() || undefined,
    };
    setVariants((prev) => [...prev, row]);
    setNewVariant({
      ...newVariant,
      label: '',
      sku: `${product.sku}-NEW-${variants.length + 2}`,
    });
  };

  const handleUpdateField = <K extends keyof ProductVariant>(idx: number, key: K, val: ProductVariant[K]) => {
    setVariants((prev) => prev.map((row, i) => (i === idx ? { ...row, [key]: val } : row)));
  };

  const handleDeleteRow = (idx: number) => {
    setVariants((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    const skuSet = new Set<string>();
    for (const v of variants) {
      const k = v.sku.trim().toLowerCase();
      if (!k || skuSet.has(k)) {
        notify(`Duplicate or empty SKU detected: ${v.sku}`, 'error');
        return;
      }
      skuSet.add(k);
    }

    // Rebuild optionDefinitions values from remaining variants so UI stays consistent
    const existingDefs = product.optionDefinitions || [];
    const nextDefs = existingDefs.length > 0
      ? existingDefs.map((def) => {
          const seen = new Set<string>();
          const vals = [];
          for (const v of variants) {
            const val = v.options[def.key];
            if (!val || seen.has(val)) continue;
            seen.add(val);
            const prevMeta = def.values.find((m) => m.value === val);
            vals.push({
              value: val,
              code: prevMeta?.code || v.shadeCode,
              hex: prevMeta?.hex || v.shadeHex,
              undertone: prevMeta?.undertone || v.undertone,
              finish: prevMeta?.finish || v.finish,
              swatchImageUrl: prevMeta?.swatchImageUrl || v.images[0],
            });
          }
          return { ...def, values: vals };
        })
      : [
          {
            key: newVariant.optionKey,
            label: 'Option',
            displayType: 'button' as const,
            required: true,
            values: variants.map((v) => ({ value: v.label, hex: v.shadeHex })),
          },
        ];

    setSaving(true);
    try {
      await apiRequest(`/admin/products/${product.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          productVariants: variants,
          optionDefinitions: nextDefs,
          variants: variants.map((v) => v.label),
          stockQuantity: variants.reduce((s, v) => s + (v.availability === 'DISCONTINUED' ? 0 : v.stockQuantity), 0),
        }),
      });
      notify(`Saved ${variants.length} variants for ${product.name}.`);
      await onSaved();
      onClose();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save variants.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-5 bg-[#FCFBF9] border-t border-[#E8E1DC] space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="font-serif text-lg font-semibold text-[#231C1E]">
            Variants for {product.name} ({variants.length})
          </h3>
          <p className="text-[11px] text-[#5C5053]">
            Manage SKUs, prices, stock, availability, shade swatches, and per-variant images on this single parent product.
          </p>
        </div>
        <button type="button" onClick={onClose} className="p-1.5 border border-[#E8E1DC] bg-white text-[#5C5053] hover:text-[#231C1E]">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="max-h-[300px] overflow-y-auto border border-[#E8E1DC] bg-white">
        <table className="w-full text-left text-[11px]">
          <thead className="bg-[#F4F0ED] sticky top-0">
            <tr>
              <th className="p-2">Label</th>
              <th className="p-2">SKU</th>
              <th className="p-2">Price ₹</th>
              <th className="p-2">Stock</th>
              <th className="p-2">Status</th>
              <th className="p-2">Hex</th>
              <th className="p-2">Image URL</th>
              <th className="p-2" />
            </tr>
          </thead>
          <tbody>
            {variants.map((v, idx) => (
              <tr key={v.id} className="border-t border-[#E8E1DC]">
                <td className="p-1.5">
                  <input
                    type="text"
                    value={v.label}
                    onChange={(e) => handleUpdateField(idx, 'label', e.target.value)}
                    className="w-full min-w-[110px] px-2 py-1 border border-[#E8E1DC]"
                  />
                </td>
                <td className="p-1.5">
                  <input
                    type="text"
                    value={v.sku}
                    onChange={(e) => handleUpdateField(idx, 'sku', e.target.value)}
                    className="w-full min-w-[120px] px-2 py-1 border border-[#E8E1DC] font-mono"
                  />
                </td>
                <td className="p-1.5">
                  <input
                    type="number"
                    min={0}
                    value={v.price}
                    onChange={(e) => handleUpdateField(idx, 'price', Number(e.target.value))}
                    className="w-20 px-2 py-1 border border-[#E8E1DC] tabular-nums"
                  />
                </td>
                <td className="p-1.5">
                  <input
                    type="number"
                    min={0}
                    value={v.stockQuantity}
                    onChange={(e) => handleUpdateField(idx, 'stockQuantity', Number(e.target.value))}
                    className="w-16 px-2 py-1 border border-[#E8E1DC] tabular-nums"
                  />
                </td>
                <td className="p-1.5">
                  <select
                    value={v.availability}
                    onChange={(e) => handleUpdateField(idx, 'availability', e.target.value as VariantAvailability)}
                    className="px-2 py-1 border border-[#E8E1DC] bg-white"
                  >
                    <option value="IN_STOCK">In Stock</option>
                    <option value="OUT_OF_STOCK">Out of Stock</option>
                    <option value="DISCONTINUED">Discontinued</option>
                  </select>
                </td>
                <td className="p-1.5">
                  <div className="flex items-center gap-1">
                    {v.shadeHex && (
                      <span
                        className="w-4 h-4 rounded-full border border-[#231C1E]/20 shrink-0"
                        style={{ backgroundColor: v.shadeHex }}
                      />
                    )}
                    <input
                      type="text"
                      value={v.shadeHex || ''}
                      placeholder="#E0B591"
                      onChange={(e) => handleUpdateField(idx, 'shadeHex', e.target.value || undefined)}
                      className="w-20 px-1.5 py-1 border border-[#E8E1DC] font-mono"
                    />
                  </div>
                </td>
                <td className="p-1.5">
                  <input
                    type="text"
                    value={v.images[0] || ''}
                    onChange={(e) => handleUpdateField(idx, 'images', e.target.value.trim() ? [e.target.value.trim()] : [])}
                    className="w-full min-w-[140px] px-2 py-1 border border-[#E8E1DC] font-mono"
                  />
                </td>
                <td className="p-1.5 text-right">
                  <button
                    type="button"
                    onClick={() => handleDeleteRow(idx)}
                    className="p-1 text-[#8A7D80] hover:text-[#6B243B]"
                    aria-label="Delete variant"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add new variant */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 items-end bg-white p-3 border border-[#E8E1DC]">
        <input
          type="text"
          placeholder="Label (e.g. XL)"
          value={newVariant.label}
          onChange={(e) => setNewVariant({ ...newVariant, label: e.target.value })}
          className="px-2 py-1.5 border border-[#E8E1DC] text-[11px]"
        />
        <input
          type="text"
          placeholder="Unique SKU"
          value={newVariant.sku}
          onChange={(e) => setNewVariant({ ...newVariant, sku: e.target.value })}
          className="px-2 py-1.5 border border-[#E8E1DC] text-[11px] font-mono"
        />
        <input
          type="number"
          placeholder="Price"
          value={newVariant.price}
          onChange={(e) => setNewVariant({ ...newVariant, price: Number(e.target.value) })}
          className="px-2 py-1.5 border border-[#E8E1DC] text-[11px] tabular-nums"
        />
        <input
          type="number"
          placeholder="Stock"
          value={newVariant.stockQuantity}
          onChange={(e) => setNewVariant({ ...newVariant, stockQuantity: Number(e.target.value) })}
          className="px-2 py-1.5 border border-[#E8E1DC] text-[11px] tabular-nums"
        />
        <input
          type="text"
          placeholder="Shade #hex"
          value={newVariant.shadeHex}
          onChange={(e) => setNewVariant({ ...newVariant, shadeHex: e.target.value })}
          className="px-2 py-1.5 border border-[#E8E1DC] text-[11px] font-mono"
        />
        <input
          type="text"
          placeholder="Image URL"
          value={newVariant.imageUrl}
          onChange={(e) => setNewVariant({ ...newVariant, imageUrl: e.target.value })}
          className="px-2 py-1.5 border border-[#E8E1DC] text-[11px] font-mono col-span-2"
        />
        <button
          type="button"
          onClick={handleAddRow}
          className="inline-flex items-center justify-center gap-1 px-3 py-1.5 bg-[#231C1E] text-white text-[11px] font-medium"
        >
          <Plus className="w-3.5 h-3.5" /> Add
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D] disabled:opacity-50"
        >
          <Save className="w-3.5 h-3.5" />
          {saving ? 'Saving...' : 'Save All Variants'}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 border border-[#E8E1DC] bg-white text-xs text-[#5C5053]"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};
