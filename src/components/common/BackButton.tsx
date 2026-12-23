import React from 'react';
import { ArrowLeft, Home } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

interface BackButtonProps {
  label?: string;
  currentPageLabel?: string;
}

export const BackButton: React.FC<BackButtonProps> = ({ label = 'Back', currentPageLabel }) => {
  const { goBack, navigate } = useStore();

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E8E1DC]/70 mb-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#E8E1DC] text-xs font-medium text-[#231C1E] hover:border-[#6B243B] hover:text-[#6B243B] transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{label}</span>
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#5C5053]">
          <button
            type="button"
            onClick={() => navigate({ page: 'home' })}
            className="inline-flex items-center gap-1 hover:text-[#6B243B] transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </button>
          {currentPageLabel && (
            <>
              <span aria-hidden="true">/</span>
              <span className="text-[#231C1E] font-medium truncate max-w-[200px] sm:max-w-xs">{currentPageLabel}</span>
            </>
          )}
        </nav>
      </div>
    </div>
  );
};
