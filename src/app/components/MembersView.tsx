import { motion } from 'motion/react';
import { User, Shield, ExternalLink, Mail, MapPin, Sparkles } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Button } from './ui/button';
import { useTheme } from './ThemeContext';

interface Member {
  id: string;
  name: string;
  email: string;
  isArchivist: boolean;
  avatar?: string;
  bio?: string;
  location?: string;
}

interface MembersViewProps {
  members: Member[];
  onViewProfile: (id: string) => void;
  onBack: () => void;
}

export function MembersView({ members, onViewProfile, onBack }: MembersViewProps) {
  const { currentTheme } = useTheme();
  const theme = currentTheme.colors;

  // Separate archivists and members
  const archivists = members.filter(m => m.isArchivist);
  const regularMembers = members.filter(m => !m.isArchivist);

  const MemberCard = ({ member, index }: { member: Member; index: number }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      whileHover={{ y: -4, scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onViewProfile(member.id)}
      className="group relative overflow-hidden rounded-2xl border cursor-pointer transition-shadow hover:shadow-xl"
      style={{ 
        backgroundColor: theme.background,
        borderColor: theme.border, 
      }}
    >
        {/* Background gradient splash */}
        <div className="absolute top-0 left-0 w-full h-32 opacity-10 transition-opacity group-hover:opacity-20" 
            style={{ background: `linear-gradient(180deg, ${theme.primary} 0%, transparent 100%)` }} 
        />
        
        {/* Hover Highlight */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
             style={{ 
               boxShadow: `inset 0 0 0 1px ${theme.primary}40`,
               borderRadius: '1rem'
             }}
        />

        <div className="p-6 flex flex-col items-center text-center relative z-10">
            <div className="relative mb-4">
                <Avatar className="w-24 h-24 border-4 shadow-md transition-transform group-hover:scale-105" style={{ borderColor: theme.backgroundSecondary }}>
                    <AvatarImage src={member.avatar} alt={member.name} className="object-cover" />
                    <AvatarFallback className="text-2xl font-bold" style={{ backgroundColor: `${theme.primary}20`, color: theme.primary }}>
                        {member.name.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                </Avatar>
                {member.isArchivist && (
                    <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1 shadow-sm border border-white/20 backdrop-blur-md"
                         style={{ 
                             backgroundColor: theme.accent, 
                             color: theme.background 
                         }}>
                        <Shield className="w-3 h-3 fill-current" />
                        ARCHIVIST
                    </div>
                )}
            </div>

            <h3 className="font-bold text-lg mb-1 mt-2 line-clamp-1" style={{ color: theme.text }}>{member.name}</h3>
            
            {/* Optional Location or Role if no location */}
            {member.location ? (
                <div className="flex items-center gap-1.5 text-xs mb-4 opacity-70" style={{ color: theme.textMuted }}>
                    <MapPin className="w-3 h-3" />
                    {member.location}
                </div>
            ) : (
                <p className="text-xs mb-4 opacity-60" style={{ color: theme.textMuted }}>
                    {member.isArchivist ? 'Community Leader' : 'Community Member'}
                </p>
            )}

            <Button 
                variant="ghost" 
                size="sm" 
                className="w-full mt-auto opacity-60 group-hover:opacity-100 transition-all hover:bg-transparent"
                style={{ color: theme.primary }}
            >
                <span className="group-hover:translate-x-1 transition-transform inline-flex items-center gap-2">
                    View Profile <ExternalLink className="w-3 h-3" />
                </span>
            </Button>
        </div>
    </motion.div>
  );

  return (
    <div className="h-full flex flex-col overflow-hidden relative" style={{ backgroundColor: theme.backgroundSecondary }}>
      {/* Dynamic Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full blur-[100px] opacity-30" 
               style={{ backgroundColor: theme.primary }} />
          <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full blur-[100px] opacity-20" 
               style={{ backgroundColor: theme.accent }} />
      </div>

      {/* Header */}
      <div className="flex-shrink-0 p-6 border-b backdrop-blur-md sticky top-0 z-20" style={{ borderColor: `${theme.border}40`, backgroundColor: `${theme.background}cc` }}>
        <div className="flex items-center justify-between max-w-7xl mx-auto w-full">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={onBack} className="hover:bg-black/5 dark:hover:bg-white/5" style={{ color: theme.text }}>
                    <motion.div whileHover={{ x: -2 }}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M19 12H5m7-7l-7 7 7 7" />
                        </svg>
                    </motion.div>
                </Button>
                <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2" style={{ color: theme.text }}>
                        Community Members
                        <span className="text-sm font-normal px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/10" style={{ color: theme.textMuted }}>
                            {members.length}
                        </span>
                    </h2>
                    <p className="text-sm opacity-70" style={{ color: theme.textMuted }}>
                        The people who make this archive alive
                    </p>
                </div>
            </div>
            
            {/* Optional: Add Invite Button here later if needed */}
        </div>
      </div>

      {/* Grid Content */}
      <div className="flex-1 overflow-y-auto p-6 relative z-10">
        <div className="max-w-7xl mx-auto space-y-12 pb-20">
            
            {/* Archivists Section */}
            {archivists.length > 0 && (
                <section>
                    <div className="flex items-center gap-3 mb-6 pb-2 border-b" style={{ borderColor: `${theme.border}40` }}>
                        <div className="p-1.5 rounded-lg" style={{ backgroundColor: `${theme.accent}20` }}>
                            <Shield className="w-4 h-4" style={{ color: theme.accent }} />
                        </div>
                        <h3 className="text-sm font-bold uppercase tracking-wider" style={{ color: theme.text }}>Archivists</h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {archivists.map((member, i) => (
                            <MemberCard key={member.id} member={member} index={i} />
                        ))}
                    </div>
                </section>
            )}

            {/* Regular Members Section */}
            {regularMembers.length > 0 && (
                <section>
                     <div className="flex items-center gap-3 mb-6 pb-2 border-b" style={{ borderColor: `${theme.border}40` }}>
                        <div className="p-1.5 rounded-lg" style={{ backgroundColor: `${theme.primary}20` }}>
                            <User className="w-4 h-4" style={{ color: theme.primary }} />
                        </div>
                        <h3 className="text-sm font-bold uppercase tracking-wider" style={{ color: theme.text }}>Members</h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {regularMembers.map((member, i) => (
                            <MemberCard key={member.id} member={member} index={i + archivists.length} />
                        ))}
                    </div>
                </section>
            )}
            
            {members.length === 0 && (
                 <div className="flex flex-col items-center justify-center py-20 text-center opacity-60">
                    <User className="w-16 h-16 mb-4" style={{ color: theme.textMuted }} />
                    <p style={{ color: theme.text }}>No members found in this archive yet.</p>
                 </div>
            )}
        </div>
      </div>
    </div>
  );
}