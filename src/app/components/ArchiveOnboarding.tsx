import { motion } from 'motion/react';
import { Sprout, Users, User, ArrowRight, Camera, Sparkles, Check } from 'lucide-react';
import { Button } from './ui/button';
import { useTheme } from './ThemeContext';

interface ArchiveOnboardingProps {
  onUpload: () => void;
  onInvite: () => void;
  onProfile: () => void;
  hasMembers: boolean;
  hasProfile: boolean;
}

export function ArchiveOnboarding({ onUpload, onInvite, onProfile, hasMembers, hasProfile }: ArchiveOnboardingProps) {
  const { currentTheme } = useTheme();
  const theme = currentTheme.colors;

  const steps = [
    {
      id: 'upload',
      title: 'Plant the First Seed',
      description: 'Upload a photo, write a thought, or save a recipe to start your timeline.',
      icon: Sprout,
      action: 'Share Memory',
      onClick: onUpload,
      completed: false, // This component is only shown when content is empty, so this is always false
      color: theme.primary
    },
    {
      id: 'invite',
      title: 'Gather Your Community',
      description: 'Archives are alive when shared. Invite friends and family to contribute.',
      icon: Users,
      action: hasMembers ? 'Manage Members' : 'Invite Members',
      onClick: onInvite,
      completed: hasMembers,
      color: theme.secondary
    },
    {
      id: 'profile',
      title: 'Define Your Persona',
      description: 'Add an avatar and bio so your contributions have a personal touch.',
      icon: User,
      action: hasProfile ? 'Edit Profile' : 'Setup Profile',
      onClick: onProfile,
      completed: hasProfile,
      color: theme.accent
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-16"
      >
        <div 
          className="w-24 h-24 mx-auto rounded-2xl flex items-center justify-center mb-8 shadow-xl relative overflow-hidden"
          style={{ 
            background: `linear-gradient(135deg, ${theme.primary}20, ${theme.secondary}20)`,
            boxShadow: `0 20px 40px -10px ${theme.primary}30`
          }}
        >
          <div className="absolute inset-0 bg-white/5 backdrop-blur-sm" />
          <div className="absolute inset-0 border border-white/10 rounded-2xl" />
          <Sparkles className="w-10 h-10 relative z-10" style={{ color: theme.primary }} />
        </div>
        
        <h2 className="text-4xl md:text-5xl font-medium mb-6 tracking-tight" style={{ color: theme.text }}>
          Welcome to Project Archive
        </h2>
        <p className="text-xl max-w-2xl mx-auto leading-relaxed font-light" style={{ color: theme.textMuted }}>
          You've created a safe space for memories. Now let's bring it to life by establishing the foundations of your archive.
        </p>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-6">
        {steps.map((step, index) => (
          <motion.div
            key={step.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 + 0.2 }}
            className="relative overflow-hidden rounded-2xl p-8 flex flex-col items-center text-center transition-all duration-300 group hover:-translate-y-1"
            style={{ 
              backgroundColor: step.completed ? `${theme.background}80` : `${theme.backgroundSecondary}60`,
              borderColor: step.completed ? `${theme.border}40` : `${theme.border}`,
              borderWidth: '1px',
              borderStyle: 'solid',
              boxShadow: step.completed ? 'none' : `0 10px 30px -10px ${theme.primary}10`,
              backdropFilter: 'blur(12px)'
            }}
          >
            {/* Hover Gradient Overlay */}
            {!step.completed && (
              <div 
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{ background: `linear-gradient(to bottom right, ${step.color}08, transparent)` }} 
              />
            )}

            {/* Status Indicator */}
            {step.completed && (
              <div className="absolute top-4 right-4">
                <div 
                  className="w-6 h-6 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: `${theme.primary}20`, color: theme.primary }}
                >
                  <Check className="w-3.5 h-3.5" />
                </div>
              </div>
            )}

            <div 
              className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 transition-transform duration-500 group-hover:scale-110 ${
                step.completed ? 'opacity-50 grayscale' : ''
              }`}
              style={{ 
                backgroundColor: `${step.color}15`,
                color: step.color,
                boxShadow: step.completed ? 'none' : `0 8px 16px -4px ${step.color}20`
              }}
            >
              <step.icon className="w-8 h-8" />
            </div>

            <h3 className={`text-xl font-medium mb-3 ${step.completed ? 'opacity-70' : ''}`} style={{ color: theme.text }}>
              {step.title}
            </h3>
            
            <p className="text-sm mb-8 flex-grow leading-relaxed opacity-80" style={{ color: theme.textMuted }}>
              {step.description}
            </p>

            <Button
              variant={step.completed ? "outline" : "default"}
              onClick={step.onClick}
              className="w-full mt-auto relative overflow-hidden"
              style={!step.completed ? {
                backgroundColor: step.color,
                color: '#fff', // Always white text on colored buttons for contrast
                border: 'none',
                boxShadow: `0 4px 12px ${step.color}40`
              } : {
                borderColor: theme.border,
                color: theme.textMuted,
                background: 'transparent'
              }}
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                {step.action}
                {!step.completed && <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />}
              </span>
              {!step.completed && (
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              )}
            </Button>
          </motion.div>
        ))}
      </div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="mt-16 text-center"
      >
        <div 
          className="inline-block px-6 py-3 rounded-full text-sm font-medium tracking-wide italic"
          style={{ 
            backgroundColor: `${theme.backgroundSecondary}80`, 
            color: theme.textMuted,
            border: `1px solid ${theme.border}40`
          }}
        >
          "The best time to plant a tree was 20 years ago. The second best time is now."
        </div>
      </motion.div>
    </div>
  );
}