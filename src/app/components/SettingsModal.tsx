import { X, Moon, Sun, Monitor, Eye, Zap, Type } from 'lucide-react';
import { useTheme, themes } from './ThemeContext';
import { Button } from './ui/button';
import { motion, AnimatePresence } from 'motion/react';
import { Label } from './ui/label';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { currentTheme, mode, setMode, setTheme, themes, accessibility, setAccessibility } = useTheme();
  const theme = currentTheme.colors;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm" 
        onClick={onClose}
      />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="relative w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
        style={{ backgroundColor: theme.background, borderColor: theme.border, borderWidth: 1 }}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b flex items-center justify-between sticky top-0 z-10 backdrop-blur-md"
             style={{ borderColor: theme.border, backgroundColor: `${theme.background}DD` }}>
          <h2 className="text-lg font-semibold" style={{ color: theme.text }}>Appearance & Settings</h2>
          <Button variant="ghost" size="icon" onClick={onClose} style={{ color: theme.textMuted }}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="p-6 space-y-8">
          
          {/* Theme Mode */}
          <section>
            <h3 className="text-sm font-medium mb-3 uppercase tracking-wider opacity-70" style={{ color: theme.textMuted }}>
              Color Mode
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setMode('light')}
                className={`flex items-center justify-center gap-3 p-3 rounded-xl border transition-all ${mode === 'light' ? 'ring-2' : 'opacity-70 hover:opacity-100'}`}
                style={{ 
                  backgroundColor: mode === 'light' ? `${theme.primary}10` : 'transparent',
                  borderColor: mode === 'light' ? theme.primary : theme.border,
                  color: theme.text 
                }}
              >
                <Sun className="w-5 h-5" />
                <span className="font-medium">Light</span>
              </button>
              
              <button
                onClick={() => setMode('dark')}
                className={`flex items-center justify-center gap-3 p-3 rounded-xl border transition-all ${mode === 'dark' ? 'ring-2' : 'opacity-70 hover:opacity-100'}`}
                style={{ 
                  backgroundColor: mode === 'dark' ? `${theme.primary}10` : 'transparent',
                  borderColor: mode === 'dark' ? theme.primary : theme.border,
                  color: theme.text 
                }}
              >
                <Moon className="w-5 h-5" />
                <span className="font-medium">Dark</span>
              </button>
            </div>
          </section>

          {/* Color Schemes */}
          <section>
            <h3 className="text-sm font-medium mb-3 uppercase tracking-wider opacity-70" style={{ color: theme.textMuted }}>
              Color Theme
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {themes.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.id)}
                  className={`relative p-3 rounded-xl border text-left transition-all ${currentTheme.id === t.id ? 'ring-2 ring-offset-2' : 'hover:border-opacity-100'}`}
                  style={{ 
                    borderColor: currentTheme.id === t.id ? t.colors.primary : theme.border,
                    backgroundColor: `${t.colors.primary}10`,
                    ringColor: t.colors.primary,
                    // @ts-ignore
                    '--tw-ring-color': t.colors.primary
                  }}
                >
                  <div className="w-full h-8 rounded-lg mb-2 shadow-sm" style={{ background: `linear-gradient(135deg, ${t.colors.primary}, ${t.colors.accent})` }} />
                  <p className="text-sm font-medium" style={{ color: theme.text }}>{t.name}</p>
                </button>
              ))}
            </div>
          </section>

          {/* Accessibility */}
          <section>
            <h3 className="text-sm font-medium mb-3 uppercase tracking-wider opacity-70" style={{ color: theme.textMuted }}>
              Accessibility
            </h3>
            <div className="space-y-3">
              
              {/* Reduced Motion */}
              <div className="flex items-center justify-between p-3 rounded-xl border" style={{ borderColor: theme.border }}>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg" style={{ backgroundColor: `${theme.primary}10`, color: theme.primary }}>
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-medium" style={{ color: theme.text }}>Reduced Motion</p>
                    <p className="text-xs" style={{ color: theme.textMuted }}>Disable complex animations</p>
                  </div>
                </div>
                <div 
                  onClick={() => setAccessibility({ reducedMotion: !accessibility.reducedMotion })}
                  className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${accessibility.reducedMotion ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-700'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-all ${accessibility.reducedMotion ? 'left-7' : 'left-1'}`} />
                </div>
              </div>

              {/* High Contrast */}
              <div className="flex items-center justify-between p-3 rounded-xl border" style={{ borderColor: theme.border }}>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg" style={{ backgroundColor: `${theme.primary}10`, color: theme.primary }}>
                    <Eye className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-medium" style={{ color: theme.text }}>High Contrast</p>
                    <p className="text-xs" style={{ color: theme.textMuted }}>Increase visual distinction</p>
                  </div>
                </div>
                <div 
                  onClick={() => setAccessibility({ highContrast: !accessibility.highContrast })}
                  className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${accessibility.highContrast ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-700'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-all ${accessibility.highContrast ? 'left-7' : 'left-1'}`} />
                </div>
              </div>

            </div>
          </section>

        </div>
      </motion.div>
    </div>
  );
}