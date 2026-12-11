import React, { useEffect, useMemo, useState } from 'react';
import { Check, Minus, Plus, Share2, XCircle } from 'lucide-react';
import { AddToCartButton, TactileDrawer } from '../ReactBitsPrimitives';
import { calculateItemPricing, formatARS } from '../../core/priceUtils';

export function ProductDetailDrawer({
  product,
  categoryName = '',
  isOpen,
  onClose,
  onConfirmAdd,
  accentColor = '#FFC700',
  accentTextColor = '#0A0A0A',
}) {
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [removedIngredients, setRemovedIngredients] = useState([]);
  const [selectedExtraIds, setSelectedExtraIds] = useState([]);
  const [note, setNote] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [copiedLink, setCopiedLink] = useState(false);

  const variants = useMemo(
    () => (Array.isArray(product?.variants) ? product.variants : []),
    [product]
  );
  const removables = useMemo(
    () =>
      Array.isArray(product?.removable_ingredients)
        ? product.removable_ingredients
        : [],
    [product]
  );
  const extras = useMemo(
    () =>
      Array.isArray(product?.extra_ingredients) ? product.extra_ingredients : [],
    [product]
  );
  const photos = useMemo(
    () =>
      Array.isArray(product?.images) && product.images.length > 0
        ? product.images
        : [
            'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80',
          ],
    [product]
  );

  // Reiniciar estado cada vez que se abre un producto distinto
  useEffect(() => {
    if (!product) return;
    setActivePhotoIndex(0);
    const firstAvailable = variants.find((v) => v.available !== false);
    setSelectedVariantId(firstAvailable ? firstAvailable.id : null);
    setRemovedIngredients([]);
    setSelectedExtraIds([]);
    setNote('');
    setQuantity(1);
    setCopiedLink(false);
  }, [product, variants]);

  const activeVariant = useMemo(
    () => variants.find((v) => v.id === selectedVariantId) || null,
    [variants, selectedVariantId]
  );

  const activeExtrasObjects = useMemo(
    () => extras.filter((ext) => selectedExtraIds.includes(ext.id)),
    [extras, selectedExtraIds]
  );

  const pricing = useMemo(() => {
    if (!product) {
      return { finalUnitPrice: 0, originalUnitPrice: 0, hasDiscount: false };
    }
    return calculateItemPricing({
      basePrice: product.base_price,
      discountPercent: product.discount_percent,
      variantDelta: activeVariant?.priceDelta || 0,
      extras: activeExtrasObjects,
    });
  }, [product, activeVariant, activeExtrasObjects]);

  const totalLinePrice = pricing.finalUnitPrice * quantity;

  const toggleRemoveIngredient = (ingredient) => {
    setRemovedIngredients((prev) =>
      prev.includes(ingredient)
        ? prev.filter((item) => item !== ingredient)
        : [...prev, ingredient]
    );
  };

  const toggleExtra = (extraId) => {
    setSelectedExtraIds((prev) =>
      prev.includes(extraId)
        ? prev.filter((id) => id !== extraId)
        : [...prev, extraId]
    );
  };

  const handleShareProduct = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Fallback silencioso si el navegador bloquea clipboard
    }
  };

  const handleAdd = () => {
    if (!product) return;
    onConfirmAdd({
      productId: product.id,
      variantId: activeVariant?.id || null,
      removedIngredients,
      extraIds: selectedExtraIds,
      note,
      quantity,
    });
    window.setTimeout(() => {
      onClose();
    }, 320);
  };

  if (!product) return null;

  return (
    <TactileDrawer
      isOpen={isOpen}
      onClose={onClose}
      title={product.name}
      subtitle={categoryName || 'Personalizá tu pedido'}
      footer={
        <div className="flex items-center gap-3">
          {/* Selector de cantidad */}
          <div className="flex items-center bg-[#1A1A1A] border border-white/10 rounded-full p-1 shrink-0">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Restar unidad"
              className="w-10 h-10 rounded-full flex items-center justify-center text-white hover:bg-white/10 active:scale-95 cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-8 text-center font-extrabold text-sm tabular-nums text-white">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="Sumar unidad"
              className="w-10 h-10 rounded-full flex items-center justify-center text-white hover:bg-white/10 active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <AddToCartButton
            onClick={handleAdd}
            disabled={!product.is_active}
            label="Agregar"
            priceLabel={formatARS(totalLinePrice)}
            accentColor={accentColor}
            accentTextColor={accentTextColor}
          />
        </div>
      }
    >
      <div className="space-y-6">
        {/* Foto principal + miniaturas (hasta 4 fotos) */}
        <div>
          <div className="relative aspect-[16/11] w-full rounded-2xl overflow-hidden bg-[#0A0A0A] border border-white/10">
            <img
              src={photos[activePhotoIndex] || photos[0]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={handleShareProduct}
              aria-label="Copiar link del producto"
              className="absolute top-3 right-3 min-h-[38px] px-3 py-1.5 rounded-full bg-black/75 hover:bg-black text-white text-xs font-bold inline-flex items-center gap-1.5 border border-white/15 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copiedLink ? '¡Link copiado!' : 'Compartir'}</span>
            </button>
          </div>

          {photos.length > 1 && (
            <div className="flex gap-2 mt-2.5">
              {photos.map((imgUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActivePhotoIndex(idx)}
                  className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                    idx === activePhotoIndex
                      ? 'border-[#FFC700] scale-100'
                      : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${product.name} vista ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Descripción y precio unitario */}
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">
              Precio unitario armado
            </span>
            <div className="text-right">
              {pricing.hasDiscount && (
                <span className="text-xs text-neutral-500 line-through mr-2 tabular-nums">
                  {formatARS(pricing.originalUnitPrice)}
                </span>
              )}
              <span
                className="font-display text-2xl tabular-nums"
                style={{ color: accentColor }}
              >
                {formatARS(pricing.finalUnitPrice)}
              </span>
            </div>
          </div>
          <p className="mt-2 text-sm text-neutral-300 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* 1. Variantes (ej. Doble / Triple) */}
        {variants.length > 0 && (
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
                Elegí el tamaño
              </h4>
              <span className="text-[11px] font-semibold text-neutral-400">
                Obligatorio
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {variants.map((variant) => {
                const isSelected = variant.id === selectedVariantId;
                const isUnavailable = variant.available === false;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    disabled={isUnavailable}
                    onClick={() => setSelectedVariantId(variant.id)}
                    style={{
                      borderColor: isSelected ? accentColor : 'rgba(255,255,255,0.1)',
                    }}
                    className={`min-h-[48px] px-4 py-3 rounded-xl border text-left flex items-center justify-between transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#1D1D1D]' : 'bg-[#161616]'
                    } ${isUnavailable ? 'opacity-40 cursor-not-allowed' : ''}`}
                  >
                    <div>
                      <span className="block text-sm font-bold text-white">
                        {variant.name}
                      </span>
                      {isUnavailable && (
                        <span className="text-[11px] text-rose-400 font-semibold">
                          Agotado
                        </span>
                      )}
                    </div>
                    <span
                      className="text-xs font-extrabold tabular-nums"
                      style={{ color: isSelected ? accentColor : '#A3A3A3' }}
                    >
                      {Number(variant.priceDelta) > 0
                        ? `+${formatARS(variant.priceDelta)}`
                        : 'Incluido'}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* 2. Quitar ingredientes base */}
        {removables.length > 0 && (
          <section className="space-y-2.5">
            <div>
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
                ¿Querés quitar algún ingrediente?
              </h4>
              <p className="text-xs text-neutral-400 mt-0.5">
                Tocá los que prefieras sacar de tu pedido.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {removables.map((item) => {
                const isRemoved = removedIngredients.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleRemoveIngredient(item)}
                    className={`min-h-[40px] px-3.5 py-2 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
                      isRemoved
                        ? 'bg-rose-500/15 border-rose-500 text-rose-300 line-through'
                        : 'bg-[#181818] border-white/10 text-neutral-200 hover:border-white/25'
                    }`}
                  >
                    <XCircle
                      className={`w-3.5 h-3.5 ${
                        isRemoved ? 'text-rose-400' : 'text-neutral-500'
                      }`}
                    />
                    <span>{isRemoved ? `Sin ${item}` : item}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* 3. Sumar extras pagos */}
        {extras.length > 0 && (
          <section className="space-y-2.5">
            <div>
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
                Sumar extras
              </h4>
              <p className="text-xs text-neutral-400 mt-0.5">
                Agregá medallones, quesos o salsas extra.
              </p>
            </div>
            <div className="space-y-2">
              {extras.map((extra) => {
                const checked = selectedExtraIds.includes(extra.id);
                return (
                  <button
                    key={extra.id}
                    type="button"
                    onClick={() => toggleExtra(extra.id)}
                    style={{
                      borderColor: checked ? accentColor : 'rgba(255,255,255,0.08)',
                    }}
                    className={`w-full min-h-[48px] px-4 py-3 rounded-xl border flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                      checked ? 'bg-[#1E1C14]' : 'bg-[#161616]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        style={{
                          backgroundColor: checked ? accentColor : 'transparent',
                          borderColor: checked ? accentColor : 'rgba(255,255,255,0.25)',
                          color: accentTextColor,
                        }}
                        className="w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors"
                      >
                        {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </span>
                      <span className="text-sm font-semibold text-neutral-100">
                        {extra.name}
                      </span>
                    </div>
                    <span
                      className="text-xs font-extrabold tabular-nums shrink-0"
                      style={{ color: accentColor }}
                    >
                      +{formatARS(extra.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* 4. Nota rápida para cocina */}
        <section className="space-y-2">
          <label
            htmlFor="tbm-kitchen-note"
            className="block text-xs font-extrabold uppercase tracking-wider text-white"
          >
            Aclaración para cocina (opcional)
          </label>
          <input
            id="tbm-kitchen-note"
            type="text"
            maxLength={120}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ej: Punto de la carne jugoso, papas bien crocantes..."
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#161616] border border-white/10 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/35"
          />
        </section>
      </div>
    </TactileDrawer>
  );
}
