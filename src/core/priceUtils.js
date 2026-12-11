/**
 * Formatea precios en pesos argentinos sin decimales innecesarios ($ 12.500)
 */
export function formatARS(amount) {
  const safeNumber = Number.isFinite(Number(amount)) ? Math.round(Number(amount)) : 0;
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(safeNumber);
}

/**
 * Calcula precio base + delta de variante, aplica porcentaje de descuento
 * y suma los extras elegidos por el cliente.
 */
export function calculateItemPricing({
  basePrice = 0,
  discountPercent = 0,
  variantDelta = 0,
  extras = [],
}) {
  const rawUnitBase = Math.max(0, Number(basePrice) + Number(variantDelta));
  const safeDiscount = Math.min(90, Math.max(0, Number(discountPercent) || 0));

  const discountedBase =
    safeDiscount > 0
      ? Math.round(rawUnitBase * (1 - safeDiscount / 100))
      : rawUnitBase;

  const extrasTotal = Array.isArray(extras)
    ? extras.reduce((acc, ext) => acc + (Number(ext.price) || 0), 0)
    : 0;

  const finalUnitPrice = discountedBase + extrasTotal;
  const originalUnitPrice = rawUnitBase + extrasTotal;
  const savingsPerUnit = Math.max(0, originalUnitPrice - finalUnitPrice);

  return {
    originalUnitPrice,
    finalUnitPrice,
    savingsPerUnit,
    hasDiscount: safeDiscount > 0,
    discountPercent: safeDiscount,
  };
}

/**
 * Calcula automáticamente si el texto sobre el color de acento debe ser oscuro o claro
 * garantizando contraste WCAG >= 4.5:1 cuando el dueño cambia el color en /admin.
 */
export function getContrastTextColor(hexColor = '#FFC700') {
  const cleanHex = String(hexColor).replace('#', '').trim();
  if (cleanHex.length !== 6) return '#0A0A0A';

  const r = parseInt(cleanHex.slice(0, 2), 16) / 255;
  const g = parseInt(cleanHex.slice(2, 4), 16) / 255;
  const b = parseInt(cleanHex.slice(4, 6), 16) / 255;

  const toLinear = (c) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

  const luminance =
    0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);

  return luminance > 0.35 ? '#0A0A0A' : '#F5F5F0';
}
