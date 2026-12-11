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
          <motion.div
            initial={{ scale: 1.15, opacity: 0, y: -16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 460, damping: 28 }}
            className="flex flex-col items-center gap-4 px-6 text-center"
          >
            <div className="w-28 h-28 rounded-3xl overflow-hidden flex items-center justify-center shadow-2xl bg-white p-2 border-2 border-[#FFC700]">
              <img
                src="/logo.jpg"
                alt={storeName}
                className="w-full h-full object-contain"
              />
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
