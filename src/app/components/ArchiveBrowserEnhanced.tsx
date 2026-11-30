import { motion } from 'motion/react';
import { Calendar, ChevronRight, Clock, ArrowLeft, Search, Filter, Grid3x3, List, Image as ImageIcon, FileText, Download, Share2, X } from 'lucide-react';
import { Button } from './ui/button';
import { BackButton } from './BackButton';
import { Input } from './ui/input';
import { useTheme } from './ThemeContext';
import { Calendar as CalendarComponent } from './ui/calendar';
import { useState } from 'react';

interface ContentItem {
  id: string;
  type: string;
  title: string;
  content: string;
  createdByName: string;
  createdBy?: string;
  createdAt: string;
  metadata?: any;
}

export function ArchiveBrowserEnhanced({ content }: { content: ContentItem[] }) {
  const { currentTheme } = useTheme();
  const theme = currentTheme.colors;
  const [view, setView] = useState<'main' | 'timeline' | 'calendar' | 'gallery' | 'search'>('main');
  const [calendarDate, setCalendarDate] = useState<Date | undefined>(new Date());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [layoutMode, setLayoutMode] = useState<'grid' | 'list'>('list');
  const [selectedContent, setSelectedContent] = useState<ContentItem | null>(null);
  const [showExportModal, setShowExportModal] = useState(false);

  // Filter and search logic
  const filteredContent = content.filter(item => {
    const matchesSearch = searchQuery === '' || 
      item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.createdByName?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesType = selectedType === 'all' || item.type === selectedType;
    
    return matchesSearch && matchesType;
  });

  // Group content by date for timeline and calendar
  const groupedContent = filteredContent.reduce((acc, item) => {
    const date = new Date(item.createdAt).toLocaleDateString();
    if (!acc[date]) acc[date] = [];
    acc[date].push(item);
    return acc;
  }, {} as Record<string, ContentItem[]>);

  const sortedDates = Object.keys(groupedContent).sort((a, b) => 
    new Date(b).getTime() - new Date(a).getTime()
  );

  // Get content types for filter
  const contentTypes = ['all', ...Array.from(new Set(content.map(c => c.type)))];

  // Photo/video content for gallery
  const mediaContent = filteredContent.filter(item => 
    item.type === 'photo' || item.metadata?.mediaType?.startsWith('image') || item.metadata?.mediaType?.startsWith('video')
  );

  // Export function
  const handleExport = (format: 'json' | 'csv' | 'pdf') => {
    alert(`📥 Exporting ${filteredContent.length} items as ${format.toUpperCase()}...\n\nExport functionality coming soon!`);
    setShowExportModal(false);
  };

  // Content detail modal
  const ContentDetailModal = ({ item }: { item: ContentItem }) => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 flex items-center justify-center p-4 z-[200]"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.7)' }}
      onClick={() => setSelectedContent(null)}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ type: 'spring', damping: 25 }}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl p-6"
        style={{ backgroundColor: theme.background }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-6">
          <div className="flex-1">
            <h3 className="text-2xl mb-2" style={{ color: theme.text, fontWeight: 600 }}>
              {item.title || item.type.charAt(0).toUpperCase() + item.type.slice(1)}
            </h3>
            <div className="flex items-center gap-3 flex-wrap">
              <span className="px-3 py-1 rounded-full text-xs font-medium" style={{ 
                backgroundColor: `${theme.accent}20`, 
                color: theme.accent 
              }}>
                {item.type}
              </span>
              <p className="text-sm" style={{ color: theme.textMuted }}>
                by {item.createdByName}
              </p>
              <p className="text-sm" style={{ color: theme.textMuted }}>
                {new Date(item.createdAt).toLocaleDateString()} at {new Date(item.createdAt).toLocaleTimeString()}
              </p>
            </div>
          </div>
          <button onClick={() => setSelectedContent(null)} style={{ color: theme.textMuted }}>
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Media preview if available */}
        {item.metadata?.mediaUrl && (
          <div className="mb-6 rounded-xl overflow-hidden">
            {item.metadata?.mediaType?.startsWith('image') ? (
              <img src={item.metadata.mediaUrl} alt={item.title} className="w-full h-auto" />
            ) : item.metadata?.mediaType?.startsWith('video') ? (
              <video src={item.metadata.mediaUrl} controls className="w-full h-auto" />
            ) : null}
          </div>
        )}

        <div className="prose prose-sm max-w-none mb-6">
          <p style={{ color: theme.text }}>{item.content}</p>
        </div>

        {/* Additional metadata */}
        {item.metadata && Object.keys(item.metadata).length > 2 && (
          <div className="p-4 rounded-xl mb-6" style={{ backgroundColor: `${theme.primary}10` }}>
            <p className="text-xs font-medium mb-2" style={{ color: theme.text }}>Additional Details:</p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {Object.entries(item.metadata).map(([key, value]) => {
                if (key === 'mediaUrl' || key === 'mediaType') return null;
                return (
                  <div key={key}>
                    <span style={{ color: theme.textMuted }}>{key}:</span>{' '}
                    <span style={{ color: theme.text }}>{String(value)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => alert('🔗 Share functionality coming soon!')}
          >
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </Button>
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => alert('📥 Download functionality coming soon!')}
          >
            <Download className="w-4 h-4 mr-2" />
            Download
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );

  // SEARCH VIEW
  if (view === 'search') {
    return (
      <div className="h-full overflow-y-auto pb-20">
        <div className="px-6 py-6">
          <div className="flex items-center gap-3 mb-6">
            <BackButton onClick={() => setView('main')} theme={theme} />
            <h2 className="text-xl" style={{ color: theme.text, fontWeight: 600 }}>
              Search & Filter
            </h2>
          </div>

          {/* Search bar */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: theme.textMuted }} />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search memories..."
              className="pl-10"
              style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
            />
          </div>

          {/* Filter chips */}
          <div className="flex gap-2 overflow-x-auto pb-4 mb-4">
            {contentTypes.map(type => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className="px-4 py-2 rounded-full text-sm whitespace-nowrap transition-all"
                style={{
                  backgroundColor: selectedType === type ? theme.primary : `${theme.primary}10`,
                  color: selectedType === type ? 'white' : theme.text,
                  border: `1px solid ${selectedType === type ? theme.primary : theme.border}`
                }}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
          </div>

          {/* Layout toggle */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm" style={{ color: theme.textMuted }}>
              {filteredContent.length} {filteredContent.length === 1 ? 'result' : 'results'}
            </p>
            <div className="flex gap-2">
              <Button
                variant={layoutMode === 'grid' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setLayoutMode('grid')}
              >
                <Grid3x3 className="w-4 h-4" />
              </Button>
              <Button
                variant={layoutMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setLayoutMode('list')}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Results */}
          {layoutMode === 'grid' ? (
            <div className="grid grid-cols-2 gap-3">
              {filteredContent.map(item => (
                <motion.div
                  key={item.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedContent(item)}
                  className="rounded-xl border overflow-hidden cursor-pointer"
                  style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}
                >
                  {item.metadata?.mediaUrl && item.metadata?.mediaType?.startsWith('image') ? (
                    <div className="aspect-square overflow-hidden">
                      <img src={item.metadata.mediaUrl} alt={item.title} className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <div className="aspect-square flex items-center justify-center" style={{ backgroundColor: `${theme.primary}10` }}>
                      <FileText className="w-12 h-12" style={{ color: theme.primary, opacity: 0.5 }} />
                    </div>
                  )}
                  <div className="p-3">
                    <p className="font-medium text-sm line-clamp-1" style={{ color: theme.text }}>
                      {item.title || item.type}
                    </p>
                    <p className="text-xs" style={{ color: theme.textMuted }}>
                      {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredContent.map(item => (
                <motion.div
                  key={item.id}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setSelectedContent(item)}
                  className="flex gap-4 p-4 rounded-xl border cursor-pointer"
                  style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}
                >
                  {item.metadata?.mediaUrl && item.metadata?.mediaType?.startsWith('image') ? (
                    <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
                      <img src={item.metadata.mediaUrl} alt={item.title} className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <div className="w-20 h-20 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${theme.primary}10` }}>
                      <FileText className="w-8 h-8" style={{ color: theme.primary, opacity: 0.5 }} />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm mb-1 line-clamp-1" style={{ color: theme.text }}>
                      {item.title || item.type.charAt(0).toUpperCase() + item.type.slice(1)}
                    </p>
                    <p className="text-xs mb-2" style={{ color: theme.textMuted }}>
                      by {item.createdByName} · {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                    <p className="text-sm line-clamp-2" style={{ color: theme.textMuted }}>
                      {item.content}
                    </p>
                  </div>
                  <span className="px-2 py-1 rounded-full text-xs h-fit" style={{ 
                    backgroundColor: `${theme.accent}20`, 
                    color: theme.accent 
                  }}>
                    {item.type}
                  </span>
                </motion.div>
              ))}
            </div>
          )}

          {filteredContent.length === 0 && (
            <div className="text-center py-12">
              <Search className="w-16 h-16 mx-auto mb-4" style={{ color: theme.primary, opacity: 0.5 }} />
              <p style={{ color: theme.textMuted }}>No results found</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // GALLERY VIEW
  if (view === 'gallery') {
    return (
      <div className="h-full overflow-y-auto pb-20">
        <div className="px-6 py-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <BackButton onClick={() => setView('main')} theme={theme} />
              <div>
                <h2 className="text-xl" style={{ color: theme.text, fontWeight: 600 }}>
                  Photo Gallery
                </h2>
                <p className="text-xs" style={{ color: theme.textMuted }}>
                  {mediaContent.length} photos & videos
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowExportModal(true)}
            >
              <Download className="w-4 h-4" />
            </Button>
          </div>

          {mediaContent.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {mediaContent.map(item => (
                <motion.div
                  key={item.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedContent(item)}
                  className="aspect-square rounded-xl overflow-hidden cursor-pointer border"
                  style={{ borderColor: theme.border }}
                >
                  {item.metadata?.mediaType?.startsWith('image') ? (
                    <img 
                      src={item.metadata.mediaUrl} 
                      alt={item.title} 
                      className="w-full h-full object-cover"
                    />
                  ) : item.metadata?.mediaType?.startsWith('video') ? (
                    <div className="relative w-full h-full bg-black">
                      <video 
                        src={item.metadata.mediaUrl} 
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                        <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center">
                          <div className="w-0 h-0 border-l-8 border-l-black border-y-6 border-y-transparent ml-1" />
                        </div>
                      </div>
                    </div>
                  ) : null}
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <ImageIcon className="w-16 h-16 mx-auto mb-4" style={{ color: theme.primary, opacity: 0.5 }} />
              <p style={{ color: theme.textMuted }}>No photos or videos yet</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // TIMELINE VIEW
  if (view === 'timeline') {
    return (
      <div className="h-full overflow-y-auto pb-20">
        <div className="px-6 py-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <BackButton onClick={() => setView('main')} theme={theme} />
              <div>
                <h2 className="text-xl" style={{ color: theme.text, fontWeight: 600 }}>
                  Timeline
                </h2>
                <p className="text-xs" style={{ color: theme.textMuted }}>
                  {filteredContent.length} memories
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowExportModal(true)}
            >
              <Download className="w-4 h-4" />
            </Button>
          </div>

          {/* Timeline */}
          <div className="space-y-8 relative">
            {/* Timeline line */}
            <div className="absolute left-[19px] top-8 bottom-0 w-0.5" style={{ backgroundColor: `${theme.primary}30` }} />

            {sortedDates.map((date) => (
              <div key={date}>
                {/* Date header */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center relative z-10" style={{ background: `linear-gradient(to bottom right, ${theme.primary}, ${theme.primaryDark})` }}>
                    <Calendar className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-medium" style={{ color: theme.text }}>{date}</p>
                    <p className="text-xs" style={{ color: theme.textMuted }}>
                      {groupedContent[date].length} {groupedContent[date].length === 1 ? 'memory' : 'memories'}
                    </p>
                  </div>
                </div>

                {/* Content items */}
                <div className="ml-14 space-y-3 mb-6">
                  {groupedContent[date].map((item) => (
                    <motion.div
                      key={item.id}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => setSelectedContent(item)}
                      className="p-4 rounded-xl border cursor-pointer"
                      style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <p className="font-medium text-sm" style={{ color: theme.text }}>
                            {item.title || item.type.charAt(0).toUpperCase() + item.type.slice(1)}
                          </p>
                          <p className="text-xs" style={{ color: theme.textMuted }}>
                            by {item.createdByName} · {new Date(item.createdAt).toLocaleTimeString()}
                          </p>
                        </div>
                        <span className="px-2 py-1 rounded-full text-xs" style={{ 
                          backgroundColor: `${theme.accent}20`, 
                          color: theme.accent 
                        }}>
                          {item.type}
                        </span>
                      </div>
                      {item.content && (
                        <p className="text-sm line-clamp-2" style={{ color: theme.textMuted }}>
                          {item.content}
                        </p>
                      )}
                      {item.metadata?.mediaUrl && item.metadata?.mediaType?.startsWith('image') && (
                        <div className="mt-3 rounded-lg overflow-hidden">
                          <img src={item.metadata.mediaUrl} alt={item.title} className="w-full h-auto max-h-64 object-cover" />
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            ))}

            {sortedDates.length === 0 && (
              <div className="text-center py-12">
                <Clock className="w-16 h-16 mx-auto mb-4" style={{ color: theme.primary, opacity: 0.5 }} />
                <p style={{ color: theme.textMuted }}>No memories yet</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // CALENDAR VIEW
  if (view === 'calendar') {
    const selectedDateStr = calendarDate?.toLocaleDateString();
    const contentForSelectedDate = selectedDateStr ? groupedContent[selectedDateStr] || [] : [];

    return (
      <div className="h-full overflow-y-auto pb-20">
        <div className="px-6 py-6">
          <div className="flex items-center gap-3 mb-6">
            <BackButton onClick={() => setView('main')} theme={theme} />
            <h2 className="text-xl" style={{ color: theme.text, fontWeight: 600 }}>
              Calendar View
            </h2>
          </div>

          <CalendarComponent
            mode="single"
            selected={calendarDate}
            onSelect={setCalendarDate}
            className="rounded-xl border p-3 mb-6"
            style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}
          />

          {calendarDate && (
            <div>
              <h3 className="text-sm font-medium mb-3" style={{ color: theme.text }}>
                {contentForSelectedDate.length} {contentForSelectedDate.length === 1 ? 'memory' : 'memories'} on {calendarDate.toLocaleDateString()}
              </h3>
              
              {contentForSelectedDate.length > 0 ? (
                <div className="space-y-3">
                  {contentForSelectedDate.map(item => (
                    <motion.div
                      key={item.id}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => setSelectedContent(item)}
                      className="p-4 rounded-xl border cursor-pointer"
                      style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-medium text-sm" style={{ color: theme.text }}>
                            {item.title || item.type.charAt(0).toUpperCase() + item.type.slice(1)}
                          </p>
                          <p className="text-xs" style={{ color: theme.textMuted }}>
                            by {item.createdByName} · {new Date(item.createdAt).toLocaleTimeString()}
                          </p>
                        </div>
                        <span className="px-2 py-1 rounded-full text-xs" style={{ 
                          backgroundColor: `${theme.accent}20`, 
                          color: theme.accent 
                        }}>
                          {item.type}
                        </span>
                      </div>
                      {item.content && (
                        <p className="text-sm line-clamp-2" style={{ color: theme.textMuted }}>
                          {item.content}
                        </p>
                      )}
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

  // MAIN ARCHIVE BROWSER
  return (
    <div className="px-6 py-6 pb-20">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-2xl" style={{ color: theme.text, fontWeight: 600 }}>
          Archive Browser
        </h2>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowExportModal(true)}
        >
          <Download className="w-4 h-4 mr-2" />
          Export
        </Button>
      </div>
      <p className="text-sm mb-6" style={{ color: theme.textMuted }}>
        Explore and organize your memories
      </p>

      {/* Quick Access Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setView('search')}
          className="flex items-center gap-4 p-5 rounded-xl border cursor-pointer"
          style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: `linear-gradient(to bottom right, ${theme.primaryLight}, ${theme.primary})` }}>
            <Search className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <p className="font-medium" style={{ color: theme.text }}>Search & Filter</p>
            <p className="text-sm" style={{ color: theme.textMuted }}>Find specific memories</p>
          </div>
          <ChevronRight className="w-5 h-5" style={{ color: theme.textMuted }} />
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setView('gallery')}
          className="flex items-center gap-4 p-5 rounded-xl border cursor-pointer"
          style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: `linear-gradient(to bottom right, ${theme.accent}, ${theme.primary})` }}>
            <ImageIcon className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <p className="font-medium" style={{ color: theme.text }}>Photo Gallery</p>
            <p className="text-sm" style={{ color: theme.textMuted }}>{mediaContent.length} photos & videos</p>
          </div>
          <ChevronRight className="w-5 h-5" style={{ color: theme.textMuted }} />
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setView('timeline')}
          className="flex items-center gap-4 p-5 rounded-xl border cursor-pointer"
          style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: `linear-gradient(to bottom right, ${theme.primaryLight}, ${theme.primary})` }}>
            <Clock className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <p className="font-medium" style={{ color: theme.text }}>Timeline</p>
            <p className="text-sm" style={{ color: theme.textMuted }}>Chronological view</p>
          </div>
          <ChevronRight className="w-5 h-5" style={{ color: theme.textMuted }} />
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setView('calendar')}
          className="flex items-center gap-4 p-5 rounded-xl border cursor-pointer"
          style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: `linear-gradient(to bottom right, ${theme.primaryLight}, ${theme.primary})` }}>
            <Calendar className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <p className="font-medium" style={{ color: theme.text }}>Calendar</p>
            <p className="text-sm" style={{ color: theme.textMuted }}>By date</p>
          </div>
          <ChevronRight className="w-5 h-5" style={{ color: theme.textMuted }} />
        </motion.div>
      </div>

      {/* Archive Statistics */}
      <div>
        <h3 className="text-sm font-medium mb-3" style={{ color: theme.text }}>
          Archive Statistics
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl border text-center" style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}>
            <p className="text-2xl font-bold mb-1" style={{ color: theme.primary }}>{content.length}</p>
            <p className="text-xs" style={{ color: theme.textMuted }}>Total Memories</p>
          </div>
          <div className="p-4 rounded-xl border text-center" style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}>
            <p className="text-2xl font-bold mb-1" style={{ color: theme.accent }}>
              {mediaContent.length}
            </p>
            <p className="text-xs" style={{ color: theme.textMuted }}>Photos & Videos</p>
          </div>
          <div className="p-4 rounded-xl border text-center" style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}>
            <p className="text-2xl font-bold mb-1" style={{ color: theme.primary }}>
              {new Set(content.map(c => c.createdBy)).size}
            </p>
            <p className="text-xs" style={{ color: theme.textMuted }}>Contributors</p>
          </div>
          <div className="p-4 rounded-xl border text-center" style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}>
            <p className="text-2xl font-bold mb-1" style={{ color: theme.accent }}>
              {sortedDates.length}
            </p>
            <p className="text-xs" style={{ color: theme.textMuted }}>Active Days</p>
          </div>
        </div>
      </div>

      {/* Content breakdown by type */}
      <div className="mt-6">
        <h3 className="text-sm font-medium mb-3" style={{ color: theme.text }}>
          Content Types
        </h3>
        <div className="space-y-2">
          {contentTypes.filter(t => t !== 'all').map(type => {
            const count = content.filter(c => c.type === type).length;
            const percentage = content.length > 0 ? (count / content.length) * 100 : 0;
            return (
              <div key={type} className="p-3 rounded-xl border" style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium" style={{ color: theme.text }}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </span>
                  <span className="text-sm" style={{ color: theme.textMuted }}>
                    {count} ({percentage.toFixed(0)}%)
                  </span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: `${theme.primary}20` }}>
                  <div 
                    className="h-full rounded-full transition-all" 
                    style={{ 
                      width: `${percentage}%`, 
                      background: `linear-gradient(to right, ${theme.accent}, ${theme.primary})` 
                    }} 
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Export Modal */}
      {showExportModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 flex items-center justify-center p-4 z-[200]"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)' }}
          onClick={() => setShowExportModal(false)}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: 'spring', damping: 25 }}
            className="w-full max-w-md rounded-3xl p-6"
            style={{ backgroundColor: theme.background }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl" style={{ color: theme.text, fontWeight: 600 }}>
                Export Archive
              </h3>
              <button onClick={() => setShowExportModal(false)} style={{ color: theme.textMuted }}>
                <X className="w-6 h-6" />
              </button>
            </div>

            <p className="text-sm mb-6" style={{ color: theme.textMuted }}>
              Export {filteredContent.length} memories in your preferred format:
            </p>

            <div className="space-y-3">
              <Button
                className="w-full justify-start"
                variant="outline"
                onClick={() => handleExport('json')}
              >
                <FileText className="w-5 h-5 mr-3" />
                <div className="text-left">
                  <p className="font-medium">JSON Format</p>
                  <p className="text-xs" style={{ color: theme.textMuted }}>Machine-readable data</p>
                </div>
              </Button>

              <Button
                className="w-full justify-start"
                variant="outline"
                onClick={() => handleExport('csv')}
              >
                <FileText className="w-5 h-5 mr-3" />
                <div className="text-left">
                  <p className="font-medium">CSV Format</p>
                  <p className="text-xs" style={{ color: theme.textMuted }}>Spreadsheet compatible</p>
                </div>
              </Button>

              <Button
                className="w-full justify-start"
                variant="outline"
                onClick={() => handleExport('pdf')}
              >
                <FileText className="w-5 h-5 mr-3" />
                <div className="text-left">
                  <p className="font-medium">PDF Document</p>
                  <p className="text-xs" style={{ color: theme.textMuted }}>Print-ready archive</p>
                </div>
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Content Detail Modal */}
      {selectedContent && <ContentDetailModal item={selectedContent} />}
    </div>
  );
}
