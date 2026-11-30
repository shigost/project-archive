import { motion, AnimatePresence } from 'motion/react';
import { useState, useRef } from 'react';
import { X, Users, ChevronDown, ChevronUp, Heart, Calendar, MapPin, List, Network, MessageCircle, Phone, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';
import { Button } from './ui/button';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import logoMark from 'figma:asset/7d61bae21edb540acd08d935204b46b3daa2914f.png';
import { familyMemberPhotos } from '../data/familyData';
import { useTheme } from './ThemeContext';

interface FamilyTreeViewEnhancedProps {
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

export function FamilyTreeViewEnhanced({ onClose }: FamilyTreeViewEnhancedProps) {
  const [viewMode, setViewMode] = useState<'list' | 'map'>('map');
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
    setZoomLevel(prev => Math.min(prev + 0.25, 3));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 0.25, 0.5));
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

  const renderTreeMapMember = (member: FamilyMember) => {
    return (
      <motion.div
        key={member.id}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        onClick={(e) => {
          e.stopPropagation();
          setSelectedMember(member);
        }}
        className="flex flex-col items-center cursor-pointer"
      >
        <div className="relative mb-1.5">
          <div className={`${member.isDeceased ? 'opacity-60' : ''}`}>
            <Avatar 
              className="w-16 h-16 ring-2 shadow-lg"
              style={{ 
                '--tw-ring-color': themeColors.primary + '80',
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
              className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full flex items-center justify-center border-2"
              style={{ 
                backgroundColor: themeColors.backgroundSecondary,
                borderColor: themeColors.border
              }}
            >
              <span className="text-[9px]" style={{ color: themeColors.textMuted }}>✝</span>
            </div>
          )}
        </div>
        <p className="text-xs text-center leading-tight font-medium max-w-[70px]" style={{ color: themeColors.text }}>
          {member.name.split(' ')[0]}
        </p>
        <p className="text-[9px] text-center opacity-70" style={{ color: themeColors.textMuted }}>
          {member.relationship}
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
                <p className="text-xs" style={{ color: themeColors.textMuted }}>21 Members • 4 Generations</p>
              </div>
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

        {/* Tree Map View - Full Screen */}
        <div className="flex-1 relative overflow-hidden">
          {/* Zoom Controls */}
          <div className="absolute top-4 right-4 z-20 flex flex-col gap-2 shadow-xl">
            <Button
              onClick={handleZoomIn}
              size="icon"
              className="h-11 w-11 rounded-xl shadow-lg border-2"
              style={{ 
                backgroundColor: `${themeColors.backgroundSecondary}`,
                color: themeColors.text,
                borderColor: `${themeColors.border}60`
              }}
              title="Zoom In"
            >
              <ZoomIn className="w-5 h-5" />
            </Button>
            <Button
              onClick={handleZoomOut}
              size="icon"
              className="h-11 w-11 rounded-xl shadow-lg border-2"
              style={{ 
                backgroundColor: `${themeColors.backgroundSecondary}`,
                color: themeColors.text,
                borderColor: `${themeColors.border}60`
              }}
              title="Zoom Out"
            >
              <ZoomOut className="w-5 h-5" />
            </Button>
            <Button
              onClick={handleResetView}
              size="icon"
              className="h-11 w-11 rounded-xl shadow-lg border-2"
              style={{ 
                backgroundColor: `${themeColors.backgroundSecondary}`,
                color: themeColors.text,
                borderColor: `${themeColors.border}60`
              }}
              title="Reset View"
            >
              <Maximize2 className="w-5 h-5" />
            </Button>
          </div>

          {/* Instructions */}
          <div 
            className="absolute top-4 left-4 z-20 px-4 py-2 rounded-xl text-sm shadow-xl border-2"
            style={{ 
              backgroundColor: `${themeColors.backgroundSecondary}`,
              color: themeColors.text,
              borderColor: `${themeColors.border}60`
            }}
          >
            <div className="flex items-center gap-2">
              <span className="text-lg">🖱️</span>
              <span className="hidden sm:inline">Drag to pan · Use +/− to zoom · Tap members for details</span>
              <span className="sm:hidden">Drag · Zoom · Tap</span>
            </div>
          </div>

          {/* Tree Container with Pan & Zoom */}
          <div 
            className="h-full w-full overflow-hidden flex items-center justify-center select-none"
            style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <div
              style={{
                transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoomLevel})`,
                transition: isDragging ? 'none' : 'transform 0.2s ease-out',
              }}
              className="py-12"
            >
              {/* SVG Tree Map - 2.5x larger for better visibility */}
              <svg className="w-full h-auto" viewBox="0 0 900 1200" preserveAspectRatio="xMidYMid meet" style={{ minWidth: '900px', minHeight: '1200px' }}>
                {/* Connection Lines - Thicker and more visible */}
                <g stroke={themeColors.primary} strokeWidth="3" fill="none" opacity="0.4">
                  {/* Gen 1 to Gen 2 */}
                  <line x1="450" y1="110" x2="450" y2="170" />
                  <line x1="280" y1="170" x2="620" y2="170" />
                  <line x1="280" y1="170" x2="280" y2="250" />
                  <line x1="620" y1="170" x2="620" y2="250" />
                  
                  {/* Gen 2 to Gen 3 - Main vertical */}
                  <line x1="450" y1="330" x2="450" y2="390" />
                  
                  {/* Gen 3 horizontal distribution */}
                  <line x1="120" y1="390" x2="780" y2="390" />
                  
                  {/* Gen 3 to Gen 4 connectors */}
                  <line x1="120" y1="390" x2="120" y2="480" />
                  <line x1="280" y1="390" x2="280" y2="480" />
                  <line x1="450" y1="390" x2="450" y2="480" />
                  <line x1="620" y1="390" x2="620" y2="480" />
                  <line x1="780" y1="390" x2="780" y2="480" />
                  
                  {/* Gen 3 to Gen 4 branches */}
                  {/* Branch 1 */}
                  <line x1="120" y1="640" x2="120" y2="700" />
                  <line x1="50" y1="700" x2="190" y2="700" />
                  <line x1="50" y1="700" x2="50" y2="800" />
                  <line x1="120" y1="700" x2="120" y2="800" />
                  <line x1="190" y1="700" x2="190" y2="800" />
                  
                  {/* Branch 2 */}
                  <line x1="450" y1="640" x2="450" y2="700" />
                  <line x1="380" y1="700" x2="520" y2="700" />
                  <line x1="380" y1="700" x2="380" y2="800" />
                  <line x1="520" y1="700" x2="520" y2="800" />
                  
                  {/* Branch 3 */}
                  <line x1="620" y1="640" x2="620" y2="700" />
                  <line x1="550" y1="700" x2="690" y2="700" />
                  <line x1="550" y1="700" x2="550" y2="800" />
                  <line x1="690" y1="700" x2="690" y2="800" />
                  
                  {/* Branch 4 */}
                  <line x1="780" y1="640" x2="780" y2="700" />
                  <line x1="710" y1="700" x2="850" y2="700" />
                  <line x1="710" y1="700" x2="710" y2="800" />
                  <line x1="850" y1="700" x2="850" y2="800" />
                </g>
                
                {/* Generation 1 - Great-Grandparents */}
                <g transform="translate(450, 70)">
                  <g transform="translate(-80, 0)">
                    <foreignObject x="-50" y="-50" width="100" height="110">
                      <div className="flex justify-center">
                        {renderTreeMapMember(familyTreeData.generation1[0])}
                      </div>
                    </foreignObject>
                  </g>
                  <g transform="translate(80, 0)">
                    <foreignObject x="-50" y="-50" width="100" height="110">
                      <div className="flex justify-center">
                        {renderTreeMapMember(familyTreeData.generation1[1])}
                      </div>
                    </foreignObject>
                  </g>
                </g>
                
                {/* Generation 2 - Grandparents */}
                <g transform="translate(450, 250)">
                  <g transform="translate(-170, 0)">
                    <foreignObject x="-50" y="-50" width="100" height="110">
                      <div className="flex justify-center">
                        {renderTreeMapMember(familyTreeData.generation2[0])}
                      </div>
                    </foreignObject>
                  </g>
                  <g transform="translate(170, 0)">
                    <foreignObject x="-50" y="-50" width="100" height="110">
                      <div className="flex justify-center">
                        {renderTreeMapMember(familyTreeData.generation2[1])}
                      </div>
                    </foreignObject>
                  </g>
                </g>
                
                {/* Generation 3 - Parents & Aunts/Uncles */}
                <g transform="translate(0, 480)">
                  {/* Branch 1: Michael & Jennifer */}
                  <g transform="translate(120, 0)">
                    <g transform="translate(-40, 0)">
                      <foreignObject x="-45" y="-50" width="90" height="110">
                        <div className="flex justify-center">
                          {renderTreeMapMember(familyTreeData.generation3[0])}
                        </div>
                      </foreignObject>
                    </g>
                    <g transform="translate(40, 0)">
                      <foreignObject x="-45" y="-50" width="90" height="110">
                        <div className="flex justify-center">
                          {renderTreeMapMember(familyTreeData.generation3[1])}
                        </div>
                      </foreignObject>
                    </g>
                    <text x="0" y="90" textAnchor="middle" fontSize="14" fill={themeColors.textMuted} opacity="0.8">
                      Michael & Jennifer
                    </text>
                  </g>
                  
                  {/* Branch 2: Sarah & David */}
                  <g transform="translate(450, 0)">
                    <g transform="translate(-40, 0)">
                      <foreignObject x="-45" y="-50" width="90" height="110">
                        <div className="flex justify-center">
                          {renderTreeMapMember(familyTreeData.generation3[2])}
                        </div>
                      </foreignObject>
                    </g>
                    <g transform="translate(40, 0)">
                      <foreignObject x="-45" y="-50" width="90" height="110">
                        <div className="flex justify-center">
                          {renderTreeMapMember(familyTreeData.generation3[3])}
                        </div>
                      </foreignObject>
                    </g>
                    <text x="0" y="90" textAnchor="middle" fontSize="14" fill={themeColors.textMuted} opacity="0.8">
                      Sarah & David
                    </text>
                  </g>
                  
                  {/* Branch 3: Thomas & Lisa */}
                  <g transform="translate(620, 0)">
                    <g transform="translate(-40, 0)">
                      <foreignObject x="-45" y="-50" width="90" height="110">
                        <div className="flex justify-center">
                          {renderTreeMapMember(familyTreeData.generation3[4])}
                        </div>
                      </foreignObject>
                    </g>
                    <g transform="translate(40, 0)">
                      <foreignObject x="-45" y="-50" width="90" height="110">
                        <div className="flex justify-center">
                          {renderTreeMapMember(familyTreeData.generation3[5])}
                        </div>
                      </foreignObject>
                    </g>
                    <text x="0" y="90" textAnchor="middle" fontSize="14" fill={themeColors.textMuted} opacity="0.8">
                      Thomas & Lisa
                    </text>
                  </g>
                  
                  {/* Branch 4: Christopher & Amanda */}
                  <g transform="translate(780, 0)">
                    <g transform="translate(-40, 0)">
                      <foreignObject x="-45" y="-50" width="90" height="110">
                        <div className="flex justify-center">
                          {renderTreeMapMember(familyTreeData.generation3[6])}
                        </div>
                      </foreignObject>
                    </g>
                    <g transform="translate(40, 0)">
                      <foreignObject x="-45" y="-50" width="90" height="110">
                        <div className="flex justify-center">
                          {renderTreeMapMember(familyTreeData.generation3[7])}
                        </div>
                      </foreignObject>
                    </g>
                    <text x="0" y="90" textAnchor="middle" fontSize="14" fill={themeColors.textMuted} opacity="0.8">
                      Christopher & Amanda
                    </text>
                  </g>
                </g>
                
                {/* Generation 4 - Children/Cousins */}
                <g transform="translate(0, 800)">
                  {/* Michael & Jennifer's children */}
                  <foreignObject x="10" y="-50" width="90" height="110">
                    <div className="flex justify-center">
                      {renderTreeMapMember(familyTreeData.generation4[0])}
                    </div>
                  </foreignObject>
                  <foreignObject x="80" y="-50" width="90" height="110">
                    <div className="flex justify-center">
                      {renderTreeMapMember(familyTreeData.generation4[1])}
                    </div>
                  </foreignObject>
                  <foreignObject x="150" y="-50" width="90" height="110">
                    <div className="flex justify-center">
                      {renderTreeMapMember(familyTreeData.generation4[2])}
                    </div>
                  </foreignObject>
                  
                  {/* Sarah & David's children */}
                  <foreignObject x="340" y="-50" width="90" height="110">
                    <div className="flex justify-center">
                      {renderTreeMapMember(familyTreeData.generation4[3])}
                    </div>
                  </foreignObject>
                  <foreignObject x="480" y="-50" width="90" height="110">
                    <div className="flex justify-center">
                      {renderTreeMapMember(familyTreeData.generation4[4])}
                    </div>
                  </foreignObject>
                  
                  {/* Thomas & Lisa's children */}
                  <foreignObject x="510" y="-50" width="90" height="110">
                    <div className="flex justify-center">
                      {renderTreeMapMember(familyTreeData.generation4[5])}
                    </div>
                  </foreignObject>
                  <foreignObject x="650" y="-50" width="90" height="110">
                    <div className="flex justify-center">
                      {renderTreeMapMember(familyTreeData.generation4[6])}
                    </div>
                  </foreignObject>
                  
                  {/* Christopher & Amanda's children */}
                  <foreignObject x="670" y="-50" width="90" height="110">
                    <div className="flex justify-center">
                      {renderTreeMapMember(familyTreeData.generation4[7])}
                    </div>
                  </foreignObject>
                  <foreignObject x="810" y="-50" width="90" height="110">
                    <div className="flex justify-center">
                      {renderTreeMapMember(familyTreeData.generation4[8])}
                    </div>
                  </foreignObject>
                </g>
              </svg>
            </div>
          </div>
          
          {/* Zoom Level Indicator */}
          <div 
            className="absolute bottom-4 right-4 px-3 py-2 rounded-xl text-sm font-medium shadow-lg border-2"
            style={{ 
              backgroundColor: `${themeColors.backgroundSecondary}`,
              color: themeColors.text,
              borderColor: `${themeColors.border}60`
            }}
          >
            {Math.round(zoomLevel * 100)}%
          </div>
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
