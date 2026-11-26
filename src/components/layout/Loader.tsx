'use client';

import { useEffect, useState } from 'react';
import { useProgress } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';

const bootMessages = [
  'Initializing WebGL context',
  'Streaming lunar surface geometry',
  'Compiling celestial shaders',
  'Calibrating camera rig',
  'Mapping Earth terminator',
  'Deploying orbital craft',
  'Entering orbit',
];

/**
 * WebGL Loader — ONLY mounted inside Cosmic 3D mode so the default 2D mode
 * stays zero-GPU, avoids pulling Drei into the base chunk, and renders instantly.
 */
export default function Loader() {
  const { progress, active } = useProgress();
  const [loading, setLoading] = useState(true);
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const index = Math.min(
      Math.floor((progress / 100) * bootMessages.length),
      bootMessages.length - 1
    );
    setMessageIndex(index);

    if (progress >= 100 || (!active && progress > 0)) {
      const t = setTimeout(() => {
        setLoading(false);
      }, 650);
      return () => clearTimeout(t);
    }
  }, [progress, active]);

  // Safety fallback when GLTF assets are already browser-cached (progress stays 0)
  useEffect(() => {
    const t = setTimeout(() => {
      if (progress === 0 && !active) {
        setLoading(false);
      }
    }, 900);
    return () => clearTimeout(t);
  }, [progress, active]);

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#05060a] pointer-events-none"
        >
          <div className="flex flex-col items-center justify-center space-y-6">
            <motion.div
              animate={{ opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              className="font-mono text-xs tracking-[0.25em] text-rim-hi/80 uppercase"
            >
              {bootMessages[messageIndex]}
            </motion.div>

            <div className="w-64 h-[1px] bg-white/10 relative overflow-hidden">
              <motion.div
                className="absolute left-0 top-0 bottom-0 bg-rim shadow-[0_0_12px_rgba(139,111,224,0.6)]"
                initial={{ width: '0%' }}
                animate={{ width: `${progress > 0 ? progress : 100}%` }}
                transition={{ ease: 'easeOut', duration: 0.3 }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
