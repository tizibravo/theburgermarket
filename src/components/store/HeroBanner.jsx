import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowDown, Flame } from 'lucide-react';
import { EASE_OUT } from '../ReactBitsPrimitives';

const MARQUEE_ITEMS = [
  'SMASHED A LA PLANCHA',
  'MEDALLONES 100G DE PURA CARNE',
  'PAN DE PAPA ARTESANAL',
  'SALSAS DE AUTOR',
  'FLORIDA Y 9 DE JULIO · PERGAMINO',
];

export function HeroBanner({
  tagline = 'SMASH BURGERS A LA PLANCHA EN PERGAMINO',
  heroTitle = 'BURGERS BAJO PRESIÓN.',
  heroSubtitle = 'Medallones smash de 100g, pan de papa artesanal y salsas de autor en Florida y 9 de Julio.',
  onOpenCart,
  accentColor = '#FFC700',
  accentTextColor = '#0A0A0A',
}) {
  const sectionRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  // Parallax suave en desktop sin afectar rendimiento móvil
  const centerBurgerY = useTransform(scrollYProgress, [0, 1], [0, -38]);
  const sideBurgersY = useTransform(scrollYProgress, [0, 1], [0, -16]);

  // Dividir título para destacar la última palabra con el color de acento como Hotpress
  const words = String(heroTitle).trim().split(' ');
  const highlightCount = words.length > 2 ? 2 : 1;
  const firstPart = words.slice(0, words.length - highlightCount).join(' ');
  const accentPart = words.slice(words.length - highlightCount).join(' ');

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#0A0A0A] pt-8 sm:pt-14 pb-20 sm:pb-28 border-b border-white/10"
    >
      {/* Halo radial sutil detrás de la burger protagonista */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/3 w-[540px] sm:w-[780px] h-[420px] rounded-full blur-[130px] opacity-20"
        style={{ backgroundColor: accentColor }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
        {/* Eyebrow */}
        <motion.p
          initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.2em] mb-4"
          style={{ color: accentColor }}
        >
          {tagline}
        </motion.p>

        {/* Titular Display Gigante estilo Hotpress */}
        <motion.h1
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.06, ease: EASE_OUT }}
          className="font-display uppercase text-[#F5F5F0] leading-[0.94] max-w-4xl"
          style={{ fontSize: 'clamp(2.65rem, 7.6vw, 6.2rem)' }}
        >
          {firstPart && <span className="block sm:inline">{firstPart} </span>}
          <span style={{ color: accentColor }}>{accentPart}</span>
        </motion.h1>

        {/* Subtítulo conciso */}
        <motion.p
          initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.12, ease: EASE_OUT }}
          className="mt-4 sm:mt-5 max-w-xl text-sm sm:text-base text-neutral-300 leading-relaxed"
        >
          {heroSubtitle}
        </motion.p>

        {/* Doble CTA inmediato */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.18, ease: EASE_OUT }}
          className="mt-6 sm:mt-8 flex flex-wrap items-center justify-center gap-3 w-full sm:w-auto"
        >
          <a
            href="#menu"
            style={{ backgroundColor: accentColor, color: accentTextColor }}
            className="min-h-[48px] px-7 py-3 rounded-full font-extrabold text-sm sm:text-base tracking-tight inline-flex items-center justify-center gap-2 transition-transform duration-150 active:scale-[0.97] shadow-xl"
          >
            <span>Armar mi pedido</span>
            <ArrowDown className="w-4 h-4 stroke-[2.5]" />
          </a>

          <button
            type="button"
            onClick={onOpenCart}
            className="min-h-[48px] px-7 py-3 rounded-full font-bold text-sm sm:text-base bg-[#161616] hover:bg-[#222222] text-[#F5F5F0] border border-white/15 inline-flex items-center justify-center gap-2 transition-transform duration-150 active:scale-[0.97] cursor-pointer"
          >
            <Flame className="w-4 h-4" style={{ color: accentColor }} />
            <span>Ver carrito</span>
          </button>
        </motion.div>

        {/* Trío de Burgers Protagonistas estilo Hotpress */}
        <div className="mt-10 sm:mt-14 w-full max-w-4xl grid grid-cols-3 items-end gap-2 sm:gap-6 px-1">
          {/* Izquierda */}
          <motion.div
            style={{ y: shouldReduceMotion ? 0 : sideBurgersY }}
            className="relative aspect-square rounded-2xl sm:rounded-3xl overflow-hidden border border-white/10 bg-[#141414] -rotate-3 translate-y-2 shadow-2xl"
          >
            <img
              src="https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=700&q=80"
              alt="Big Burger doble medallón y panceta"
              className="w-full h-full object-cover"
              loading="eager"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
            <span className="absolute bottom-2.5 left-3 text-[10px] sm:text-xs font-display uppercase tracking-tight text-white">
              BIG BURGER
            </span>
          </motion.div>

          {/* Centro Protagonista */}
          <motion.div
            style={{ y: shouldReduceMotion ? 0 : centerBurgerY }}
            className="relative aspect-[4/4.3] rounded-2xl sm:rounded-3xl overflow-hidden border-2 bg-[#141414] z-10 shadow-[0_25px_70px_rgba(0,0,0,0.85)]"
          >
            <img
              src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85"
              alt="Smash Burger Crispy con cheddar fundido"
              className="w-full h-full object-cover"
              fetchPriority="high"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
            <span
              className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-black uppercase"
              style={{ backgroundColor: accentColor, color: accentTextColor }}
            >
              TOP #1
            </span>
            <span className="absolute bottom-3 left-3.5 text-xs sm:text-base font-display uppercase tracking-tight text-white">
              CRISPY SMASH
            </span>
          </motion.div>

          {/* Derecha */}
          <motion.div
            style={{ y: shouldReduceMotion ? 0 : sideBurgersY }}
            className="relative aspect-square rounded-2xl sm:rounded-3xl overflow-hidden border border-white/10 bg-[#141414] rotate-3 translate-y-2 shadow-2xl"
          >
            <img
              src="https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=700&q=80"
              alt="La Montaña con provoleta, crudo y pesto"
              className="w-full h-full object-cover"
              loading="eager"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
            <span className="absolute bottom-2.5 left-3 text-[10px] sm:text-xs font-display uppercase tracking-tight text-white">
              LA MONTAÑA
            </span>
          </motion.div>
        </div>
      </div>

      {/* Cinta diagonal amarilla en movimiento continuo estilo Hotpress */}
      <div
        aria-hidden="true"
        className="relative z-20 mt-10 sm:mt-14 -mx-4 py-3 sm:py-3.5 -rotate-1 border-y-2 border-[#0A0A0A] shadow-xl overflow-hidden"
        style={{ backgroundColor: accentColor, color: accentTextColor }}
      >
        <div className="animate-marquee flex items-center gap-8">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <div key={idx} className="flex items-center gap-8 shrink-0">
              <span className="font-display text-xs sm:text-sm uppercase tracking-tight">
                {item}
              </span>
              <span className="w-2 h-2 rounded-full bg-current opacity-75" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
