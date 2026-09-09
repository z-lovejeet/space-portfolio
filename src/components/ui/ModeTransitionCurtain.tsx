'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '@/context/ThemeContext';
import { Sparkles, Orbit } from 'lucide-react';

/**
 * ModeTransitionCurtain
 * 
 * An aerospace HUD system reconfiguration curtain.
 * Fires whenever the user switches between Professional (Light / 2D) and Cosmic (Dark / 3D) modes.
 * Ensures zero visible mounting lag when WebGL spins up or shuts down.
 */
export default function ModeTransitionCurtain() {
  const { isTransitioning, targetMode } = useTheme();

  const isGoingCosmic = targetMode === 'cosmic';

  return (
    <AnimatePresence>
      {isTransitioning && (
        <motion.div
          key="mode-curtain"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-[#05060A]/95 backdrop-blur-2xl text-white select-none pointer-events-auto"
        >
          {/* Subtle Background Engineering Grid */}
          <div
            className="absolute inset-0 opacity-15 pointer-events-none"
            style={{
              backgroundImage: `
                linear-gradient(to right, rgba(139,111,224,0.15) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(139,111,224,0.15) 1px, transparent 1px)
              `,
              backgroundSize: '40px 40px',
            }}
          />

          {/* Sweeping Laser Scanner Bar */}
          <motion.div
            initial={{ y: '-100vh' }}
            animate={{ y: '100vh' }}
            transition={{ duration: 0.8, ease: 'easeInOut' }}
            className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#8B6FE0] to-transparent shadow-[0_0_20px_#8B6FE0] opacity-75 pointer-events-none"
          />

          {/* Corner Aerospace HUD Brackets */}
          <div className="absolute top-8 left-8 w-8 h-8 border-t-2 border-l-2 border-[#8B6FE0]/60" />
          <div className="absolute top-8 right-8 w-8 h-8 border-t-2 border-r-2 border-[#8B6FE0]/60" />
          <div className="absolute bottom-8 left-8 w-8 h-8 border-b-2 border-l-2 border-[#8B6FE0]/60" />
          <div className="absolute bottom-8 right-8 w-8 h-8 border-b-2 border-r-2 border-[#8B6FE0]/60" />

          {/* Central Diagnostic Cluster */}
          <div className="relative z-10 flex flex-col items-center text-center max-w-md px-6">
            
            {/* Spinning Telemetry Reticle */}
            <div className="relative w-20 h-20 mb-6 flex items-center justify-center">
              {/* Outer dashed spinning ring */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 rounded-full border border-dashed border-[#8B6FE0]/60"
              />
              {/* Counter-rotating inner ring */}
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-2 rounded-full border border-[#B79BFF]/40 border-t-transparent"
              />
              {/* Central Active Mode Icon */}
              <div className="w-10 h-10 rounded-full bg-[#10182E] border border-[#8B6FE0] flex items-center justify-center text-[#B79BFF] shadow-[0_0_20px_rgba(139,111,224,0.5)]">
                {isGoingCosmic ? (
                  <Orbit size={20} className="animate-pulse" />
                ) : (
                  <Sparkles size={20} className="animate-pulse" />
                )}
              </div>
            </div>

            {/* Status Header */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="font-mono text-[11px] tracking-[0.28em] text-[#B79BFF] uppercase mb-2"
            >
              SYSTEM RECONFIGURATION
            </motion.div>

            {/* Primary Mode Announcement */}
            <motion.h3
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="font-serif text-2xl md:text-3xl font-light tracking-wide text-white mb-4"
            >
              {isGoingCosmic ? (
                <>Engaging <span className="italic text-[#B79BFF]">Cosmic 3D</span></>
              ) : (
                <>Engaging <span className="italic text-[#B79BFF]">Professional Mode</span></>
              )}
            </motion.h3>

            {/* Diagnostic Subtext */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="font-mono text-xs text-[#9AA6BD] max-w-xs leading-relaxed mb-6"
            >
              {isGoingCosmic
                ? 'Initializing WebGL shader pipelines · Loading 3D planetary physics'
                : 'Suspending GPU render loop · Activating high-performance vector telemetry'}
            </motion.p>

            {/* Fast High-Tech Progress Bar */}
            <div className="w-64 h-1 rounded-full bg-white/10 overflow-hidden relative mb-4">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                className="absolute top-0 bottom-0 left-0 bg-gradient-to-r from-[#6366F1] via-[#8B6FE0] to-[#B79BFF] shadow-[0_0_12px_#8B6FE0]"
              />
            </div>

            {/* Telemetry Coordinate Readout */}
            <div className="font-mono text-[9px] text-[#9AA6BD]/60 tracking-widest uppercase">
              {isGoingCosmic ? 'GPU STATUS: WEBGL ACTIVE' : 'GPU STATUS: 0% UTILIZATION // OPTIMAL'}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
