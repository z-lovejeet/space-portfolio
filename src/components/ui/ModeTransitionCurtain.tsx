'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useTheme } from '@/context/ThemeContext';

/**
 * A short fade to black while the backdrop swaps between 2D and 3D, with a plain
 * label so the change is understood rather than surprising.
 */
export default function ModeTransitionCurtain() {
  const { isTransitioning, targetMode } = useTheme();
  // ThemeContext keeps targetMode set through the fade-out, so the label never flips mid-exit.
  const toCosmic = targetMode === 'cosmic';

  return (
    <AnimatePresence>
      {isTransitioning && (
        <motion.div
          key="mode-curtain"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-void"
          role="status"
          aria-live="polite"
        >
          <p className="text-small text-regolith">{toCosmic ? 'Switching to 3D' : 'Switching to 2D'}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
