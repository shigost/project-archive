import { useState } from 'react';
import { Settings, Monitor, Smartphone, Tablet, Grid3x3, Eye, EyeOff, Sun, Moon } from 'lucide-react';
import { useTheme } from './ThemeContext';

interface DevToolsProps {
  onViewportChange?: (width: number) => void;
}

export function DevTools({ onViewportChange }: DevToolsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [showBounds, setShowBounds] = useState(false);
  const { currentTheme, setTheme, mode, setMode, themes } = useTheme();
  
  const viewportPresets = [
    { name: 'Mobile S', width: 320, icon: Smartphone },
    { name: 'Mobile M', width: 375, icon: Smartphone },
    { name: 'Mobile L', width: 425, icon: Smartphone },
    { name: 'Tablet', width: 768, icon: Tablet },
    { name: 'Laptop', width: 1024, icon: Monitor },
    { name: 'Desktop', width: 1440, icon: Monitor },
  ];

  const handleViewportChange = (width: number) => {
    if (onViewportChange) {
      onViewportChange(width);
    }
  };

  return (
    <>
      {/* Dev Tools Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 right-4 z-[200] p-3 rounded-full shadow-lg transition-all hover:scale-110"
        style={{ 
          backgroundColor: currentTheme.colors.primary,
          opacity: isOpen ? 1 : 0.7
        }}
        title="Dev Tools"
      >
        <Settings className="w-5 h-5 text-white" />
      </button>

      {/* Dev Tools Panel */}
      {isOpen && (
        <div 
          className="fixed top-20 right-4 z-[200] w-80 rounded-xl shadow-2xl p-4 space-y-4"
          style={{ 
            backgroundColor: currentTheme.colors.background,
            border: `1px solid ${currentTheme.colors.primary}40`
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold" style={{ color: currentTheme.colors.text }}>
              Dev Tools
            </h3>
            <button
              onClick={() => setIsOpen(false)}
              className="text-sm"
              style={{ color: currentTheme.colors.textMuted }}
            >
              Close
            </button>
          </div>

          {/* Theme Selector */}
          <div>
            <label className="text-sm font-medium block mb-2" style={{ color: currentTheme.colors.text }}>
              Color Theme
            </label>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(themes).map(([key, theme]) => (
                <button
                  key={key}
                  onClick={() => setTheme(key as any)}
                  className="px-3 py-2 rounded-lg text-xs font-medium transition-all"
                  style={{
                    backgroundColor: currentTheme.name === theme.name 
                      ? currentTheme.colors.primary 
                      : `${currentTheme.colors.primary}20`,
                    color: currentTheme.name === theme.name 
                      ? 'white' 
                      : currentTheme.colors.text,
                  }}
                >
                  {theme.name}
                </button>
              ))}
            </div>
          </div>

          {/* Dark/Light Mode */}
          <div>
            <label className="text-sm font-medium block mb-2" style={{ color: currentTheme.colors.text }}>
              Mode
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => setMode('light')}
                className="flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-2"
                style={{
                  backgroundColor: mode === 'light' 
                    ? currentTheme.colors.primary 
                    : `${currentTheme.colors.primary}20`,
                  color: mode === 'light' 
                    ? 'white' 
                    : currentTheme.colors.text,
                }}
              >
                <Sun className="w-4 h-4" />
                Light
              </button>
              <button
                onClick={() => setMode('dark')}
                className="flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-2"
                style={{
                  backgroundColor: mode === 'dark' 
                    ? currentTheme.colors.primary 
                    : `${currentTheme.colors.primary}20`,
                  color: mode === 'dark' 
                    ? 'white' 
                    : currentTheme.colors.text,
                }}
              >
                <Moon className="w-4 h-4" />
                Dark
              </button>
            </div>
          </div>

          {/* Viewport Presets */}
          <div>
            <label className="text-sm font-medium block mb-2" style={{ color: currentTheme.colors.text }}>
              Viewport Preview
            </label>
            <div className="grid grid-cols-2 gap-2">
              {viewportPresets.map((preset) => {
                const Icon = preset.icon;
                return (
                  <button
                    key={preset.name}
                    onClick={() => handleViewportChange(preset.width)}
                    className="px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center gap-2"
                    style={{
                      backgroundColor: `${currentTheme.colors.primary}20`,
                      color: currentTheme.colors.text,
                    }}
                  >
                    <Icon className="w-4 h-4" />
                    {preset.name}
                  </button>
                );
              })}
            </div>
            <p className="text-xs mt-2" style={{ color: currentTheme.colors.textMuted }}>
              Note: Use browser DevTools responsive mode for actual viewport testing
            </p>
          </div>

          {/* Visual Aids */}
          <div>
            <label className="text-sm font-medium block mb-2" style={{ color: currentTheme.colors.text }}>
              Visual Aids
            </label>
            <div className="space-y-2">
              <button
                onClick={() => setShowGrid(!showGrid)}
                className="w-full px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center justify-between"
                style={{
                  backgroundColor: showGrid 
                    ? currentTheme.colors.primary 
                    : `${currentTheme.colors.primary}20`,
                  color: showGrid 
                    ? 'white' 
                    : currentTheme.colors.text,
                }}
              >
                <span className="flex items-center gap-2">
                  <Grid3x3 className="w-4 h-4" />
                  Grid Overlay
                </span>
                {showGrid ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
              
              <button
                onClick={() => setShowBounds(!showBounds)}
                className="w-full px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center justify-between"
                style={{
                  backgroundColor: showBounds 
                    ? currentTheme.colors.primary 
                    : `${currentTheme.colors.primary}20`,
                  color: showBounds 
                    ? 'white' 
                    : currentTheme.colors.text,
                }}
              >
                <span className="flex items-center gap-2">
                  Element Bounds
                </span>
                {showBounds ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Quick Actions */}
          <div>
            <label className="text-sm font-medium block mb-2" style={{ color: currentTheme.colors.text }}>
              Quick Actions
            </label>
            <div className="space-y-2">
              <button
                onClick={() => {
                  localStorage.clear();
                  window.location.reload();
                }}
                className="w-full px-3 py-2 rounded-lg text-xs font-medium transition-all"
                style={{
                  backgroundColor: `${currentTheme.colors.primary}20`,
                  color: currentTheme.colors.text,
                }}
              >
                Clear Storage & Reload
              </button>
              
              <button
                onClick={() => {
                  console.log('Theme:', currentTheme);
                  console.log('Mode:', mode);
                  console.log('Viewport:', {
                    width: window.innerWidth,
                    height: window.innerHeight,
                  });
                }}
                className="w-full px-3 py-2 rounded-lg text-xs font-medium transition-all"
                style={{
                  backgroundColor: `${currentTheme.colors.primary}20`,
                  color: currentTheme.colors.text,
                }}
              >
                Log Current State
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Grid Overlay */}
      {showGrid && (
        <div 
          className="fixed inset-0 pointer-events-none z-[150]"
          style={{
            backgroundImage: `
              linear-gradient(${currentTheme.colors.primary}40 1px, transparent 1px),
              linear-gradient(90deg, ${currentTheme.colors.primary}40 1px, transparent 1px)
            `,
            backgroundSize: '20px 20px',
          }}
        />
      )}

      {/* Element Bounds */}
      {showBounds && (
        <style>
          {`
            * {
              outline: 1px solid ${currentTheme.colors.primary}40 !important;
            }
          `}
        </style>
      )}
    </>
  );
}
