import React from 'react';
import { Plus, SlidersHorizontal } from 'lucide-react';
import { calculateItemPricing, formatARS } from '../../core/priceUtils';

export function ProductCard({
  product,
  index = 0,
  onOpenDetail,
  onQuickAdd,
  accentColor = '#FFC700',
  accentTextColor = '#0A0A0A',
}) {
  const indexLabel = String(index + 1).padStart(2, '0');
  const coverImage =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images[0]
      : 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80';

  const pricing = calculateItemPricing({
    basePrice: product.base_price,
    discountPercent: product.discount_percent,
  });

  const hasCustomization =
    (Array.isArray(product.variants) && product.variants.length > 0) ||
    (Array.isArray(product.removable_ingredients) &&
      product.removable_ingredients.length > 0) ||
    (Array.isArray(product.extra_ingredients) &&
      product.extra_ingredients.length > 0);

  const isOutOfStock = !product.is_active;

  return (
    <article
      className={`group relative flex flex-col justify-between rounded-2xl bg-[#141414] border border-white/[0.08] hover:border-white/20 transition-colors duration-150 overflow-hidden ${
        isOutOfStock ? 'opacity-60' : ''
      }`}
    >
      {/* Cabecera estilo Hotpress: número 01 y precio tabular */}
      <div>
        <div className="flex items-start justify-between gap-2 px-3.5 sm:px-5 pt-3.5 sm:pt-5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold text-neutral-500 tabular-nums">
              {indexLabel}
            </span>
            {pricing.hasDiscount && (
              <span
                className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wide"
                style={{ backgroundColor: accentColor, color: accentTextColor }}
              >
                -{pricing.discountPercent}%
              </span>
            )}
          </div>

          <div className="text-right">
            {pricing.hasDiscount && (
              <span className="block text-[11px] text-neutral-500 line-through tabular-nums leading-none mb-0.5">
                {formatARS(pricing.originalUnitPrice)}
              </span>
            )}
            <span
              className="font-display text-base sm:text-xl tabular-nums leading-none"
              style={{ color: accentColor }}
            >
              {formatARS(pricing.finalUnitPrice)}
            </span>
          </div>
        </div>

        {/* Imagen con aspect-square para CLS = 0 */}
        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          aria-label={`Personalizar ${product.name}`}
          className="block w-full px-3.5 sm:px-5 pt-3 pb-2 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ outlineColor: accentColor }}
        >
          <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-[#0E0E0E]">
            <img
              src={coverImage}
              alt={product.name}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
            />
            {isOutOfStock && (
              <div className="absolute inset-0 bg-black/75 flex items-center justify-center">
                <span className="px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-black uppercase tracking-wider">
                  Sin stock hoy
                </span>
              </div>
            )}
          </div>
        </button>

        {/* Título y descripción */}
        <div className="px-3.5 sm:px-5 pt-2">
          <button
            type="button"
            onClick={() => onOpenDetail(product)}
            className="text-left w-full cursor-pointer"
          >
            <h3 className="font-display text-base sm:text-xl uppercase text-[#F5F5F0] leading-tight group-hover:text-white">
              {product.name}
            </h3>
          </button>
          <p className="mt-1.5 text-xs sm:text-sm text-neutral-400 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>
      </div>

      {/* Acciones táctiles inferiores (mínimo 44px de alto) */}
      <div className="px-3.5 sm:px-5 pt-4 pb-3.5 sm:pb-5 flex items-center gap-2">
        <button
          type="button"
          disabled={isOutOfStock}
          onClick={() => onOpenDetail(product)}
          className="flex-1 min-h-[44px] px-3.5 py-2 rounded-full bg-[#1F1F1F] hover:bg-[#2A2A2A] active:scale-[0.97] text-[#F5F5F0] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-transform duration-150 disabled:opacity-40 cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
          <span>{hasCustomization ? 'Armar' : 'Ver detalle'}</span>
        </button>

        <button
          type="button"
          disabled={isOutOfStock}
          onClick={() => onQuickAdd(product)}
          aria-label={`Agregar ${product.name} rápido al pedido`}
          style={{ backgroundColor: accentColor, color: accentTextColor }}
          className="w-11 h-11 rounded-full shrink-0 flex items-center justify-center transition-transform duration-150 active:scale-[0.94] disabled:opacity-40 cursor-pointer shadow-md"
        >
          <Plus className="w-5 h-5 stroke-[2.75]" />
        </button>
      </div>
    </article>
  );
}
