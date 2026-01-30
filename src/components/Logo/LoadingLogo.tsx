'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { TIMING } from '@/lib/constants';

export function LoadingLogo() {
  const setPhase = useAppStore((state) => state.setPhase);
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    // After logo forms, start the cross-dissolve
    const fadeTimer = setTimeout(() => {
      setIsFadingOut(true);
      // Set phase to ready so folders start fading in at the same time
      setPhase('ready');
    }, TIMING.LOADING_DURATION);

    return () => {
      clearTimeout(fadeTimer);
    };
  }, [setPhase]);

  // 9 squares in a 3x3 grid
  const squares = Array(9).fill(null);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black pointer-events-none"
      initial={{ opacity: 1 }}
      animate={{ opacity: isFadingOut ? 0 : 1 }}
      transition={{ duration: TIMING.CROSS_DISSOLVE / 1000, ease: 'easeInOut' }}
    >
      {/* Match the folder grid sizing and gap */}
      <div 
        className="grid grid-cols-3"
        style={{ gap: '1.5rem' }}
      >
        {squares.map((_, index) => {
          const row = Math.floor(index / 3);
          const col = index % 3;
          const delay = (row + col) * 0.06;

          return (
            <motion.div
              key={index}
              className="rounded-xl bg-white"
              style={{ width: '160px', height: '160px' }}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ 
                opacity: 1, 
                scale: 1,
              }}
              transition={{
                duration: 0.35,
                delay,
                ease: 'easeOut',
              }}
            />
          );
        })}
      </div>
    </motion.div>
  );
}
