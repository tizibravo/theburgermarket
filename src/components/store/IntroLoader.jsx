import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { EASE_OUT } from '../ReactBitsPrimitives';

export function IntroLoader({
  storeName = 'THE BURGER MARKET',
  accentColor = '#FFC700',
}) {
  const shouldReduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(() => !shouldReduceMotion);

  useEffect(() => {
    if (shouldReduceMotion) {
      setVisible(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 720);
    return () => window.clearTimeout(timer);
  }, [shouldReduceMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          initial={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.42, ease: EASE_OUT }}
          className="fixed inset-0 z-50 pointer-events-none bg-[#0A0A0A] flex flex-col items-center justify-center border-b-4"
          style={{ borderColor: accentColor }}
        >
          {/* Sello isotipo prensa */}
          <motion.div
            initial={{ scale: 1.18, opacity: 0, y: -18 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 460, damping: 28 }}
            className="flex flex-col items-center gap-3 px-6 text-center"
          >
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg"
              style={{ backgroundColor: accentColor }}
            >
              <svg
                viewBox="0 0 36 36"
                fill="none"
                className="w-9 h-9 text-[#0A0A0A]"
              >
                {/* Prensa superior */}
                <rect x="15" y="4" width="6" height="9" rx="1.5" fill="currentColor" />
                <rect x="7" y="12" width="22" height="4.5" rx="2" fill="currentColor" />
                {/* Patty smashed */}
                <rect x="5" y="19.5" width="26" height="4" rx="2" fill="currentColor" />
                {/* Base plancha */}
                <rect x="8" y="26.5" width="20" height="4.5" rx="2" fill="currentColor" />
              </svg>
            </div>
            <span className="font-display text-lg sm:text-xl tracking-tight uppercase text-[#F5F5F0]">
              {storeName}
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
