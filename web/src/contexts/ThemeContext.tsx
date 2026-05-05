import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import type { ThemeConfig } from 'antd';
import { themes, type ThemeKey } from '../theme/designSystem';

const STORAGE_KEY = 'ho-desk-theme';
const DEFAULT_THEME: ThemeKey = 'lightPro';

interface ThemeContextType {
  themeKey: ThemeKey;
  setThemeKey: (key: ThemeKey) => void;
  currentTheme: ThemeConfig;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function getStoredTheme(): ThemeKey {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && stored in themes) {
      return stored as ThemeKey;
    }
  } catch {
    // localStorage not available
  }
  return DEFAULT_THEME;
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeKey, setThemeKeyState] = useState<ThemeKey>(getStoredTheme);

  const setThemeKey = (key: ThemeKey) => {
    setThemeKeyState(key);
    try {
      localStorage.setItem(STORAGE_KEY, key);
    } catch {
      // localStorage not available
    }
  };

  const themeOption = themes[themeKey];

  // Set body class for CSS (scrollbar, etc.)
  useEffect(() => {
    document.body.className = themeOption.isDark ? 'theme-dark' : 'theme-light';
  }, [themeOption.isDark]);

  const value = useMemo(() => ({
    themeKey,
    setThemeKey,
    currentTheme: themeOption.theme,
    isDark: themeOption.isDark,
  }), [themeKey, themeOption]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
