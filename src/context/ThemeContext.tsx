'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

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
  // Applied by default: 'professional' (Light Mode / 2D High-Performance Vector)
  const [theme, setTheme] = useState<PortfolioTheme>('professional');
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const [targetMode, setTargetMode] = useState<PortfolioTheme | null>(null);
  const [mounted, setMounted] = useState(false);

  // Sync initial theme from localStorage on client mount
  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as PortfolioTheme | null;
      if (saved === 'cosmic' || saved === 'professional') {
        setTheme(saved);
        document.documentElement.setAttribute('data-theme', saved);
        document.documentElement.classList.remove('cosmic', 'professional');
        document.documentElement.classList.add(saved);
      } else {
        // Default to professional
        document.documentElement.setAttribute('data-theme', 'professional');
        document.documentElement.classList.remove('cosmic');
        document.documentElement.classList.add('professional');
      }
    } catch {
      // fallback to professional
      document.documentElement.setAttribute('data-theme', 'professional');
    }
  }, []);

  // Cinematic mode switch with pre-loader curtain transition
  const switchTheme = useCallback((newMode: PortfolioTheme) => {
    if (newMode === theme || isTransitioning) return;

    setIsTransitioning(true);
    setTargetMode(newMode);

    // Halfway through the transition curtain (when screen is fully obscured), swap theme
    const swapTimer = setTimeout(() => {
      setTheme(newMode);
      document.documentElement.setAttribute('data-theme', newMode);
      document.documentElement.classList.remove('cosmic', 'professional');
      document.documentElement.classList.add(newMode);
      try {
        localStorage.setItem(STORAGE_KEY, newMode);
      } catch {
        // ignore
      }
    }, 450);

    // End transition curtain
    const endTimer = setTimeout(() => {
      setIsTransitioning(false);
      setTargetMode(null);
    }, 950);

    return () => {
      clearTimeout(swapTimer);
      clearTimeout(endTimer);
    };
  }, [theme, isTransitioning]);

  const toggleTheme = useCallback(() => {
    const next = theme === 'professional' ? 'cosmic' : 'professional';
    switchTheme(next);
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
