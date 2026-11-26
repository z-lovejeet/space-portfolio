'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';

export type PortfolioTheme = 'professional' | 'cosmic';

interface ThemeContextType {
  theme: PortfolioTheme;
  isMobile: boolean;
  isTransitioning: boolean;
  targetMode: PortfolioTheme | null;
  switchTheme: (newMode: PortfolioTheme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const STORAGE_KEY = 'portfolio_mode_preference';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Applied by default: 'professional' (2D High-Performance Vector Observatory)
  const [theme, setTheme] = useState<PortfolioTheme>('professional');
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const [targetMode, setTargetMode] = useState<PortfolioTheme | null>(null);

  const timersRef = useRef<{ swap?: ReturnType<typeof setTimeout>; end?: ReturnType<typeof setTimeout> }>({});

  const clearPendingTimers = useCallback(() => {
    if (timersRef.current.swap) clearTimeout(timersRef.current.swap);
    if (timersRef.current.end) clearTimeout(timersRef.current.end);
    timersRef.current = {};
  }, []);

  // Sync mobile lock (< 768px strictly 2D) and initial theme preference on mount
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');

    const applyMode = (mode: PortfolioTheme) => {
      setTheme(mode);
      document.documentElement.setAttribute('data-theme', mode);
      document.documentElement.classList.remove('cosmic', 'professional');
      document.documentElement.classList.add(mode);
    };

    const syncDevice = () => {
      const mobile = mq.matches;
      setIsMobile(mobile);
      if (mobile) {
        applyMode('professional');
        return;
      }
      try {
        const saved = localStorage.getItem(STORAGE_KEY) as PortfolioTheme | null;
        const next: PortfolioTheme =
          saved === 'cosmic' || saved === 'professional' ? saved : 'professional';
        applyMode(next);
      } catch {
        applyMode('professional');
      }
    };

    syncDevice();
    mq.addEventListener('change', syncDevice);

    return () => {
      mq.removeEventListener('change', syncDevice);
      clearPendingTimers();
    };
  }, [clearPendingTimers]);

  // Cinematic mode switch with pre-loader curtain transition (blocked for mobile -> strictly 2D)
  const switchTheme = useCallback(
    (newMode: PortfolioTheme) => {
      if (isMobile && newMode === 'cosmic') return;
      if (newMode === theme || isTransitioning) return;

      clearPendingTimers();
      setTargetMode(newMode);
      setIsTransitioning(true);

      // Swap theme halfway through while curtain obscures viewport
      timersRef.current.swap = setTimeout(() => {
        setTheme(newMode);
        document.documentElement.setAttribute('data-theme', newMode);
        document.documentElement.classList.remove('cosmic', 'professional');
        document.documentElement.classList.add(newMode);
        try {
          localStorage.setItem(STORAGE_KEY, newMode);
        } catch {
          // ignore storage unavailability
        }
      }, 450);

      // Keep targetMode intact during fade-out; only dismiss curtain state
      timersRef.current.end = setTimeout(() => {
        setIsTransitioning(false);
      }, 950);
    },
    [theme, isMobile, isTransitioning, clearPendingTimers]
  );

  const toggleTheme = useCallback(() => {
    if (isMobile) return;
    switchTheme(theme === 'professional' ? 'cosmic' : 'professional');
  }, [isMobile, theme, switchTheme]);

  return (
    <ThemeContext.Provider
      value={{
        theme: isMobile ? 'professional' : theme,
        isMobile,
        isTransitioning,
        targetMode,
        switchTheme,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
