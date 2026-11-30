import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useAnimation } from 'motion/react';
import { X, Play, Pause, Music, Maximize2, Grid, Layers, Wind, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';
import { useTheme } from './ThemeContext';

const SafeImage = ({ src, alt = "", className, style }: { src: string, alt?: string, className?: string, style?: any }) => {
  const [error, setError] = useState(false);
  if (error) return null;
  return <img src={src} alt={alt} className={className} style={style} onError={() => setError(true)} />;
};

interface MemoryItem {
  id: string;
  url: string;
  type: 'image' | 'video';
  caption?: string;
  date?: string;
}

interface MemoryDisplayProps {
  items: MemoryItem[];
  onClose: () => void;
  title: string;
}

type DisplayMode = 'stream' | 'kaleidoscope' | 'focus';

export function MemoryDisplay({ items, onClose, title }: MemoryDisplayProps) {
  const { currentTheme } = useTheme();
  const theme = currentTheme.colors;
  const [mode, setMode] = useState<DisplayMode>('stream');
  const [isPlaying, setIsPlaying] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Floating stream animation controls
  const controls = useAnimation();

  useEffect(() => {
    // Simulate ambient music (visual only for now)
    let interval: any;
    if (musicEnabled) {
      // pulsating effect or similar could go here
    }
    return () => clearInterval(interval);
  }, [musicEnabled]);

  const toggleMusic = () => setMusicEnabled(!musicEnabled);

  // Stream Mode Components
  const StreamView = () => {
    return (
      <div className="relative w-full h-full overflow-hidden bg-black/5">
        <div className="absolute inset-0 flex flex-wrap content-start p-10 gap-8 overflow-y-auto custom-scrollbar">
          {items.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.8 }}
              className={`relative rounded-lg overflow-hidden shadow-xl cursor-pointer
                ${index % 3 === 0 ? 'w-64 h-80' : index % 3 === 1 ? 'w-80 h-64' : 'w-72 h-72'}
                ${index % 2 === 0 ? 'mt-12' : 'mt-0'}
              `}
              whileHover={{ scale: 1.05, zIndex: 10 }}
              onClick={() => {
                setActiveIndex(index);
                setMode('focus');
              }}
              style={{
                transform: `rotate(${Math.random() * 6 - 3}deg)`
              }}
            >
              {item.type === 'video' ? (
                <video src={item.url} className="w-full h-full object-cover" muted loop autoPlay />
              ) : (
                <SafeImage src={item.url} alt={item.caption} className="w-full h-full object-cover" />
              )}
              <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors" />
            </motion.div>
          ))}
        </div>
      </div>
    );
  };

  // Kaleidoscope Mode Components
  const KaleidoscopeView = () => {
    const currentItem = items[activeIndex % items.length];
    
    useEffect(() => {
      if (!isPlaying) return;
      const interval = setInterval(() => {
        setActiveIndex(prev => (prev + 1) % items.length);
      }, 4000);
      return () => clearInterval(interval);
    }, [isPlaying, items.length]);

    return (
      <div className="relative w-full h-full overflow-hidden bg-black flex items-center justify-center">
        {/* Mirrored layers */}
        {[0, 90, 180, 270].map((rotation, i) => (
          <motion.div
            key={i}
            className="absolute inset-0 flex items-center justify-center opacity-60 mix-blend-screen"
            style={{ rotate: rotation }}
            animate={{ scale: [1, 1.1, 1], rotate: [rotation, rotation + 5, rotation] }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          >
             <div className="w-[80%] h-[80%] overflow-hidden rounded-full filter blur-sm">
                <SafeImage src={currentItem.url} className="w-full h-full object-cover" style={{ transform: 'scale(1.5)' }} />
             </div>
          </motion.div>
        ))}
        
        {/* Center focal point */}
        <motion.div 
          className="relative z-10 w-96 h-96 rounded-full overflow-hidden border-4 border-white/20 shadow-[0_0_100px_rgba(255,255,255,0.3)]"
          key={currentItem.id}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1 }}
        >
          <SafeImage src={currentItem.url} className="w-full h-full object-cover" />
        </motion.div>
      </div>
    );
  };

  // Focus/Detail Mode
  const FocusView = () => {
    const item = items[activeIndex];
    
    const handleNext = () => setActiveIndex((prev) => (prev + 1) % items.length);
    const handlePrev = () => setActiveIndex((prev) => (prev - 1 + items.length) % items.length);

    return (
      <div className="relative w-full h-full flex items-center justify-center bg-black/90 backdrop-blur-xl">
        <div className="absolute inset-0">
            <SafeImage src={item.url} className="w-full h-full object-cover blur-3xl opacity-30" />
        </div>
        
        <div className="relative z-10 w-full max-w-5xl px-12 flex items-center justify-center h-full">
            <Button 
                variant="ghost" 
                size="icon" 
                onClick={handlePrev}
                className="absolute left-4 text-white hover:bg-white/10"
            >
                <ChevronLeft className="w-8 h-8" />
            </Button>

            <motion.div 
                key={item.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-h-[85vh] max-w-full rounded-lg overflow-hidden shadow-2xl"
            >
                {item.type === 'video' ? (
                     <video src={item.url} controls className="max-h-[85vh] w-auto" />
                ) : (
                    <SafeImage src={item.url} className="max-h-[85vh] w-auto object-contain" />
                )}
            </motion.div>

            <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleNext}
                className="absolute right-4 text-white hover:bg-white/10"
            >
                <ChevronRight className="w-8 h-8" />
            </Button>
        </div>

        {item.caption && (
            <div className="absolute bottom-8 left-0 right-0 text-center text-white/90 p-4">
                <p className="text-lg font-light tracking-wide">{item.caption}</p>
                {item.date && <p className="text-sm opacity-60 mt-1">{item.date}</p>}
            </div>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[110] bg-background text-foreground flex flex-col" style={{ backgroundColor: theme.background }}>
      {/* Top Controls */}
      <div className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between p-6 bg-gradient-to-b from-black/50 to-transparent">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onClose}
            className="text-white hover:bg-white/10"
          >
            <X className="w-6 h-6" />
          </Button>
          <div>
            <h2 className="text-white text-lg font-semibold tracking-wide drop-shadow-md">{title}</h2>
            <p className="text-white/70 text-xs">Memory Display</p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-black/30 backdrop-blur-md rounded-full p-1 border border-white/10">
            <Button
                variant="ghost"
                size="sm"
                onClick={() => setMode('stream')}
                className={`rounded-full px-3 gap-2 ${mode === 'stream' ? 'bg-white/20 text-white' : 'text-white/60 hover:text-white'}`}
            >
                <Wind className="w-4 h-4" />
                <span className="text-xs">Stream</span>
            </Button>
            <Button
                variant="ghost"
                size="sm"
                onClick={() => setMode('kaleidoscope')}
                className={`rounded-full px-3 gap-2 ${mode === 'kaleidoscope' ? 'bg-white/20 text-white' : 'text-white/60 hover:text-white'}`}
            >
                <Sparkles className="w-4 h-4" />
                <span className="text-xs">Kaleidoscope</span>
            </Button>
            <Button
                variant="ghost"
                size="sm"
                onClick={() => setMode('focus')}
                className={`rounded-full px-3 gap-2 ${mode === 'focus' ? 'bg-white/20 text-white' : 'text-white/60 hover:text-white'}`}
            >
                <Maximize2 className="w-4 h-4" />
                <span className="text-xs">Focus</span>
            </Button>
        </div>

        <div className="flex items-center gap-2">
            <Button
                variant="ghost"
                size="icon"
                onClick={toggleMusic}
                className={`rounded-full ${musicEnabled ? 'text-green-400 bg-white/10' : 'text-white/60 hover:text-white'}`}
            >
                <Music className="w-5 h-5" />
            </Button>
            {mode === 'kaleidoscope' && (
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="text-white hover:bg-white/10"
                >
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                </Button>
            )}
        </div>
      </div>

      {/* Main Display Area */}
      <div className="flex-1 w-full h-full">
        <AnimatePresence mode="wait">
            <motion.div
                key={mode}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full h-full"
            >
                {mode === 'stream' && <StreamView />}
                {mode === 'kaleidoscope' && <KaleidoscopeView />}
                {mode === 'focus' && <FocusView />}
            </motion.div>
        </AnimatePresence>
      </div>

      {/* Ambient Music Indicator (Hidden logic, just visual feedback) */}
      <AnimatePresence>
        {musicEnabled && (
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="absolute bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-2 bg-black/40 backdrop-blur-md rounded-full border border-white/10"
            >
                <div className="flex gap-1 items-end h-4">
                    {[1,2,3,4].map(i => (
                        <motion.div 
                            key={i}
                            className="w-1 bg-green-400 rounded-t-sm"
                            animate={{ height: [4, 16, 8, 12, 4] }}
                            transition={{ duration: 0.8, repeat: Infinity, ease: "linear", delay: i * 0.1 }}
                        />
                    ))}
                </div>
                <span className="text-xs text-white/80">Ambient Sounds On</span>
            </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}