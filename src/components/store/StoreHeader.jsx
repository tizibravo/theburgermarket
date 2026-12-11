import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { TACTILE_SPRING } from '../ReactBitsPrimitives';

export function StoreHeader({
  storeName = 'THE BURGER MARKET',
  isOpen = true,
  cartCount = 0,
  onOpenCart,
  accentColor = '#FFC700',
  accentTextColor = '#0A0A0A',
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0A0A0A]/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
        {/* Marca + Isotipo Prensa */}
        <a
          href="#top"
          className="flex items-center gap-2.5 sm:gap-3 group focus-visible:outline-2 focus-visible:outline-offset-4 rounded-lg"
          style={{ outlineColor: accentColor }}
        >
          <span
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-150 group-active:scale-95"
            style={{ backgroundColor: accentColor, color: accentTextColor }}
          >
            <svg viewBox="0 0 36 36" fill="none" className="w-5 h-5 sm:w-6 sm:h-6">
              <rect x="15" y="4" width="6" height="9" rx="1.5" fill="currentColor" />
              <rect x="7" y="12" width="22" height="4.5" rx="2" fill="currentColor" />
              <rect x="5" y="19.5" width="26" height="4" rx="2" fill="currentColor" />
              <rect x="8" y="26.5" width="20" height="4.5" rx="2" fill="currentColor" />
            </svg>
          </span>
          <div className="flex flex-col">
            <span className="font-display text-sm sm:text-lg uppercase tracking-tight text-[#F5F5F0] leading-none">
              {storeName}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-neutral-400 mt-1">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isOpen ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'
                }`}
              />
              {isOpen ? 'Abierto · Tomando pedidos' : 'Local cerrado ahora'}
            </span>
          </div>
        </a>

        {/* Navegación Desktop */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-8 text-sm font-bold text-neutral-300"
        >
          <a
            href="#menu"
            className="hover:text-white transition-colors py-2"
          >
            Menú
          </a>
          <a
            href="#la-plancha"
            className="hover:text-white transition-colors py-2"
          >
            La Plancha
          </a>
          <a
            href="#ubicacion"
            className="hover:text-white transition-colors py-2"
          >
            Local y Horarios
          </a>
        </nav>

        {/* CTA Principal + Contador Vivo del Carrito */}
        <button
          type="button"
          onClick={onOpenCart}
          aria-label={`Abrir pedido (${cartCount} productos)`}
          style={{ backgroundColor: accentColor, color: accentTextColor }}
          className="min-h-[44px] px-4 sm:px-6 py-2.5 rounded-full font-extrabold text-xs sm:text-sm tracking-tight inline-flex items-center gap-2.5 transition-transform duration-150 active:scale-[0.97] cursor-pointer shadow-lg"
        >
          <ShoppingBag className="w-4 h-4 stroke-[2.5]" />
          <span>Tu pedido</span>
          {cartCount > 0 && (
            <motion.span
              key={cartCount}
              initial={shouldReduceMotion ? false : { scale: 0.7 }}
              animate={{ scale: 1 }}
              transition={TACTILE_SPRING}
              className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#0A0A0A] text-[#F5F5F0] text-xs font-black tabular-nums inline-flex items-center justify-center"
            >
              {cartCount}
            </motion.span>
          )}
        </button>
      </div>
    </header>
  );
}
