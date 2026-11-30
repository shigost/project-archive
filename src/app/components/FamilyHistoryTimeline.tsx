import { motion, AnimatePresence } from 'motion/react';
import { X, ChevronDown, Search, MapPin, Users, Mic } from 'lucide-react';
import { useState, useRef, useEffect, useMemo } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { AudioGridItem } from './AudioGridItem';
import { familyHistoryEvents } from '../data/familyData';
import { useTheme } from './ThemeContext';

type DeviceType = 'iphone' | 'android' | 'ipad' | 'desktop';

interface FamilyHistoryTimelineProps {
  onClose: () => void;
  device?: DeviceType;
}

export function FamilyHistoryTimeline({ onClose, device = 'desktop' }: FamilyHistoryTimelineProps) {
  const [expandedEvent, setExpandedEvent] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  const { currentTheme, mode } = useTheme();
  const themeColors = currentTheme.colors;

  // Device detection
  const isMobile = device === 'iphone' || device === 'android';
  const isTablet = device === 'ipad';
  const isDesktop = device === 'desktop';
  const isHorizontal = isTablet || isDesktop;

  // Filter events based on search query
  const filteredEvents = useMemo(() => {
    if (!searchQuery.trim()) return familyHistoryEvents;

    const query = searchQuery.toLowerCase();
    return familyHistoryEvents.filter(event => {
      // Search in title, description, year
      if (event.title.toLowerCase().includes(query)) return true;
      if (event.description.toLowerCase().includes(query)) return true;
      if (event.year.includes(query)) return true;
      
      // Search in location
      if (event.location?.toLowerCase().includes(query)) return true;
      
      // Search in people
      if (event.people?.some(person => person.toLowerCase().includes(query))) return true;
      
      // Search in details
      if (event.details.toLowerCase().includes(query)) return true;
      
      return false;
    });
  }, [searchQuery]);

  // Handle horizontal scrolling with mouse wheel for desktop/tablet
  useEffect(() => {
    if (!isHorizontal || !scrollContainerRef.current) return;

    const scrollContainer = scrollContainerRef.current;

    const handleWheel = (e: WheelEvent) => {
      // Prevent default vertical scroll
      e.preventDefault();
      
      // Convert vertical scroll to horizontal scroll
      scrollContainer.scrollLeft += e.deltaY;
    };

    scrollContainer.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      scrollContainer.removeEventListener('wheel', handleWheel);
    };
  }, [isHorizontal]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-40 backdrop-blur-sm"
      style={{ backgroundColor: `${themeColors.background}F2` }}
      onClick={onClose}
    >
      <div 
        className={isMobile ? "h-full w-full" : isDesktop ? "h-full w-full" : "h-full w-full flex items-center justify-center p-4"}
        onClick={(e) => e.stopPropagation()}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className={`flex flex-col shadow-2xl ${
            isMobile 
              ? "w-full h-full rounded-none" 
              : isDesktop
              ? "w-full h-full rounded-none"
              : "rounded-2xl w-full max-w-4xl h-[85vh]"
          }`}
          style={{ 
            backgroundColor: themeColors.background,
            borderWidth: '1px',
            borderColor: themeColors.border
          }}
        >
          {/* Header */}
          <div className={`flex-shrink-0 ${
            isMobile ? "px-4 py-3" : isDesktop ? "px-8 py-5" : "px-6 py-4 rounded-t-2xl"
          }`}
          style={{ 
            borderBottomWidth: '1px',
            borderColor: themeColors.border,
            background: `linear-gradient(to bottom, ${themeColors.background}, ${themeColors.backgroundSecondary})`
          }}>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="theme-text">Family History</h2>
                <p className={`theme-text-muted ${isMobile ? "text-xs" : "text-sm"}`}>A visual journey through our memories</p>
              </div>
              <Button
                onClick={onClose}
                variant="ghost"
                size="icon"
                className="theme-text-muted hover:theme-text flex-shrink-0"
                style={{ 
                  ['--hover-bg' as any]: `${themeColors.primaryMuted}33`
                }}
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
            
            {/* Search bar */}
            <div className="relative">
              <Search className={`absolute left-3 top-1/2 -translate-y-1/2 theme-text-muted ${isMobile ? 'w-4 h-4' : 'w-5 h-5'}`} />
              <Input
                type="text"
                placeholder="Search by name, year, location, or event..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`theme-text ${isMobile ? 'pl-9 pr-3 py-2 text-sm' : 'pl-11 pr-4 py-2'}`}
                style={{ 
                  backgroundColor: `${themeColors.backgroundSecondary}80`,
                  borderColor: themeColors.border,
                  ['--focus-border' as any]: themeColors.primary
                }}
              />
              {searchQuery && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-1 top-1/2 -translate-y-1/2 theme-text-muted hover:theme-text h-auto py-1 px-2"
                >
                  <X className={isMobile ? 'w-3 h-3' : 'w-4 h-4'} />
                </Button>
              )}
            </div>
            
            {/* Search results count */}
            {searchQuery && (
              <p className={`mt-2 theme-text-muted ${isMobile ? 'text-xs' : 'text-sm'}`}>
                {filteredEvents.length} {filteredEvents.length === 1 ? 'result' : 'results'} found
              </p>
            )}
          </div>

          {/* Timeline Content - Scrollable */}
          <div 
            ref={isHorizontal ? scrollContainerRef : null}
            className={
              isMobile 
                ? "flex-1 overflow-y-auto px-4 py-6 prototype-scroll" 
                : isDesktop
                ? "flex-1 overflow-x-auto overflow-y-hidden px-8 py-8 timeline-horizontal-scroll"
                : "flex-1 overflow-x-auto overflow-y-hidden p-6 timeline-horizontal-scroll"
            }
          >
            <div className={isMobile ? "relative" : "relative h-full"}>
              {/* Timeline line - vertical on mobile, horizontal on tablet/desktop */}
              <div className={isMobile 
                ? "absolute left-3 top-0 bottom-0 w-0.5" 
                : "hidden"
              } 
              style={{ 
                background: `linear-gradient(to bottom, ${themeColors.primary}, ${themeColors.primaryMuted}, ${themeColors.primaryMuted}33)` 
              }} />
              {!isMobile && (
                <div className="absolute left-0 top-[24px] h-0.5" 
                  style={{ 
                    width: `${filteredEvents.length * 400}px`,
                    background: `linear-gradient(to right, ${themeColors.primary}, ${themeColors.primaryMuted}, ${themeColors.primaryMuted}33)`
                  }} 
                />
              )}

              {/* Timeline events */}
              <div className={isMobile 
                ? "space-y-6" 
                : "flex space-x-8 pb-8 pt-0"
              }>
                {filteredEvents.length === 0 ? (
                  <div className="text-center py-12 px-4">
                    <p className="theme-text-muted">No events found matching "{searchQuery}"</p>
                    <Button
                      onClick={() => setSearchQuery('')}
                      variant="ghost"
                      className="mt-4 theme-text-muted hover:theme-text"
                    >
                      Clear search
                    </Button>
                  </div>
                ) : (
                  filteredEvents.map((event, index) => (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, x: isMobile ? -20 : 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className={isMobile 
                      ? "relative pl-12" 
                      : isDesktop && expandedEvent === event.id
                      ? "relative flex-shrink-0"
                      : `relative flex-shrink-0 ${isTablet ? 'w-72' : 'w-80'}`
                    }
                  >
                    {/* Timeline dot */}
                    <div className={isMobile 
                      ? "absolute left-[5px] top-4 w-4 h-4 rounded-full ring-4 shadow-lg" 
                      : "absolute left-1/2 -translate-x-1/2 top-[22px] w-5 h-5 rounded-full ring-4 shadow-lg z-10"
                    }
                    style={{ 
                      background: `linear-gradient(to bottom right, ${themeColors.primary}, ${themeColors.primaryMuted})`,
                      ringColor: themeColors.background,
                      boxShadow: `0 10px 15px -3px ${themeColors.primary}80`
                    }} />

                    {/* Event card */}
                    <motion.div
                      className={`rounded-xl border overflow-hidden transition-all h-fit ${
                        isDesktop && expandedEvent === event.id ? 'w-[900px] cursor-default' : 'cursor-pointer'
                      } ${isMobile ? '' : 'mt-12'}`}
                      style={{ 
                        backgroundColor: `${themeColors.backgroundSecondary}80`,
                        borderColor: themeColors.border
                      }}
                      whileHover={{ 
                        scale: isDesktop && expandedEvent === event.id ? 1 : 1.02,
                        borderColor: `${themeColors.primary}66`
                      }}
                      onClick={(e) => {
                        // Don't close if clicking inside expanded desktop view
                        if (isDesktop && expandedEvent === event.id) {
                          e.stopPropagation();
                          return;
                        }
                        setExpandedEvent(expandedEvent === event.id ? null : event.id);
                      }}
                    >
                      {/* Year badge */}
                      <div className="px-4 py-2 flex items-center justify-between"
                        style={{ 
                          background: `linear-gradient(to right, ${themeColors.primaryMuted}, ${themeColors.primary})`
                        }}>
                        <p className={`text-white ${isMobile ? "text-sm" : ""}`}>{event.year}</p>
                        {isDesktop && expandedEvent === event.id && (
                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedEvent(null);
                            }}
                            variant="ghost"
                            size="sm"
                            className="text-white hover:bg-white/10 h-auto py-1"
                          >
                            <X className="w-4 h-4 mr-1" />
                            Close
                          </Button>
                        )}
                      </div>

                      {/* Event content - Desktop expanded view uses flex layout */}
                      <div className={
                        isDesktop && expandedEvent === event.id 
                          ? "flex gap-6 p-6" 
                          : isMobile ? "p-3" : "p-4"
                      }>
                        {/* Left column (photos) - Desktop expanded only */}
                        {isDesktop && expandedEvent === event.id && event.photos && event.photos.length > 0 && (
                          <div className="w-1/2 flex-shrink-0">
                            <div className={`grid gap-3 ${event.photos.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                              {event.photos.map((photo, photoIndex) => (
                                <div
                                  key={photoIndex}
                                  className={`rounded-lg overflow-hidden relative group ${
                                    event.photos.length === 1 ? 'aspect-[4/3]' : 'aspect-square'
                                  }`}
                                >
                                  <ImageWithFallback
                                    src={photo.url}
                                    alt={photo.caption}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                                  />
                                  {photo.caption && (
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                                      <p className="absolute bottom-2 left-2 right-2 text-white text-xs leading-tight">
                                        {photo.caption}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Right column (content) or full width for non-expanded */}
                        <div className={isDesktop && expandedEvent === event.id ? "flex-1" : "w-full"}>
                          <div className="flex items-start justify-between gap-2 mb-3">
                            <div className="flex-1 min-w-0">
                              <h3 className={`theme-text mb-1 ${isMobile ? "text-sm" : ""}`}>{event.title}</h3>
                              <p className={`theme-text-muted mb-2 ${isMobile ? "text-xs" : "text-sm"}`}>{event.description}</p>
                              
                              {/* Location and People badges */}
                              <div className="flex flex-wrap gap-2 mb-2">
                                {event.location && (
                                  <div className={`flex items-center gap-1 rounded-full px-2 py-1 ${isMobile ? 'text-[10px]' : 'text-xs'}`}
                                    style={{ backgroundColor: `${themeColors.primaryMuted}33` }}>
                                    <MapPin className={isMobile ? 'w-2.5 h-2.5' : 'w-3 h-3'} style={{ color: themeColors.textMuted }} />
                                    <span className="theme-text-muted">{event.location}</span>
                                  </div>
                                )}
                                {event.people && event.people.length > 0 && (
                                  <div className={`flex items-center gap-1 rounded-full px-2 py-1 ${isMobile ? 'text-[10px]' : 'text-xs'}`}
                                    style={{ backgroundColor: `${themeColors.primaryMuted}33` }}>
                                    <Users className={isMobile ? 'w-2.5 h-2.5' : 'w-3 h-3'} style={{ color: themeColors.textMuted }} />
                                    <span className="theme-text-muted">{event.people.length} {event.people.length === 1 ? 'person' : 'people'}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                            {!(isDesktop && expandedEvent === event.id) && (
                              <ChevronDown
                                className={`${isMobile ? "w-4 h-4" : "w-5 h-5"} theme-text-muted transition-transform flex-shrink-0 mt-1 ${
                                  expandedEvent === event.id ? 'rotate-180' : ''
                                }`}
                              />
                            )}
                          </div>

                          {/* Event photos - Only show here if NOT desktop expanded view */}
                          {!(isDesktop && expandedEvent === event.id) && event.photos && event.photos.length > 0 && (
                            <div className={`grid gap-2 ${
                              event.photos.length === 1 ? 'grid-cols-1' : 
                              isMobile ? 'grid-cols-2' : 'grid-cols-2'
                            }`}>
                              {event.photos.slice(0, expandedEvent === event.id ? undefined : 3).map((photo, photoIndex) => (
                                <div
                                  key={photoIndex}
                                  className="aspect-square rounded-lg overflow-hidden relative group"
                                >
                                  <ImageWithFallback
                                    src={photo.url}
                                    alt={photo.caption}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                                  />
                                  {photo.caption && expandedEvent === event.id && (
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                                      <p className={isMobile 
                                        ? "absolute bottom-1 left-1 right-1 text-white text-[10px] leading-tight" 
                                        : "absolute bottom-2 left-2 right-2 text-white text-xs leading-tight"
                                      }>
                                        {photo.caption}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Audio Snippet (if available) - Only in timeline view (not expanded desktop left col) */}
                          {event.audio && (
                            <div className="mt-3">
                              <AudioGridItem 
                                post={{
                                  id: event.id,
                                  title: event.audio.title,
                                  time: event.year,
                                  mediaUrl: event.audio.url
                                }}
                                onClick={() => {}}
                                isTimeline={true}
                              />
                            </div>
                          )}

                          {/* Expanded details */}
                          <AnimatePresence>
                            {expandedEvent === event.id && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.3 }}
                                className={isMobile ? "mt-3 pt-3" : "mt-4 pt-4"}
                                style={{ borderTopWidth: '1px', borderColor: themeColors.border }}
                              >
                                {/* Scrollable content area */}
                                <div className={`${
                                  isMobile 
                                    ? "max-h-[400px] overflow-y-auto prototype-scroll space-y-3" 
                                    : isDesktop 
                                    ? "max-h-[500px] overflow-y-auto prototype-scroll pr-2 space-y-4"
                                    : "max-h-[450px] overflow-y-auto prototype-scroll space-y-4"
                                }`}>
                                  {/* Overview section */}
                                  <div className="space-y-3">
                                    {/* People involved */}
                                    {event.people && event.people.length > 0 && (
                                      <div>
                                        <h4 className={`theme-text-muted mb-2 flex items-center gap-2 ${isMobile ? 'text-xs' : 'text-sm'}`}>
                                          <Users className={isMobile ? 'w-3 h-3' : 'w-4 h-4'} />
                                          Family Members
                                        </h4>
                                        <div className="flex flex-wrap gap-1.5">
                                          {event.people.map((person, idx) => (
                                            <span
                                              key={idx}
                                              className={`theme-text rounded-full px-2 py-1 ${isMobile ? 'text-[10px]' : 'text-xs'}`}
                                              style={{ backgroundColor: `${themeColors.primaryMuted}4D` }}
                                            >
                                              {person}
                                            </span>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                    
                                    {/* Year Overview */}
                                    {event.details && (
                                      <div>
                                        <h4 className={`theme-text-muted mb-2 ${isMobile ? 'text-xs' : isDesktop ? 'text-base' : 'text-sm'}`}>
                                          Year Overview
                                        </h4>
                                        <p className={`theme-text leading-relaxed whitespace-pre-line ${isMobile ? "text-xs" : ""}`}
                                          style={{ opacity: 0.8 }}>
                                          {event.details}
                                        </p>
                                      </div>
                                    )}
                                  </div>

                                  {/* Monthly Events */}
                                  {event.monthlyEvents && event.monthlyEvents.length > 0 && (
                                    <div className="space-y-4 pt-2">
                                      <h4 className={`theme-text-muted ${isMobile ? 'text-xs' : isDesktop ? 'text-base' : 'text-sm'}`}>
                                        Timeline of Events
                                      </h4>
                                      {event.monthlyEvents.map((monthEvent, idx) => (
                                        <div 
                                          key={idx}
                                          className="rounded-lg p-3 border"
                                          style={{ 
                                            backgroundColor: `${themeColors.backgroundSecondary}80`,
                                            borderColor: `${themeColors.border}1A`
                                          }}
                                        >
                                          {/* Month header */}
                                          <div className="mb-2">
                                            <div className="flex items-center justify-between mb-1">
                                              <h5 className={`theme-text ${isMobile ? 'text-xs' : 'text-sm'}`}>
                                                {monthEvent.month}: {monthEvent.title}
                                              </h5>
                                            </div>
                                            {monthEvent.date && (
                                              <p className={`theme-text-muted ${isMobile ? 'text-[10px]' : 'text-xs'}`}>
                                                {monthEvent.date}
                                              </p>
                                            )}
                                          </div>

                                          {/* Month metadata */}
                                          <div className="flex flex-wrap gap-1.5 mb-2">
                                            {monthEvent.location && (
                                              <div className={`flex items-center gap-1 rounded-full px-2 py-0.5 ${isMobile ? 'text-[9px]' : 'text-[10px]'}`}
                                                style={{ backgroundColor: `${themeColors.primaryMuted}33` }}>
                                                <MapPin className="w-2.5 h-2.5" style={{ color: themeColors.textMuted }} />
                                                <span className="theme-text-muted">{monthEvent.location}</span>
                                              </div>
                                            )}
                                            {monthEvent.people && monthEvent.people.length > 0 && (
                                              <div className={`flex items-center gap-1 rounded-full px-2 py-0.5 ${isMobile ? 'text-[9px]' : 'text-[10px]'}`}
                                                style={{ backgroundColor: `${themeColors.primaryMuted}33` }}>
                                                <Users className="w-2.5 h-2.5" style={{ color: themeColors.textMuted }} />
                                                <span className="theme-text-muted">{monthEvent.people.length} {monthEvent.people.length === 1 ? 'person' : 'people'}</span>
                                              </div>
                                            )}
                                          </div>

                                          {/* Month photos */}
                                          {monthEvent.photos && monthEvent.photos.length > 0 && (
                                            <div className={`grid gap-2 mb-2 ${monthEvent.photos.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                                              {monthEvent.photos.map((photo, photoIdx) => (
                                                <div key={photoIdx} className="aspect-square rounded overflow-hidden relative group">
                                                  <ImageWithFallback
                                                    src={photo.url}
                                                    alt={photo.caption}
                                                    className="w-full h-full object-cover"
                                                  />
                                                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <p className={`absolute bottom-1 left-1 right-1 text-white ${isMobile ? 'text-[9px]' : 'text-[10px]'} leading-tight`}>
                                                      {photo.caption}
                                                    </p>
                                                  </div>
                                                </div>
                                              ))}
                                            </div>
                                          )}

                                          {/* Month story */}
                                          <p className={`theme-text leading-relaxed whitespace-pre-line ${isMobile ? 'text-[10px]' : 'text-xs'}`}
                                            style={{ opacity: 0.8 }}>
                                            {monthEvent.story}
                                          </p>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>

                          {/* Show more photos indicator */}
                          {event.photos && event.photos.length > 3 && expandedEvent !== event.id && !(isDesktop && expandedEvent === event.id) && (
                            <div className="mt-2 text-center">
                              <p className={`theme-text-muted ${isMobile ? "text-[10px]" : "text-xs"}`}>
                                +{event.photos.length - 3} more photos
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  </motion.div>
                  ))
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}