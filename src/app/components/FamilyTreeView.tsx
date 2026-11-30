import { motion, AnimatePresence } from 'motion/react';
import { useState, useRef } from 'react';
import { X, Users, ChevronDown, ChevronUp, Heart, Calendar, MapPin, Baby, GraduationCap, Briefcase, Home, List, Network, MessageCircle, Phone } from 'lucide-react';
import { Button } from './ui/button';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import logoMark from 'figma:asset/7d61bae21edb540acd08d935204b46b3daa2914f.png';
import { familyMemberPhotos } from '../data/familyData';
import { useTheme } from './ThemeContext';

interface FamilyTreeViewProps {
  onClose: () => void;
}

interface FamilyMember {
  id: string;
  name: string;
  avatar?: string;
  birthYear?: string;
  deathYear?: string;
  location?: string;
  relationship?: string;
  isDeceased?: boolean;
  parents?: string;
}

const familyTreeData = {
  generation1: [
    { id: 'louise', name: 'Dorothy Miller', avatar: familyMemberPhotos.greatGrandmotherA, birthYear: '1920s', deathYear: '2010s', relationship: 'Great-Grandmother', isDeceased: true },
    { id: 'clarence', name: 'Robert Miller', avatar: familyMemberPhotos.greatGrandfatherA, birthYear: '1920s', deathYear: '2010s', relationship: 'Great-Grandfather', isDeceased: true },
  ],
  generation2: [
    { id: 'ted', name: 'Richard Johnson', avatar: familyMemberPhotos.grandfatherB, birthYear: '1930s', deathYear: '2008', relationship: 'Grandfather', isDeceased: true, location: 'Portland, OR' },
    { id: 'maryjane', name: 'Patricia Johnson', avatar: familyMemberPhotos.grandmotherB, birthYear: '1930s', deathYear: '2015', relationship: 'Grandmother', isDeceased: true, location: 'Portland, OR' },
  ],
  generation3: [
    { id: 'paul', name: 'Michael Smith', avatar: familyMemberPhotos.parentA, birthYear: '1955', relationship: 'Uncle', location: 'Seattle, WA' },
    { id: 'betty', name: 'Jennifer Smith', avatar: familyMemberPhotos.parentB, birthYear: '1957', relationship: 'Aunt', location: 'Seattle, WA' },
    { id: 'katie', name: 'Sarah Williams', avatar: familyMemberPhotos.parentC, birthYear: '1960', relationship: 'Mother', location: 'Richmond, VA' },
    { id: 'james', name: 'David Williams', avatar: familyMemberPhotos.parentD, birthYear: '1959', relationship: 'Father', location: 'Vancouver, BC' },
    { id: 'russ', name: 'Thomas Jones', avatar: familyMemberPhotos.parentE, birthYear: '1962', relationship: 'Uncle', location: 'Denver, CO' },
    { id: 'marcia', name: 'Lisa Jones', avatar: familyMemberPhotos.parentF, birthYear: '1963', relationship: 'Aunt', location: 'Denver, CO' },
    { id: 'wonil', name: 'Christopher Brown', avatar: familyMemberPhotos.parentG, birthYear: '1965', relationship: 'Uncle', location: 'San Francisco, CA' },
    { id: 'diane', name: 'Amanda Brown', avatar: familyMemberPhotos.parentH, birthYear: '1967', relationship: 'Aunt', location: 'San Francisco, CA' },
  ],
  generation4: [
    { id: 'peter', name: 'Daniel Smith', avatar: familyMemberPhotos.childA, birthYear: '1985', relationship: 'Cousin', location: 'Boston, MA', parents: 'Michael & Jennifer' },
    { id: 'jess', name: 'Emily Davis', avatar: familyMemberPhotos.childB, birthYear: '1987', relationship: 'Cousin', location: 'Chicago, IL', parents: 'Michael & Jennifer' },
    { id: 'jamesgregg', name: 'Andrew Smith', avatar: familyMemberPhotos.childC, birthYear: '1990', relationship: 'Cousin', location: 'Seattle, WA', parents: 'Michael & Jennifer' },
    { id: 'matt', name: 'Matthew Wilson', avatar: familyMemberPhotos.childD, birthYear: '1988', relationship: 'Brother', location: 'Austin, TX', parents: 'Sarah & David' },
    { id: 'amanda', name: 'Rachel Taylor', avatar: familyMemberPhotos.childE, birthYear: '1992', relationship: 'Sister', location: 'San Diego, CA', parents: 'Sarah & David' },
    { id: 'christina', name: 'Jessica Anderson', avatar: familyMemberPhotos.childF, birthYear: '1990', relationship: 'Cousin', location: 'Phoenix, AZ', parents: 'Thomas & Lisa' },
    { id: 'will', name: 'Ryan Jones', avatar: familyMemberPhotos.childG, birthYear: '1993', relationship: 'Cousin', location: 'Nashville, TN', parents: 'Thomas & Lisa' },
    { id: 'mckenna', name: 'Lauren Martinez', avatar: familyMemberPhotos.childH, birthYear: '1995', relationship: 'Cousin', location: 'Atlanta, GA', parents: 'Christopher & Amanda' },
    { id: 'andy', name: 'Tyler Brown', avatar: familyMemberPhotos.childI, birthYear: '1997', relationship: 'Cousin', location: 'San Francisco, CA', parents: 'Christopher & Amanda' },
  ],
};

