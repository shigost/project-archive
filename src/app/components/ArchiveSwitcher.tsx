import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, X, ArrowRight, Loader2, Archive as ArchiveIcon, Users, Clock, Shield } from 'lucide-react';
import { useTheme } from './ThemeContext';
import { Button } from './ui/button';
import { getArchives } from '../utils/api';

interface Archive {
  id: string;
  name: string;
  description: string;
  members: string[];
  role?: 'archivist' | 'member';
  createdAt: string;
}

interface ArchiveSwitcherProps {
  currentArchiveId: string;
  onSwitch: (archiveId: string) => void;
  onCreate: () => void;
  onJoin: () => void;
  onClose: () => void;
}

export function ArchiveSwitcher({ currentArchiveId, onSwitch, onCreate, onJoin, onClose }: ArchiveSwitcherProps) {
  const { currentTheme, mode } = useTheme();
  const theme = currentTheme.colors;
  const [archives, setArchives] = useState<Archive[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadArchives();
  }, []);

  const loadArchives = async () => {
    try {
      setLoading(true);
      const data = await getArchives();
      setArchives(data.archives || []);
    } catch (error) {
      console.error('Error loading archives:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 backdrop-blur-md"
      style={{ backgroundColor: mode === 'dark' ? 'rgba(0,0,0,0.8)' : 'rgba(255,255,255,0.8)' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        className="w-full max-w-4xl max-h-[85vh] overflow-hidden rounded-3xl flex flex-col shadow-2xl border"
        style={{ 
          backgroundColor: theme.background,
          borderColor: theme.border,
          boxShadow: `0 25px 50px -12px ${theme.primary}20`
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b flex items-center justify-between" style={{ borderColor: theme.border }}>
          <div>
            <h2 className="text-2xl font-semibold" style={{ color: theme.text }}>Your Archives</h2>
            <p className="text-sm" style={{ color: theme.textMuted }}>Select an archive to view or create a new one</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            style={{ color: theme.textMuted }}
          >
            <X className="w-6 h-6" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64">
              <Loader2 className="w-8 h-8 animate-spin mb-3" style={{ color: theme.primary }} />
              <p style={{ color: theme.textMuted }}>Loading archives...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Create New Card */}
              <motion.button
                whileHover={{ scale: 1.02, backgroundColor: `${theme.primary}10` }}
                whileTap={{ scale: 0.98 }}
                onClick={onCreate}
                className="flex flex-col items-center justify-center p-8 rounded-2xl border-2 border-dashed transition-colors h-full min-h-[200px]"
                style={{ borderColor: theme.border }}
              >
                <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: `${theme.primary}20` }}>
                  <Plus className="w-8 h-8" style={{ color: theme.primary }} />
                </div>
                <h3 className="text-lg font-medium mb-1" style={{ color: theme.text }}>Create Archive</h3>
                <p className="text-sm text-center" style={{ color: theme.textMuted }}>Start a new collection</p>
              </motion.button>

              {/* Join Archive Card */}
              <motion.button
                whileHover={{ scale: 1.02, backgroundColor: `${theme.accent}10` }}
                whileTap={{ scale: 0.98 }}
                onClick={onJoin}
                className="flex flex-col items-center justify-center p-8 rounded-2xl border-2 border-dashed transition-colors h-full min-h-[200px]"
                style={{ borderColor: theme.accent }}
              >
                <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: `${theme.accent}20` }}>
                  <Users className="w-8 h-8" style={{ color: theme.accent }} />
                </div>
                <h3 className="text-lg font-medium mb-1" style={{ color: theme.text }}>Join Archive</h3>
                <p className="text-sm text-center" style={{ color: theme.textMuted }}>Enter an invite code</p>
              </motion.button>

              {/* Archive Cards */}
              {archives.map((archive) => (
                <motion.button
                  key={archive.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onSwitch(archive.id)}
                  className="relative flex flex-col p-6 rounded-2xl border transition-all text-left h-full min-h-[200px]"
                  style={{ 
                    borderColor: currentArchiveId === archive.id ? theme.primary : theme.border,
                    backgroundColor: currentArchiveId === archive.id ? `${theme.primary}10` : `${theme.primary}05`,
                    borderWidth: currentArchiveId === archive.id ? '2px' : '1px'
                  }}
                >
                  {currentArchiveId === archive.id && (
                    <div className="absolute top-4 right-4 px-2 py-1 rounded text-xs font-medium" style={{ backgroundColor: theme.primary, color: 'white' }}>
                      Active
                    </div>
                  )}
                  
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4" style={{ backgroundColor: theme.primary }}>
                    <ArchiveIcon className="w-6 h-6 text-white" />
                  </div>

                  <h3 className="text-lg font-bold mb-2 line-clamp-1" style={{ color: theme.text }}>
                    {archive.name}
                  </h3>
                  
                  <p className="text-sm line-clamp-2 mb-4 flex-1" style={{ color: theme.textMuted }}>
                    {archive.description || 'No description provided'}
                  </p>

                  <div className="flex items-center gap-4 text-xs pt-4 border-t w-full" style={{ borderColor: theme.border, color: theme.textMuted }}>
                    <div className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      <span>{archive.members.length}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{new Date(archive.createdAt).getFullYear()}</span>
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
