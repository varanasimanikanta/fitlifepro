import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppTheme } from '../types.ts';

export interface ThemeOption {
  id: AppTheme;
  name: string;
  category: 'dark' | 'light';
  description: string;
  accentColor: string;
  previewBg: string;
  previewBorder: string;
}

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'cyan-titanium',
    name: 'Titanium Cyan (New)',
    category: 'dark',
    description: 'Electric cyan and titanium slate engineered for peak athletic focus',
    accentColor: '#06b6d4',
    previewBg: '#090d16',
    previewBorder: '#0e7490',
  },
  {
    id: 'clean-light',
    name: 'Clean Light / Pearl',
    category: 'light',
    description: 'Ultra-crisp high-contrast daytime layout with daylight clarity',
    accentColor: '#0284c7',
    previewBg: '#f8fafc',
    previewBorder: '#cbd5e1',
  },
  {
    id: 'emerald-dark',
    name: 'Emerald Obsidian',
    category: 'dark',
    description: 'Classic biometric matrix green on pitch black canvas',
    accentColor: '#10b981',
    previewBg: '#0a0a0a',
    previewBorder: '#059669',
  },
  {
    id: 'crimson-ember',
    name: 'Crimson Ember',
    category: 'dark',
    description: 'High-intensity volcanic red and lava amber for powerlifters',
    accentColor: '#ef4444',
    previewBg: '#120a0a',
    previewBorder: '#b91c1c',
  },
  {
    id: 'midnight-violet',
    name: 'Midnight Violet',
    category: 'dark',
    description: 'Deep royal sapphire & electric violet luxury night palette',
    accentColor: '#8b5cf6',
    previewBg: '#0b0816',
    previewBorder: '#6d28d9',
  },
];

interface ThemeContextType {
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
  availableThemes: ThemeOption[];
  currentThemeOption: ThemeOption;
  isLightMode: boolean;
}

const THEME_STORAGE_KEY = 'fitlife_selected_theme';

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Default to the requested new theme: 'cyan-titanium'
  const [theme, setThemeState] = useState<AppTheme>(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY) as AppTheme;
    if (saved && THEME_OPTIONS.some(t => t.id === saved)) {
      return saved;
    }
    return 'cyan-titanium';
  });

  const setTheme = (newTheme: AppTheme) => {
    setThemeState(newTheme);
    localStorage.setItem(THEME_STORAGE_KEY, newTheme);
  };

  useEffect(() => {
    // Apply data-theme attribute and classes to document root and body
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    document.body.setAttribute('data-theme', theme);

    // Toggle light / dark classes
    if (theme === 'clean-light') {
      root.classList.add('light');
      root.classList.remove('dark');
      document.body.classList.add('light');
      document.body.classList.remove('dark');
    } else {
      root.classList.add('dark');
      root.classList.remove('light');
      document.body.classList.add('dark');
      document.body.classList.remove('light');
    }
  }, [theme]);

  const currentThemeOption =
    THEME_OPTIONS.find(t => t.id === theme) || THEME_OPTIONS[0];
  const isLightMode = theme === 'clean-light';

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        availableThemes: THEME_OPTIONS,
        currentThemeOption,
        isLightMode,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