export function FamilyTreeView({ onClose }: FamilyTreeViewProps) {
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [expandedGeneration, setExpandedGeneration] = useState<string>('generation3');
  const [selectedMember, setSelectedMember] = useState<FamilyMember | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  
  const { currentTheme, mode } = useTheme();
  const themeColors = currentTheme.colors;

  const toggleGeneration = (gen: string) => {
    setExpandedGeneration(expandedGeneration === gen ? '' : gen);
  };

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 0.2, 2.5));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 0.2, 0.5));
  };

  const handleResetView = () => {
    setZoomLevel(1);
    setPanOffset({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPanOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    setIsDragging(true);
    setDragStart({ x: touch.clientX - panOffset.x, y: touch.clientY - panOffset.y });
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    setPanOffset({
      x: touch.clientX - dragStart.x,
      y: touch.clientY - dragStart.y,
    });
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  const renderMemberCard = (member: FamilyMember, size: 'small' | 'medium' = 'medium') => {
    const isSmall = size === 'small';
    
    return (
      <motion.div
        key={member.id}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`flex flex-col items-center ${isSmall ? 'w-16' : 'w-20'}`}
      >
        <div className="relative mb-1.5">
          <div className={`${member.isDeceased ? 'opacity-60' : ''}`}>
            <Avatar 
              className={`${isSmall ? 'w-14 h-14' : 'w-16 h-16'} ring-2 shadow-lg`}
              style={{ 
                borderColor: themeColors.primary,
                '--tw-ring-color': themeColors.primary + '66' // 40% opacity
              } as any}
            >
              <AvatarImage 
                src={member.avatar} 
                alt={member.name}
                className="object-cover"
                style={member.id === 'maryjane' ? { objectPosition: 'center 100%' } : undefined}
              />
              <AvatarFallback 
                style={{
                  background: `linear-gradient(to br, ${themeColors.primary}, ${themeColors.primaryDark})`
                }}
                className="text-white text-xs"
              >
                {member.name.split(' ').map(n => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
          </div>
          {member.isDeceased && (
            <div 
              style={{
                backgroundColor: themeColors.background,
                borderColor: themeColors.border
              }}
              className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full flex items-center justify-center border-2"
            >
              <span className="text-[10px]">✝</span>
            </div>
          )}
        </div>
        <div className="text-center">
          <p className={`${isSmall ? 'text-[10px]' : 'text-xs'} mb-0.5 leading-tight`} style={{ color: themeColors.text }}>{member.name}</p>
          {member.location && (
            <div className="flex items-center justify-center gap-0.5 mb-0.5">
              <MapPin className="w-2 h-2" style={{ color: themeColors.textMuted }} />
              <p className="text-[9px]" style={{ color: themeColors.textMuted }}>{member.location}</p>
            </div>
          )}
          {member.birthYear && (
            <p className="text-[9px]" style={{ color: themeColors.textMuted, opacity: 0.7 }}>
              {member.birthYear}{member.deathYear ? ` - ${member.deathYear}` : ''}
            </p>
          )}
          {member.parents && (
            <p className="text-[8px] mt-0.5 italic" style={{ color: themeColors.textMuted, opacity: 0.6 }}>{member.parents}</p>
          )}
        </div>
      </motion.div>
    );
  };

  const renderTreeMapMember = (member: FamilyMember, size: 'small' | 'medium' = 'medium') => {
    const isSmall = size === 'small';
    
    return (
      <motion.div
        key={member.id}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setSelectedMember(member)}
        className={`flex flex-col items-center cursor-pointer ${isSmall ? 'w-14' : 'w-16'}`}
      >
        <div className="relative mb-1">
          <div className={`${member.isDeceased ? 'opacity-60' : ''}`}>
            <Avatar 
              className={`${isSmall ? 'w-12 h-12' : 'w-14 h-14'} ring-2 shadow-lg`}
              style={{ 
                '--tw-ring-color': themeColors.primary + '66',
                '--tw-ring-opacity': 0.4
              } as any}
            >
              <AvatarImage 
                src={member.avatar} 
                alt={member.name}
                className="object-cover"
                style={member.id === 'maryjane' ? { objectPosition: 'center 100%' } : undefined}
              />
              <AvatarFallback 
                style={{
                  background: `linear-gradient(to br, ${themeColors.primary}, ${themeColors.primaryDark})`
                }}
                className="text-white text-xs"
              >
                {member.name.split(' ').map(n => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
          </div>
          {member.isDeceased && (
            <div 
              className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center border"
              style={{ 
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border
              }}
            >
              <span className="text-[8px]" style={{ color: themeColors.textMuted }}>✝</span>
            </div>
          )}
        </div>
        <p className={`${isSmall ? 'text-[9px]' : 'text-[10px]'} text-center leading-tight`} style={{ color: themeColors.text }}>
          {member.name.split(' ')[0]}
        </p>
      </motion.div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 backdrop-blur-sm z-50 overflow-hidden"
      style={{ backgroundColor: `${themeColors.background}F2` }}
    >
      <div className="h-full flex flex-col">
        {/* Header */}
        <div 
          className="flex-shrink-0 px-4 py-3 border-b-2"
          style={{ 
            borderColor: `${themeColors.border}80`,
            background: mode === 'light'
              ? `linear-gradient(to bottom, ${themeColors.backgroundSecondary}80, ${themeColors.backgroundSecondary}F2, ${themeColors.backgroundSecondary})`
              : `linear-gradient(to bottom, ${themeColors.backgroundSecondary}80, ${themeColors.backgroundSecondary}F2, ${themeColors.backgroundSecondary})`
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img src={logoMark} alt="Project Archive" className="w-7 h-7 object-contain" />
              <div>
                <h2 style={{ color: themeColors.text }}>Family Tree</h2>
                <p className="text-xs" style={{ color: themeColors.textMuted }}>Four Generations</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {/* View Toggle */}
              <div 
                className="flex items-center gap-1 rounded-lg p-0.5 border"
                style={{ 
                  backgroundColor: `${themeColors.backgroundSecondary}80`,
                  borderColor: `${themeColors.border}40`
                }}
              >
                <Button
                  onClick={() => setViewMode('list')}
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2"
                  style={viewMode === 'list' ? { 
                    backgroundColor: `${themeColors.primaryMuted}80`,
                    color: themeColors.text
                  } : {
                    color: themeColors.textMuted
                  }}
                >
                  <List className="w-3.5 h-3.5" />
                </Button>
                <Button
                  onClick={() => setViewMode('map')}
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2"
                  style={viewMode === 'map' ? { 
                    backgroundColor: `${themeColors.primaryMuted}80`,
                    color: themeColors.text
                  } : {
                    color: themeColors.textMuted
                  }}
                >
                  <Network className="w-3.5 h-3.5" />
                </Button>
              </div>
              <Button
                onClick={onClose}
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                style={{ color: themeColors.textMuted }}
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto p-3">
          {viewMode === 'list' ? (
            // LIST VIEW
          <div className="space-y-3">
            
            {/* Generation 1 - Great-Grandparents */}
            <div 
              className="rounded-xl border overflow-hidden"
              style={{ 
                backgroundColor: `${themeColors.backgroundSecondary}60`,
                borderColor: `${themeColors.border}40`
              }}
            >
              <button
                onClick={() => toggleGeneration('generation1')}
                className="w-full px-3 py-2.5 flex items-center justify-between transition-colors"
                style={{
                  ':hover': {
                    backgroundColor: `${themeColors.backgroundSecondary}80`
                  }
                }}
              >
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" style={{ color: themeColors.textMuted }} />
                  <div className="text-left">
                    <h3 className="text-sm" style={{ color: themeColors.text }}>Generation 1 - Great-Grandparents</h3>
                    <p className="text-xs" style={{ color: themeColors.textMuted }}>2 members</p>
                  </div>
                </div>
                {expandedGeneration === 'generation1' ? (
                  <ChevronUp className="w-4 h-4" style={{ color: themeColors.textMuted }} />
                ) : (
                  <ChevronDown className="w-4 h-4" style={{ color: themeColors.textMuted }} />
                )}
              </button>
              
              <AnimatePresence>
                {expandedGeneration === 'generation1' && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="px-3 py-3 border-t" style={{ borderColor: `${themeColors.border}40` }}>
                      <div className="flex flex-wrap justify-center gap-4">
                        {familyTreeData.generation1.map(member => renderMemberCard(member))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Generation 2 - Grandparents */}
            <div 
              className="rounded-xl border overflow-hidden"
              style={{ 
                backgroundColor: `${themeColors.backgroundSecondary}60`,
                borderColor: `${themeColors.border}40`
              }}
            >
              <button
                onClick={() => toggleGeneration('generation2')}
                className="w-full px-3 py-2.5 flex items-center justify-between transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" style={{ color: themeColors.textMuted }} />
                  <div className="text-left">
                    <h3 className="text-sm" style={{ color: themeColors.text }}>Generation 2 - Grandparents</h3>
                    <p className="text-xs" style={{ color: themeColors.textMuted }}>2 members</p>
                  </div>
                </div>
                {expandedGeneration === 'generation2' ? (
                  <ChevronUp className="w-4 h-4" style={{ color: themeColors.textMuted }} />
                ) : (
                  <ChevronDown className="w-4 h-4" style={{ color: themeColors.textMuted }} />
                )}
              </button>
              
              <AnimatePresence>
                {expandedGeneration === 'generation2' && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="px-3 py-3 border-t" style={{ borderColor: `${themeColors.border}40` }}>
                      <div className="flex flex-wrap justify-center gap-4">
                        {familyTreeData.generation2.map(member => renderMemberCard(member))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Generation 3 - Parents & Aunts/Uncles */}
            <div 
              className="rounded-xl border overflow-hidden"
              style={{ 
                backgroundColor: `${themeColors.backgroundSecondary}60`,
                borderColor: `${themeColors.border}40`
              }}
            >
              <button
                onClick={() => toggleGeneration('generation3')}
                className="w-full px-3 py-2.5 flex items-center justify-between transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" style={{ color: themeColors.textMuted }} />
                  <div className="text-left">
                    <h3 className="text-sm" style={{ color: themeColors.text }}>Generation 3 - Parents & Aunts/Uncles</h3>
                    <p className="text-xs" style={{ color: themeColors.textMuted }}>8 members</p>
                  </div>
                </div>
                {expandedGeneration === 'generation3' ? (
                  <ChevronUp className="w-4 h-4" style={{ color: themeColors.textMuted }} />
                ) : (
                  <ChevronDown className="w-4 h-4" style={{ color: themeColors.textMuted }} />
                )}
              </button>
              
              <AnimatePresence>
                {expandedGeneration === 'generation3' && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="px-3 py-3 border-t" style={{ borderColor: `${themeColors.border}40` }}>
                      {/* Organize by couples */}
                      <div className="space-y-4">
                        {/* Paul & Betty */}
                        <div className="flex flex-col items-center">
                          <div className="flex justify-center gap-3 mb-1.5">
                            {renderMemberCard(familyTreeData.generation3[0])}
                            {renderMemberCard(familyTreeData.generation3[1])}
                          </div>
                          <Badge 
                            variant="outline" 
                            className="text-xs"
                            style={{ 
                              backgroundColor: `${themeColors.primaryMuted}40`,
                              color: themeColors.text,
                              borderColor: `${themeColors.border}80`
                            }}
                          >
                            Michael & Jennifer
                          </Badge>
                        </div>

                        {/* Katie & James */}
                        <div className="flex flex-col items-center">
                          <div className="flex justify-center gap-3 mb-1.5">
                            {renderMemberCard(familyTreeData.generation3[2])}
                            {renderMemberCard(familyTreeData.generation3[3])}
                          </div>
                          <Badge 
                            variant="outline" 
                            className="text-xs"
                            style={{ 
                              backgroundColor: `${themeColors.primaryMuted}40`,
                              color: themeColors.text,
                              borderColor: `${themeColors.border}80`
                            }}
                          >
                            Sarah & David
                          </Badge>
                        </div>

                        {/* Russ & Marcia */}
                        <div className="flex flex-col items-center">
                          <div className="flex justify-center gap-3 mb-1.5">
                            {renderMemberCard(familyTreeData.generation3[4])}
                            {renderMemberCard(familyTreeData.generation3[5])}
                          </div>
                          <Badge 
                            variant="outline" 
                            className="text-xs"
                            style={{ 
                              backgroundColor: `${themeColors.primaryMuted}40`,
                              color: themeColors.text,
                              borderColor: `${themeColors.border}80`
                            }}
                          >
                            Thomas & Lisa
                          </Badge>
                        </div>

                        {/* Wonil & Diane */}
                        <div className="flex flex-col items-center">
                          <div className="flex justify-center gap-3 mb-1.5">
                            {renderMemberCard(familyTreeData.generation3[6])}
                            {renderMemberCard(familyTreeData.generation3[7])}
                          </div>
                          <Badge 
                            variant="outline" 
                            className="text-xs"
                            style={{ 
                              backgroundColor: `${themeColors.primaryMuted}40`,
                              color: themeColors.text,
                              borderColor: `${themeColors.border}80`
                            }}
                          >
                            Christopher & Amanda
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Generation 4 - Children/Cousins */}
            <div 
              className="rounded-xl border overflow-hidden"
              style={{ 
                backgroundColor: `${themeColors.backgroundSecondary}60`,
                borderColor: `${themeColors.border}40`
              }}
            >
              <button
                onClick={() => toggleGeneration('generation4')}
                className="w-full px-3 py-2.5 flex items-center justify-between transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" style={{ color: themeColors.textMuted }} />
                  <div className="text-left">
                    <h3 className="text-sm" style={{ color: themeColors.text }}>Generation 4 - Children & Cousins</h3>
                    <p className="text-xs" style={{ color: themeColors.textMuted }}>9 members</p>
                  </div>
                </div>
                {expandedGeneration === 'generation4' ? (
                  <ChevronUp className="w-4 h-4" style={{ color: themeColors.textMuted }} />
                ) : (
                  <ChevronDown className="w-4 h-4" style={{ color: themeColors.textMuted }} />
                )}
              </button>
              
              <AnimatePresence>
                {expandedGeneration === 'generation4' && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="px-3 py-3 border-t" style={{ borderColor: `${themeColors.border}40` }}>
                      <div className="grid grid-cols-3 gap-3">
                        {familyTreeData.generation4.map(member => renderMemberCard(member, 'small'))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Family Stats */}
            <div 
              className="rounded-xl border p-3"
              style={{ 
                background: `linear-gradient(to bottom right, ${themeColors.primaryMuted}20, ${themeColors.primaryMuted}10)`,
                borderColor: `${themeColors.border}60`
              }}
            >
              <h3 className="text-sm mb-3 flex items-center gap-2" style={{ color: themeColors.text }}>
                <Heart className="w-4 h-4" style={{ color: themeColors.accent }} />
                Family Overview
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <div 
                  className="rounded-lg p-2 text-center border"
                  style={{ 
                    backgroundColor: `${themeColors.backgroundSecondary}60`,
                    borderColor: `${themeColors.border}40`
                  }}
                >
                  <p className="text-xl mb-0.5" style={{ color: themeColors.text }}>4</p>
                  <p className="text-xs" style={{ color: themeColors.textMuted }}>Generations</p>
                </div>
                <div 
                  className="rounded-lg p-2 text-center border"
                  style={{ 
                    backgroundColor: `${themeColors.backgroundSecondary}60`,
                    borderColor: `${themeColors.border}40`
                  }}
                >
                  <p className="text-xl mb-0.5" style={{ color: themeColors.text }}>21</p>
                  <p className="text-xs" style={{ color: themeColors.textMuted }}>Members</p>
                </div>
                <div 
                  className="rounded-lg p-2 text-center border"
                  style={{ 
                    backgroundColor: `${themeColors.backgroundSecondary}60`,
                    borderColor: `${themeColors.border}40`
                  }}
                >
                  <p className="text-xl mb-0.5" style={{ color: themeColors.text }}>4</p>
                  <p className="text-xs" style={{ color: themeColors.textMuted }}>Branches</p>
                </div>
                <div 
                  className="rounded-lg p-2 text-center border"
                  style={{ 
                    backgroundColor: `${themeColors.backgroundSecondary}60`,
                    borderColor: `${themeColors.border}40`
                  }}
                >
                  <p className="text-xl mb-0.5" style={{ color: themeColors.text }}>100+</p>
                  <p className="text-xs" style={{ color: themeColors.textMuted }}>Years</p>
                </div>
              </div>
            </div>
          </div>
          ) : (
            // TREE MAP VIEW
            <div className="h-full flex items-center justify-center p-2">
              <div className="w-full max-w-full">
                {/* SVG Tree Map */}
                <svg className="w-full h-auto" viewBox="0 0 320 500" preserveAspectRatio="xMidYMid meet">
                  {/* Connection Lines */}
                  <g stroke={themeColors.border} strokeWidth="1" fill="none" opacity="0.6">
                    {/* Gen 1 to Gen 2 */}
                    <line x1="160" y1="40" x2="160" y2="60" />
                    <line x1="100" y1="60" x2="220" y2="60" />
                    <line x1="100" y1="60" x2="100" y2="90" />
                    <line x1="220" y1="60" x2="220" y2="90" />
                    
                    {/* Gen 2 to Gen 3 - Main vertical */}
                    <line x1="160" y1="110" x2="160" y2="130" />
                    
                    {/* Gen 3 horizontal distribution */}
                    <line x1="40" y1="130" x2="280" y2="130" />
                    
                    {/* Gen 3 couples connectors */}
                    <line x1="40" y1="130" x2="40" y2="160" />
                    <line x1="100" y1="130" x2="100" y2="160" />
                    <line x1="160" y1="130" x2="160" y2="160" />
                    <line x1="220" y1="130" x2="220" y2="160" />
                    <line x1="280" y1="130" x2="280" y2="160" />
                    
                    {/* Paul & Betty children */}
                    <line x1="40" y1="210" x2="40" y2="230" />
                    <line x1="20" y1="230" x2="60" y2="230" />
                    <line x1="20" y1="230" x2="20" y2="260" />
                    <line x1="40" y1="230" x2="40" y2="260" />
                    <line x1="60" y1="230" x2="60" y2="260" />
                    
                    {/* Katie & James children */}
                    <line x1="160" y1="210" x2="160" y2="230" />
                    <line x1="140" y1="230" x2="180" y2="230" />
                    <line x1="140" y1="230" x2="140" y2="260" />
                    <line x1="180" y1="230" x2="180" y2="260" />
                    
                    {/* Russ & Marcia children */}
                    <line x1="220" y1="210" x2="220" y2="230" />
                    <line x1="200" y1="230" x2="240" y2="230" />
                    <line x1="200" y1="230" x2="200" y2="260" />
                    <line x1="240" y1="230" x2="240" y2="260" />
                    
                    {/* Wonil & Diane children */}
                    <line x1="280" y1="210" x2="280" y2="230" />
                    <line x1="260" y1="230" x2="300" y2="230" />
                    <line x1="260" y1="230" x2="260" y2="260" />
                    <line x1="300" y1="230" x2="300" y2="260" />
                  </g>
                  
                  {/* Generation 1 - Great-Grandparents */}
                  <g transform="translate(160, 20)">
                    <g transform="translate(-30, 0)">
                      <foreignObject x="-25" y="-20" width="50" height="50">
                        <div className="flex justify-center">
                          {renderTreeMapMember(familyTreeData.generation1[0], 'small')}
                        </div>
                      </foreignObject>
                    </g>
                    <g transform="translate(30, 0)">
                      <foreignObject x="-25" y="-20" width="50" height="50">
                        <div className="flex justify-center">
                          {renderTreeMapMember(familyTreeData.generation1[1], 'small')}
                        </div>
                      </foreignObject>
                    </g>
                  </g>
                  
                  {/* Generation 2 - Grandparents */}
                  <g transform="translate(160, 90)">
                    <g transform="translate(-60, 0)">
                      <foreignObject x="-25" y="-20" width="50" height="50">
                        <div className="flex justify-center">
                          {renderTreeMapMember(familyTreeData.generation2[0], 'small')}
                        </div>
                      </foreignObject>
                    </g>
                    <g transform="translate(60, 0)">
                      <foreignObject x="-25" y="-20" width="50" height="50">
                        <div className="flex justify-center">
                          {renderTreeMapMember(familyTreeData.generation2[1], 'small')}
                        </div>
                      </foreignObject>
                    </g>
                  </g>
                  
                  {/* Generation 3 - Parents & Aunts/Uncles */}
                  <g transform="translate(0, 160)">
                    {/* Paul & Betty */}
                    <g transform="translate(40, 0)">
                      <g transform="translate(-10, 0)">
                        <foreignObject x="-25" y="-20" width="50" height="50">
                          <div className="flex justify-center">
                            {renderTreeMapMember(familyTreeData.generation3[0], 'small')}
                          </div>
                        </foreignObject>
                      </g>
                      <g transform="translate(10, 0)">
                        <foreignObject x="-25" y="-20" width="50" height="50">
                          <div className="flex justify-center">
                            {renderTreeMapMember(familyTreeData.generation3[1], 'small')}
                          </div>
                        </foreignObject>
                      </g>
                    </g>
                    
                    {/* Katie & James */}
                    <g transform="translate(160, 0)">
                      <g transform="translate(-10, 0)">
                        <foreignObject x="-25" y="-20" width="50" height="50">
                          <div className="flex justify-center">
                            {renderTreeMapMember(familyTreeData.generation3[2], 'small')}
                          </div>
                        </foreignObject>
                      </g>
                      <g transform="translate(10, 0)">
                        <foreignObject x="-25" y="-20" width="50" height="50">
                          <div className="flex justify-center">
                            {renderTreeMapMember(familyTreeData.generation3[3], 'small')}
                          </div>
                        </foreignObject>
                      </g>
                    </g>
                    
                    {/* Russ & Marcia */}
                    <g transform="translate(220, 0)">
                      <g transform="translate(-10, 0)">
                        <foreignObject x="-25" y="-20" width="50" height="50">
                          <div className="flex justify-center">
                            {renderTreeMapMember(familyTreeData.generation3[4], 'small')}
                          </div>
                        </foreignObject>
                      </g>
                      <g transform="translate(10, 0)">
                        <foreignObject x="-25" y="-20" width="50" height="50">
                          <div className="flex justify-center">
                            {renderTreeMapMember(familyTreeData.generation3[5], 'small')}
                          </div>
                        </foreignObject>
                      </g>
                    </g>
                    
                    {/* Wonil & Diane */}
                    <g transform="translate(280, 0)">
                      <g transform="translate(-10, 0)">
                        <foreignObject x="-25" y="-20" width="50" height="50">
                          <div className="flex justify-center">
                            {renderTreeMapMember(familyTreeData.generation3[6], 'small')}
                          </div>
                        </foreignObject>
                      </g>
                      <g transform="translate(10, 0)">
                        <foreignObject x="-25" y="-20" width="50" height="50">
                          <div className="flex justify-center">
                            {renderTreeMapMember(familyTreeData.generation3[7], 'small')}
                          </div>
                        </foreignObject>
                      </g>
                    </g>
                  </g>
                  
                  {/* Generation 4 - Children/Cousins */}
                  <g transform="translate(0, 260)">
                    {/* Peter, Jess, James (Paul & Betty's children) */}
                    <foreignObject x="-5" y="-20" width="50" height="50">
                      <div className="flex justify-center">
                        {renderTreeMapMember(familyTreeData.generation4[0], 'small')}
                      </div>
                    </foreignObject>
                    <foreignObject x="25" y="-20" width="50" height="50">
                      <div className="flex justify-center">
                        {renderTreeMapMember(familyTreeData.generation4[1], 'small')}
                      </div>
                    </foreignObject>
                    <foreignObject x="45" y="-20" width="50" height="50">
                      <div className="flex justify-center">
                        {renderTreeMapMember(familyTreeData.generation4[2], 'small')}
                      </div>
                    </foreignObject>
                    
                    {/* Matt, Amanda (Katie & James's children) */}
                    <foreignObject x="125" y="-20" width="50" height="50">
                      <div className="flex justify-center">
                        {renderTreeMapMember(familyTreeData.generation4[3], 'small')}
                      </div>
                    </foreignObject>
                    <foreignObject x="165" y="-20" width="50" height="50">
                      <div className="flex justify-center">
                        {renderTreeMapMember(familyTreeData.generation4[4], 'small')}
                      </div>
                    </foreignObject>
                    
                    {/* Christina, Will (Russ & Marcia's children) */}
                    <foreignObject x="185" y="-20" width="50" height="50">
                      <div className="flex justify-center">
                        {renderTreeMapMember(familyTreeData.generation4[5], 'small')}
                      </div>
                    </foreignObject>
                    <foreignObject x="225" y="-20" width="50" height="50">
                      <div className="flex justify-center">
                        {renderTreeMapMember(familyTreeData.generation4[6], 'small')}
                      </div>
                    </foreignObject>
                    
                    {/* McKenna, Andy (Wonil & Diane's children) */}
                    <foreignObject x="245" y="-20" width="50" height="50">
                      <div className="flex justify-center">
                        {renderTreeMapMember(familyTreeData.generation4[7], 'small')}
                      </div>
                    </foreignObject>
                    <foreignObject x="285" y="-20" width="50" height="50">
                      <div className="flex justify-center">
                        {renderTreeMapMember(familyTreeData.generation4[8], 'small')}
                      </div>
                    </foreignObject>
                  </g>
                </svg>
                
                {/* Legend */}
                <div className="mt-4 flex items-center justify-center gap-4 text-xs text-[#8BAAA0]">
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-[#6B8E7F]"></div>
                    <span>Click to view details</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Member Detail Dialog */}
      <Dialog open={selectedMember !== null} onOpenChange={() => setSelectedMember(null)}>
        <DialogContent 
          className="max-w-sm"
          style={{ 
            backgroundColor: themeColors.background,
            borderColor: `${themeColors.border}60`,
            color: themeColors.text
          }}
        >
          {selectedMember && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3" style={{ color: themeColors.text }}>
                  <Avatar 
                    className="w-16 h-16 ring-2"
                    style={{ '--tw-ring-color': `${themeColors.primary}66` } as any}
                  >
                    <AvatarImage 
                      src={selectedMember.avatar} 
                      alt={selectedMember.name}
                      className="object-cover"
                      style={selectedMember.id === 'maryjane' ? { objectPosition: 'center 100%' } : undefined}
                    />
                    <AvatarFallback 
                      style={{
                        background: `linear-gradient(to br, ${themeColors.primary}, ${themeColors.primaryDark})`
                      }}
                      className="text-white"
                    >
                      {selectedMember.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <span>{selectedMember.name}</span>
                      {selectedMember.isDeceased && (
                        <Badge 
                          variant="outline"
                          style={{ 
                            backgroundColor: `${themeColors.backgroundSecondary}80`,
                            color: themeColors.textMuted,
                            borderColor: themeColors.border
                          }}
                        >
                          ✝ Deceased
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm" style={{ color: themeColors.textMuted }}>{selectedMember.relationship}</p>
                  </div>
                </DialogTitle>
                <DialogDescription style={{ color: themeColors.textMuted }}>
                  View family member details and contact information
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4 mt-4">
                {selectedMember.location && (
                  <div 
                    className="flex items-center gap-3 p-3 rounded-lg border"
                    style={{ 
                      backgroundColor: `${themeColors.backgroundSecondary}60`,
                      borderColor: `${themeColors.border}40`
                    }}
                  >
                    <MapPin className="w-4 h-4" style={{ color: themeColors.textMuted }} />
                    <div>
                      <p className="text-xs" style={{ color: themeColors.textMuted }}>Location</p>
                      <p className="text-sm" style={{ color: themeColors.text }}>{selectedMember.location}</p>
                    </div>
                  </div>
                )}
                
                {selectedMember.birthYear && (
                  <div 
                    className="flex items-center gap-3 p-3 rounded-lg border"
                    style={{ 
                      backgroundColor: `${themeColors.backgroundSecondary}60`,
                      borderColor: `${themeColors.border}40`
                    }}
                  >
                    <Calendar className="w-4 h-4" style={{ color: themeColors.textMuted }} />
                    <div>
                      <p className="text-xs" style={{ color: themeColors.textMuted }}>Born</p>
                      <p className="text-sm" style={{ color: themeColors.text }}>
                        {selectedMember.birthYear}
                        {selectedMember.deathYear && ` - ${selectedMember.deathYear}`}
                      </p>
                    </div>
                  </div>
                )}
                
                {selectedMember.parents && (
                  <div 
                    className="flex items-center gap-3 p-3 rounded-lg border"
                    style={{ 
                      backgroundColor: `${themeColors.backgroundSecondary}60`,
                      borderColor: `${themeColors.border}40`
                    }}
                  >
                    <Users className="w-4 h-4" style={{ color: themeColors.textMuted }} />
                    <div>
                      <p className="text-xs" style={{ color: themeColors.textMuted }}>Parents</p>
                      <p className="text-sm" style={{ color: themeColors.text }}>{selectedMember.parents}</p>
                    </div>
                  </div>
                )}
                
                <div className="flex gap-2 pt-2">
                  <Button 
                    className="flex-1 border"
                    size="sm"
                    style={{ 
                      backgroundColor: `${themeColors.primaryMuted}40`,
                      color: themeColors.text,
                      borderColor: `${themeColors.border}60`
                    }}
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Message
                  </Button>
                  <Button 
                    className="flex-1 border"
                    size="sm"
                    style={{ 
                      backgroundColor: `${themeColors.primaryMuted}40`,
                      color: themeColors.text,
                      borderColor: `${themeColors.border}60`
                    }}
                  >
                    <Phone className="w-4 h-4 mr-2" />
                    Call
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}