import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { MapPin, Users, Search, Filter, Plus, Globe } from 'lucide-react';
import { useTheme } from './ThemeContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Avatar, AvatarFallback } from './ui/avatar';

interface Member {
  id: string;
  name: string;
  avatar?: string;
  location?: string;
}

interface LocationsViewProps {
  members: Member[];
  content: any[];
  onViewProfile: (id: string) => void;
  onOpenContent: (post: any) => void;
}

export function LocationsView({ members, content, onViewProfile, onOpenContent }: LocationsViewProps) {
  const { currentTheme } = useTheme();
  const theme = currentTheme.colors;
  const [activeTab, setActiveTab] = useState<'map' | 'list'>('map');
  const [searchQuery, setSearchQuery] = useState('');

  // Mock coordinates for demo purposes since we don't have real geocoding
  // In a real app, we'd use the member.location string to geocode
  const mapPoints = useMemo(() => {
    return [
        ...members.map((m, i) => ({
            type: 'member',
            id: m.id,
            lat: 40 + (Math.random() * 20 - 10),
            lng: -74 + (Math.random() * 40 - 20),
            data: m
        })),
        ...content
            .filter(c => c.metadata?.location || c.type === 'photo')
            .map((c, i) => ({
                type: 'memory',
                id: c.id,
                lat: 40 + (Math.random() * 20 - 10), // Mock positions near members
                lng: -74 + (Math.random() * 40 - 20),
                data: c
            }))
    ];
  }, [members, content]);

  const filteredMembers = members.filter(m => 
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.location?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b flex flex-col gap-4" style={{ borderColor: theme.border }}>
        <div className="flex items-center justify-between">
           <h2 className="text-xl font-semibold flex items-center gap-2" style={{ color: theme.text }}>
             <Globe className="w-5 h-5" style={{ color: theme.primary }} />
             Locations
           </h2>
           <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
             <button 
                onClick={() => setActiveTab('map')}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${activeTab === 'map' ? 'bg-white dark:bg-slate-700 shadow-sm' : ''}`}
                style={{ color: activeTab === 'map' ? theme.primary : theme.textMuted }}
             >
                Map
             </button>
             <button 
                onClick={() => setActiveTab('list')}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${activeTab === 'list' ? 'bg-white dark:bg-slate-700 shadow-sm' : ''}`}
                style={{ color: activeTab === 'list' ? theme.primary : theme.textMuted }}
             >
                List
             </button>
           </div>
        </div>
        
        {activeTab === 'list' && (
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: theme.textMuted }} />
                <Input 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search people & places..."
                    className="pl-9"
                    style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
                />
            </div>
        )}
      </div>

      <div className="flex-1 overflow-hidden relative">
        {activeTab === 'map' ? (
            <div className="w-full h-full relative overflow-hidden bg-slate-100 dark:bg-slate-900 group">
                {/* Solar Punk Styled Map Background (CSS Pattern) */}
                <div className="absolute inset-0 opacity-30" 
                     style={{ 
                        backgroundImage: `radial-gradient(${theme.primary} 1px, transparent 1px)`,
                        backgroundSize: '30px 30px'
                     }} 
                />
                
                {/* Abstract Continents (SVG) */}
                <svg className="absolute inset-0 w-full h-full text-current opacity-10 pointer-events-none" style={{ color: theme.primary }} viewBox="0 0 100 100" preserveAspectRatio="none">
                    <path d="M0,50 Q25,30 50,50 T100,50 V100 H0 Z" fill="currentColor" />
                    <path d="M10,20 Q30,10 40,30 T60,20 T90,40" fill="none" stroke="currentColor" strokeWidth="0.5" />
                </svg>

                <div className="absolute inset-0 flex items-center justify-center text-sm font-medium" style={{ color: theme.textMuted }}>
                     <div className="text-center p-6 backdrop-blur-md rounded-xl border" style={{ borderColor: theme.border, backgroundColor: `${theme.background}80` }}>
                        <Globe className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        <p>Interactive Map Module</p>
                        <p className="text-xs opacity-70 mt-1">Connecting {members.length} members across the globe</p>
                     </div>
                </div>

                {/* Simulated Points */}
                {mapPoints.map((point, i) => (
                    <motion.div
                        key={`${point.type}-${point.id}`}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: i * 0.05 }}
                        className="absolute cursor-pointer transform -translate-x-1/2 -translate-y-1/2 hover:z-10"
                        style={{
                            left: `${50 + (point.lng * 2)}%`, // Mock projection
                            top: `${50 - (point.lat * 2)}%`
                        }}
                        onClick={() => {
                            if (point.type === 'member') onViewProfile(point.id);
                            else onOpenContent(point.data);
                        }}
                    >
                        {point.type === 'member' ? (
                            <div className="relative group/pin">
                                <Avatar className="w-8 h-8 border-2 shadow-lg transition-transform hover:scale-125" style={{ borderColor: theme.background }}>
                                    {point.data.avatar ? (
                                        <img src={point.data.avatar} alt={point.data.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <AvatarFallback style={{ fontSize: '10px' }}>{point.data.name.slice(0,2)}</AvatarFallback>
                                    )}
                                </Avatar>
                                <div className="absolute top-full mt-1 left-1/2 -translate-x-1/2 bg-black/80 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover/pin:opacity-100 whitespace-nowrap pointer-events-none">
                                    {point.data.name}
                                </div>
                            </div>
                        ) : (
                            <div className="w-3 h-3 rounded-full shadow-sm hover:scale-150 transition-transform" style={{ backgroundColor: theme.primary }} />
                        )}
                    </motion.div>
                ))}
            </div>
        ) : (
            <div className="overflow-y-auto h-full p-4 space-y-4">
                {filteredMembers.map(member => (
                    <div 
                        key={member.id}
                        className="flex items-center gap-3 p-3 rounded-xl border transition-all hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer"
                        style={{ borderColor: theme.border }}
                        onClick={() => onViewProfile(member.id)}
                    >
                        <Avatar className="w-10 h-10">
                            {member.avatar ? (
                                <img src={member.avatar} alt={member.name} className="w-full h-full object-cover" />
                            ) : (
                                <AvatarFallback>{member.name.slice(0,2)}</AvatarFallback>
                            )}
                        </Avatar>
                        <div className="flex-1">
                            <h4 className="font-medium text-sm" style={{ color: theme.text }}>{member.name}</h4>
                            {member.location && (
                                <p className="text-xs flex items-center gap-1" style={{ color: theme.textMuted }}>
                                    <MapPin className="w-3 h-3" />
                                    {member.location}
                                </p>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
}