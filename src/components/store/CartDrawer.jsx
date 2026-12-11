import React, { useMemo, useState } from 'react';
import {
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  Utensils,
} from 'lucide-react';
import { TactileDrawer } from '../ReactBitsPrimitives';
import { calculateItemPricing, formatARS } from '../../core/priceUtils';
import { buildWhatsAppOrderUrl } from '../../core/whatsappBuilder';

const FULFILLMENT_OPTIONS = [
  { id: 'pickup', label: 'Retiro en local', icon: Store },
  { id: 'delivery', label: 'Delivery', icon: MapPin },
  { id: 'dinein', label: 'Comer acá', icon: Utensils },
];

const PAYMENT_OPTIONS = ['Efectivo', 'Transferencia / MP', 'Tarjeta en local'];

export function CartDrawer({
  isOpen,
  onClose,
  cartItems = [],
  productsById = {},
  storeConfig = {},
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  accentColor = '#FFC700',
  accentTextColor = '#0A0A0A',
}) {
  const [fulfillment, setFulfillment] = useState('pickup');
  const [customerName, setCustomerName] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Efectivo');
  const [generalNote, setGeneralNote] = useState('');
  const [formError, setFormError] = useState('');

  // Reconstruir líneas leyendo precios y descuentos actuales desde la base
  const hydratedLines = useMemo(() => {
    return cartItems
      .map((item) => {
        const product = productsById[item.productId];
        if (!product) return null;

        const variants = Array.isArray(product.variants) ? product.variants : [];
        const extrasCatalog = Array.isArray(product.extra_ingredients)
          ? product.extra_ingredients
          : [];

        const matchedVariant = item.variantId
          ? variants.find((v) => v.id === item.variantId) || null
          : null;

        const selectedExtras = extrasCatalog.filter((ext) =>
          (item.extraIds || []).includes(ext.id)
        );

        const pricing = calculateItemPricing({
          basePrice: product.base_price,
          discountPercent: product.discount_percent,
          variantDelta: matchedVariant?.priceDelta || 0,
          extras: selectedExtras,
        });

        const lineTotal = pricing.finalUnitPrice * item.quantity;

        return {
          ...item,
          name: product.name,
          image:
            Array.isArray(product.images) && product.images[0]
              ? product.images[0]
              : '',
          variantName: matchedVariant?.name || null,
          selectedExtras,
          unitPrice: pricing.finalUnitPrice,
          lineTotal,
        };
      })
      .filter(Boolean);
  }, [cartItems, productsById]);

  const subtotal = useMemo(
    () => hydratedLines.reduce((acc, line) => acc + line.lineTotal, 0),
    [hydratedLines]
  );

  const deliveryFee =
    fulfillment === 'delivery' ? Number(storeConfig.delivery_fee || 0) : 0;

  const grandTotal = subtotal + deliveryFee;

  const handleCheckoutWhatsApp = () => {
    if (hydratedLines.length === 0) return;

    if (!customerName.trim()) {
      setFormError('Ingresá tu nombre para identificar el pedido.');
      return;
    }

    if (fulfillment === 'delivery' && !deliveryAddress.trim()) {
      setFormError('Ingresá la dirección de entrega para el delivery.');
      return;
    }

    setFormError('');

    const waUrl = buildWhatsAppOrderUrl({
      whatsappNumber: storeConfig.whatsapp_number || '5492477346455',
      storeName: storeConfig.name || 'THE BURGER MARKET',
      lines: hydratedLines,
      subtotal,
      deliveryFee,
      total: grandTotal,
      fulfillment,
      customerName,
      deliveryAddress,
      paymentMethod,
      generalNote,
    });

    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <TactileDrawer
      isOpen={isOpen}
      onClose={onClose}
      title="Tu Pedido"
      subtitle={
        hydratedLines.length > 0
          ? `${hydratedLines.reduce((a, b) => a + b.quantity, 0)} productos seleccionados`
          : 'Carrito vacío'
      }
      footer={
        hydratedLines.length > 0 ? (
          <div className="space-y-3">
            {/* Resumen numérico tabular */}
            <div className="space-y-1 text-xs sm:text-sm">
              <div className="flex justify-between text-neutral-400">
                <span>Subtotal</span>
                <span className="tabular-nums font-semibold">
                  {formatARS(subtotal)}
                </span>
              </div>
              {fulfillment === 'delivery' && (
                <div className="flex justify-between text-neutral-400">
                  <span>Costo de envío</span>
                  <span className="tabular-nums font-semibold">
                    {deliveryFee > 0 ? formatARS(deliveryFee) : 'A confirmar'}
                  </span>
                </div>
              )}
              <div className="flex justify-between items-baseline pt-1.5 border-t border-white/10">
                <span className="font-extrabold uppercase text-white">
                  Total estimado
                </span>
                <span
                  className="font-display text-xl sm:text-2xl tabular-nums"
                  style={{ color: accentColor }}
                >
                  {formatARS(grandTotal)}
                </span>
              </div>
            </div>

            {formError && (
              <p className="text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2">
                {formError}
              </p>
            )}

            <button
              type="button"
              onClick={handleCheckoutWhatsApp}
              style={{ backgroundColor: accentColor, color: accentTextColor }}
              className="w-full min-h-[54px] px-6 py-3.5 rounded-full font-extrabold text-sm sm:text-base tracking-tight flex items-center justify-center gap-2.5 transition-transform duration-150 active:scale-[0.97] cursor-pointer shadow-xl"
            >
              <MessageCircle className="w-5 h-5 stroke-[2.5]" />
              <span>Enviar pedido por WhatsApp</span>
            </button>
          </div>
        ) : null
      }
    >
      {hydratedLines.length === 0 ? (
        <div className="py-16 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-[#1A1A1A] border border-white/10 flex items-center justify-center mx-auto text-neutral-400">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <div>
            <h4 className="font-display text-lg uppercase text-white">
              Todavía no sumaste nada
            </h4>
            <p className="text-sm text-neutral-400 mt-1 max-w-xs mx-auto">
              Elegí tus burgers, personalizá los ingredientes y enviá el pedido directo al WhatsApp del local.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ backgroundColor: accentColor, color: accentTextColor }}
            className="min-h-[44px] px-6 py-2.5 rounded-full font-extrabold text-sm cursor-pointer active:scale-[0.97]"
          >
            Ver el menú
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Lista de ítems en carrito */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-neutral-400">
                Detalle seleccionado
              </span>
              <button
                type="button"
                onClick={onClearCart}
                className="text-xs font-bold text-neutral-500 hover:text-rose-400 transition-colors cursor-pointer"
              >
                Vaciar todo
              </button>
            </div>

            {hydratedLines.map((line) => (
              <div
                key={line.key}
                className="p-3.5 rounded-2xl bg-[#171717] border border-white/10 flex gap-3"
              >
                {line.image && (
                  <img
                    src={line.image}
                    alt={line.name}
                    className="w-16 h-16 rounded-xl object-cover shrink-0 bg-black"
                  />
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-display text-sm uppercase text-white leading-snug">
                      {line.name}
                    </h4>
                    <span
                      className="font-extrabold text-sm tabular-nums shrink-0"
                      style={{ color: accentColor }}
                    >
                      {formatARS(line.lineTotal)}
                    </span>
                  </div>

                  {line.variantName && (
                    <span className="inline-block text-[11px] font-bold text-neutral-300 mt-0.5">
                      {line.variantName}
                    </span>
                  )}

                  {line.removedIngredients?.length > 0 && (
                    <p className="text-[11px] text-rose-400 mt-1">
                      Sin: {line.removedIngredients.join(', ')}
                    </p>
                  )}

                  {line.selectedExtras?.length > 0 && (
                    <p className="text-[11px] text-emerald-400 mt-0.5">
                      Extras: {line.selectedExtras.map((e) => e.name).join(', ')}
                    </p>
                  )}

                  {line.note && (
                    <p className="text-[11px] text-neutral-400 italic mt-0.5">
                      "{line.note}"
                    </p>
                  )}

                  {/* Controles de cantidad */}
                  <div className="mt-2.5 flex items-center justify-between">
                    <div className="inline-flex items-center bg-[#0F0F0F] border border-white/10 rounded-full p-0.5">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(line.key, -1)}
                        aria-label="Quitar uno"
                        className="w-8 h-8 rounded-full flex items-center justify-center text-neutral-300 hover:text-white cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-extrabold tabular-nums text-white">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(line.key, 1)}
                        aria-label="Sumar uno"
                        className="w-8 h-8 rounded-full flex items-center justify-center text-neutral-300 hover:text-white cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(line.key)}
                      aria-label={`Eliminar ${line.name}`}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-neutral-500 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Datos de entrega y pago */}
          <div className="space-y-4 pt-2 border-t border-white/10">
            <div className="space-y-2">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-white">
                1. ¿Cómo lo recibís?
              </label>
              <div className="grid grid-cols-3 gap-2">
                {FULFILLMENT_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = fulfillment === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFulfillment(opt.id)}
                      style={{
                        backgroundColor: active ? accentColor : '#171717',
                        color: active ? accentTextColor : '#D4D4CE',
                        borderColor: active ? accentColor : 'rgba(255,255,255,0.1)',
                      }}
                      className="min-h-[54px] px-2 py-2 rounded-xl border flex flex-col items-center justify-center gap-1 text-[11px] font-extrabold text-center transition-colors cursor-pointer"
                    >
                      <Icon className="w-4 h-4" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="tbm-customer-name"
                className="block text-xs font-extrabold uppercase tracking-wider text-white"
              >
                2. Tu nombre *
              </label>
              <input
                id="tbm-customer-name"
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Ej: Tiziano"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#171717] border border-white/10 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/35"
              />
            </div>

            {fulfillment === 'delivery' && (
              <div className="space-y-2">
                <label
                  htmlFor="tbm-delivery-address"
                  className="block text-xs font-extrabold uppercase tracking-wider text-white"
                >
                  Dirección de envío (Pergamino) *
                </label>
                <input
                  id="tbm-delivery-address"
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Calle, número y entre calles"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#171717] border border-white/10 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/35"
                />
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-white">
                3. Medio de pago
              </label>
              <div className="flex flex-wrap gap-2">
                {PAYMENT_OPTIONS.map((method) => {
                  const active = paymentMethod === method;
                  return (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      style={{
                        backgroundColor: active ? accentColor : '#171717',
                        color: active ? accentTextColor : '#D4D4CE',
                        borderColor: active ? accentColor : 'rgba(255,255,255,0.1)',
                      }}
                      className="min-h-[40px] px-3.5 py-1.5 rounded-full border text-xs font-extrabold transition-colors cursor-pointer"
                    >
                      {method}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="tbm-general-note"
                className="block text-xs font-extrabold uppercase tracking-wider text-white"
              >
                Observaciones del pedido (opcional)
              </label>
              <input
                id="tbm-general-note"
                type="text"
                value={generalNote}
                onChange={(e) => setGeneralNote(e.target.value)}
                placeholder="Ej: Tocar timbre B, pago con $20.000..."
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#171717] border border-white/10 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/35"
              />
            </div>
          </div>
        </div>
      )}
    </TactileDrawer>
  );
}
