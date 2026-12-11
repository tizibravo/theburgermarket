import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, Plus, X } from 'lucide-react';

export const EASE_OUT = [0.23, 1, 0.32, 1];
export const EASE_DRAWER = [0.32, 0.72, 0, 1];
export const TACTILE_SPRING = { type: 'spring', stiffness: 450, damping: 32 };

/**
 * 1. SlidingCategoryTabs
 * Píldora activa con layoutId compartido y scroll horizontal táctil en celular.
 */
export function SlidingCategoryTabs({
  categories = [],
  activeSlug = 'all',
  onSelect,
  accentColor = '#FFC700',
  accentTextColor = '#0A0A0A',
}) {
  const shouldReduceMotion = useReducedMotion();
  const allTabs = [{ id: 'all', name: 'Todo', slug: 'all' }, ...categories];

  return (
    <div
      role="tablist"
      aria-label="Categorías del menú"
      className="flex items-center gap-1.5 overflow-x-auto no-scrollbar p-1.5 rounded-full bg-[#141414] border border-white/10 w-full sm:w-auto"
    >
      {allTabs.map((tab) => {
        const isActive = activeSlug === tab.slug;
        return (
          <button
            key={tab.slug}
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(tab.slug)}
            className="relative shrink-0 px-4 py-2.5 min-h-[44px] rounded-full text-sm font-bold tracking-tight transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              color: isActive ? accentTextColor : '#D4D4CE',
              outlineColor: accentColor,
            }}
          >
            {isActive && (
              <motion.span
                layoutId="tbm-active-category-pill"
                transition={
                  shouldReduceMotion ? { duration: 0 } : TACTILE_SPRING
                }
                className="absolute inset-0 rounded-full"
                style={{ backgroundColor: accentColor }}
              />
            )}
            <span className="relative z-10">{tab.name}</span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * 2. TactileDrawer
 * Bottom sheet en móvil (< 768px) y panel lateral derecho en escritorio.
 * Bloquea el scroll del body solo mientras está abierto y cierra con Escape.
 */
export function TactileDrawer({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
}) {
  const shouldReduceMotion = useReducedMotion();
  const panelRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={title || 'Panel de detalle'}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: EASE_OUT }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
          />

          {/* Contenedor del sheet / panel */}
          <motion.div
            ref={panelRef}
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { y: '100%', x: 0 }
            }
            animate={{ y: 0, x: 0 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { y: '100%', x: 0 }
            }
            transition={{
              duration: shouldReduceMotion ? 0 : 0.3,
              ease: EASE_DRAWER,
            }}
            className="relative z-10 w-full md:w-[480px] lg:w-[520px] max-h-[92dvh] md:max-h-dvh md:h-dvh bg-[#121212] border-t md:border-t-0 md:border-l border-white/10 rounded-t-3xl md:rounded-none flex flex-col shadow-2xl overflow-hidden"
            style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
          >
            {/* Indicador visual táctil móvil */}
            <div className="md:hidden flex justify-center pt-2.5 pb-1 shrink-0">
              <span className="w-10 h-1 rounded-full bg-white/20" />
            </div>

            {/* Cabecera fija del drawer */}
            <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-white/10 shrink-0">
              <div className="min-w-0">
                {subtitle && (
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#FFC700] mb-0.5">
                    {subtitle}
                  </p>
                )}
                <h3 className="font-display text-xl sm:text-2xl uppercase text-[#F5F5F0] leading-tight truncate">
                  {title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar panel"
                className="shrink-0 w-11 h-11 rounded-full bg-[#1E1E1E] hover:bg-white/15 active:scale-[0.96] flex items-center justify-center text-[#F5F5F0] transition-transform duration-150 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cuerpo scrolleable */}
            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5">
              {children}
            </div>

            {/* Footer fijo opcional (CTA agregar / finalizar WhatsApp) */}
            {footer && (
              <div className="shrink-0 px-5 py-4 bg-[#0E0E0E] border-t border-white/10">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/**
 * 3. AddToCartButton
 * Respuesta táctil inmediata (< 180 ms) con active:scale-[0.97] y confirmación visual.
 */
export function AddToCartButton({
  onClick,
  label = 'Agregar al pedido',
  addedLabel = 'Agregado ✓',
  priceLabel = '',
  disabled = false,
  accentColor = '#FFC700',
  accentTextColor = '#0A0A0A',
  className = '',
}) {
  const [justAdded, setJustAdded] = useState(false);

  const handlePress = (e) => {
    if (disabled) return;
    onClick?.(e);
    setJustAdded(true);
    window.setTimeout(() => {
      setJustAdded(false);
    }, 1100);
  };

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={handlePress}
      style={{
        backgroundColor: disabled ? '#262626' : justAdded ? '#22C55E' : accentColor,
        color: disabled ? '#737373' : justAdded ? '#052E16' : accentTextColor,
      }}
      className={`w-full min-h-[52px] px-6 py-3.5 rounded-full font-extrabold text-sm sm:text-base tracking-tight flex items-center justify-center gap-2.5 transition-all duration-150 active:scale-[0.97] disabled:cursor-not-allowed cursor-pointer select-none ${className}`}
    >
      {justAdded ? (
        <>
          <Check className="w-5 h-5 stroke-[2.75]" />
          <span>{addedLabel}</span>
        </>
      ) : (
        <>
          <Plus className="w-5 h-5 stroke-[2.75]" />
          <span>{label}</span>
          {priceLabel && (
            <span className="ml-1 font-black tabular-nums opacity-90">
              · {priceLabel}
            </span>
          )}
        </>
      )}
    </button>
  );
}
