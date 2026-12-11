const CART_STORAGE_KEY = 'tbm_cart_v1';

/**
 * Genera una clave única por combinación exacta de producto + variante + ingredientes quitados + extras + nota.
 * De esta forma, si el cliente pide 2 burgers iguales se agrupan, pero si pide una "sin cebolla"
 * y otra "con extra panceta", quedan separadas en el carrito.
 */
export function buildCartLineKey({
  productId,
  variantId = null,
  removedIngredients = [],
  extraIds = [],
  note = '',
}) {
  const sortedRemoved = [...removedIngredients].sort().join('|');
  const sortedExtras = [...extraIds].sort().join('|');
  const cleanNote = String(note || '').trim().toLowerCase();
  return `${productId}::${variantId || 'default'}::rem[${sortedRemoved}]::ext[${sortedExtras}]::note[${cleanNote}]`;
}

/**
 * El carrito persiste únicamente IDs, selecciones y cantidades (nunca precios fijos),
 * para que los precios y descuentos se calculen siempre en vivo contra la base de datos.
 */
export function loadCartItems() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCartItems(items) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event('tbm-cart-updated'));
  } catch (err) {
    console.error('[CartStorage] No se pudo guardar en localStorage:', err);
  }
}

export function addOrIncrementCartItem(newItem) {
  const items = loadCartItems();
  const key = buildCartLineKey(newItem);
  const existingIndex = items.findIndex((item) => item.key === key);

  if (existingIndex >= 0) {
    items[existingIndex] = {
      ...items[existingIndex],
      quantity: items[existingIndex].quantity + (newItem.quantity || 1),
    };
  } else {
    items.push({
      key,
      productId: newItem.productId,
      variantId: newItem.variantId || null,
      removedIngredients: Array.isArray(newItem.removedIngredients)
        ? newItem.removedIngredients
        : [],
      extraIds: Array.isArray(newItem.extraIds) ? newItem.extraIds : [],
      note: String(newItem.note || '').trim(),
      quantity: Math.max(1, Number(newItem.quantity) || 1),
    });
  }

  saveCartItems(items);
  return items;
}

export function updateCartItemQuantity(key, delta) {
  const items = loadCartItems();
  const next = items
    .map((item) =>
      item.key === key ? { ...item, quantity: item.quantity + delta } : item
    )
    .filter((item) => item.quantity > 0);

  saveCartItems(next);
  return next;
}

export function removeCartItem(key) {
  const next = loadCartItems().filter((item) => item.key !== key);
  saveCartItems(next);
  return next;
}

export function clearCartItems() {
  saveCartItems([]);
  return [];
}
