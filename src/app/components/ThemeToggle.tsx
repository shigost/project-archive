import { motion } from 'motion/react';
import { Sun, Moon } from 'lucide-react';

interface ThemeToggleProps {
  theme: 'dark' | 'light';
  onToggle: () => void;
}

export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  return (
    <motion.button
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1 }}
      onClick={onToggle}
      className={`fixed top-4 right-4 sm:top-8 sm:right-8 z-50 h-10 w-20 rounded-full backdrop-blur-sm border transition-all duration-300 flex items-center ${
        theme === 'dark'
          ? 'bg-[#1a3329]/80 border-[#6B8E7F]/50 hover:bg-[#1a3329]/90 hover:border-[#6B8E7F]/70'
          : 'bg-white/80 border-[#5A7A6D]/50 hover:bg-white/90 hover:border-[#5A7A6D]/70'
      }`}
      aria-label="Toggle theme"
    >
      {/* Switch thumb with icon */}
      <motion.div
        initial={false}
        animate={{ x: theme === 'dark' ? 4 : 44 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className={`w-8 h-8 rounded-full flex items-center justify-center shadow-lg ${
          theme === 'dark' ? 'bg-[#6B8E7F]' : 'bg-[#5A7A6D]'
        }`}
      >
        {theme === 'dark' ? (
          <Moon className="w-4 h-4 text-white" />
        ) : (
          <Sun className="w-4 h-4 text-white" />
        )}
      </motion.div>
    </motion.button>
  );
}