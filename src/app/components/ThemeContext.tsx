import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { createClient } from '../utils/supabase/client';
import { projectId } from '../utils/supabase/info';

const SERVER_URL = `https://${projectId}.supabase.co/functions/v1/make-server-a70b9b9a`;

export type ThemeMode = 'light' | 'dark';

export interface Theme {
  id: string;
  name: string;
  description: string;
  colors: {
    primary: string;           // Main brand color
    primaryLight: string;       // Lighter variant for hover states
    primaryDark: string;        // Darker variant
    primaryMuted: string;       // Muted/translucent variant
    primaryForeground: string;  // Text color on top of primary
    accent: string;            // Accent color (buttons, highlights)
    accentLight: string;       // Lighter accent
    text: string;              // Main text color
    textMuted: string;         // Secondary text
    background: string;        // Background color
    backgroundSecondary: string; // Secondary background (cards, etc.)
    border: string;            // Border color
    ring: string;              // Focus ring color
  };
}

export const themes: Theme[] = [
  {
    id: 'sage',
    name: 'Classic',
    description: 'The original aesthetic. Deep navy with signature sage accents.',
    colors: {
      primary: '#6B8E7F',          // Signature Sage (Brighter to pop on Navy)
      primaryLight: '#8BAAA0',     // Lighter Sage
      primaryDark: '#4A6A5D',      // Darker Sage
      primaryMuted: 'rgba(107, 142, 127, 0.2)',
      primaryForeground: '#0F172A', // Dark Navy on Sage
      accent: '#D4A574',           // Warm Sand/Gold
      accentLight: '#E6B77E',
      text: '#F8FAFC',             // Slate-50
      textMuted: '#94A3B8',        // Slate-400
      background: '#0F172A',       // Slate-900 (Dark Navy)
      backgroundSecondary: '#1E293B', // Slate-800
      border: 'rgba(107, 142, 127, 0.3)',
      ring: 'rgba(107, 142, 127, 0.5)',
    },
  },
  {
    id: 'verdant',
    name: 'Verdant',
    description: 'Deep forest greens and lush overgrowth.',
    colors: {
      primary: '#2E8B57',          // SeaGreen
      primaryLight: '#3CB371',
      primaryDark: '#1E5938',
      primaryMuted: 'rgba(46, 139, 87, 0.2)',
      primaryForeground: '#F0FDF4', // Mint White on SeaGreen
      accent: '#90EE90',           // LightGreen
      accentLight: '#98FB98',
      text: '#F0FDF4',             // Mint White
      textMuted: '#86EFAC',        // Green-300
      background: '#022C22',       // Green-950
      backgroundSecondary: '#064E3B', // Green-900
      border: 'rgba(46, 139, 87, 0.3)',
      ring: 'rgba(46, 139, 87, 0.5)',
    },
  },
  {
    id: 'tidal',
    name: 'Tidal',
    description: 'Bioluminescent waves and deep ocean currents.',
    colors: {
      primary: '#06B6D4',          // Cyan-500
      primaryLight: '#22D3EE',     // Cyan-400
      primaryDark: '#0E7490',      // Cyan-700
      primaryMuted: 'rgba(6, 182, 212, 0.2)',
      primaryForeground: '#083344', // Cyan-950 on Cyan-500
      accent: '#3B82F6',           // Blue-500
      accentLight: '#60A5FA',
      text: '#ECFEFF',             // Cyan-50
      textMuted: '#A5F3FC',        // Cyan-200
      background: '#083344',       // Cyan-950
      backgroundSecondary: '#164E63', // Cyan-900
      border: 'rgba(6, 182, 212, 0.3)',
      ring: 'rgba(6, 182, 212, 0.5)',
    },
  },
  {
    id: 'ember',
    name: 'Ember',
    description: 'Sun-baked earth and glowing coals.',
    colors: {
      primary: '#EA580C',          // Orange-600 (Clay)
      primaryLight: '#F97316',     // Orange-500
      primaryDark: '#9A3412',      // Orange-800
      primaryMuted: 'rgba(234, 88, 12, 0.2)',
      primaryForeground: '#FFF7ED', // Orange-50 on Orange-600
      accent: '#D97706',           // Amber-600
      accentLight: '#F59E0B',
      text: '#FFF7ED',             // Orange-50
      textMuted: '#FDBA74',        // Orange-300
      background: '#2A1B15',       // Deep Earth Brown
      backgroundSecondary: '#431407', // Brown-950
      border: 'rgba(234, 88, 12, 0.3)',
      ring: 'rgba(234, 88, 12, 0.5)',
    },
  },
  {
    id: 'chrome',
    name: 'Galactic',
    description: 'Deep space blues with holographic chrome accents.',
    colors: {
      primary: '#C084FC',          // Purple-400 (Nebula)
      primaryLight: '#E879F9',     // Fuchsia-400
      primaryDark: '#9333EA',      // Purple-600
      primaryMuted: 'rgba(192, 132, 252, 0.2)',
      primaryForeground: '#1E1B4B', // Indigo-950 on Purple-400
      accent: '#38BDF8',           // Sky-400 (Chrome/Stars)
      accentLight: '#7DD3FC',
      text: '#F8FAFC',             // Slate-50
      textMuted: '#94A3B8',        // Slate-400
      background: '#020617',       // Slate-950 (Deep Space)
      backgroundSecondary: '#0F172A', // Slate-900
      border: 'rgba(192, 132, 252, 0.3)',
      ring: 'rgba(56, 189, 248, 0.5)',
    },
  },
  {
    id: 'bloom',
    name: 'Bloom',
    description: 'Vibrant pinks and unapologetically feminine energy.',
    colors: {
      primary: '#FF66D9',          // Cool Pastel Pink (Matches Neon, no salmon)
      primaryLight: '#FF99E6',     // Lighter Cool Pink
      primaryDark: '#FF00CC',      // Neon Hot Pink (Vibrant)
      primaryMuted: 'rgba(255, 102, 217, 0.2)',
      primaryForeground: '#2A0518', // Deep Cool Plum on Pastel Pink
      accent: '#FF00CC',           // Neon Hot Pink
      accentLight: '#FF66E6',      // Lighter Neon
      text: '#FFE6F9',             // Very Pale Cool Pink
      textMuted: '#FFB3E6',        // Muted Cool Pink
      background: '#2A0518',       // Deep Cool Plum (Less Red)
      backgroundSecondary: '#450828', // Lighter Cool Plum
      border: 'rgba(255, 102, 217, 0.3)',
      ring: 'rgba(255, 102, 217, 0.5)',
    },
  },
];

