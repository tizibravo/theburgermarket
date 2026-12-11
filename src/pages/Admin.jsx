import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Edit3,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  LogOut,
  Plus,
  Save,
  Settings,
  Sliders,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import { STORE_ID, supabase } from '../core/supabaseClient';
import { compressToWebP } from '../core/imageCompressor';
import { formatARS, getContrastTextColor } from '../core/priceUtils';

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const EMPTY_PRODUCT_FORM = {
  id: null,
  name: '',
  category_id: '',
  description: '',
  base_price: '',
  discount_percent: 0,
  is_active: true,
  images: [],
  variants: [],
  removable_ingredients: [],
  extra_ingredients: [],
};

export function Admin() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [activeTab, setActiveTab] = useState('products'); // 'products' | 'categories' | 'settings'
  const [storeConfig, setStoreConfig] = useState(null);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Estado del editor de producto (modal/vista de 3 pasos)
  const [isEditingProduct, setIsEditingProduct] = useState(false);
  const [productStep, setProductStep] = useState(1);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);

  // Inputs temporales para variantes, ingredientes quitables y extras
  const [newVariantName, setNewVariantName] = useState('');
  const [newVariantDelta, setNewVariantDelta] = useState('');
  const [newRemovable, setNewRemovable] = useState('');
  const [newExtraName, setNewExtraName] = useState('');
  const [newExtraPrice, setNewExtraPrice] = useState('');

  // Confirmación de borrado
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Nueva categoría
  const [newCategoryName, setNewCategoryName] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(''), 3000);
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const loadAdminData = useCallback(async () => {
    if (!session) return;
    setLoadingData(true);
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
          .order('sort_order', { ascending: true }),
      ]);

      if (storeRes.data) setStoreConfig(storeRes.data);
      if (catRes.data) setCategories(catRes.data);
      if (prodRes.data) setProducts(prodRes.data);
    } finally {
      setLoadingData(false);
    }
  }, [session]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setSigningIn(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setSigningIn(false);
    if (error) {
      setAuthError('Email o contraseña incorrectos. Verificá los datos.');
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  // Toggle rápido Abierto/Cerrado del local
  const handleToggleStoreOpen = async () => {
    if (!storeConfig) return;
    const nextOpen = !storeConfig.is_open;
    setStoreConfig({ ...storeConfig, is_open: nextOpen });
    const { error } = await supabase
      .from('stores')
      .update({ is_open: nextOpen, updated_at: new Date().toISOString() })
      .eq('id', STORE_ID);

    if (error) {
      showToast('Error al cambiar estado del local (verificá permisos de dueño)');
      setStoreConfig({ ...storeConfig, is_open: !nextOpen });
    } else {
      showToast(nextOpen ? 'Local marcado como ABIERTO' : 'Local marcado como CERRADO');
    }
  };

  // Toggle rápido Disponible / Sin stock en la lista
  const handleToggleProductActive = async (product) => {
    const nextActive = !product.is_active;
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, is_active: nextActive } : p))
    );

    const { error } = await supabase
      .from('products')
      .update({ is_active: nextActive, updated_at: new Date().toISOString() })
      .eq('id', product.id);

    if (error) {
      showToast('No se pudo actualizar el stock');
      loadAdminData();
    } else {
      showToast(
        nextActive
          ? `${product.name}: Disponible nuevamente`
          : `${product.name}: Marcado SIN STOCK`
      );
    }
  };

  // Cambio rápido de % de descuento desde la lista
  const handleQuickDiscountChange = async (product, rawPercent) => {
    const clamped = Math.min(90, Math.max(0, Number(rawPercent) || 0));
    setProducts((prev) =>
      prev.map((p) =>
        p.id === product.id ? { ...p, discount_percent: clamped } : p
      )
    );

    const { error } = await supabase
      .from('products')
      .update({ discount_percent: clamped, updated_at: new Date().toISOString() })
      .eq('id', product.id);

    if (!error) {
      showToast(`Descuento de ${product.name} actualizado al ${clamped}%`);
    }
  };

  const handleDeleteProduct = async (productId) => {
    const { error } = await supabase.from('products').delete().eq('id', productId);
    setConfirmDeleteId(null);
    if (error) {
      showToast('Error al eliminar el producto');
    } else {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      showToast('Producto eliminado del catálogo');
    }
  };

  const openNewProductEditor = () => {
    setProductForm({
      ...EMPTY_PRODUCT_FORM,
      category_id: categories[0]?.id || '',
    });
    setProductStep(1);
    setIsEditingProduct(true);
  };

  const openEditProductEditor = (product) => {
    setProductForm({
      id: product.id,
      name: product.name || '',
      category_id: product.category_id || categories[0]?.id || '',
      description: product.description || '',
      base_price: product.base_price ?? '',
      discount_percent: product.discount_percent || 0,
      is_active: product.is_active !== false,
      images: Array.isArray(product.images) ? product.images : [],
      variants: Array.isArray(product.variants) ? product.variants : [],
      removable_ingredients: Array.isArray(product.removable_ingredients)
        ? product.removable_ingredients
        : [],
      extra_ingredients: Array.isArray(product.extra_ingredients)
        ? product.extra_ingredients
        : [],
    });
    setProductStep(1);
    setIsEditingProduct(true);
  };

  // Subida de imagen con compresión WebP (< 150 KB) a Supabase Storage
  const handleUploadPhotos = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remainingSlots = 4 - productForm.images.length;
    const filesToProcess = files.slice(0, remainingSlots);

    setUploadingImage(true);
    try {
      const uploadedUrls = [];
      for (const file of filesToProcess) {
        const webpFile = await compressToWebP(file);
        const filePath = `${STORE_ID}/${webpFile.name}`;

        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(filePath, webpFile, {
            contentType: 'image/webp',
            upsert: false,
          });

        if (uploadError) throw uploadError;

        const { data: publicData } = supabase.storage
          .from('product-images')
          .getPublicUrl(filePath);

        if (publicData?.publicUrl) {
          uploadedUrls.push(publicData.publicUrl);
        }
      }

      setProductForm((prev) => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls],
      }));
      showToast('Foto optimizada a WebP y subida');
    } catch (err) {
      console.error(err);
      showToast('Error al subir imagen. Verificá tu conexión o permisos.');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!productForm.name.trim() || !productForm.category_id) {
      showToast('Completá al menos el nombre y la categoría');
      return;
    }

    setSavingProduct(true);
    const payload = {
      store_id: STORE_ID,
      category_id: productForm.category_id,
      name: productForm.name.trim().toUpperCase(),
      slug: `${slugify(productForm.name)}-${String(Date.now()).slice(-4)}`,
      description: productForm.description.trim(),
      base_price: Math.max(0, Math.round(Number(productForm.base_price) || 0)),
      discount_percent: Math.min(
        90,
        Math.max(0, Math.round(Number(productForm.discount_percent) || 0))
      ),
      is_active: productForm.is_active,
      images: productForm.images,
      variants: productForm.variants,
      removable_ingredients: productForm.removable_ingredients,
      extra_ingredients: productForm.extra_ingredients,
      updated_at: new Date().toISOString(),
    };

    try {
      if (productForm.id) {
        const { slug: _ignoreSlug, ...updatePayload } = payload;
        const { error } = await supabase
          .from('products')
          .update(updatePayload)
          .eq('id', productForm.id);
        if (error) throw error;
        showToast('Producto actualizado con éxito');
      } else {
        const { error } = await supabase.from('products').insert([
          {
            ...payload,
            sort_order: products.length + 1,
          },
        ]);
        if (error) throw error;
        showToast('Nuevo producto agregado al menú');
      }

      setIsEditingProduct(false);
      await loadAdminData();
    } catch (err) {
      console.error(err);
      showToast('Error al guardar. Revisá que tu usuario sea dueño de la tienda.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleSaveStoreSettings = async (e) => {
    e.preventDefault();
    if (!storeConfig) return;
    const { error } = await supabase
      .from('stores')
      .update({
        name: storeConfig.name,
        tagline: storeConfig.tagline,
        hero_title: storeConfig.hero_title,
        hero_subtitle: storeConfig.hero_subtitle,
        whatsapp_number: storeConfig.whatsapp_number.replace(/\D/g, ''),
        address: storeConfig.address,
        hours_text: storeConfig.hours_text,
        delivery_fee: Math.max(0, Number(storeConfig.delivery_fee) || 0),
        accent_color: storeConfig.accent_color,
        updated_at: new Date().toISOString(),
      })
      .eq('id', STORE_ID);

    if (error) {
      showToast('Error al guardar configuración');
    } else {
      showToast('Configuración de tienda guardada');
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    const { error } = await supabase.from('categories').insert([
      {
        store_id: STORE_ID,
        name: newCategoryName.trim(),
        slug: slugify(newCategoryName),
        sort_order: categories.length + 1,
      },
    ]);
    if (!error) {
      setNewCategoryName('');
      loadAdminData();
      showToast('Categoría creada');
    }
  };

  const accentColor = storeConfig?.accent_color || '#FFC700';
  const accentTextColor = getContrastTextColor(accentColor);

  if (authLoading) {
    return (
      <div className="min-h-dvh bg-[#0A0A0A] flex items-center justify-center text-white">
        <Loader2 className="w-7 h-7 animate-spin text-[#FFC700]" />
      </div>
    );
  }

  // Pantalla de Login del Dueño
  if (!session) {
    return (
      <div className="min-h-dvh bg-[#0A0A0A] text-[#F5F5F0] flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-md rounded-3xl bg-[#141414] border border-white/10 p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#FFC700]">
              PANEL DEL LOCAL
            </span>
            <h1 className="font-display text-2xl sm:text-3xl uppercase">
              THE BURGER MARKET
            </h1>
            <p className="text-sm text-neutral-400">
              Ingresá con tu cuenta para editar precios, stock y platos.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase text-neutral-300">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@theburgermarket.com"
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#0E0E0E] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FFC700]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase text-neutral-300">
                Contraseña
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#0E0E0E] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FFC700]"
              />
            </div>

            {authError && (
              <p className="text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-xl p-3">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={signingIn}
              className="w-full min-h-[50px] rounded-full bg-[#FFC700] text-[#0A0A0A] font-extrabold text-sm tracking-tight flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
            >
              {signingIn ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <span>Entrar al panel</span>
              )}
            </button>
          </form>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a la tienda</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[#0A0A0A] text-[#F5F5F0] pb-20">
      {/* Toast flotante */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 px-4 py-3 rounded-2xl bg-emerald-500 text-neutral-950 font-extrabold text-xs sm:text-sm shadow-2xl flex items-center gap-2">
          <Check className="w-4 h-4 stroke-[3]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Topbar del Admin */}
      <header className="sticky top-0 z-30 bg-[#0A0A0A]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              aria-label="Ver tienda pública"
              className="w-10 h-10 rounded-full bg-[#161616] border border-white/10 flex items-center justify-center text-neutral-300 hover:text-white"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="font-display text-sm sm:text-base uppercase leading-none">
                ADMIN · {storeConfig?.name || 'THE BURGER MARKET'}
              </h1>
              <span className="text-[11px] text-neutral-400">
                Gestión rápida desde el local
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {storeConfig && (
              <button
                type="button"
                onClick={handleToggleStoreOpen}
                className={`min-h-[40px] px-3.5 rounded-full text-xs font-extrabold border inline-flex items-center gap-1.5 cursor-pointer ${
                  storeConfig.is_open
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    storeConfig.is_open ? 'bg-emerald-400' : 'bg-rose-500'
                  }`}
                />
                <span>{storeConfig.is_open ? 'Abierto' : 'Cerrado'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Cerrar sesión"
              className="w-10 h-10 rounded-full bg-[#161616] border border-white/10 flex items-center justify-center text-neutral-400 hover:text-rose-400 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navegación interna de tabs */}
        <div className="max-w-5xl mx-auto px-4 py-2.5 flex gap-2 overflow-x-auto no-scrollbar border-t border-white/5">
          {[
            { id: 'products', label: `Productos (${products.length})`, icon: Store },
            { id: 'categories', label: 'Categorías', icon: Sliders },
            { id: 'settings', label: 'Configuración', icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setIsEditingProduct(false);
                }}
                style={{
                  backgroundColor: active ? accentColor : '#141414',
                  color: active ? accentTextColor : '#D4D4CE',
                }}
                className="min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 shrink-0 cursor-pointer"
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-6">
        {/* ==================================================================== */}
        {/* PESTAÑA 1: PRODUCTOS + EDITOR EN 3 PASOS                             */}
        {/* ==================================================================== */}
        {activeTab === 'products' && !isEditingProduct && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl uppercase">Carta y Precios</h2>
                <p className="text-xs text-neutral-400">
                  Pausá platos sin stock con un toque o aplicá descuentos al instante.
                </p>
              </div>
              <button
                type="button"
                onClick={openNewProductEditor}
                style={{ backgroundColor: accentColor, color: accentTextColor }}
                className="min-h-[48px] px-5 py-2.5 rounded-full font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer active:scale-[0.97]"
              >
                <Plus className="w-5 h-5 stroke-[2.5]" />
                <span>Agregar plato nuevo</span>
              </button>
            </div>

            {loadingData ? (
              <div className="py-12 flex justify-center">
                <Loader2 className="w-7 h-7 animate-spin text-[#FFC700]" />
              </div>
            ) : (
              <div className="space-y-3">
                {products.map((prod) => {
                  const thumb = Array.isArray(prod.images) ? prod.images[0] : '';
                  const catName =
                    categories.find((c) => c.id === prod.category_id)?.name || '';
                  return (
                    <div
                      key={prod.id}
                      className="p-4 rounded-2xl bg-[#141414] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={prod.name}
                            className="w-16 h-16 rounded-xl object-cover shrink-0 bg-black"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-xl bg-white/5 shrink-0" />
                        )}

                        <div className="min-w-0">
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">
                            {catName}
                          </span>
                          <h3 className="font-display text-base uppercase text-white truncate">
                            {prod.name}
                          </h3>
                          <p
                            className="font-extrabold text-sm tabular-nums"
                            style={{ color: accentColor }}
                          >
                            {formatARS(prod.base_price)}
                            {prod.discount_percent > 0 && (
                              <span className="ml-2 text-xs text-emerald-400">
                                ({prod.discount_percent}% OFF)
                              </span>
                            )}
                          </p>
                        </div>
                      </div>

                      {/* Controles táctiles rápidos */}
                      <div className="flex flex-wrap items-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/5">
                        {/* Switch Disponible / Sin Stock */}
                        <button
                          type="button"
                          onClick={() => handleToggleProductActive(prod)}
                          className={`min-h-[44px] px-3.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 border cursor-pointer ${
                            prod.is_active
                              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                              : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                          }`}
                        >
                          {prod.is_active ? (
                            <>
                              <Eye className="w-4 h-4" />
                              <span>Disponible</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-4 h-4" />
                              <span>Sin stock</span>
                            </>
                          )}
                        </button>

                        {/* Campo rápido % Descuento */}
                        <label className="min-h-[44px] px-3 rounded-full bg-[#1C1C1C] border border-white/10 inline-flex items-center gap-1 text-xs font-bold text-neutral-300">
                          <span>Dto %</span>
                          <input
                            type="number"
                            min="0"
                            max="90"
                            defaultValue={prod.discount_percent || 0}
                            onBlur={(e) =>
                              handleQuickDiscountChange(prod, e.target.value)
                            }
                            className="w-11 bg-transparent text-right font-extrabold text-white focus:outline-none tabular-nums"
                          />
                        </label>

                        {/* Editar completo */}
                        <button
                          type="button"
                          onClick={() => openEditProductEditor(prod)}
                          aria-label={`Editar ${prod.name}`}
                          className="min-h-[44px] px-4 rounded-full bg-[#222222] hover:bg-white/15 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                          <span>Editar</span>
                        </button>

                        {/* Borrar con confirmación */}
                        {confirmDeleteId === prod.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(prod.id)}
                              className="min-h-[44px] px-3.5 rounded-full bg-rose-600 text-white text-xs font-extrabold cursor-pointer"
                            >
                              Confirmar
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="min-h-[44px] px-3 rounded-full bg-[#222222] text-xs font-bold cursor-pointer"
                            >
                              Cancelar
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(prod.id)}
                            aria-label={`Eliminar ${prod.name}`}
                            className="w-11 h-11 rounded-full bg-[#1C1C1C] hover:bg-rose-500/20 text-neutral-400 hover:text-rose-400 flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ==================================================================== */}
        {/* EDITOR EN 3 PASOS (FOTOS -> DATOS/PRECIO -> VARIANTES E INGREDIENTES) */}
        {/* ==================================================================== */}
        {activeTab === 'products' && isEditingProduct && (
          <form
            onSubmit={handleSaveProduct}
            className="rounded-3xl bg-[#141414] border border-white/10 p-5 sm:p-7 space-y-6"
          >
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#FFC700]">
                  {productForm.id ? 'Editando plato' : 'Nuevo plato'}
                </span>
                <h2 className="font-display text-xl uppercase">
                  {productForm.name || 'Completá los 3 pasos'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsEditingProduct(false)}
                className="w-11 h-11 rounded-full bg-[#1E1E1E] flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Selector visual de los 3 pasos */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { step: 1, title: '1. Fotos' },
                { step: 2, title: '2. Precio y Datos' },
                { step: 3, title: '3. Ingredientes' },
              ].map((s) => (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setProductStep(s.step)}
                  style={{
                    backgroundColor:
                      productStep === s.step ? accentColor : '#1B1B1B',
                    color: productStep === s.step ? accentTextColor : '#A3A3A3',
                  }}
                  className="min-h-[44px] px-3 rounded-xl text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
                >
                  {s.title}
                </button>
              ))}
            </div>

            {/* PASO 1: FOTOS (COMPRESIÓN WEBP AUTOMÁTICA) */}
            {productStep === 1 && (
              <div className="space-y-4">
                <p className="text-xs sm:text-sm text-neutral-300">
                  Subí hasta 4 fotos desde tu galería o cámara. Se comprimen automáticamente a WebP liviano para cargar al instante en celular.
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {productForm.images.map((url, idx) => (
                    <div
                      key={idx}
                      className="relative aspect-square rounded-2xl overflow-hidden bg-black border border-white/10"
                    >
                      <img
                        src={url}
                        alt={`Foto ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setProductForm((prev) => ({
                            ...prev,
                            images: prev.images.filter((_, i) => i !== idx),
                          }))
                        }
                        aria-label="Quitar foto"
                        className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/80 text-white flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}

                  {productForm.images.length < 4 && (
                    <label className="aspect-square rounded-2xl border-2 border-dashed border-white/20 hover:border-white/40 bg-[#1A1A1A] flex flex-col items-center justify-center gap-2 text-xs font-bold text-neutral-300 cursor-pointer">
                      {uploadingImage ? (
                        <Loader2 className="w-6 h-6 animate-spin text-[#FFC700]" />
                      ) : (
                        <>
                          <ImagePlus className="w-6 h-6 text-[#FFC700]" />
                          <span>Subir foto</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        disabled={uploadingImage}
                        onChange={handleUploadPhotos}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setProductStep(2)}
                    style={{ backgroundColor: accentColor, color: accentTextColor }}
                    className="min-h-[48px] px-6 rounded-full font-extrabold text-sm cursor-pointer"
                  >
                    Siguiente: Precio y Datos
                  </button>
                </div>
              </div>
            )}

            {/* PASO 2: NOMBRE, CATEGORÍA, DESCRIPCIÓN Y PRECIO */}
            {productStep === 2 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold uppercase text-neutral-300">
                      Nombre del plato *
                    </label>
                    <input
                      type="text"
                      required
                      value={productForm.name}
                      onChange={(e) =>
                        setProductForm({ ...productForm, name: e.target.value })
                      }
                      placeholder="Ej: VOLCANO SMASH"
                      className="w-full min-h-[48px] px-4 rounded-xl bg-[#0E0E0E] border border-white/10 text-sm text-white"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold uppercase text-neutral-300">
                      Categoría *
                    </label>
                    <select
                      value={productForm.category_id}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          category_id: e.target.value,
                        })
                      }
                      className="w-full min-h-[48px] px-4 rounded-xl bg-[#0E0E0E] border border-white/10 text-sm text-white"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase text-neutral-300">
                    Descripción e ingredientes
                  </label>
                  <textarea
                    rows={3}
                    value={productForm.description}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        description: e.target.value,
                      })
                    }
                    placeholder="Doble medallón de 100g, cheddar fundido, panceta..."
                    className="w-full p-4 rounded-xl bg-[#0E0E0E] border border-white/10 text-sm text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold uppercase text-neutral-300">
                      Precio base (ARS) *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={productForm.base_price}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          base_price: e.target.value,
                        })
                      }
                      placeholder="12500"
                      className="w-full min-h-[48px] px-4 rounded-xl bg-[#0E0E0E] border border-white/10 text-sm text-white tabular-nums"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold uppercase text-neutral-300">
                      Descuento (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="90"
                      value={productForm.discount_percent}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          discount_percent: e.target.value,
                        })
                      }
                      className="w-full min-h-[48px] px-4 rounded-xl bg-[#0E0E0E] border border-white/10 text-sm text-white tabular-nums"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-between">
                  <button
                    type="button"
                    onClick={() => setProductStep(1)}
                    className="min-h-[48px] px-5 rounded-full bg-[#1E1E1E] text-xs font-bold cursor-pointer"
                  >
                    Anterior
                  </button>
                  <button
                    type="button"
                    onClick={() => setProductStep(3)}
                    style={{ backgroundColor: accentColor, color: accentTextColor }}
                    className="min-h-[48px] px-6 rounded-full font-extrabold text-sm cursor-pointer"
                  >
                    Siguiente: Ingredientes y Extras
                  </button>
                </div>
              </div>
            )}

            {/* PASO 3: VARIANTES, INGREDIENTES QUITABLES Y EXTRAS PAGOS */}
            {productStep === 3 && (
              <div className="space-y-6">
                {/* 3A. Variantes (Doble / Triple) */}
                <div className="p-4 rounded-2xl bg-[#101010] border border-white/10 space-y-3">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
                    A. Variantes de tamaño (ej. Doble / Triple)
                  </h4>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={newVariantName}
                      onChange={(e) => setNewVariantName(e.target.value)}
                      placeholder="Ej: Triple (300g)"
                      className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[#181818] border border-white/10 text-sm text-white"
                    />
                    <input
                      type="number"
                      value={newVariantDelta}
                      onChange={(e) => setNewVariantDelta(e.target.value)}
                      placeholder="Extra $ (ej: 3200)"
                      className="sm:w-40 min-h-[44px] px-3.5 rounded-xl bg-[#181818] border border-white/10 text-sm text-white tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newVariantName.trim()) return;
                        setProductForm((prev) => ({
                          ...prev,
                          variants: [
                            ...prev.variants,
                            {
                              id: `var-${Date.now()}`,
                              name: newVariantName.trim(),
                              priceDelta: Number(newVariantDelta) || 0,
                              available: true,
                            },
                          ],
                        }));
                        setNewVariantName('');
                        setNewVariantDelta('');
                      }}
                      className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-extrabold cursor-pointer"
                    >
                      + Sumar
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    {productForm.variants.map((v) => (
                      <div
                        key={v.id}
                        className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#181818] text-xs"
                      >
                        <span className="font-bold text-white">
                          {v.name} (+{formatARS(v.priceDelta)})
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setProductForm((prev) => ({
                                ...prev,
                                variants: prev.variants.map((item) =>
                                  item.id === v.id
                                    ? { ...item, available: item.available === false }
                                    : item
                                ),
                              }))
                            }
                            className={`px-2.5 py-1 rounded-full font-bold cursor-pointer ${
                              v.available !== false
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-rose-500/20 text-rose-300'
                            }`}
                          >
                            {v.available !== false ? 'Con stock' : 'Agotado'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setProductForm((prev) => ({
                                ...prev,
                                variants: prev.variants.filter((item) => item.id !== v.id),
                              }))
                            }
                            className="text-neutral-400 hover:text-rose-400 cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3B. Ingredientes que el cliente puede quitar */}
                <div className="p-4 rounded-2xl bg-[#101010] border border-white/10 space-y-3">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
                    B. Ingredientes base que el cliente puede quitar
                  </h4>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newRemovable}
                      onChange={(e) => setNewRemovable(e.target.value)}
                      placeholder="Ej: Pepino, Cebolla en cubos, Salsa..."
                      className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[#181818] border border-white/10 text-sm text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newRemovable.trim()) return;
                        setProductForm((prev) => ({
                          ...prev,
                          removable_ingredients: [
                            ...prev.removable_ingredients,
                            newRemovable.trim(),
                          ],
                        }));
                        setNewRemovable('');
                      }}
                      className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-extrabold cursor-pointer"
                    >
                      + Sumar
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {productForm.removable_ingredients.map((item, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1.5 rounded-full bg-[#1C1C1C] border border-white/10 text-xs font-bold inline-flex items-center gap-2"
                      >
                        <span>{item}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setProductForm((prev) => ({
                              ...prev,
                              removable_ingredients: prev.removable_ingredients.filter(
                                (_, i) => i !== idx
                              ),
                            }))
                          }
                          className="text-neutral-400 hover:text-rose-400 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* 3C. Extras pagos agregables */}
                <div className="p-4 rounded-2xl bg-[#101010] border border-white/10 space-y-3">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
                    C. Extras pagos que el cliente puede agregar
                  </h4>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={newExtraName}
                      onChange={(e) => setNewExtraName(e.target.value)}
                      placeholder="Ej: Extra Medallón 100g + Cheddar"
                      className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[#181818] border border-white/10 text-sm text-white"
                    />
                    <input
                      type="number"
                      value={newExtraPrice}
                      onChange={(e) => setNewExtraPrice(e.target.value)}
                      placeholder="Precio $ (ej: 3000)"
                      className="sm:w-40 min-h-[44px] px-3.5 rounded-xl bg-[#181818] border border-white/10 text-sm text-white tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newExtraName.trim()) return;
                        setProductForm((prev) => ({
                          ...prev,
                          extra_ingredients: [
                            ...prev.extra_ingredients,
                            {
                              id: `ext-${Date.now()}`,
                              name: newExtraName.trim(),
                              price: Math.max(0, Number(newExtraPrice) || 0),
                            },
                          ],
                        }));
                        setNewExtraName('');
                        setNewExtraPrice('');
                      }}
                      className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-extrabold cursor-pointer"
                    >
                      + Sumar
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    {productForm.extra_ingredients.map((ext) => (
                      <div
                        key={ext.id}
                        className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#181818] text-xs"
                      >
                        <span className="font-bold text-white">
                          {ext.name} (+{formatARS(ext.price)})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setProductForm((prev) => ({
                              ...prev,
                              extra_ingredients: prev.extra_ingredients.filter(
                                (item) => item.id !== ext.id
                              ),
                            }))
                          }
                          className="text-neutral-400 hover:text-rose-400 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setProductStep(2)}
                    className="min-h-[48px] px-5 rounded-full bg-[#1E1E1E] text-xs font-bold cursor-pointer"
                  >
                    Anterior
                  </button>
                  <button
                    type="submit"
                    disabled={savingProduct}
                    style={{ backgroundColor: accentColor, color: accentTextColor }}
                    className="min-h-[52px] px-8 rounded-full font-extrabold text-sm inline-flex items-center gap-2 cursor-pointer shadow-xl"
                  >
                    {savingProduct ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <Save className="w-4 h-4 stroke-[2.5]" />
                        <span>Guardar plato</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </form>
        )}

        {/* ==================================================================== */}
        {/* PESTAÑA 2: CATEGORÍAS                                                */}
        {/* ==================================================================== */}
        {activeTab === 'categories' && (
          <div className="max-w-xl space-y-5">
            <h2 className="font-display text-xl uppercase">Categorías del Menú</h2>
            <form onSubmit={handleAddCategory} className="flex gap-2">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Ej: Bebidas, Postres, Combos..."
                className="flex-1 min-h-[48px] px-4 rounded-xl bg-[#141414] border border-white/10 text-sm text-white"
              />
              <button
                type="submit"
                style={{ backgroundColor: accentColor, color: accentTextColor }}
                className="min-h-[48px] px-5 rounded-xl font-extrabold text-sm cursor-pointer"
              >
                Crear
              </button>
            </form>

            <div className="space-y-2">
              {categories.map((cat, idx) => (
                <div
                  key={cat.id}
                  className="p-4 rounded-2xl bg-[#141414] border border-white/10 flex items-center justify-between"
                >
                  <span className="font-bold text-sm">
                    {idx + 1}. {cat.name}
                  </span>
                  <span className="text-xs text-neutral-500">/{cat.slug}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* PESTAÑA 3: CONFIGURACIÓN DEL LOCAL                                   */}
        {/* ==================================================================== */}
        {activeTab === 'settings' && storeConfig && (
          <form
            onSubmit={handleSaveStoreSettings}
            className="max-w-2xl rounded-3xl bg-[#141414] border border-white/10 p-5 sm:p-7 space-y-4"
          >
            <h2 className="font-display text-xl uppercase">Datos del Local</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase text-neutral-300">
                  Nombre del local
                </label>
                <input
                  type="text"
                  value={storeConfig.name}
                  onChange={(e) =>
                    setStoreConfig({ ...storeConfig, name: e.target.value })
                  }
                  className="w-full min-h-[46px] px-4 rounded-xl bg-[#0E0E0E] border border-white/10 text-sm text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase text-neutral-300">
                  WhatsApp receptor (con 549)
                </label>
                <input
                  type="text"
                  value={storeConfig.whatsapp_number}
                  onChange={(e) =>
                    setStoreConfig({
                      ...storeConfig,
                      whatsapp_number: e.target.value,
                    })
                  }
                  className="w-full min-h-[46px] px-4 rounded-xl bg-[#0E0E0E] border border-white/10 text-sm text-white tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase text-neutral-300">
                  Dirección del local
                </label>
                <input
                  type="text"
                  value={storeConfig.address}
                  onChange={(e) =>
                    setStoreConfig({ ...storeConfig, address: e.target.value })
                  }
                  className="w-full min-h-[46px] px-4 rounded-xl bg-[#0E0E0E] border border-white/10 text-sm text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase text-neutral-300">
                  Costo de envío Delivery (ARS)
                </label>
                <input
                  type="number"
                  min="0"
                  value={storeConfig.delivery_fee}
                  onChange={(e) =>
                    setStoreConfig({
                      ...storeConfig,
                      delivery_fee: e.target.value,
                    })
                  }
                  className="w-full min-h-[46px] px-4 rounded-xl bg-[#0E0E0E] border border-white/10 text-sm text-white tabular-nums"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase text-neutral-300">
                Horarios de atención
              </label>
              <input
                type="text"
                value={storeConfig.hours_text}
                onChange={(e) =>
                  setStoreConfig({ ...storeConfig, hours_text: e.target.value })
                }
                className="w-full min-h-[46px] px-4 rounded-xl bg-[#0E0E0E] border border-white/10 text-sm text-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase text-neutral-300">
                Titular principal (Hero)
              </label>
              <input
                type="text"
                value={storeConfig.hero_title}
                onChange={(e) =>
                  setStoreConfig({ ...storeConfig, hero_title: e.target.value })
                }
                className="w-full min-h-[46px] px-4 rounded-xl bg-[#0E0E0E] border border-white/10 text-sm text-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase text-neutral-300">
                Color principal de marca (Acento)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={storeConfig.accent_color}
                  onChange={(e) =>
                    setStoreConfig({
                      ...storeConfig,
                      accent_color: e.target.value,
                    })
                  }
                  className="w-12 h-12 rounded-xl bg-transparent border border-white/15 cursor-pointer"
                />
                <span className="text-xs font-mono text-neutral-400">
                  {storeConfig.accent_color}
                </span>
              </div>
            </div>

            <button
              type="submit"
              style={{ backgroundColor: accentColor, color: accentTextColor }}
              className="min-h-[50px] px-7 rounded-full font-extrabold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4 stroke-[2.5]" />
              <span>Guardar cambios</span>
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
