import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Archive, Upload, Camera, FileText, ChefHat, Calendar, Plus, Settings, Users, Menu, Home, Bell, User } from 'lucide-react';
import { Button } from './ui/button';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Textarea } from './ui/textarea';
import { Input } from './ui/input';
import { Label } from './ui/label';
import logoMark from 'figma:asset/a6aa1118cb7d1863174fa74104b9197b492db75a.png';
import { useTheme } from './ThemeContext';

interface FreshArchiveAppProps {
  archiveName: string;
  archiveDescription?: string;
  onClose: () => void;
}

type ContentType = 'photo' | 'thought' | 'recipe' | 'article' | 'event';

export function FreshArchiveApp({ archiveName, archiveDescription, onClose }: FreshArchiveAppProps) {
  const { currentTheme, mode } = useTheme();
  const theme = currentTheme.colors;
  
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [contentType, setContentType] = useState<ContentType>('photo');
  const [hasContent, setHasContent] = useState(false);
  const [activeTab, setActiveTab] = useState('home');

  // Get user initials for avatar (you could make this customizable)
  const userInitials = 'ME';

  const handleAddContent = () => {
    // In real app, this would save content
    setHasContent(true);
    setShowUploadModal(false);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" style={{ backgroundColor: theme.background }}>
      {/* Mobile device frame */}
      <div className="relative w-full max-w-md h-[90vh] rounded-[2.5rem] overflow-hidden shadow-2xl border-8" style={{ 
        borderColor: mode === 'dark' ? 'rgba(30, 41, 59, 0.8)' : 'rgba(203, 213, 225, 0.8)',
        backgroundColor: theme.background 
      }}>
        {/* Status bar */}
        <div className="h-12 flex items-center justify-between px-6" style={{ backgroundColor: theme.background }}>
          <div className="flex items-center gap-2">
            <span className="text-sm" style={{ color: theme.text }}>9:41</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-4 h-3 border rounded-sm" style={{ borderColor: theme.textMuted, opacity: 0.6 }} />
            <div className="w-4 h-3 border rounded-sm" style={{ borderColor: theme.textMuted, opacity: 0.6 }} />
            <div className="w-6 h-3 border rounded flex items-center px-0.5" style={{ borderColor: theme.textMuted, opacity: 0.6 }}>
              <div className="w-full h-1 rounded-sm" style={{ backgroundColor: theme.textMuted, opacity: 0.6 }} />
            </div>
          </div>
        </div>

        {/* App header */}
        <div className="px-6 py-4 flex items-center justify-between border-b" style={{ borderColor: `${theme.primary}30` }}>
          <div className="flex items-center gap-3">
            <img src={logoMark} alt="Project Archive" className="w-8 h-8" />
            <div>
              <h1 className="text-sm" style={{ color: theme.text, fontWeight: 600 }}>{archiveName}</h1>
              <p className="text-xs" style={{ color: theme.textMuted }}>Your Archive</p>
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="p-2 rounded-lg transition-colors"
            style={{ color: theme.textMuted }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main content area */}
        <div className="h-[calc(100%-12rem)] overflow-y-auto prototype-scroll px-6 py-6">
          {!hasContent ? (
            // Empty state - onboarding
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center h-full text-center px-4"
            >
              <div 
                className="w-24 h-24 rounded-full flex items-center justify-center mb-6"
                style={{ background: `linear-gradient(to bottom right, ${theme.primary}, ${theme.primaryDark})` }}
              >
                <Archive className="w-12 h-12 text-white" />
              </div>
              
              <h2 className="text-2xl mb-3" style={{ color: theme.text, fontWeight: 600 }}>
                Welcome to Your Archive! 🌱
              </h2>
              
              <p className="text-base mb-2" style={{ color: theme.textMuted }}>
                This is your space to preserve what matters.
              </p>
              
              {archiveDescription && (
                <p className="text-sm mb-6 italic" style={{ color: theme.textMuted, opacity: 0.8 }}>
                  "{archiveDescription}"
                </p>
              )}

              <div className="w-full max-w-sm space-y-3 mb-8">
                <div className="flex items-start gap-3 p-3 rounded-lg" style={{ backgroundColor: `${theme.primary}10` }}>
                  <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: theme.primary }}>
                    <span className="text-white text-xs" style={{ fontWeight: 600 }}>1</span>
                  </div>
                  <div className="text-left">
                    <p className="text-sm" style={{ color: theme.text, fontWeight: 600 }}>Add your first memory</p>
                    <p className="text-xs" style={{ color: theme.textMuted }}>Share a photo, thought, recipe, or article</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-lg" style={{ backgroundColor: `${theme.primary}10` }}>
                  <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: theme.primary }}>
                    <span className="text-white text-xs" style={{ fontWeight: 600 }}>2</span>
                  </div>
                  <div className="text-left">
                    <p className="text-sm" style={{ color: theme.text, fontWeight: 600 }}>Invite your group</p>
                    <p className="text-xs" style={{ color: theme.textMuted }}>Share your invite code in Settings</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-lg" style={{ backgroundColor: `${theme.primary}10` }}>
                  <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: theme.primary }}>
                    <span className="text-white text-xs" style={{ fontWeight: 600 }}>3</span>
                  </div>
                  <div className="text-left">
                    <p className="text-sm" style={{ color: theme.text, fontWeight: 600 }}>Build memories together</p>
                    <p className="text-xs" style={{ color: theme.textMuted }}>Watch your archive grow over time</p>
                  </div>
                </div>
              </div>

              <Button
                onClick={() => setShowUploadModal(true)}
                className="px-8 py-6 text-base rounded-xl"
                style={{ 
                  background: `linear-gradient(to right, ${theme.primary}, ${theme.primaryDark})`,
                  color: 'white',
                  border: 'none'
                }}
              >
                <Plus className="w-5 h-5 mr-2" />
                Add Your First Memory
              </Button>
            </motion.div>
          ) : (
            // Has content - show feed
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl" style={{ color: theme.text, fontWeight: 600 }}>Feed</h2>
                <button
                  onClick={() => setShowUploadModal(true)}
                  className="p-2 rounded-lg"
                  style={{ backgroundColor: `${theme.primary}20`, color: theme.primary }}
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>

              {/* Sample first post */}
              <div className="p-4 rounded-xl border" style={{ borderColor: `${theme.primary}30`, backgroundColor: `${theme.cardBg}` }}>
                <div className="flex items-center gap-3 mb-3">
                  <Avatar className="w-10 h-10 theme-avatar-ring ring-2">
                    <AvatarFallback className="theme-avatar-fallback text-sm">
                      {userInitials}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm" style={{ color: theme.text, fontWeight: 600 }}>You</p>
                    <p className="text-xs" style={{ color: theme.textMuted }}>Just now</p>
                  </div>
                </div>
                <p className="text-sm" style={{ color: theme.text }}>
                  Your first memory will appear here! 🎉
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Bottom navigation */}
        <div className="absolute bottom-0 left-0 right-0 border-t" style={{ 
          borderColor: `${theme.primary}30`,
          backgroundColor: theme.background 
        }}>
          <div className="flex items-center justify-around px-6 py-4">
            <button
              onClick={() => setActiveTab('home')}
              className="flex flex-col items-center gap-1 transition-colors"
            >
              <Home className="w-6 h-6" style={{ color: activeTab === 'home' ? theme.primary : theme.textMuted }} />
              <span className="text-xs" style={{ color: activeTab === 'home' ? theme.primary : theme.textMuted }}>Home</span>
            </button>
            
            <button
              onClick={() => setActiveTab('members')}
              className="flex flex-col items-center gap-1 transition-colors"
            >
              <Users className="w-6 h-6" style={{ color: activeTab === 'members' ? theme.primary : theme.textMuted }} />
              <span className="text-xs" style={{ color: activeTab === 'members' ? theme.primary : theme.textMuted }}>Members</span>
            </button>
            
            <button
              onClick={() => setShowUploadModal(true)}
              className="flex flex-col items-center gap-1 -mt-6"
            >
              <div 
                className="w-14 h-14 rounded-full flex items-center justify-center shadow-lg"
                style={{ background: `linear-gradient(to bottom right, ${theme.primary}, ${theme.primaryDark})` }}
              >
                <Plus className="w-7 h-7 text-white" />
              </div>
            </button>
            
            <button
              onClick={() => setActiveTab('notifications')}
              className="flex flex-col items-center gap-1 transition-colors"
            >
              <Bell className="w-6 h-6" style={{ color: activeTab === 'notifications' ? theme.primary : theme.textMuted }} />
              <span className="text-xs" style={{ color: activeTab === 'notifications' ? theme.primary : theme.textMuted }}>Activity</span>
            </button>
            
            <button
              onClick={() => setActiveTab('profile')}
              className="flex flex-col items-center gap-1 transition-colors"
            >
              <User className="w-6 h-6" style={{ color: activeTab === 'profile' ? theme.primary : theme.textMuted }} />
              <span className="text-xs" style={{ color: activeTab === 'profile' ? theme.primary : theme.textMuted }}>Profile</span>
            </button>
          </div>
        </div>

        {/* Upload Modal */}
        <AnimatePresence>
          {showUploadModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-end justify-center z-50"
              style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
              onClick={() => setShowUploadModal(false)}
            >
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                className="w-full rounded-t-3xl p-6"
                style={{ backgroundColor: theme.background }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="w-12 h-1 rounded-full mx-auto mb-6" style={{ backgroundColor: theme.textMuted, opacity: 0.3 }} />
                
                <h3 className="text-xl mb-6" style={{ color: theme.text, fontWeight: 600 }}>
                  Add to Your Archive
                </h3>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  <button
                    onClick={() => setContentType('photo')}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      contentType === 'photo' ? 'border-opacity-100' : 'border-opacity-20'
                    }`}
                    style={{ 
                      borderColor: theme.primary,
                      backgroundColor: contentType === 'photo' ? `${theme.primary}10` : 'transparent'
                    }}
                  >
                    <Camera className="w-8 h-8 mx-auto mb-2" style={{ color: theme.primary }} />
                    <p className="text-sm" style={{ color: theme.text, fontWeight: 600 }}>Photo</p>
                  </button>

                  <button
                    onClick={() => setContentType('thought')}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      contentType === 'thought' ? 'border-opacity-100' : 'border-opacity-20'
                    }`}
                    style={{ 
                      borderColor: theme.primary,
                      backgroundColor: contentType === 'thought' ? `${theme.primary}10` : 'transparent'
                    }}
                  >
                    <FileText className="w-8 h-8 mx-auto mb-2" style={{ color: theme.primary }} />
                    <p className="text-sm" style={{ color: theme.text, fontWeight: 600 }}>Thought</p>
                  </button>

                  <button
                    onClick={() => setContentType('recipe')}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      contentType === 'recipe' ? 'border-opacity-100' : 'border-opacity-20'
                    }`}
                    style={{ 
                      borderColor: theme.primary,
                      backgroundColor: contentType === 'recipe' ? `${theme.primary}10` : 'transparent'
                    }}
                  >
                    <ChefHat className="w-8 h-8 mx-auto mb-2" style={{ color: theme.primary }} />
                    <p className="text-sm" style={{ color: theme.text, fontWeight: 600 }}>Recipe</p>
                  </button>

                  <button
                    onClick={() => setContentType('article')}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      contentType === 'article' ? 'border-opacity-100' : 'border-opacity-20'
                    }`}
                    style={{ 
                      borderColor: theme.primary,
                      backgroundColor: contentType === 'article' ? `${theme.primary}10` : 'transparent'
                    }}
                  >
                    <FileText className="w-8 h-8 mx-auto mb-2" style={{ color: theme.primary }} />
                    <p className="text-sm" style={{ color: theme.text, fontWeight: 600 }}>Article</p>
                  </button>
                </div>

                <div className="space-y-3 mb-6">
                  <Label style={{ color: theme.text }}>
                    {contentType === 'photo' && 'Caption'}
                    {contentType === 'thought' && 'What\'s on your mind?'}
                    {contentType === 'recipe' && 'Recipe Name'}
                    {contentType === 'article' && 'Article Title'}
                  </Label>
                  <Input
                    placeholder={
                      contentType === 'photo' ? 'Add a caption...' :
                      contentType === 'thought' ? 'Share a thought...' :
                      contentType === 'recipe' ? 'Grandma\'s Secret Recipe' :
                      'My First Article'
                    }
                    className="theme-bg-input theme-border theme-text"
                  />
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={() => setShowUploadModal(false)}
                    variant="outline"
                    className="flex-1 theme-border theme-text"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleAddContent}
                    className="flex-1"
                    style={{ 
                      background: `linear-gradient(to right, ${theme.primary}, ${theme.primaryDark})`,
                      color: 'white',
                      border: 'none'
                    }}
                  >
                    Add to Archive
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
