import { Palette, Sun, Moon } from 'lucide-react';
import { useTheme } from './ThemeContext';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

export function ThemeSwitcher() {
  const { currentTheme, setTheme, themes, mode, setMode } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="backdrop-blur-sm rounded-lg px-4 h-10 ring-1 gap-2"
          style={{ 
            backgroundColor: mode === 'light' ? 'rgba(255, 255, 255, 0.9)' : 'rgba(15, 23, 42, 0.8)',
            borderColor: currentTheme.colors.primaryMuted,
            color: mode === 'light' ? currentTheme.colors.primary : currentTheme.colors.textMuted 
          }}
        >
          <Palette className="w-4 h-4" />
          <span className="hidden sm:inline">{currentTheme.name}</span>
          <span className="sm:hidden">Theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent 
        align="end" 
        className="w-72 backdrop-blur-lg"
        style={{ 
          backgroundColor: mode === 'light' ? 'rgba(255, 255, 255, 0.98)' : 'rgba(15, 23, 42, 0.95)',
          borderColor: mode === 'light' ? 'rgba(0, 0, 0, 0.1)' : 'rgba(148, 163, 184, 0.3)'
        }}
      >
        <DropdownMenuLabel style={{ color: mode === 'light' ? '#1e293b' : '#E8F1ED' }} className="text-sm">
          Brand Customization
        </DropdownMenuLabel>
        <DropdownMenuSeparator style={{ backgroundColor: mode === 'light' ? 'rgba(0, 0, 0, 0.1)' : 'rgba(148, 163, 184, 0.3)' }} />
        
        {/* Light/Dark Mode Toggle */}
        <div className="p-2 mb-2">
          <div className="flex items-center gap-2 p-2 rounded-md" style={{ 
            backgroundColor: mode === 'light' ? 'rgba(0, 0, 0, 0.03)' : 'rgba(51, 65, 85, 0.3)' 
          }}>
            <span className="text-xs flex-1" style={{ color: mode === 'light' ? '#64748b' : '#8BAAA0' }}>Interface Mode</span>
            <div className="flex gap-1 rounded p-1" style={{ 
              backgroundColor: mode === 'light' ? 'rgba(0, 0, 0, 0.05)' : 'rgba(15, 23, 42, 0.5)' 
            }}>
              <button
                onClick={() => setMode('light')}
                className={`px-3 py-1.5 rounded text-xs flex items-center gap-1.5 transition-all ${
                  mode === 'light'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'hover:opacity-80'
                }`}
                style={mode === 'light' ? {} : { color: mode === 'light' ? '#64748b' : '#8BAAA0' }}
              >
                <Sun className="w-3 h-3" />
                Light
              </button>
              <button
                onClick={() => setMode('dark')}
                className={`px-3 py-1.5 rounded text-xs flex items-center gap-1.5 transition-all ${
                  mode === 'dark'
                    ? 'text-white shadow-sm'
                    : 'hover:opacity-80'
                }`}
                style={mode === 'dark' ? { backgroundColor: currentTheme.colors.primary } : { color: mode === 'light' ? '#64748b' : '#8BAAA0' }}
              >
                <Moon className="w-3 h-3" />
                Dark
              </button>
            </div>
          </div>
        </div>

        <DropdownMenuSeparator style={{ backgroundColor: mode === 'light' ? 'rgba(0, 0, 0, 0.1)' : 'rgba(148, 163, 184, 0.3)' }} />
        <div className="p-2 space-y-1">
          {themes.map((theme) => (
            <DropdownMenuItem
              key={theme.id}
              onClick={() => setTheme(theme.id)}
              className="cursor-pointer rounded-md transition-colors"
              style={currentTheme.id === theme.id ? {
                background: mode === 'light' 
                  ? `linear-gradient(to right, ${currentTheme.colors.primaryMuted}, rgba(0, 0, 0, 0.02))` 
                  : `linear-gradient(to right, ${currentTheme.colors.primaryMuted}, transparent)`,
                borderLeft: `2px solid ${currentTheme.colors.primary}`
              } : { 
                background: mode === 'light' ? 'transparent' : undefined
              }}
            >
              <div className="flex items-center gap-3 w-full py-1">
                {/* Color swatches */}
                <div className="flex gap-1">
                  <div
                    className="w-6 h-6 rounded border shadow-sm"
                    style={{ 
                      backgroundColor: theme.colors.primary,
                      borderColor: mode === 'light' ? 'rgba(0, 0, 0, 0.1)' : 'rgba(255, 255, 255, 0.1)'
                    }}
                  />
                  <div
                    className="w-6 h-6 rounded border shadow-sm"
                    style={{ 
                      backgroundColor: theme.colors.accent,
                      borderColor: mode === 'light' ? 'rgba(0, 0, 0, 0.1)' : 'rgba(255, 255, 255, 0.1)'
                    }}
                  />
                </div>
                {/* Theme info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate" style={{ color: mode === 'light' ? '#1e293b' : '#E8F1ED' }}>
                    {theme.name}
                  </p>
                  <p className="text-xs truncate" style={{ color: mode === 'light' ? '#64748b' : '#8BAAA0' }}>
                    {theme.description}
                  </p>
                </div>
                {/* Active indicator */}
                {currentTheme.id === theme.id && (
                  <div 
                    className="w-2 h-2 rounded-full shadow-lg" 
                    style={{ backgroundColor: currentTheme.colors.primary }}
                  />
                )}
              </div>
            </DropdownMenuItem>
          ))}
        </div>
        <DropdownMenuSeparator style={{ backgroundColor: mode === 'light' ? 'rgba(0, 0, 0, 0.1)' : 'rgba(148, 163, 184, 0.3)' }} className="my-2" />
        <div className="p-3 text-xs leading-relaxed space-y-2" style={{ color: mode === 'light' ? '#64748b' : '#8BAAA0' }}>
          <p>
            <span style={{ color: mode === 'light' ? '#1e293b' : '#E8F1ED', fontWeight: 500 }}>💡 Personalize:</span>
          </p>
          <p>
            Choose the aesthetic that suits your reading experience. Your preferences are saved to your profile.
          </p>
          <p className="pt-1 border-t text-[10px]" style={{ 
            opacity: 0.7,
            borderColor: mode === 'light' ? 'rgba(0, 0, 0, 0.1)' : 'rgba(148, 163, 184, 0.3)'
          }}>
            All themes are optimized for long-term readability and archival preservation.
          </p>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}