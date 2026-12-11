import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Lenis from 'lenis';
import { ShoppingBag, WifiOff } from 'lucide-react';
import { STORE_ID, supabase } from '../core/supabaseClient';
import {
  addOrIncrementCartItem,
  clearCartItems,
  loadCartItems,
  removeCartItem,
  updateCartItemQuantity,
} from '../core/cartStorage';
import {
  calculateItemPricing,
  formatARS,
  getContrastTextColor,
} from '../core/priceUtils';
import { IntroLoader } from '../components/store/IntroLoader';
import { StoreHeader } from '../components/store/StoreHeader';
import { HeroBanner } from '../components/store/HeroBanner';
import { CategoryBar } from '../components/store/CategoryBar';
import { ProductCard } from '../components/store/ProductCard';
import { ProductDetailDrawer } from '../components/store/ProductDetailDrawer';
import { CartDrawer } from '../components/store/CartDrawer';
import { LocationAndCtaSection } from '../components/store/LocationAndCtaSection';

export function Storefront() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [storeConfig, setStoreConfig] = useState({
    name: 'THE BURGER MARKET',
    tagline: 'SMASH BURGERS A LA PLANCHA EN PERGAMINO',
    hero_title: 'BURGERS BAJO PRESIÓN.',
    hero_subtitle:
      'Medallones smash de 100g, pan de papa artesanal y salsas de autor en Florida y 9 de Julio.',
    whatsapp_number: '5492477346455',
    address: 'Florida y 9 de Julio, Pergamino',
    hours_text: 'Miércoles a Domingo · 20:00 a 00:30 hs',
    delivery_fee: 1500,
    accent_color: '#FFC700',
    is_open: true,
  });

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);

  const [activeCategorySlug, setActiveCategorySlug] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [cartItems, setCartItems] = useState(() => loadCartItems());
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const accentColor = storeConfig.accent_color || '#FFC700';
  const accentTextColor = useMemo(
    () => getContrastTextColor(accentColor),
    [accentColor]
  );

  // Lenis suave solo en desktop no táctil (>= 900px)
  useEffect(() => {
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (window.innerWidth < 900 || isTouch) return;

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });

    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  // Carga inicial desde Supabase
  const fetchStoreData = useCallback(async () => {
    setLoading(true);
    setFetchError(false);

    try {
      const [storeRes, catRes, prodRes] = await Promise.all([
        supabase.from('stores').select('*').eq('id', STORE_ID).single(),
        supabase
          .from('categories')
          .select('*')
          .eq('store_id', STORE_ID)
          .order('sort_order', { ascending: true }),
        supabase
          .from('products')
          .select('*')
          .eq('store_id', STORE_ID)
          .eq('is_active', true)
          .order('sort_order', { ascending: true }),
      ]);

      if (storeRes.data) setStoreConfig(storeRes.data);
      if (catRes.data) setCategories(catRes.data);
      if (prodRes.data) setProducts(prodRes.data);
      if (prodRes.error) setFetchError(true);
    } catch {
      setFetchError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStoreData();
  }, [fetchStoreData]);

  // Deep-link ?p=<slug> para abrir producto compartido por WhatsApp/Instagram
  useEffect(() => {
    if (products.length === 0) return;
    const productSlugParam = searchParams.get('p');
    if (productSlugParam) {
      const found = products.find((p) => p.slug === productSlugParam);
      if (found) setSelectedProduct(found);
    }
  }, [products, searchParams]);

  const handleOpenProductDetail = (product) => {
    setSelectedProduct(product);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('p', product.slug);
    setSearchParams(nextParams, { replace: true });
  };

  const handleCloseProductDetail = () => {
    setSelectedProduct(null);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('p');
    setSearchParams(nextParams, { replace: true });
  };

  const productsById = useMemo(() => {
    const map = {};
    for (const prod of products) {
      map[prod.id] = prod;
    }
    return map;
  }, [products]);

  const categoriesById = useMemo(() => {
    const map = {};
    for (const cat of categories) {
      map[cat.id] = cat;
    }
    return map;
  }, [categories]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((prod) => {
      const cat = categoriesById[prod.category_id];
      const matchesCategory =
        activeCategorySlug === 'all' || cat?.slug === activeCategorySlug;

      if (!matchesCategory) return false;
      if (!q) return true;

      const inName = prod.name.toLowerCase().includes(q);
      const inDesc = prod.description?.toLowerCase().includes(q);
      return inName || inDesc;
    });
  }, [products, categoriesById, activeCategorySlug, searchQuery]);

  // Agregar rápido sin modificaciones
  const handleQuickAdd = (product) => {
    const variants = Array.isArray(product.variants) ? product.variants : [];
    const defaultVariant = variants.find((v) => v.available !== false) || null;

    const updated = addOrIncrementCartItem({
      productId: product.id,
      variantId: defaultVariant?.id || null,
      removedIngredients: [],
      extraIds: [],
      note: '',
      quantity: 1,
    });
    setCartItems(updated);
  };

  const handleConfirmAddFromDrawer = (payload) => {
    const updated = addOrIncrementCartItem(payload);
    setCartItems(updated);
  };

  const handleUpdateQuantity = (key, delta) => {
    setCartItems(updateCartItemQuantity(key, delta));
  };

  const handleRemoveItem = (key) => {
    setCartItems(removeCartItem(key));
  };

  const handleClearCart = () => {
    setCartItems(clearCartItems());
  };

  const cartStats = useMemo(() => {
    let totalCount = 0;
    let totalAmount = 0;

    for (const item of cartItems) {
      const prod = productsById[item.productId];
      if (!prod) continue;
      totalCount += item.quantity;

      const variants = Array.isArray(prod.variants) ? prod.variants : [];
      const extrasCatalog = Array.isArray(prod.extra_ingredients)
        ? prod.extra_ingredients
        : [];
      const matchedVariant = item.variantId
        ? variants.find((v) => v.id === item.variantId)
        : null;
      const selectedExtras = extrasCatalog.filter((e) =>
        (item.extraIds || []).includes(e.id)
      );

      const pricing = calculateItemPricing({
        basePrice: prod.base_price,
        discountPercent: prod.discount_percent,
        variantDelta: matchedVariant?.priceDelta || 0,
        extras: selectedExtras,
      });

      totalAmount += pricing.finalUnitPrice * item.quantity;
    }

    return { totalCount, totalAmount };
  }, [cartItems, productsById]);

  const activeCategoryObj = categories.find(
    (c) => c.slug === activeCategorySlug
  );

  return (
    <div className="min-h-dvh bg-[#0A0A0A] text-[#F5F5F0]">
      <IntroLoader
        storeName={storeConfig.name}
        accentColor={accentColor}
      />

      <StoreHeader
        storeName={storeConfig.name}
        isOpen={storeConfig.is_open}
        cartCount={cartStats.totalCount}
        onOpenCart={() => setIsCartOpen(true)}
        accentColor={accentColor}
        accentTextColor={accentTextColor}
      />

      <main>
        <HeroBanner
          tagline={storeConfig.tagline}
          heroTitle={storeConfig.hero_title}
          heroSubtitle={storeConfig.hero_subtitle}
          onOpenCart={() => setIsCartOpen(true)}
          accentColor={accentColor}
          accentTextColor={accentTextColor}
        />

        {/* Sección Catálogo */}
        <section id="menu" className="scroll-mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-4">
            <h2
              className="font-display uppercase text-[#F5F5F0] leading-[0.95]"
              style={{ fontSize: 'clamp(2rem, 5.2vw, 4rem)' }}
            >
              {activeCategoryObj ? (
                <>
                  CATEGORÍA{' '}
                  <span style={{ color: accentColor }}>
                    {activeCategoryObj.name}.
                  </span>
                </>
              ) : (
                <>
                  ELEGÍ ENTRE{' '}
                  <span style={{ color: accentColor }}>
                    {products.length} OPCIONES.
                  </span>
                </>
              )}
            </h2>
          </div>

          <CategoryBar
            categories={categories}
            activeSlug={activeCategorySlug}
            onSelectCategory={setActiveCategorySlug}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            totalVisible={filteredProducts.length}
            accentColor={accentColor}
            accentTextColor={accentTextColor}
          />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
            {fetchError ? (
              <div className="p-8 rounded-2xl bg-[#141414] border border-white/10 text-center space-y-3">
                <WifiOff className="w-8 h-8 text-rose-400 mx-auto" />
                <h3 className="font-display text-lg uppercase">
                  Sin conexión con el menú
                </h3>
                <p className="text-sm text-neutral-400">
                  Revisá tu conexión a internet o intentá recargar la carta.
                </p>
                <button
                  type="button"
                  onClick={fetchStoreData}
                  style={{ backgroundColor: accentColor, color: accentTextColor }}
                  className="min-h-[44px] px-6 py-2.5 rounded-full font-extrabold text-sm cursor-pointer"
                >
                  Reintentar
                </button>
              </div>
            ) : loading ? (
              /* Skeletons limpios para CLS = 0 */
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl bg-[#141414] border border-white/[0.06] p-4 sm:p-5 space-y-4 animate-pulse"
                  >
                    <div className="flex justify-between">
                      <div className="w-6 h-4 rounded bg-white/10" />
                      <div className="w-16 h-5 rounded bg-white/10" />
                    </div>
                    <div className="aspect-square rounded-xl bg-white/5" />
                    <div className="w-3/4 h-5 rounded bg-white/10" />
                    <div className="w-full h-8 rounded bg-white/5" />
                  </div>
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <p className="font-display text-xl uppercase text-white">
                  No encontramos resultados
                </p>
                <p className="text-sm text-neutral-400">
                  Probá con otro término o volvé a mostrar todas las categorías.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategorySlug('all');
                    setSearchQuery('');
                  }}
                  style={{ backgroundColor: accentColor, color: accentTextColor }}
                  className="min-h-[44px] px-6 py-2.5 rounded-full font-extrabold text-sm cursor-pointer"
                >
                  Ver todo el menú
                </button>
              </div>
            ) : (
              /* Grilla estática instantánea: 2 cols móvil, 3 cols desktop */
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
                {filteredProducts.map((product, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={idx}
                    onOpenDetail={handleOpenProductDetail}
                    onQuickAdd={handleQuickAdd}
                    accentColor={accentColor}
                    accentTextColor={accentTextColor}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        <LocationAndCtaSection
          storeConfig={storeConfig}
          onOpenCart={() => setIsCartOpen(true)}
          accentColor={accentColor}
          accentTextColor={accentTextColor}
        />
      </main>

      {/* Barra flotante fija inferior en celular cuando hay ítems en el carrito */}
      {cartStats.totalCount > 0 && !isCartOpen && !selectedProduct && (
        <div
          className="fixed bottom-0 inset-x-0 z-30 p-3 md:hidden bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/95 to-transparent"
          style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
        >
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            style={{ backgroundColor: accentColor, color: accentTextColor }}
            className="w-full min-h-[54px] px-5 py-3 rounded-full font-extrabold text-sm flex items-center justify-between shadow-2xl active:scale-[0.98] transition-transform cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#0A0A0A] text-[#F5F5F0] text-xs font-black tabular-nums inline-flex items-center justify-center">
                {cartStats.totalCount}
              </span>
              <span>Ver mi pedido</span>
            </span>
            <span className="font-display text-base tabular-nums inline-flex items-center gap-1.5">
              <span>{formatARS(cartStats.totalAmount)}</span>
              <ShoppingBag className="w-4 h-4 stroke-[2.5]" />
            </span>
          </button>
        </div>
      )}

      {/* Drawer de Personalización de Producto */}
      <ProductDetailDrawer
        product={selectedProduct}
        categoryName={
          selectedProduct
            ? categoriesById[selectedProduct.category_id]?.name
            : ''
        }
        isOpen={Boolean(selectedProduct)}
        onClose={handleCloseProductDetail}
        onConfirmAdd={handleConfirmAddFromDrawer}
        accentColor={accentColor}
        accentTextColor={accentTextColor}
      />

      {/* Drawer de Carrito + Checkout WhatsApp */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        productsById={productsById}
        storeConfig={storeConfig}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        accentColor={accentColor}
        accentTextColor={accentTextColor}
      />
    </div>
  );
}
