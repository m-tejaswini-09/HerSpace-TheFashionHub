import React, { useMemo, useState } from 'react';
import { Ruler, Search, Check } from 'lucide-react';
import type {
  ProductOptionDefinition,
  ProductVariant,
} from '../../types';

interface VariantSelectorProps {
  optionDefinitions: ProductOptionDefinition[];
  productVariants: ProductVariant[];
  selectedOptions: Record<string, string>;
  onSelectOption: (key: string, value: string) => void;
  hasSizeGuide?: boolean;
  onOpenSizeGuide?: () => void;
}

export const VariantSelector: React.FC<VariantSelectorProps> = ({
  optionDefinitions,
  productVariants,
  selectedOptions,
  onSelectOption,
  hasSizeGuide = false,
  onOpenSizeGuide,
}) => {
  const [undertoneFilter, setUndertoneFilter] = useState<'All' | 'Cool' | 'Neutral' | 'Warm'>('All');
  const [shadeQuery, setShadeQuery] = useState('');

  // Determine whether a candidate option value leads to at least one in-stock, non-discontinued variant
  const isValueAvailable = (key: string, value: string) => {
    return productVariants.some((v) => {
      if (v.availability === 'DISCONTINUED' || v.stockQuantity <= 0 || v.availability === 'OUT_OF_STOCK') {
        return false;
      }
      if (v.options[key] !== value) return false;
      // Check compatibility with other currently selected options
      for (const [ok, ov] of Object.entries(selectedOptions)) {
        if (ok === key || !ov) continue;
        if (v.options[ok] !== ov) return false;
      }
      return true;
    });
  };

  // Fallback check if any variant exists at all for this value (even if out of stock in current combo)
  const isValueDefined = (key: string, value: string) => {
    return productVariants.some((v) => v.options[key] === value && v.availability !== 'DISCONTINUED');
  };

  const hasShadeUndertones = useMemo(() => {
    const shadeDef = optionDefinitions.find((o) => o.key === 'shade');
    return Boolean(shadeDef?.values.some((v) => Boolean(v.undertone)));
  }, [optionDefinitions]);

  return (
    <div className="space-y-5">
      {optionDefinitions.map((opt) => {
        const selectedValue = selectedOptions[opt.key] || '';
        const isSizeOption =
          opt.key === 'size' || opt.key === 'dial' || /size|waist|ring|wrist|frame/i.test(opt.label);
        const isLargeShadeList = opt.key === 'shade' && opt.values.length > 8;

        const filteredValues = isLargeShadeList
          ? opt.values.filter((v) => {
              const matchTone =
                undertoneFilter === 'All' || (v.undertone || '').toLowerCase() === undertoneFilter.toLowerCase();
              const matchSearch =
                !shadeQuery.trim() ||
                v.value.toLowerCase().includes(shadeQuery.trim().toLowerCase()) ||
                (v.code || '').toLowerCase().includes(shadeQuery.trim().toLowerCase());
              return matchTone && matchSearch;
            })
          : opt.values;

        const selectedMeta = opt.values.find((v) => v.value === selectedValue);

        return (
          <div key={opt.key} className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xs font-medium text-[#231C1E] uppercase tracking-wider">
                  {opt.label}:
                </span>
                {selectedValue ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B243B] truncate">
                    {selectedMeta?.hex && (
                      <span
                        className="w-3 h-3 rounded-full border border-[#231C1E]/20 shrink-0"
                        style={{ backgroundColor: selectedMeta.hex }}
                      />
                    )}
                    <span className="truncate">{selectedValue}</span>
                    {selectedMeta?.undertone && (
                      <span className="text-[11px] font-normal text-[#5C5053]">
                        ({selectedMeta.undertone})
                      </span>
                    )}
                  </span>
                ) : (
                  <span className="text-xs text-[#8A7D80]">
                    {opt.required ? 'Select an option' : 'Optional'}
                  </span>
                )}
              </div>

              {isSizeOption && hasSizeGuide && onOpenSizeGuide && (
                <button
                  type="button"
                  onClick={onOpenSizeGuide}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#6B243B] hover:underline whitespace-nowrap shrink-0"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  Size Guide
                </button>
              )}
            </div>

            {isLargeShadeList && (
              <div className="flex flex-wrap items-center gap-2">
                {hasShadeUndertones && (
                  <div className="flex items-center gap-1 bg-[#F4F0ED] p-1 rounded-full border border-[#E8E1DC]">
                    {(['All', 'Cool', 'Neutral', 'Warm'] as const).map((tone) => (
                      <button
                        key={tone}
                        type="button"
                        onClick={() => setUndertoneFilter(tone)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors ${
                          undertoneFilter === tone
                            ? 'bg-white text-[#6B243B] shadow-xs'
                            : 'text-[#5C5053] hover:text-[#231C1E]'
                        }`}
                      >
                        {tone}
                      </button>
                    ))}
                  </div>
                )}
                <div className="relative flex-1 min-w-[150px] max-w-[220px]">
                  <Search className="w-3.5 h-3.5 text-[#8A7D80] absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={shadeQuery}
                    onChange={(e) => setShadeQuery(e.target.value)}
                    placeholder={`Search ${opt.values.length} shades...`}
                    className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-white border border-[#E8E1DC] rounded-full focus:border-[#6B243B] focus:outline-none"
                  />
                </div>
              </div>
            )}

            {opt.displayType === 'swatch' ? (
              <div className="space-y-2">
                <div
                  className={
                    isLargeShadeList
                      ? 'grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[260px] overflow-y-auto pr-1'
                      : 'flex flex-wrap gap-2'
                  }
                >
                  {filteredValues.map((val) => {
                    const isSelected = selectedValue === val.value;
                    const available = isValueAvailable(opt.key, val.value);
                    const defined = isValueDefined(opt.key, val.value);
                    const disabled = !defined;

                    if (isLargeShadeList) {
                      return (
                        <button
                          key={val.value}
                          type="button"
                          disabled={disabled}
                          onClick={() => onSelectOption(opt.key, val.value)}
                          title={`${val.value}${val.undertone ? ` · ${val.undertone}` : ''}${!available ? ' (Out of stock)' : ''}`}
                          className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-left transition-all ${
                            isSelected
                              ? 'border-[#6B243B] bg-[#6B243B]/6 ring-1 ring-[#6B243B]'
                              : available
                                ? 'border-[#E8E1DC] bg-white hover:border-[#B78478]'
                                : 'border-[#E8E1DC] bg-[#F4F0ED]/60 opacity-55'
                          } ${disabled ? 'cursor-not-allowed line-through' : ''}`}
                        >
                          <span
                            className="w-6 h-6 rounded-full border border-[#231C1E]/15 shrink-0 flex items-center justify-center"
                            style={{ backgroundColor: val.hex || '#D4C2B2' }}
                          >
                            {isSelected && (
                              <Check className="w-3.5 h-3.5 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.75)]" />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[11px] font-medium text-[#231C1E] truncate">
                              {val.value}
                            </span>
                            <span className="block text-[10px] text-[#8A7D80] truncate">
                              {val.undertone || val.finish || (available ? 'In stock' : 'Sold out')}
                            </span>
                          </span>
                        </button>
                      );
                    }

                    return (
                      <button
                        key={val.value}
                        type="button"
                        disabled={disabled}
                        onClick={() => onSelectOption(opt.key, val.value)}
                        title={`${val.value}${!available ? ' (Out of stock)' : ''}`}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs transition-all ${
                          isSelected
                            ? 'border-[#6B243B] bg-[#6B243B]/8 text-[#6B243B] font-semibold ring-1 ring-[#6B243B]/30'
                            : available
                              ? 'border-[#E8E1DC] bg-white text-[#231C1E] hover:border-[#B78478]'
                              : 'border-[#E8E1DC] bg-[#F4F0ED] text-[#8A7D80] opacity-60'
                        } ${disabled ? 'cursor-not-allowed line-through' : ''}`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-[#231C1E]/20 shrink-0"
                          style={{ backgroundColor: val.hex || '#C9B7AA' }}
                        />
                        <span>{val.value}</span>
                      </button>
                    );
                  })}
                </div>
                {isLargeShadeList && filteredValues.length === 0 && (
                  <p className="text-xs text-[#8A7D80] py-2">No shades match your filter.</p>
                )}
              </div>
            ) : opt.displayType === 'dropdown' ? (
              <select
                value={selectedValue}
                onChange={(e) => onSelectOption(opt.key, e.target.value)}
                className="w-full max-w-xs px-3 py-2 text-sm bg-white border border-[#E8E1DC] rounded-lg focus:border-[#6B243B] focus:outline-none"
              >
                {opt.required && <option value="">Choose {opt.label}</option>}
                {opt.values.map((val) => {
                  const avail = isValueAvailable(opt.key, val.value);
                  const defined = isValueDefined(opt.key, val.value);
                  return (
                    <option key={val.value} value={val.value} disabled={!defined}>
                      {val.value}{!defined ? ' (Discontinued)' : !avail ? ' (Out of stock)' : ''}
                    </option>
                  );
                })}
              </select>
            ) : (
              <div className="flex flex-wrap gap-2">
                {opt.values.map((val) => {
                  const isSelected = selectedValue === val.value;
                  const available = isValueAvailable(opt.key, val.value);
                  const defined = isValueDefined(opt.key, val.value);
                  return (
                    <button
                      key={val.value}
                      type="button"
                      disabled={!defined}
                      onClick={() => onSelectOption(opt.key, val.value)}
                      className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                        isSelected
                          ? 'bg-[#6B243B] border-[#6B243B] text-white'
                          : available
                            ? 'bg-white border-[#E8E1DC] text-[#231C1E] hover:border-[#6B243B]'
                            : 'bg-[#F4F0ED] border-[#E8E1DC] text-[#8A7D80] line-through opacity-65'
                      }`}
                    >
                      {val.value}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
