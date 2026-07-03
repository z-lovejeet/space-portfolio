'use client';

import { useEffect, useState } from 'react';
import { useProgress } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';

const bootMessages = [
  'SYSTEM_BOOT',
  'Initializing Atelier',
  'Loading Environment',
  'Compiling Neural Materials',
  'Loading Agent Registry',
  'Synchronizing Camera',
  'Initializing Intelligence Core',
  'Calibrating Interaction Engine',
  'Entering Atelier...'
];

export default function Loader() {
  const { progress } = useProgress();
  const [loading, setLoading] = useState(true);
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    // Map progress to message index
    const index = Math.min(
      Math.floor((progress / 100) * bootMessages.length),
      bootMessages.length - 1
    );
    setMessageIndex(index);

    if (progress >= 100) {
      // Add artificial delay to allow shaders to warm up / compile on first frame render
      // WebGL shader compilation blocks the main thread on the first render frame.
      // This delay ensures the screen is hidden while that stutter happens.
      const t = setTimeout(() => {
        setLoading(false);
      }, 1000);
      return () => clearTimeout(t);
    }
  }, [progress]);

  // Fallback for when nothing is actually "loading" (e.g. no heavy assets)
  // We force the boot sequence to still look intentional.
  useEffect(() => {
    let internalProgress = 0;
    const interval = setInterval(() => {
      if (internalProgress < 100 && progress === 0) {
        internalProgress += 10;
        const index = Math.min(
          Math.floor((internalProgress / 100) * bootMessages.length),
          bootMessages.length - 1
        );
        setMessageIndex(index);
      }
      if (internalProgress >= 100 && progress === 0) {
        setLoading(false);
        clearInterval(interval);
      }
    }, 150);
    return () => clearInterval(interval);
  }, [progress]);

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#160b1c]"
        >
          <div className="flex flex-col items-center justify-center space-y-8">
            <div className="flex flex-col items-center space-y-2">
              <motion.div 
                animate={{ opacity: [0.5, 1, 0.5] }} 
                transition={{ duration: 2, repeat: Infinity }}
                className="font-jetbrains text-xs tracking-widest text-theme-gold/80 uppercase"
              >
                {bootMessages[messageIndex]}
              </motion.div>
            </div>
             
             {/* Subtle progress bar */}
             <div className="w-64 h-[1px] bg-white/10 relative overflow-hidden">
                <motion.div 
                  className="absolute left-0 top-0 bottom-0 bg-theme-gold shadow-[0_0_10px_rgba(232,178,92,0.5)]"
                  initial={{ width: "0%" }}
                  animate={{ width: `${progress > 0 ? progress : (messageIndex / bootMessages.length) * 100}%` }}
                  transition={{ ease: "linear", duration: 0.2 }}
                />
             </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
