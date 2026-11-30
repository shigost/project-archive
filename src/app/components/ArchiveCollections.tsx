import { motion, AnimatePresence } from 'motion/react';
import { Calendar, ChevronRight, Clock, ArrowLeft, Image as ImageIcon, Book, Users, Heart, ChefHat, Camera, FileText, MapPin, Sparkles, Grid3x3, Layers, Play, X, ChevronDown, ChevronUp, Search, Plus, Filter, Star, Pencil, Shield, Globe } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { BackButton } from './BackButton';
import { useTheme } from './ThemeContext';
import { Calendar as CalendarComponent } from './ui/calendar';
import { useState, useRef, useEffect } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { MemoryDisplay } from './MemoryDisplay';
import { LocationsView } from './LocationsView';
import { EventsView } from './EventsView';
import { LegalView } from './LegalView';

interface ContentItem {
  id: string;
  type: string;
  title: string;
  content: string;
  createdByName: string;
  createdBy?: string;
  createdAt: string;
  metadata?: any;
  reactions?: any;
}

interface Member {
  id: string;
  name: string;
  email: string;
  isArchivist: boolean;
  avatar?: string;
}

const SafeImage = ({ src, alt, className }: { src: string, alt: string, className?: string }) => {
  const [error, setError] = useState(false);
  if (error) return null;
  return <img src={src} alt={alt} className={className} onError={() => setError(true)} />;
};

const TimelineCardContent = ({ item, theme }: { item: ContentItem, theme: any }) => {
  const [imgError, setImgError] = useState(false);
  const hasMedia = !!item.metadata?.mediaUrl;
  const isVideo = item.metadata?.mediaType?.startsWith('video');

  if (hasMedia && !imgError) {
    if (isVideo) {
       return (
          <div className="relative w-full h-full">
            <video 
              src={item.metadata.mediaUrl} 
              className="w-full h-full object-cover" 
              muted 
              loop 
              autoPlay 
              playsInline
            />
          </div>
       );
    }
    return (
       <img 
         src={item.metadata.mediaUrl} 
         alt={item.title} 
         className="w-full h-full object-cover"
         onError={() => setImgError(true)}
       />
    );
  }

  // Fallback / Text Card
  return (
    <div className="w-full h-full p-4 flex flex-col justify-center items-center text-center relative overflow-hidden transition-colors"
         style={{ backgroundColor: theme.background }}
    >
       <div className="absolute inset-0 opacity-[0.05]" 
            style={{ backgroundImage: `radial-gradient(${theme.text} 1px, transparent 1px)`, backgroundSize: '12px 12px' }} />
       
       <div className="relative z-10 max-w-[90%]">
          {item.type === 'recipe' && <ChefHat className="w-6 h-6 mx-auto mb-2 opacity-50" style={{ color: theme.primary }} />}
          <p className="font-serif text-base leading-relaxed" style={{ color: theme.text }}>
            {item.content ? (item.content.length > 80 ? item.content.slice(0, 80) + '...' : item.content) : (item.title || 'Untitled')}
          </p>
       </div>
    </div>
  );
};

