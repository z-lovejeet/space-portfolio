'use client';

import { useEffect, useState } from 'react';
import { useProgress } from '@react-three/drei';
import { AnimatePresence, motion } from 'framer-motion';
import { markSceneReady } from '@/lib/intro';

/**
 * 3D-mode loader (only mounted in 3D, so 2D never pulls in drei). It veils only the
 * scene, behind the page: the copy is readable from the first frame while a quiet
 * progress line shows the scene loading, then the veil lifts onto the opening shot.
 */
export default function Loader() {
  const { progress, active } = useProgress();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (progress >= 100 || (!active && progress > 0)) {
      const t = setTimeout(() => setLoading(false), 120);
      return () => clearTimeout(t);
    }
  }, [progress, active]);

  // Assets already cached: progress never moves, so don't wait on it
  useEffect(() => {
    const t = setTimeout(() => {
      if (progress === 0 && !active) setLoading(false);
    }, 900);
    return () => clearTimeout(t);
  }, [progress, active]);

  // The opening waits for this curtain to lift
  useEffect(() => {
    if (!loading) markSceneReady();
  }, [loading]);

  const pct = Math.round(progress);

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none fixed inset-0 z-[2] flex items-end justify-center bg-void pb-10"
          role="status"
          aria-live="polite"
        >
          <div className="w-40 text-center">
            <p className="text-small text-regolith">Loading the 3D scene</p>
            <div className="mt-4 h-px w-full bg-line">
              <motion.div
                className="h-px bg-lunar"
                initial={{ width: '0%' }}
                animate={{ width: `${pct}%` }}
                transition={{ ease: 'easeOut', duration: 0.3 }}
              />
            </div>
            <p className="mt-3 text-meta text-dust">{pct}%</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
