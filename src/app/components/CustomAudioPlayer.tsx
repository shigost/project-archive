import { useState, useRef, useEffect } from 'react';
import { Play, Pause, X, AlertCircle } from 'lucide-react';
import { Button } from './ui/button';
import { useTheme } from './ThemeContext';

interface CustomAudioPlayerProps {
  src: string;
  onDelete?: () => void;
  fileName?: string;
}

export function CustomAudioPlayer({ src, onDelete, fileName }: CustomAudioPlayerProps) {
  const { currentTheme } = useTheme();
  const theme = currentTheme.colors;
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const handleTimeUpdate = (e: React.SyntheticEvent<HTMLAudioElement>) => {
    setProgress(e.currentTarget.currentTime);
  };

  const handleLoadedMetadata = (e: React.SyntheticEvent<HTMLAudioElement>) => {
    setDuration(e.currentTarget.duration);
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setProgress(0);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const val = parseFloat(e.target.value);
    setProgress(val);
    if (audioRef.current) {
      audioRef.current.currentTime = val;
    }
  };

  return (
    <div className="relative p-4 rounded-lg" style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, borderWidth: 1 }}>
      <audio 
        ref={audioRef}
        src={src} 
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
        className="hidden"
      />
      
      <div className="flex items-center gap-3">
        <Button
          size="icon"
          variant="ghost"
          className="rounded-full flex-shrink-0 h-10 w-10 hover:bg-transparent hover:opacity-75 transition-opacity"
          style={{ color: theme.primary }}
          onClick={togglePlay}
        >
          {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
        </Button>
        
        <div className="flex-1 space-y-1">
          {/* Custom Range Slider */}
          <div className="relative h-2 w-full rounded-full cursor-pointer group" style={{ backgroundColor: `${theme.primary}20` }}>
            <div 
              className="absolute top-0 left-0 h-full rounded-full pointer-events-none" 
              style={{ 
                width: `${(progress / (duration || 1)) * 100}%`,
                backgroundColor: theme.primary 
              }} 
            />
            <input 
              type="range"
              min={0}
              max={duration || 100}
              value={progress}
              onChange={handleSeek}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>
          
          <div className="flex justify-between text-xs font-mono select-none" style={{ color: theme.textMuted }}>
            <span>{formatTime(progress)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>
      </div>
      
      {fileName && (fileName.toLowerCase().endsWith('.aif') || fileName.toLowerCase().endsWith('.aiff')) && (
        <div className="flex items-center gap-2 mt-2 text-xs p-2 rounded border" style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}>
           <AlertCircle className="w-4 h-4 flex-shrink-0" style={{ color: theme.textMuted }} />
           <span style={{ color: theme.textMuted }}>This format (.aif) may not play in some browsers. We recommend MP3 or WAV.</span>
        </div>
      )}

      {onDelete && (
        <Button
          size="sm"
          variant="destructive"
          className="absolute -top-2 -right-2 rounded-full w-8 h-8 p-0 shadow-sm"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
        >
          <X className="w-4 h-4" />
        </Button>
      )}
    </div>
  );
}