interface ThemeContextType {
  currentTheme: Theme;
  mode: ThemeMode;
  setTheme: (themeId: string) => void;
  setMode: (mode: ThemeMode) => void;
  themes: Theme[];
  accessibility: AccessibilitySettings;
  setAccessibility: (settings: Partial<AccessibilitySettings>) => void;
}

export interface AccessibilitySettings {
  reducedMotion: boolean;
  highContrast: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [currentTheme, setCurrentThemeState] = useState<Theme>(themes[0]); // Default to Solar Punk
  const [mode, setModeState] = useState<ThemeMode>('dark');
  const [accessibility, setAccessibilityState] = useState<AccessibilitySettings>({
    reducedMotion: false,
    highContrast: false,
  });

  const supabase = createClient();

  // Load preferences from backend on mount
  useEffect(() => {
    const fetchPreferences = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      try {
        const response = await fetch(`${SERVER_URL}/profile`, {
          headers: {
            Authorization: `Bearer ${session.access_token}`
          }
        });

        if (response.ok) {
          const { profile } = await response.json();
          if (profile?.preferences) {
            // Restore Theme
            if (profile.preferences.theme) {
              const savedTheme = themes.find(t => t.id === profile.preferences.theme);
              if (savedTheme) setCurrentThemeState(savedTheme);
            }
            // Restore Mode
            if (profile.preferences.mode) {
              setModeState(profile.preferences.mode as ThemeMode);
            }
          }
        } else {
          console.warn('Failed to load theme preferences, using defaults');
        }
      } catch (error) {
        // Silently fail on network error to avoid alerting user, just use defaults
        console.warn('Failed to connect to profile service:', error);
      }
    };

    fetchPreferences();
  }, []);

  const persistPreferences = async (newThemeId?: string, newMode?: string) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    try {
      await fetch(`${SERVER_URL}/profile`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          preferences: {
            theme: newThemeId || currentTheme.id,
            mode: newMode || mode
          }
        })
      });
    } catch (error) {
      console.error('Failed to save theme preferences:', error);
    }
  };

  const setTheme = (themeId: string) => {
    const theme = themes.find(t => t.id === themeId);
    if (theme) {
      setCurrentThemeState(theme);
      persistPreferences(themeId, undefined);
    }
  };

  const setMode = (newMode: ThemeMode) => {
    setModeState(newMode);
    persistPreferences(undefined, newMode);
  };

  const setAccessibility = (settings: Partial<AccessibilitySettings>) => {
    setAccessibilityState(prev => ({ ...prev, ...settings }));
  };

  // Get the theme with mode-adjusted colors
  const themedColors = mode === 'light' 
    ? (() => {
        // Create theme-specific light mode overrides
        // We need darker primaries for contrast on light backgrounds
        const lightOverrides: Record<string, Partial<Theme['colors']>> = {
          sage: { 
            background: '#F0F4F8',          // Light Grey-Blue
            backgroundSecondary: '#E2E8F0', // Slate-200
            text: '#1A2C25',                // Dark Sage/Green (Almost Black)
            textMuted: '#4A6A5D',           // Dark Sage
            primary: '#5da08b',             // Lighter Sage for Buttons (was too dark)
            primaryLight: '#4A6A5D',        
            primaryDark: '#2F5C4F',         // Keep dark for text contrast if needed
            primaryForeground: '#1A2C25',   // Dark Sage on Lighter Sage (4.7:1)
            accent: '#B45309',              // Darker Gold/Amber
            border: '#CBD5E1',
          },           
          verdant: { 
            background: '#F0FDF4',          // Mint Cream
            backgroundSecondary: '#DCFCE7', 
            text: '#052e16',                // Darkest Green
            textMuted: '#15803d',           // Green-700
            primary: '#16a34a',             // Green-600 (Lighter button)
            primaryLight: '#166534',
            primaryDark: '#15803d',
            primaryForeground: '#052e16',   // Darkest Green on Green-600 (5.3:1)
            accent: '#16a34a',              // Green-600
            border: '#86EFAC',
          },
          tidal: { 
            background: '#ECFEFF',          // Cyan-50
            backgroundSecondary: '#CFFAFE', 
            text: '#083344',                // Cyan-950
            textMuted: '#0e7490',           // Cyan-700
            primary: '#06b6d4',             // Cyan-500 (Lighter button)
            primaryLight: '#0e7490',
            primaryDark: '#0891b2',
            primaryForeground: '#083344',   // Cyan-950 on Cyan-500
            accent: '#0284c7',              // Sky-600
            border: '#A5F3FC',
          },
          ember: {
            background: '#FFF7ED',          // Orange-50
            backgroundSecondary: '#FFEDD5', // Orange-100
            text: '#431407',                // Brown-950
            textMuted: '#9a3412',           // Orange-800
            primary: '#ea580c',             // Orange-600 (Lighter button)
            primaryLight: '#9a3412',
            primaryDark: '#c2410c',
            primaryForeground: '#431407',   // Brown-950 on Orange-600 (7:1)
            accent: '#d97706',              // Amber-600
            border: '#FED7AA',
          },
          chrome: { 
            background: '#F5F3FF',          // Violet-50
            backgroundSecondary: '#EDE9FE', // Violet-100
            text: '#1E1B4B',                // Indigo-950
            textMuted: '#5B21B6',           // Violet-800
            primary: '#8b5cf6',             // Violet-500 (Lighter button)
            primaryLight: '#6D28D9',
            primaryDark: '#7C3AED',
            primaryForeground: '#1E1B4B',   // Indigo-950 on Violet-500 (6:1)
            accent: '#0284C7',              // Sky-600
            border: '#DDD6FE',
          },
          bloom: {
            background: '#FFF0F7',          // Pale Cool Pink
            backgroundSecondary: '#FFE5F2', // Pink-100 equivalent
            text: '#831843',                // Pink-900
            textMuted: '#BE185D',           // Pink-700
            primary: '#FF66D9',             // Cool Pastel Pink
            primaryLight: '#FF99E6',        
            primaryDark: '#FF00CC',         // Neon Hot Pink
            primaryForeground: '#2A0518',   // Deep Cool Plum on Pastel Pink
            accent: '#FF00CC',              // Neon Hot Pink
            border: '#FFB3E6',              // Pink-200 equivalent
          }
        };
        
        const overrides = lightOverrides[currentTheme.id] || lightOverrides.sage;
        
        return {
          ...currentTheme,
          colors: {
            ...currentTheme.colors,
            ...overrides,
            // Ensure border is consistent if not overridden
            border: overrides.border || `${currentTheme.colors.primary}4d`,
          }
        };
      })()
    : currentTheme;

  // Apply CSS variables to root
  useEffect(() => {
    const root = document.documentElement;
    const colors = themedColors.colors;

    root.style.setProperty('--theme-primary', colors.primary);
    root.style.setProperty('--theme-primary-light', colors.primaryLight);
    root.style.setProperty('--theme-primary-dark', colors.primaryDark);
    root.style.setProperty('--theme-primary-muted', colors.primaryMuted);
    root.style.setProperty('--theme-primary-foreground', colors.primaryForeground);
    root.style.setProperty('--theme-accent', colors.accent);
    root.style.setProperty('--theme-accent-light', colors.accentLight);
    root.style.setProperty('--theme-text', colors.text);
    root.style.setProperty('--theme-text-muted', colors.textMuted);
    root.style.setProperty('--theme-background', colors.background);
    root.style.setProperty('--theme-background-secondary', colors.backgroundSecondary);
    root.style.setProperty('--theme-border', colors.border);
    root.style.setProperty('--theme-ring', colors.ring);
  }, [themedColors]);

  return (
    <ThemeContext.Provider value={{ currentTheme: themedColors, mode, setTheme, setMode, themes, accessibility, setAccessibility }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}