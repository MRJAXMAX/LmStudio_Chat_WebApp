import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

// Types
export type Theme = 'dark' | 'light' | 'auto' | 'high-contrast';
export type Density = 'compact' | 'comfortable' | 'spacious';
export type SidebarPosition = 'left' | 'right' | 'hidden';
export type ConfigPanelMode = 'right' | 'left' | 'bottom' | 'modal';

export interface CustomTheme {
  id: string;
  name: string;
  colors: {
    bg: { primary: string; secondary: string; surface: string };
    accent: { primary: string; secondary: string; warning: string; error: string };
    text: { primary: string; secondary: string; muted: string };
    border: string;
  };
  custom: boolean;
}

export interface Settings {
  theme: Theme;
  customTheme?: CustomTheme;
  accentColors?: {
    primary: string;
    secondary: string;
  };
  density: Density;
  sidebarPosition: SidebarPosition;
  configPanelMode: ConfigPanelMode;
  sidebarWidth: number;
  messageSpacing: number;
  componentPadding: number;
  fontSize: number;
  animations: {
    enabled: boolean;
    duration: 'fast' | 'normal' | 'slow';
    reducedMotion: boolean;
  };
  hoverEffects: {
    enabled: boolean;
    delay: number;
  };
  autoScroll: 'always' | 'smart' | 'never';
  notifications: {
    sound: boolean;
    desktop: boolean;
    badge: boolean;
  };
  accessibility: {
    fontSizeMultiplier: number;
    lineHeight: number;
    letterSpacing: number;
    highContrast: boolean;
    focusIndicators: boolean;
    keyboardHints: boolean;
  };
}

const defaultSettings: Settings = {
  theme: 'dark',
  density: 'comfortable',
  sidebarPosition: 'left',
  configPanelMode: 'right',
  sidebarWidth: 240,
  messageSpacing: 16,
  componentPadding: 16,
  fontSize: 14,
  animations: {
    enabled: true,
    duration: 'normal',
    reducedMotion: false,
  },
  hoverEffects: {
    enabled: true,
    delay: 0,
  },
  autoScroll: 'smart',
  notifications: {
    sound: false,
    desktop: true,
    badge: true,
  },
  accessibility: {
    fontSizeMultiplier: 1,
    lineHeight: 1.5,
    letterSpacing: 0,
    highContrast: false,
    focusIndicators: true,
    keyboardHints: true,
  },
};

interface SettingsContextType {
  settings: Settings;
  updateSettings: (updates: Partial<Settings>) => void;
  resetSettings: () => void;
  exportSettings: () => string;
  importSettings: (json: string) => boolean;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(() => {
    // Load from localStorage
    const saved = localStorage.getItem('app-settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return { ...defaultSettings, ...parsed };
      } catch {
        return defaultSettings;
      }
    }
    return defaultSettings;
  });

  // Save to localStorage on change
  useEffect(() => {
    localStorage.setItem('app-settings', JSON.stringify(settings));
    
    // Apply theme to document
    const root = document.documentElement;
    
    // Remove all theme classes first
    root.classList.remove('dark', 'light', 'high-contrast');
    
    // Apply theme class
    let mediaQuery: MediaQueryList | null = null;
    let handleChange: ((e: MediaQueryListEvent) => void) | null = null;
    
    if (settings.theme === 'auto') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.add(prefersDark ? 'dark' : 'light');
      
      // Listen for system theme changes
      mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      handleChange = (e: MediaQueryListEvent) => {
        root.classList.remove('dark', 'light');
        root.classList.add(e.matches ? 'dark' : 'light');
      };
      mediaQuery.addEventListener('change', handleChange);
    } else {
      root.classList.add(settings.theme);
    }
    
    // Apply custom theme if set
    if (settings.customTheme) {
      const theme = settings.customTheme;
      root.style.setProperty('--color-bg-primary', theme.colors.bg.primary);
      root.style.setProperty('--color-bg-secondary', theme.colors.bg.secondary);
      root.style.setProperty('--color-bg-surface', theme.colors.bg.surface);
      root.style.setProperty('--color-accent-primary', theme.colors.accent.primary);
      root.style.setProperty('--color-accent-secondary', theme.colors.accent.secondary);
      root.style.setProperty('--color-text-primary', theme.colors.text.primary);
      root.style.setProperty('--color-text-secondary', theme.colors.text.secondary);
      root.style.setProperty('--color-text-muted', theme.colors.text.muted);
      root.style.setProperty('--color-border', theme.colors.border);
    } else {
      // Reset to default CSS variables when no custom theme
      root.style.removeProperty('--color-bg-primary');
      root.style.removeProperty('--color-bg-secondary');
      root.style.removeProperty('--color-bg-surface');
      root.style.removeProperty('--color-text-primary');
      root.style.removeProperty('--color-text-secondary');
      root.style.removeProperty('--color-text-muted');
      root.style.removeProperty('--color-border');
      
      // Apply accent colors if set (independent of custom theme)
      // This allows users to change accent colors without creating a full custom theme
      if (settings.accentColors) {
        root.style.setProperty('--color-accent-primary', settings.accentColors.primary);
        root.style.setProperty('--color-accent-secondary', settings.accentColors.secondary);
      } else {
        // Remove inline styles to fall back to CSS defaults
        root.style.removeProperty('--color-accent-primary');
        root.style.removeProperty('--color-accent-secondary');
      }
    }
    
    // Apply density
    root.style.setProperty('--sidebar-width', `${settings.sidebarWidth}px`);
    root.style.setProperty('--message-spacing', `${settings.messageSpacing}px`);
    root.style.setProperty('--component-padding', `${settings.componentPadding}px`);
    root.style.setProperty('--font-size-base', `${settings.fontSize}px`);
    
    // Apply accessibility
    root.style.setProperty('--font-size-multiplier', `${settings.accessibility.fontSizeMultiplier}`);
    root.style.setProperty('--line-height', `${settings.accessibility.lineHeight}`);
    root.style.setProperty('--letter-spacing', `${settings.accessibility.letterSpacing}px`);
    
    // Apply animations
    if (settings.animations.reducedMotion || !settings.animations.enabled) {
      root.classList.add('reduce-motion');
    } else {
      root.classList.remove('reduce-motion');
    }
    
    // Cleanup function for media query listener
    return () => {
      if (mediaQuery && handleChange) {
        mediaQuery.removeEventListener('change', handleChange);
      }
    };
  }, [settings]);

  const updateSettings = useCallback((updates: Partial<Settings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(defaultSettings);
  }, []);

  const exportSettings = useCallback(() => {
    return JSON.stringify(settings, null, 2);
  }, [settings]);

  const importSettings = useCallback((json: string) => {
    try {
      const parsed = JSON.parse(json);
      setSettings({ ...defaultSettings, ...parsed });
      return true;
    } catch {
      return false;
    }
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, resetSettings, exportSettings, importSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within SettingsProvider');
  }
  return context;
}

