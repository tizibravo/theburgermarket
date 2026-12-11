import React from 'react';
import { Search, X } from 'lucide-react';
import { SlidingCategoryTabs } from '../ReactBitsPrimitives';

export function CategoryBar({
  categories = [],
  activeSlug = 'all',
  onSelectCategory,
  searchQuery = '',
  onSearchChange,
  totalVisible = 0,
  accentColor = '#FFC700',
  accentTextColor = '#0A0A0A',
}) {
  return (
    <div className="sticky top-16 sm:top-20 z-30 bg-[#0A0A0A]/95 backdrop-blur-md border-b border-white/10 py-3.5 sm:py-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        {/* Tabs deslizantes */}
        <div className="flex items-center justify-between gap-3">
          <SlidingCategoryTabs
            categories={categories}
            activeSlug={activeSlug}
            onSelect={onSelectCategory}
            accentColor={accentColor}
            accentTextColor={accentTextColor}
          />
          <span className="hidden sm:inline-block lg:hidden text-xs font-bold text-neutral-400 tabular-nums shrink-0">
            {totalVisible} {totalVisible === 1 ? 'opción' : 'opciones'}
          </span>
        </div>

        {/* Buscador rápido por plato o ingrediente */}
        <div className="relative flex-1 lg:max-w-xs">
          <Search
            aria-hidden="true"
            className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar burger, provoleta, pizza..."
            aria-label="Buscar en el catálogo"
            className="w-full min-h-[44px] pl-10 pr-9 py-2 rounded-full bg-[#141414] border border-white/10 text-sm text-[#F5F5F0] placeholder:text-neutral-500 focus:outline-none focus:border-white/35 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-neutral-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
