import React from 'react';
import { ArrowUpRight, Clock, Flame, MapPin, ShieldCheck, Sparkles } from 'lucide-react';

export function LocationAndCtaSection({
  storeConfig = {},
  onOpenCart,
  accentColor = '#FFC700',
  accentTextColor = '#0A0A0A',
}) {
  const address =
    storeConfig.address || 'Florida y 9 de Julio (Av. H. Yrigoyen), Pergamino';
  const hours =
    storeConfig.hours_text || 'Miércoles a Domingo · 20:00 a 00:30 hs';
  const mapsQueryUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${address}, Buenos Aires`
  )}`;

  return (
    <div className="bg-[#0A0A0A]">
      {/* Sección técnica "La Plancha" (por qué el smash es distinto) */}
      <section
        id="la-plancha"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 border-t border-white/10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-4">
            <span
              className="inline-block text-xs font-extrabold uppercase tracking-[0.2em]"
              style={{ color: accentColor }}
            >
              MÉTODO SMASH REAL
            </span>
            <h2
              className="font-display uppercase text-[#F5F5F0] leading-[0.95]"
              style={{ fontSize: 'clamp(2rem, 4.5vw, 3.5rem)' }}
            >
              APLASTADA A <span style={{ color: accentColor }}>220°C.</span>
            </h2>
            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
              Prensamos cada medallón de 100g directo sobre la plancha de acero para lograr esa costra crocante caramelizada (reacción de Maillard) mientras mantenemos todo el jugo adentro.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-[#141414] border border-white/[0.08] space-y-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: accentColor, color: accentTextColor }}
              >
                <Flame className="w-5 h-5 stroke-[2.5]" />
              </div>
              <h3 className="font-display text-base uppercase text-white">
                Costra Crocante
              </h3>
              <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                Bordes finos y dorados a fuego fuerte, sin perder terneza en el centro.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#141414] border border-white/[0.08] space-y-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: accentColor, color: accentTextColor }}
              >
                <Sparkles className="w-5 h-5 stroke-[2.5]" />
              </div>
              <h3 className="font-display text-base uppercase text-white">
                Pan de Papa
              </h3>
              <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                Esponjoso, levemente dulce y sellado con manteca para bancar cada salsa.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#141414] border border-white/[0.08] space-y-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: accentColor, color: accentTextColor }}
              >
                <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
              </div>
              <h3 className="font-display text-base uppercase text-white">
                100% A Tu Gusto
              </h3>
              <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                Sacá lo que no te gusta o sumá triple medallón, provoleta y panceta extra.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bloque Amarillo Firma estilo Hotpress ("HUNGRY? PRESS HERE.") */}
      <section
        id="ubicacion"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 sm:pb-28"
      >
        <div
          className="relative rounded-3xl p-6 sm:p-10 lg:p-14 overflow-hidden shadow-2xl"
          style={{ backgroundColor: accentColor, color: accentTextColor }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <h2
                className="font-display uppercase leading-[0.93]"
                style={{ fontSize: 'clamp(2.2rem, 5vw, 4.2rem)' }}
              >
                ¿HAMBRE?
                <br />
                PEDÍ AHORA.
              </h2>
              <p className="text-sm sm:text-base font-semibold opacity-90 max-w-md leading-relaxed">
                Armá tu pedido en segundos, elegí retiro por el local o envío a domicilio y mandalo directo a nuestro WhatsApp.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="min-h-[48px] px-7 py-3 rounded-full bg-[#0A0A0A] text-[#F5F5F0] font-extrabold text-sm sm:text-base inline-flex items-center gap-2 transition-transform duration-150 active:scale-[0.97] cursor-pointer"
                >
                  <span>Abrir mi pedido</span>
                </button>

                <a
                  href={mapsQueryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] px-6 py-3 rounded-full border-2 border-[#0A0A0A] font-extrabold text-sm sm:text-base inline-flex items-center gap-1.5 hover:bg-black/10 transition-colors"
                >
                  <span>Cómo llegar</span>
                  <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
                </a>
              </div>
            </div>

            {/* Tabla limpia de modalidades y dirección estilo Hotpress */}
            <div className="lg:col-span-6 divide-y divide-black/15 border-t border-b border-black/15">
              <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <span className="font-display text-sm uppercase">
                  Retiro en local
                </span>
                <span className="text-sm font-semibold opacity-90">
                  Pedís online y retirás sin esperar en mostrador.
                </span>
              </div>

              <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <span className="font-display text-sm uppercase">
                  Delivery
                </span>
                <span className="text-sm font-semibold opacity-90">
                  Directo a tu puerta en Pergamino, bien caliente.
                </span>
              </div>

              <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <span className="font-display text-sm uppercase inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" />
                  <span>Dirección</span>
                </span>
                <span className="text-sm font-bold">{address}</span>
              </div>

              <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <span className="font-display text-sm uppercase inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  <span>Horarios</span>
                </span>
                <span className="text-sm font-bold">{hours}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
