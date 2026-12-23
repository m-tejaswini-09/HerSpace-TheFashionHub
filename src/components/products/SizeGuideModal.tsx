import React, { useEffect, useState } from 'react';
import { X, Ruler } from 'lucide-react';
import { apiRequest } from '../../services/api';
import type { SizeChart } from '../../types';

interface SizeGuideModalProps {
  open: boolean;
  onClose: () => void;
  initialChart?: SizeChart;
  initialKey?: string;
}

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({
  open,
  onClose,
  initialChart,
  initialKey,
}) => {
  const [charts, setCharts] = useState<SizeChart[]>([]);
  const [activeKey, setActiveKey] = useState<string>(initialChart?.categoryKey || initialKey || 'dresses-tops');

  useEffect(() => {
    if (!open) return;
    setActiveKey(initialChart?.categoryKey || initialKey || 'dresses-tops');
    apiRequest<{ sizeCharts: SizeChart[] }>('/size-charts')
      .then((res) => setCharts(res.sizeCharts || []))
      .catch(() => {});
  }, [open, initialChart, initialKey]);

  if (!open) return null;

  const activeChart =
    initialChart && activeKey === initialChart.categoryKey
      ? initialChart
      : charts.find((c) => c.categoryKey === activeKey) || initialChart || charts[0];

  const tabOptions = charts.length > 0
    ? charts.filter((c) => !c.brandSlug && !c.productId)
    : activeChart
      ? [activeChart]
      : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Size Guide"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[85vh] flex flex-col bg-[#FCFBF9] border border-[#E8E1DC] rounded-2xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-[#E8E1DC]">
          <div className="flex items-center gap-2.5">
            <Ruler className="w-4 h-4 text-[#6B243B]" />
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#231C1E]">
                {activeChart?.title || 'Size Guide'}
              </h2>
              {activeChart?.isAdminConfigured && (
                <p className="text-[11px] text-[#6B243B] font-medium">Custom brand/product chart</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size guide"
            className="w-8 h-8 rounded-full flex items-center justify-center border border-[#E8E1DC] text-[#5C5053] hover:text-[#231C1E] hover:border-[#6B243B]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {tabOptions.length > 1 && (
          <div className="px-6 py-3 bg-[#F4F0ED]/60 border-b border-[#E8E1DC] flex gap-1.5 overflow-x-auto">
            {tabOptions.map((c) => {
              const labelMap: Record<string, string> = {
                'dresses-tops': 'Dresses & Tops',
                'jeans-trousers': 'Jeans & Trousers',
                footwear: 'Footwear',
                rings: 'Rings',
                'bracelets-bangles': 'Bracelets',
                watches: 'Watches',
                sunglasses: 'Sunglasses',
                belts: 'Belts',
                hats: 'Hats',
              };
              const isSelected = c.categoryKey === activeKey;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveKey(c.categoryKey)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-colors ${
                    isSelected
                      ? 'bg-[#6B243B] text-white border-[#6B243B]'
                      : 'bg-white text-[#5C5053] border-[#E8E1DC] hover:border-[#B78478]'
                  }`}
                >
                  {labelMap[c.categoryKey] || c.title}
                </button>
              );
            })}
          </div>
        )}

        <div className="p-6 overflow-y-auto space-y-4">
          {activeChart ? (
            <>
              <div className="overflow-x-auto border border-[#E8E1DC] rounded-xl bg-white">
                <table className="w-full text-left text-xs sm:text-sm tabular-nums">
                  <thead className="bg-[#F4F0ED] text-[#231C1E]">
                    <tr>
                      {activeChart.columns.map((col) => (
                        <th key={col} className="px-4 py-3 font-semibold whitespace-nowrap">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {activeChart.rows.map((row, idx) => (
                      <tr key={idx} className="border-t border-[#E8E1DC] hover:bg-[#FCFBF9]">
                        {activeChart.columns.map((col, cIdx) => (
                          <td
                            key={col}
                            className={`px-4 py-2.5 whitespace-nowrap ${
                              cIdx === 0 ? 'font-semibold text-[#231C1E]' : 'text-[#5C5053]'
                            }`}
                          >
                            {row[col] || '—'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {activeChart.note && (
                <p className="text-xs text-[#5C5053] leading-relaxed bg-[#F4F0ED]/50 border border-[#E8E1DC] rounded-lg px-4 py-3">
                  {activeChart.note}
                </p>
              )}
            </>
          ) : (
            <p className="text-sm text-[#5C5053] py-6 text-center">Loading size chart...</p>
          )}
        </div>
      </div>
    </div>
  );
};
