'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';

export type PortfolioTheme = 'professional' | 'cosmic';

interface ThemeContextType {
  theme: PortfolioTheme;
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
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const [targetMode, setTargetMode] = useState<PortfolioTheme | null>(null);

  const timersRef = useRef<{ swap?: ReturnType<typeof setTimeout>; end?: ReturnType<typeof setTimeout> }>({});

  const clearPendingTimers = useCallback(() => {
    if (timersRef.current.swap) clearTimeout(timersRef.current.swap);
    if (timersRef.current.end) clearTimeout(timersRef.current.end);
    timersRef.current = {};
  }, []);

  // Sync initial theme from localStorage on client mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as PortfolioTheme | null;
      const initial: PortfolioTheme = saved === 'cosmic' || saved === 'professional' ? saved : 'professional';
      setTheme(initial);
      document.documentElement.setAttribute('data-theme', initial);
      document.documentElement.classList.remove('cosmic', 'professional');
      document.documentElement.classList.add(initial);
    } catch {
      document.documentElement.setAttribute('data-theme', 'professional');
      document.documentElement.classList.add('professional');
    }

    return clearPendingTimers;
  }, [clearPendingTimers]);

  // Cinematic mode switch with pre-loader curtain transition
  const switchTheme = useCallback(
    (newMode: PortfolioTheme) => {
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
    [theme, isTransitioning, clearPendingTimers]
  );

  const toggleTheme = useCallback(() => {
    switchTheme(theme === 'professional' ? 'cosmic' : 'professional');
  }, [theme, switchTheme]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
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