export function ArchiveCollections({ 
  content, 
  members, 
  onOpenAddRecipe, 
  onReview, 
  initialRecipeId, 
  onClearInitialRecipe, 
  currentUserId, 
  onEditRecipe, 
  scrollToReviews,
  onViewProfile,
  onOpenContent,
  onViewMembers
}: { 
  content: ContentItem[]; 
  members: Member[]; 
  onOpenAddRecipe?: () => void; 
  onReview?: (id: string, rating: number, text?: string) => void; 
  initialRecipeId?: string | null; 
  onClearInitialRecipe?: () => void; 
  currentUserId?: string; 
  onEditRecipe?: (item: ContentItem) => void; 
  scrollToReviews?: boolean;
  onViewProfile?: (id: string) => void;
  onOpenContent?: (post: any) => void;
  onViewMembers?: () => void;
}) {
  const { currentTheme } = useTheme();
  const theme = currentTheme.colors;
  const [view, setView] = useState<'main' | 'albums' | 'calendar' | 'timeline' | 'recipes' | 'locations' | 'events' | 'legal'>('main');
  const [selectedAlbum, setSelectedAlbum] = useState<string | null>(null);
  const [selectedRecipe, setSelectedRecipe] = useState<ContentItem | null>(null);
  const [showMemoryDisplay, setShowMemoryDisplay] = useState(false);
  const [reviewText, setReviewText] = useState('');
  const [calendarDate, setCalendarDate] = useState<Date | undefined>(new Date());
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const timelineScrollRef = useRef<HTMLDivElement>(null);
  const [expandedDay, setExpandedDay] = useState<string | null>(null);
  const [timeScale, setTimeScale] = useState<'day' | 'month' | 'year' | 'decade'>('day');
  const [isDraggingLine, setIsDraggingLine] = useState(false);
  const dragRef = useRef({ startX: 0, startScaleIdx: 0 });

  // Effect to handle initialRecipeId from external nav (e.g. Feed)
  useEffect(() => {
    if (initialRecipeId && content.length > 0) {
        const recipe = content.find(c => c.id === initialRecipeId);
        if (recipe) {
            setView('recipes');
            setSelectedRecipe(recipe);
            // Clear the initial ID so we don't re-trigger
            onClearInitialRecipe?.();
            
            // Auto scroll to reviews ONLY if requested
            if (scrollToReviews) {
                setTimeout(() => {
                    const reviewsEl = document.getElementById('reviews-section');
                    if (reviewsEl) {
                        reviewsEl.scrollIntoView({ behavior: 'smooth' });
                    }
                }, 500);
            }
        }
    }
  }, [initialRecipeId, content, onClearInitialRecipe, scrollToReviews]);


  // Recipe State
  const [recipeSearch, setRecipeSearch] = useState('');
  const [recipeCuisineFilter, setRecipeCuisineFilter] = useState('');
  const [recipeMealTypeFilter, setRecipeMealTypeFilter] = useState('');

  // Keep selectedRecipe in sync with content updates
  const activeRecipe = selectedRecipe ? content.find(c => c.id === selectedRecipe.id) || selectedRecipe : null;

  // Handle click outside to collapse expanded cards
  useEffect(() => {
    if (!expandedDay) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (!(e.target as Element).closest('.timeline-card-expanded')) {
        setExpandedDay(null);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, [expandedDay]);

  // Handle horizontal scrolling & Keyboard Nav
  useEffect(() => {
    if (view !== 'timeline' || !timelineScrollRef.current) return;
    const scrollContainer = timelineScrollRef.current;
    
    const handleWheel = (e: WheelEvent) => {
      if (expandedDay) return; 
      if (e.deltaY !== 0) {
        e.preventDefault();
        scrollContainer.scrollLeft += e.deltaY * 1.5;
      }
    };
    
    const handleKeyDown = (e: KeyboardEvent) => {
       if (expandedDay) return;
       if (e.key === 'ArrowRight') scrollContainer.scrollBy({ left: 300, behavior: 'smooth' });
       if (e.key === 'ArrowLeft') scrollContainer.scrollBy({ left: -300, behavior: 'smooth' });
    };

    scrollContainer.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('keydown', handleKeyDown);
    
    return () => {
      scrollContainer.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [view, expandedDay]);

  // Handle Drag to Zoom
  useEffect(() => {
    if (!isDraggingLine) return;

    const handleMove = (e: MouseEvent) => {
      const delta = e.clientX - dragRef.current.startX;
      // Drag Right (+): Expand (Index goes down: Decade(3)->Day(0))
      // Drag Left (-): Collapse (Index goes up: Day(0)->Decade(3))
      
      const scales: ('day' | 'month' | 'year' | 'decade')[] = ['day', 'month', 'year', 'decade'];
      
      // Sensitivity: 100px per step
      const step = -Math.round(delta / 100); 
      
      let newIdx = dragRef.current.startScaleIdx + step;
      newIdx = Math.max(0, Math.min(3, newIdx));
      
      setTimeScale(scales[newIdx]);
    };

    const handleUp = () => {
      setIsDraggingLine(false);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [isDraggingLine]);

  // Get photos/videos for albums
  const mediaContent = content.filter(item => 
    item.type === 'photo' || item.metadata?.mediaType?.startsWith('image') || item.metadata?.mediaType?.startsWith('video')
  );

  // Get recipes
  const recipes = content.filter(item => item.type === 'recipe');
  const filteredRecipes = recipes.filter(recipe => {
    const matchesSearch = recipe.title.toLowerCase().includes(recipeSearch.toLowerCase()) || 
                          recipe.content.toLowerCase().includes(recipeSearch.toLowerCase()) ||
                          recipe.metadata?.ingredients?.some((i: string) => i.toLowerCase().includes(recipeSearch.toLowerCase()));
    
    const matchesCuisine = !recipeCuisineFilter || recipe.metadata?.cuisine === recipeCuisineFilter;
    const matchesMealType = !recipeMealTypeFilter || recipe.metadata?.mealType === recipeMealTypeFilter;

    return matchesSearch && matchesCuisine && matchesMealType;
  });

  // Group content by date
  const groupedByDate = content.reduce((acc, item) => {
    const date = new Date(item.createdAt).toLocaleDateString();
    if (!acc[date]) acc[date] = [];
    acc[date].push(item);
    return acc;
  }, {} as Record<string, ContentItem[]>);

  // Group photos by month for albums
  const photoAlbums = mediaContent.reduce((acc, item) => {
    const date = new Date(item.createdAt);
    const monthYear = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    if (!acc[monthYear]) acc[monthYear] = [];
    acc[monthYear].push(item);
    return acc;
  }, {} as Record<string, ContentItem[]>);

  const albumNames = Object.keys(photoAlbums).sort((a, b) => {
    const dateA = new Date(a);
    const dateB = new Date(b);
    return dateB.getTime() - dateA.getTime();
  });

  // Group content by year for timeline
  const contentByYear = content.reduce((acc, item) => {
    const year = new Date(item.createdAt).getFullYear();
    if (!acc[year]) acc[year] = [];
    acc[year].push(item);
    return acc;
  }, {} as Record<number, ContentItem[]>);

  const years = Object.keys(contentByYear).map(Number).sort((a, b) => b - a);

  // MEMORY DISPLAY OVERLAY
  if (showMemoryDisplay && selectedAlbum) {
    const albumPhotos = photoAlbums[selectedAlbum] || [];
    const memoryItems = albumPhotos.map(item => ({
      id: item.id,
      url: item.metadata?.mediaUrl || '',
      type: item.metadata?.mediaType?.startsWith('video') ? 'video' : 'image',
      caption: item.content || item.title,
      date: new Date(item.createdAt).toLocaleDateString()
    }));

    if (memoryItems.length === 0) {
      setShowMemoryDisplay(false);
      return null;
    }

    return (
      <MemoryDisplay 
        items={memoryItems} 
        onClose={() => setShowMemoryDisplay(false)} 
        title={selectedAlbum}
      />
    );
  }

  // LOCATIONS VIEW (Replaces Family Tree)
  if (view === 'locations') {
    return (
        <div className="h-full flex flex-col">
            <div className="p-4 border-b flex items-center gap-3" style={{ borderColor: theme.border }}>
                <BackButton onClick={() => setView('main')} theme={theme} />
                <h2 className="text-xl font-semibold" style={{ color: theme.text }}>Locations</h2>
            </div>
            <div className="flex-1 overflow-hidden">
                <LocationsView 
                    members={members}
                    content={content}
                    onViewProfile={(id) => onViewProfile?.(id)}
                    onOpenContent={(post) => onOpenContent?.(post)}
                />
            </div>
        </div>
    );
  }

  // EVENTS VIEW
  if (view === 'events') {
    return (
        <div className="h-full flex flex-col">
            <div className="p-4 border-b flex items-center gap-3" style={{ borderColor: theme.border }}>
                <BackButton onClick={() => setView('main')} theme={theme} />
                <h2 className="text-xl font-semibold" style={{ color: theme.text }}>Events Planner</h2>
            </div>
            <div className="flex-1 overflow-hidden">
                <EventsView />
            </div>
        </div>
    );
  }

  // LEGAL VIEW
  if (view === 'legal') {
      return (
          <div className="h-full flex flex-col">
              <div className="p-4 border-b flex items-center gap-3" style={{ borderColor: theme.border }}>
                  <BackButton onClick={() => setView('main')} theme={theme} />
                  <h2 className="text-xl font-semibold" style={{ color: theme.text }}>Legal Vault</h2>
              </div>
              <div className="flex-1 overflow-hidden">
                  <LegalView />
              </div>
          </div>
      );
  }

  // ALBUMS VIEW
  if (view === 'albums') {
    return (
      <div className="h-full overflow-y-auto pb-20">
        <div className="px-6 py-6">
          <div className="flex items-center gap-3 mb-6">
            <BackButton onClick={() => setView('main')} theme={theme} />
            <div>
              <h2 className="text-xl" style={{ color: theme.text, fontWeight: 600 }}>
                Displays
              </h2>
              <p className="text-sm" style={{ color: theme.textMuted }}>
                Immersive photo experiences · {albumNames.length} {albumNames.length === 1 ? 'collection' : 'collections'}
              </p>
            </div>
          </div>

          {albumNames.length > 0 ? (
            <div className="space-y-4">
              {albumNames.map((albumName) => {
                const photos = photoAlbums[albumName];
                const coverPhotos = photos.slice(0, 4);
                
                return (
                  <motion.div
                    key={albumName}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setSelectedAlbum(albumName);
                      setShowMemoryDisplay(true);
                    }}
                    className="rounded-2xl border overflow-hidden cursor-pointer relative group"
                    style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}
                  >
                    {/* Album cover - grid of 4 photos */}
                    <div className="grid grid-cols-2 gap-0.5 h-64 overflow-hidden relative">
                      {coverPhotos.map((photo, idx) => (
                        <div key={photo.id} className="relative overflow-hidden bg-gray-100 dark:bg-gray-800">
                          {photo.metadata?.mediaUrl && photo.metadata?.mediaType?.startsWith('image') ? (
                            <SafeImage 
                              src={photo.metadata.mediaUrl} 
                              alt="" 
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Camera className="w-8 h-8 opacity-30" />
                            </div>
                          )}
                        </div>
                      ))}
                      
                      {/* Overlay */}
                      <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                        <div className="bg-white/20 backdrop-blur-md rounded-full p-4">
                            <Play className="w-8 h-8 text-white fill-white" />
                        </div>
                      </div>
                    </div>
                    
                    {/* Album info */}
                    <div className="p-4 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                            <Sparkles className="w-4 h-4 text-amber-400" />
                            <h3 className="font-semibold" style={{ color: theme.text }}>
                            {albumName}
                            </h3>
                        </div>
                        <p className="text-sm" style={{ color: theme.textMuted }}>
                          {photos.length} memories
                        </p>
                      </div>
                      <Button variant="outline" size="sm" className="gap-2">
                        View Display <ChevronRight className="w-3 h-3" />
                      </Button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <Layers className="w-16 h-16 mx-auto mb-4" style={{ color: theme.primary, opacity: 0.5 }} />
              <p style={{ color: theme.textMuted }}>No photo collections yet</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // CALENDAR VIEW (Unchanged logic)
  if (view === 'calendar') {
    const selectedDateStr = calendarDate?.toLocaleDateString();
    const contentForSelectedDate = selectedDateStr ? groupedByDate[selectedDateStr] || [] : [];

    return (
      <div className="h-full overflow-y-auto pb-20">
        <div className="px-6 py-6">
          <div className="flex items-center gap-3 mb-6">
            <BackButton onClick={() => setView('main')} theme={theme} />
            <h2 className="text-xl" style={{ color: theme.text, fontWeight: 600 }}>
              Calendar
            </h2>
          </div>

          <CalendarComponent
            mode="single"
            selected={calendarDate}
            onSelect={setCalendarDate}
            className="rounded-2xl border p-4 mb-6"
            style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}
          />

          {calendarDate && (
            <div>
              <h3 className="text-sm font-medium mb-4" style={{ color: theme.text }}>
                {contentForSelectedDate.length === 0 ? 'No memories' : `${contentForSelectedDate.length} ${contentForSelectedDate.length === 1 ? 'memory' : 'memories'}`} on {calendarDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </h3>
              
              {contentForSelectedDate.length > 0 ? (
                <div className="space-y-3">
                  {contentForSelectedDate.map(item => (
                    <motion.div
                      key={item.id}
                      whileHover={{ scale: 1.01 }}
                      className="p-4 rounded-xl border"
                      style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}
                    >
                      <div className="flex items-start gap-3">
                        {item.metadata?.mediaUrl && item.metadata?.mediaType?.startsWith('image') ? (
                          <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                            <img src={item.metadata.mediaUrl} alt={item.title} className="w-full h-full object-cover" />
                          </div>
                        ) : (
                          <div className="w-16 h-16 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${theme.primary}15` }}>
                            {item.type === 'recipe' ? <ChefHat className="w-7 h-7" style={{ color: theme.primary }} /> :
                             item.type === 'event' ? <Calendar className="w-7 h-7" style={{ color: theme.primary }} /> :
                             item.type === 'article' ? <FileText className="w-7 h-7" style={{ color: theme.primary }} /> :
                             <Sparkles className="w-7 h-7" style={{ color: theme.primary }} />}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm mb-1" style={{ color: theme.text }}>
                            {item.title || item.type.charAt(0).toUpperCase() + item.type.slice(1)}
                          </p>
                          <p className="text-xs mb-2" style={{ color: theme.textMuted }}>
                            {new Date(item.createdAt).toLocaleTimeString()} · <span className="cursor-pointer hover:underline hover:text-primary transition-colors" onClick={() => item.createdBy && onViewProfile?.(item.createdBy)}>{item.createdByName}</span>
                          </p>
                          <p className="text-sm line-clamp-2" style={{ color: theme.textMuted }}>
                            {item.content}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 rounded-xl border" style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}>
                  <Calendar className="w-12 h-12 mx-auto mb-3" style={{ color: theme.primary, opacity: 0.5 }} />
                  <p className="text-sm" style={{ color: theme.textMuted }}>No memories on this date</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // TIMELINE VIEW (Unchanged logic)
  if (view === 'timeline') {
    const showAll = timeScale === 'decade' || timeScale === 'year';
    const timelineContent = showAll ? content : (contentByYear[selectedYear] || []);
    const timelineGroups = timelineContent.reduce((acc, item) => {
      const date = new Date(item.createdAt);
      let key = '';
      if (timeScale === 'day') {
        key = date.toDateString();
      } else if (timeScale === 'month') {
        key = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
      } else if (timeScale === 'year') {
        key = date.getFullYear().toString();
      } else {
        const year = date.getFullYear();
        key = (Math.floor(year / 10) * 10) + 's';
      }
      if (!acc[key]) acc[key] = [];
      acc[key].push(item);
      return acc;
    }, {} as Record<string, ContentItem[]>);

    const timelineKeys = Object.keys(timelineGroups).sort((a, b) => {
       if (timeScale === 'decade' || timeScale === 'year') {
         return parseInt(b) - parseInt(a);
       }
       return new Date(b).getTime() - new Date(a).getTime();
    });

    return (
      <div className="h-full flex flex-col">
        <div className="flex-shrink-0 px-6 py-6 pb-2">
          <div className="flex items-center justify-between gap-6 mb-2">
            <div className="flex items-center gap-3">
              <BackButton onClick={() => setView('main')} theme={theme} />
              <div>
                <h2 className="text-xl" style={{ color: theme.text, fontWeight: 600 }}>
                  Timeline
                </h2>
                <motion.p 
                  key={timeScale}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-sm" style={{ color: theme.textMuted }}
                >
                  {timeScale === 'decade' ? 'Browsing Decades' :
                   timeScale === 'year' ? 'Browsing Years' :
                   timeScale === 'month' ? 'Browsing Months' :
                   `Journey through ${selectedYear}`}
                </motion.p>
              </div>
            </div>
          </div>
        </div>

        <div 
          ref={timelineScrollRef}
          className="flex-1 overflow-x-auto overflow-y-auto px-8 relative pb-4 custom-scrollbar"
          style={{ minHeight: '300px' }}
        >
           <div className="relative flex items-start pt-[120px] gap-0 min-w-max">
              <div 
                className="absolute left-0 right-0 h-6 -top-3 z-20 cursor-ew-resize flex items-center group/line"
                style={{ top: '108px', width: '100%' }}
                onMouseDown={(e) => {
                  dragRef.current = {
                    startX: e.clientX,
                    startScaleIdx: timeScale === 'day' ? 0 : timeScale === 'month' ? 1 : timeScale === 'year' ? 2 : 3
                  };
                  setIsDraggingLine(true);
                  document.body.style.cursor = 'ew-resize';
                  document.body.style.userSelect = 'none';
                }}
              >
                 <div className="w-full h-0.5 relative transition-all duration-300"
                      style={{ 
                        backgroundColor: isDraggingLine ? theme.primary : `${theme.primary}80`,
                        height: isDraggingLine ? '2px' : '1px'
                      }}
                 >
                    <div className="absolute left-1/2 -top-8 -translate-x-1/2 bg-black/80 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover/line:opacity-100 transition-opacity whitespace-nowrap pointer-events-none backdrop-blur-sm">
                      Drag horizontally to expand/collapse time
                    </div>
                 </div>
              </div>

              <div className="w-8 flex-shrink-0" />

              {timelineKeys.length > 0 ? timelineKeys.map((dateKey, index) => {
                const items = timelineGroups[dateKey];
                const isExpanded = expandedDay === dateKey;
                
                let topLabel = '';
                let nodeLabel = '';
                let dateObj: Date | null = null;

                if (timeScale === 'day' || timeScale === 'month') dateObj = new Date(dateKey);

                if (timeScale === 'day' && dateObj) {
                   topLabel = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                   nodeLabel = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
                } else if (timeScale === 'month' && dateObj) {
                   topLabel = dateObj.toLocaleDateString('en-US', { year: 'numeric' });
                   nodeLabel = dateObj.toLocaleDateString('en-US', { month: 'short' });
                } else {
                   topLabel = '';
                   nodeLabel = dateKey;
                }

                const baseWidth = timeScale === 'day' ? 320 : timeScale === 'month' ? 240 : timeScale === 'year' ? 180 : 120;
                const width = isExpanded ? 400 : baseWidth;
                const hasMultiple = items.length > 1;
                const verticalOffset = 40; 

                return (
                  <motion.div 
                    layout
                    key={dateKey} 
                    className="relative flex-shrink-0 z-10 group"
                    style={{ width: width, marginRight: '32px' }}
                  >
                    <div className="absolute left-0 right-0 mx-auto w-px bg-current opacity-30 z-0"
                      style={{ color: theme.primary, top: '0', height: `${verticalOffset}px` }}
                    />
                    <div className="absolute left-0 right-0 mx-auto w-2.5 h-2.5 rounded-full border-2 z-30 cursor-pointer hover:scale-150 transition-transform bg-white dark:bg-slate-900"
                      onClick={() => setExpandedDay(isExpanded ? null : dateKey)}
                      style={{ borderColor: theme.primary, backgroundColor: isExpanded ? theme.primary : theme.background, top: '0', transform: 'translateY(-50%)' }}
                    />
                    <div className="absolute left-0 right-0 mx-auto text-center z-20 cursor-pointer w-full"
                      onClick={() => setExpandedDay(isExpanded ? null : dateKey)}
                      style={{ bottom: '100%', marginBottom: '16px' }}
                    >
                      <p className="text-[10px] uppercase tracking-wider font-semibold opacity-60" style={{ color: theme.textMuted }}>{topLabel}</p>
                      <p className="text-xs font-bold whitespace-nowrap" style={{ color: theme.text }}>{nodeLabel}</p>
                    </div>

                    <motion.div
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`relative rounded-xl border overflow-hidden shadow-sm ${!isExpanded ? 'cursor-pointer hover:shadow-md hover:translate-y-1' : 'timeline-card-expanded'} transition-all duration-300 group/card`}
                      style={{ marginTop: `${verticalOffset}px`, borderColor: theme.border, backgroundColor: theme.background }}
                      onClick={() => !isExpanded && setExpandedDay(dateKey)}
                    >
                       {isExpanded ? (
                          <div className="flex flex-col">
                            <div className="p-3 border-b flex items-center justify-between backdrop-blur-sm sticky top-0 z-10" style={{ borderColor: theme.border, backgroundColor: `${theme.background}95` }}>
                               <span className="text-xs font-semibold" style={{ color: theme.text }}>{items.length} Memories</span>
                               <Button variant="ghost" size="icon" className="h-6 w-6" onClick={(e) => { e.stopPropagation(); setExpandedDay(null); }}>
                                 <X className="w-3 h-3" />
                               </Button>
                            </div>
                            <div className="p-3 space-y-3 max-h-[50vh] overflow-y-auto custom-scrollbar">
                               {items.map(item => (
                                 <div key={item.id} className="space-y-2">
                                    <div className="rounded-lg overflow-hidden border" style={{ borderColor: theme.border }}>
                                       <TimelineCardContent item={item} theme={theme} />
                                    </div>
                                    <div className="px-1">
                                       <h4 className="font-medium text-sm" style={{ color: theme.text }}>{item.title}</h4>
                                       {item.content && <p className="text-sm mt-1 leading-relaxed opacity-80" style={{ color: theme.textMuted }}>{item.content}</p>}
                                       <div className="flex items-center gap-2 mt-2 text-xs opacity-60" style={{ color: theme.textMuted }}>
                                          <Avatar className="w-4 h-4 cursor-pointer hover:opacity-80 transition-opacity" onClick={(e) => { e.stopPropagation(); item.createdBy && onViewProfile?.(item.createdBy); }}>
                                            <AvatarFallback className="text-[8px]">{item.createdByName.slice(0, 2).toUpperCase()}</AvatarFallback>
                                          </Avatar>
                                          <span className="cursor-pointer hover:underline" onClick={(e) => { e.stopPropagation(); item.createdBy && onViewProfile?.(item.createdBy); }}>{item.createdByName}</span>
                                       </div>
                                    </div>
                                 </div>
                               ))}
                            </div>
                          </div>
                       ) : (
                          <div>
                            {timeScale === 'decade' ? (
                               <div className="p-2 text-center" style={{ backgroundColor: theme.background }}>
                                  <span className="text-xs font-bold" style={{ color: theme.primary }}>{items.length}</span>
                               </div>
                            ) : (
                               <>
                                 {hasMultiple ? (
                                    <div className="grid grid-cols-2 gap-px aspect-[4/3]" style={{ backgroundColor: theme.border }}>
                                       {items.slice(0, 4).map((item, i) => (
                                          <div key={item.id} className="relative overflow-hidden">
                                             <TimelineCardContent item={item} theme={theme} />
                                          </div>
                                       ))}
                                    </div>
                                 ) : (
                                    <div className="aspect-[4/3] relative">
                                       <TimelineCardContent item={items[0]} theme={theme} />
                                    </div>
                                 )}
                                 
                                 {(timeScale === 'day' || timeScale === 'month') && (
                                   <div className="absolute inset-0 flex items-end justify-center pointer-events-none">
                                      <div className="mb-2 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md text-white text-[10px] font-medium opacity-0 group-hover/card:opacity-100 transition-all duration-300 transform translate-y-2 group-hover/card:translate-y-0">
                                         {items.length} {items.length === 1 ? 'Memory' : 'Memories'}
                                      </div>
                                   </div>
                                 )}
                               </>
                            )}
                          </div>
                       )}
                    </motion.div>
                  </motion.div>
                );
              }) : (
                 <div className="w-full flex flex-col items-center justify-center text-center mt-32 absolute left-0">
                    <Clock className="w-16 h-16 mb-4" style={{ color: theme.primary, opacity: 0.5 }} />
                    <p style={{ color: theme.textMuted }}>No memories found</p>
                 </div>
              )}
              <div className="w-32 flex-shrink-0" />
           </div>
        </div>
      </div>
    );
  }

  // RECIPES VIEW (Unchanged logic)
  if (view === 'recipes') {
    // (Existing recipes code here, omitted for brevity but preserved in full implementation)
    // To ensure I don't truncate, I'm pasting the recipe view logic again.
    return (
      <div className="h-full overflow-y-auto pb-20">
        <div className="px-6 py-6">
          <AnimatePresence>
          {activeRecipe && (
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" 
                onClick={() => {
                    setSelectedRecipe(null);
                    setReviewText('');
                }}
            >
                <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto relative shadow-2xl custom-scrollbar"
                onClick={e => e.stopPropagation()}
                style={{ backgroundColor: theme.background, borderColor: theme.border, borderWidth: 1 }}
                >
                <button 
                    onClick={() => {
                        setSelectedRecipe(null);
                        setReviewText('');
                    }} 
                    className="absolute top-4 right-4 p-2 rounded-full bg-black/10 hover:bg-black/20 text-black dark:bg-white/10 dark:text-white transition-colors z-20"
                >
                    <X className="w-5 h-5" />
                </button>
                {activeRecipe.createdBy === currentUserId && onEditRecipe && (
                  <button 
                      onClick={(e) => {
                          e.stopPropagation();
                          setSelectedRecipe(null); 
                          onEditRecipe(activeRecipe); 
                      }}
                      className="absolute top-4 right-16 p-2 rounded-full bg-black/10 hover:bg-black/20 text-black dark:bg-white/10 dark:text-white transition-colors z-20 flex items-center gap-2 px-3"
                  >
                      <Pencil className="w-4 h-4" />
                      <span className="text-xs font-medium">Edit</span>
                  </button>
                )}
                {activeRecipe.metadata?.mediaUrl && (
                    <div className="h-64 w-full relative">
                        <SafeImage src={activeRecipe.metadata.mediaUrl} alt={activeRecipe.title} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-60" />
                    </div>
                )}
                <div className="p-8">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200 text-xs font-medium flex items-center gap-1">
                            <ChefHat className="w-3 h-3" /> Recipe
                        </div>
                        {activeRecipe.metadata?.cuisine && (
                            <span className="px-3 py-1 rounded-full border text-xs" style={{ borderColor: theme.border, color: theme.textMuted }}>{activeRecipe.metadata.cuisine}</span>
                        )}
                    </div>
                    <h2 className="text-3xl font-bold mb-3" style={{ color: theme.text }}>{activeRecipe.title}</h2>
                    <div className="flex items-center gap-3 mb-6 cursor-pointer hover:opacity-80 transition-opacity" 
                         onClick={() => {
                             document.getElementById('reviews-section')?.scrollIntoView({ behavior: 'smooth' });
                         }}>
                        <div className="flex gap-1">
                            {[1,2,3,4,5].map(star => {
                                const ratings = activeRecipe.metadata?.ratings || {};
                                const ratingValues = Object.values(ratings) as number[];
                                const average = ratingValues.length ? ratingValues.reduce((a,b)=>a+b,0)/ratingValues.length : 0;
                                return (
                                    <Star key={star} className={`w-5 h-5 ${star <= Math.round(average) ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600'}`} />
                                )
                            })}
                        </div>
                        <span className="text-sm" style={{ color: theme.textMuted }}>
                            {Object.keys(activeRecipe.metadata?.ratings || {}).length} reviews
                        </span>
                    </div>
                    <p className="text-lg leading-relaxed mb-8 border-l-4 pl-4 italic" style={{ color: theme.textMuted, borderColor: theme.primary }}>
                        {activeRecipe.content}
                    </p>
                    <div className="grid grid-cols-3 gap-4 mb-8 p-4 rounded-xl border" style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}>
                        <div className="text-center">
                            <p className="text-[10px] uppercase tracking-wider opacity-60 mb-1" style={{ color: theme.textMuted }}>Prep Time</p>
                            <p className="font-semibold text-sm" style={{ color: theme.text }}>{activeRecipe.metadata?.prepTime || '--'}</p>
                        </div>
                        <div className="text-center border-l" style={{ borderColor: theme.border }}>
                            <p className="text-[10px] uppercase tracking-wider opacity-60 mb-1" style={{ color: theme.textMuted }}>Servings</p>
                            <p className="font-semibold text-sm" style={{ color: theme.text }}>{activeRecipe.metadata?.servings || '--'}</p>
                        </div>
                        <div className="text-center border-l" style={{ borderColor: theme.border }}>
                            <p className="text-[10px] uppercase tracking-wider opacity-60 mb-1" style={{ color: theme.textMuted }}>Meal</p>
                            <p className="font-semibold text-sm" style={{ color: theme.text }}>{activeRecipe.metadata?.mealType || '--'}</p>
                        </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-8 mb-10">
                        <div>
                            <h3 className="font-bold text-lg mb-4 flex items-center gap-2" style={{ color: theme.text }}>
                                <Book className="w-5 h-5 text-amber-500" /> Ingredients
                            </h3>
                            <ul className="space-y-2">
                                {activeRecipe.metadata?.ingredients?.map((ing: string, i: number) => (
                                    <li key={i} className="flex items-start gap-3 text-sm p-2 rounded hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                                        <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" />
                                        <span style={{ color: theme.text }}>{ing}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <h3 className="font-bold text-lg mb-4 flex items-center gap-2" style={{ color: theme.text }}>
                                <ChefHat className="w-5 h-5 text-amber-500" /> Instructions
                            </h3>
                            <ol className="space-y-4">
                                {((activeRecipe.metadata?.instructions || '').split('\n').filter((s: string) => s.trim()) as string[]).map((step: string, i: number) => (
                                    <li key={i} className="flex gap-3 text-sm">
                                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200 font-bold flex items-center justify-center text-xs">
                                            {i+1}
                                        </span>
                                        <span className="pt-0.5 leading-relaxed" style={{ color: theme.text }}>{step}</span>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    </div>
                    <div id="reviews-section" className="border-t pt-8" style={{ borderColor: theme.border }}>
                        <h3 className="font-bold text-lg mb-6" style={{ color: theme.text }}>Rate & Review</h3>
                        <div className="p-6 rounded-xl mb-8 border" style={{ backgroundColor: `${theme.primary}08`, borderColor: theme.border }}>
                            <label className="block text-sm font-medium mb-2" style={{ color: theme.textMuted }}>Your Rating</label>
                            {(() => {
                                return (
                                    <div className="flex gap-2 mb-4">
                                        {[1,2,3,4,5].map(star => {
                                            return (
                                                <button 
                                                    key={star}
                                                    onClick={() => onReview?.(activeRecipe.id, star, reviewText)}
                                                    className="transition-transform hover:scale-110 focus:outline-none"
                                                >
                                                    <Star className="w-8 h-8" style={{ color: theme.textMuted, fill: 'transparent' }} 
                                                        onMouseEnter={(e) => { e.currentTarget.style.fill = '#fbbf24'; e.currentTarget.style.color = '#fbbf24'; }}
                                                        onMouseLeave={(e) => { e.currentTarget.style.fill = 'transparent'; e.currentTarget.style.color = theme.textMuted; }}
                                                    />
                                                </button>
                                            )
                                        })}
                                    </div>
                                );
                            })()}
                            <label className="block text-sm font-medium mb-2" style={{ color: theme.textMuted }}>Your Review (Optional)</label>
                            <div className="flex gap-3">
                                <Input value={reviewText} onChange={(e) => setReviewText(e.target.value)} placeholder="Share your tips or thoughts on this recipe..." className="flex-1" style={{ backgroundColor: theme.background, borderColor: theme.border, color: theme.text }} />
                                <Button onClick={() => { onReview?.(activeRecipe.id, 0, reviewText); }} style={{ backgroundColor: theme.primary, color: theme.primaryForeground }}>Post Review</Button>
                            </div>
                        </div>
                        <div className="space-y-4">
                            {Object.entries(activeRecipe.metadata?.reviews || {}).map(([userId, review]: [string, any]) => {
                                const author = members.find(m => m.id === userId);
                                if (!author) return null;
                                return (
                                    <div key={userId} className="flex gap-4 p-4 rounded-xl border" style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}>
                                        <Avatar className="w-10 h-10 border cursor-pointer hover:opacity-80 transition-opacity" style={{ borderColor: theme.border }} onClick={() => onViewProfile?.(userId)}>
                                            <AvatarFallback>{author.name.slice(0,2).toUpperCase()}</AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between mb-1">
                                                <p className="font-semibold text-sm cursor-pointer hover:underline" style={{ color: theme.text }} onClick={() => onViewProfile?.(userId)}>{author.name}</p>
                                                <div className="flex gap-0.5">
                                                    {[1,2,3,4,5].map(s => ( <Star key={s} className={`w-3 h-3 ${s <= review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} /> ))}
                                                </div>
                                            </div>
                                            {review.text && <p className="text-sm leading-relaxed" style={{ color: theme.textMuted }}>"{review.text}"</p>}
                                            <p className="text-xs mt-2 opacity-50" style={{ color: theme.textMuted }}>{new Date(review.updatedAt || Date.now()).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                );
                            })}
                            {!activeRecipe.metadata?.reviews && <p className="text-center py-8 italic opacity-60" style={{ color: theme.textMuted }}>No reviews yet. Be the first!</p>}
                        </div>
                    </div>
                </div>
                </motion.div>
            </motion.div>
          )}
          </AnimatePresence>
          <div className="flex flex-col gap-4 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <BackButton onClick={() => setView('main')} theme={theme} />
                <div>
                  <h2 className="text-xl" style={{ color: theme.text, fontWeight: 600 }}>Recipe Book</h2>
                  <p className="text-sm" style={{ color: theme.textMuted }}>{filteredRecipes.length} {filteredRecipes.length === 1 ? 'recipe' : 'recipes'}</p>
                </div>
              </div>
              {onOpenAddRecipe && <Button onClick={onOpenAddRecipe} size="sm" className="gap-2"><Plus className="w-4 h-4" /> Add Recipe</Button>}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-50" style={{ color: theme.text }} />
                <Input placeholder="Search recipes, ingredients..." value={recipeSearch} onChange={(e) => setRecipeSearch(e.target.value)} className="pl-9" style={{ backgroundColor: `${theme.primary}05`, borderColor: theme.border, color: theme.text }} />
              </div>
              <select value={recipeCuisineFilter} onChange={(e) => setRecipeCuisineFilter(e.target.value)} className="h-10 rounded-md border px-3 text-sm appearance-none cursor-pointer" style={{ backgroundColor: `${theme.primary}05`, borderColor: theme.border, color: theme.text }}>
                <option value="">All Cuisines</option>
                <option value="Italian">Italian</option>
                <option value="Mexican">Mexican</option>
                <option value="Asian">Asian</option>
                <option value="American">American</option>
                <option value="French">French</option>
                <option value="Mediterranean">Mediterranean</option>
                <option value="Indian">Indian</option>
                <option value="Other">Other</option>
              </select>
              <select value={recipeMealTypeFilter} onChange={(e) => setRecipeMealTypeFilter(e.target.value)} className="h-10 rounded-md border px-3 text-sm appearance-none cursor-pointer" style={{ backgroundColor: `${theme.primary}05`, borderColor: theme.border, color: theme.text }}>
                <option value="">All Meal Types</option>
                <option value="Breakfast">Breakfast</option>
                <option value="Lunch">Lunch</option>
                <option value="Dinner">Dinner</option>
                <option value="Dessert">Dessert</option>
                <option value="Snack">Snack</option>
                <option value="Drink">Drink</option>
                <option value="Side Dish">Side Dish</option>
              </select>
            </div>
          </div>
          {filteredRecipes.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredRecipes.map((recipe) => (
                <motion.div key={recipe.id} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => setSelectedRecipe(recipe)} className="rounded-2xl border overflow-hidden cursor-pointer flex flex-col h-full shadow-sm hover:shadow-md transition-all" style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}>
                  {recipe.metadata?.mediaUrl && (
                    <div className="h-48 relative overflow-hidden flex-shrink-0" style={{ backgroundColor: `${theme.primary}15` }}>
                        <SafeImage src={recipe.metadata.mediaUrl} alt={recipe.title} className="w-full h-full object-cover" />
                      <div className="absolute top-3 right-3 flex flex-col gap-1 items-end">
                        {recipe.metadata?.prepTime && (
                          <div className="px-3 py-1.5 rounded-full backdrop-blur-md flex items-center gap-1 border border-white/20 shadow-sm" style={{ backgroundColor: 'rgba(0,0,0,0.4)' }}>
                            <Clock className="w-3 h-3 text-white" />
                            <p className="text-xs text-white font-medium">{recipe.metadata.prepTime}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-start justify-between gap-2 mb-2">
                         <h3 className="font-semibold text-lg leading-tight" style={{ color: theme.text }}>{recipe.title}</h3>
                         {recipe.metadata?.ratings && (
                            <div className="flex items-center gap-1 bg-amber-100 dark:bg-amber-900/30 px-1.5 py-0.5 rounded text-xs">
                                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                <span className="font-medium text-amber-900 dark:text-amber-100">{(Object.values(recipe.metadata.ratings).reduce((a: number, b: number)=>a+b,0) / Object.values(recipe.metadata.ratings).length).toFixed(1)}</span>
                            </div>
                         )}
                    </div>
                    <p className="text-sm mb-4 line-clamp-3 leading-relaxed flex-1" style={{ color: theme.textMuted }}>{recipe.content}</p>
                    <div className="flex flex-wrap gap-2 text-xs mb-4" style={{ color: theme.textMuted }}>
                      {recipe.metadata?.servings && <span className="flex items-center gap-1 px-2 py-1 rounded-md bg-black/5 dark:bg-white/5"><Users className="w-3 h-3" /> {recipe.metadata.servings}</span>}
                      {recipe.metadata?.ingredients && <span className="flex items-center gap-1 px-2 py-1 rounded-md bg-black/5 dark:bg-white/5"><Book className="w-3 h-3" /> {recipe.metadata.ingredients.length} ingredients</span>}
                      {recipe.metadata?.mealType && <span className="px-2 py-1 rounded-md border" style={{ borderColor: theme.border }}>{recipe.metadata.mealType}</span>}
                    </div>
                    <div className="pt-3 border-t flex items-center justify-between mt-auto" style={{ borderColor: theme.border }}>
                      <p className="text-xs font-medium" style={{ color: theme.textMuted }}>
                        by <span className="cursor-pointer hover:underline hover:text-primary transition-colors" onClick={(e) => { e.stopPropagation(); recipe.createdBy && onViewProfile?.(recipe.createdBy); }}>{recipe.createdByName}</span>
                      </p>
                      <div className="flex items-center gap-1 text-xs font-medium" style={{ color: theme.primary }}>View Recipe <ChevronRight className="w-3 h-3" /></div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <ChefHat className="w-16 h-16 mx-auto mb-4" style={{ color: theme.primary, opacity: 0.5 }} />
              <p style={{ color: theme.textMuted }}>{recipes.length === 0 ? "No recipes yet" : "No recipes match your search"}</p>
              {recipes.length === 0 && onOpenAddRecipe && <Button onClick={onOpenAddRecipe} variant="outline" className="mt-4">Add your first recipe</Button>}
            </div>
          )}
        </div>
      </div>
    );
  }

  // MAIN COLLECTIONS VIEW
  return (
    <div className="h-full overflow-y-auto pb-20">
      <div className="px-6 py-6">
        <h2 className="text-2xl mb-2" style={{ color: theme.text, fontWeight: 600 }}>
          Archive
        </h2>
        <p className="text-sm mb-6" style={{ color: theme.textMuted }}>
          Explore your memories
        </p>

        {/* Collections grid */}
        <div className="space-y-4">
          {/* Timeline (Prominent) */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setView('timeline')}
            className="rounded-2xl overflow-hidden cursor-pointer border"
            style={{ borderColor: theme.border }}
          >
            <div className="h-48 relative" style={{ background: `linear-gradient(135deg, ${theme.accent}, ${theme.primary})` }}>
              {mediaContent.slice(0, 3).length > 0 ? (
                <div className="flex h-full">
                  {mediaContent.slice(0, 3).map((item, idx) => (
                    <div key={item.id} className="flex-1 relative overflow-hidden opacity-80">
                      {item.metadata?.mediaUrl && (
                        <SafeImage 
                          src={item.metadata.mediaUrl} 
                          alt="" 
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Clock className="w-20 h-20 text-white opacity-30" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
                <div className="flex items-center justify-between w-full">
                  <div>
                    <h3 className="text-white text-xl font-semibold mb-1">Timeline</h3>
                    <p className="text-white/80 text-sm">
                      Journey through time · {years.length} {years.length === 1 ? 'year' : 'years'}
                    </p>
                  </div>
                  <ChevronRight className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Calendar & Memory Displays Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Calendar */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setView('calendar')}
              className="rounded-2xl p-6 cursor-pointer border"
              style={{ borderColor: theme.border, background: `linear-gradient(135deg, ${theme.primaryLight}, ${theme.primary})` }}
            >
              <Calendar className="w-12 h-12 text-white mb-3" />
              <h3 className="text-white text-lg font-semibold mb-1">Calendar</h3>
              <p className="text-white/80 text-sm">Browse by date</p>
            </motion.div>

            {/* Displays (Small) */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setView('albums')}
              className="rounded-2xl p-6 cursor-pointer border"
              style={{ borderColor: theme.border, background: `linear-gradient(135deg, ${theme.primary}, ${theme.primaryDark})` }}
            >
              <ImageIcon className="w-12 h-12 text-white mb-3" />
              <h3 className="text-white text-lg font-semibold mb-1">Displays</h3>
              <p className="text-white/80 text-sm">{albumNames.length} {albumNames.length === 1 ? 'collection' : 'collections'}</p>
            </motion.div>

            {/* Members (New) */}
            <motion.div
               whileHover={{ scale: 1.02 }}
               whileTap={{ scale: 0.98 }}
               onClick={() => onViewMembers?.()}
               className="rounded-2xl p-6 cursor-pointer border relative overflow-hidden"
               style={{ borderColor: theme.border, background: `linear-gradient(135deg, ${theme.primaryDark}, ${theme.accent})` }}
            >
               {/* Face Pile */}
               <div className="flex -space-x-3 mb-4 pl-1">
                  {members.slice(0, 5).map((m, i) => (
                      <Avatar key={m.id} className="w-10 h-10 border-2 border-transparent ring-2 ring-black/20" style={{ zIndex: 6-i }}>
                          <AvatarImage src={m.avatar} className="object-cover" />
                          <AvatarFallback className="bg-white/20 text-white text-[10px]">{m.name.slice(0,2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                  ))}
                  {members.length > 5 && (
                      <div className="w-10 h-10 rounded-full bg-black/40 text-white flex items-center justify-center text-xs font-bold border-2 border-transparent ring-2 ring-black/20 z-0">
                          +{members.length - 5}
                      </div>
                  )}
               </div>
               
               <h3 className="text-white text-lg font-semibold mb-1">Community</h3>
               <p className="text-white/80 text-sm">{members.length} members</p>
            </motion.div>
          </div>

          {/* Recipes */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setView('recipes')}
            className="rounded-2xl overflow-hidden cursor-pointer border"
            style={{ borderColor: theme.border }}
          >
            <div className="h-32 relative" style={{ background: `linear-gradient(135deg, ${theme.primaryDark}, ${theme.primary})` }}>
              <div className="absolute inset-0 flex items-center justify-between px-6">
                <div>
                  <h3 className="text-white text-xl font-semibold mb-1">Recipe Book</h3>
                  <p className="text-white/80 text-sm">
                    {recipes.length} {recipes.length === 1 ? 'recipe' : 'recipes'} saved
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <ChefHat className="w-16 h-16 text-white opacity-30" />
                  <ChevronRight className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          </motion.div>

          {/* New Grid Row for Add-ons */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Locations (Replaced Family Tree) */}
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setView('locations')}
                className="rounded-2xl overflow-hidden cursor-pointer border"
                style={{ borderColor: theme.border }}
              >
                <div className="h-32 relative" style={{ background: `linear-gradient(135deg, ${theme.accent}, ${theme.primaryDark})` }}>
                  <div className="absolute inset-0 flex items-center justify-between px-6">
                    <div>
                      <h3 className="text-white text-lg font-semibold mb-1">Locations</h3>
                      <p className="text-white/80 text-sm">
                        {members.length} people
                      </p>
                    </div>
                    <Globe className="w-10 h-10 text-white opacity-30" />
                  </div>
                </div>
              </motion.div>

              {/* Events Card */}
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setView('events')}
                className="rounded-2xl overflow-hidden cursor-pointer border"
                style={{ borderColor: theme.border }}
              >
                <div className="h-32 relative" style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.accent})` }}>
                  <div className="absolute inset-0 flex items-center justify-between px-6">
                    <div>
                      <h3 className="text-white text-lg font-semibold mb-1">Events</h3>
                      <p className="text-white/80 text-xs uppercase tracking-widest font-bold bg-white/20 px-2 py-1 rounded w-fit">Add-on</p>
                    </div>
                    <Calendar className="w-10 h-10 text-white opacity-30" />
                  </div>
                </div>
              </motion.div>

              {/* Legal Vault Card */}
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setView('legal')}
                className="rounded-2xl overflow-hidden cursor-pointer border"
                style={{ borderColor: theme.border }}
              >
                <div className="h-32 relative" style={{ background: `linear-gradient(135deg, ${theme.text}, ${theme.primaryDark})` }}>
                  <div className="absolute inset-0 flex items-center justify-between px-6">
                    <div>
                      <h3 className="text-white text-lg font-semibold mb-1">Legal Vault</h3>
                      <p className="text-white/80 text-xs uppercase tracking-widest font-bold bg-white/20 px-2 py-1 rounded w-fit">Add-on</p>
                    </div>
                    <Shield className="w-10 h-10 text-white opacity-30" />
                  </div>
                </div>
              </motion.div>
          </div>

        </div>
      </div>
    </div>
  );
}