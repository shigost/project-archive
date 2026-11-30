import { motion } from 'motion/react';
import { Play } from 'lucide-react';
import { useTheme } from './ThemeContext';
import { useState, useRef, useMemo, useEffect } from 'react';

interface AudioGridItemProps {
  post: any;
  onClick: () => void;
  isTimeline?: boolean;
  playable?: boolean;
}

// Pseudo-random number generator
const seededRandom = (seed: number) => {
    const x = Math.sin(seed++) * 10000;
    return x - Math.floor(x);
};

export function AudioGridItem({ post, onClick, isTimeline = false, playable = false }: AudioGridItemProps) {
  const { currentTheme, mode } = useTheme();
  const theme = currentTheme.colors;
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  // Simulated Audio Volume State (0 - 100)
  const [volume, setVolume] = useState(0);

  const mediaUrl = post.mediaUrl || 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';
  const canPlay = isTimeline || playable;

  // Simulate audio frequency data loop
  useEffect(() => {
    let interval: any;
    if (isPlaying) {
        interval = setInterval(() => {
            const time = Date.now() / 1000;
            const beat = Math.pow((Math.sin(time * 4) + 1) / 2, 2) * 50; 
            const noise = Math.random() * 5;
            setVolume(Math.min(100, Math.max(0, beat + noise)));
        }, 40); 
    } else {
        setVolume(5); 
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (canPlay) {
      if (isPlaying) {
        audioRef.current?.pause();
        setIsPlaying(false);
      } else {
        const audios = document.querySelectorAll('audio');
        audios.forEach(a => { if(a !== audioRef.current) a.pause(); });
        const videos = document.querySelectorAll('video');
        videos.forEach(v => v.pause());
        audioRef.current?.play();
        setIsPlaying(true);
      }
    } else {
      onClick();
    }
  };

  // 1. Static Background Stars (Always visible, creating depth)
  const staticStars = useMemo(() => {
    return Array.from({ length: 150 }).map((_, i) => ({
      id: i,
      x: seededRandom(i) * 100 - 50 + '%', // Random position %
      y: seededRandom(i + 1000) * 100 - 50 + '%',
      size: 0.5 + seededRandom(i + 2000) * 1.5,
      opacity: 0.2 + seededRandom(i + 3000) * 0.4,
    }));
  }, []);

  // 2. Active In-falling Stars (The stream)
  const activeStars = useMemo(() => {
    return Array.from({ length: 150 }).map((_, i) => ({
      id: i,
      angle: (i * 137.5) % 360, 
      size: 1 + seededRandom(i + 100) * 1.5,
      // Stagger the start time significantly to avoid the "Ring" effect
      delay: seededRandom(i + 500) * 4, 
      speedMultiplier: 0.5 + seededRandom(i + 300) * 0.7, 
    }));
  }, []);

  return (
    <div 
      className={`w-full relative group cursor-pointer overflow-hidden rounded-lg flex flex-col items-center justify-center transition-all duration-500 hover:shadow-2xl aspect-square`}
      onClick={canPlay ? undefined : onClick}
      style={{ 
        borderColor: `${theme.border}20`,
        borderWidth: '1px',
        backgroundColor: theme.background,
      }}
    >
        {canPlay && (
          <audio 
            ref={audioRef} 
            src={mediaUrl} 
            loop 
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
          />
        )}

        {/* 1. Deep Space Void Background */}
        <div className="absolute inset-0 z-0 overflow-hidden" style={{ backgroundColor: theme.background }}>
            <div className="absolute inset-0 z-10" style={{ background: `radial-gradient(circle at center, transparent 0%, ${theme.background} 100%)` }} />
            
            {/* Static Starfield Layer - Rotates slowly */}
            <motion.div 
                className="absolute inset-[-50%]" // Make it larger than container to allow rotation
                animate={{ rotate: 360 }}
                transition={{ duration: 240, repeat: Infinity, ease: "linear" }}
            >
                {staticStars.map((star) => (
                    <div 
                        key={`static-${star.id}`}
                        className="absolute rounded-full"
                        style={{
                            left: '50%',
                            top: '50%',
                            width: star.size,
                            height: star.size,
                            opacity: star.opacity,
                            transform: `translate(${star.x}, ${star.y})`,
                            backgroundColor: theme.text
                        }}
                    />
                ))}
            </motion.div>
        </div>

        {/* 2. Active Starfield System (The In-falling Matter) */}
        {isPlaying && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 overflow-hidden">
                {activeStars.map((star) => (
                    <motion.div
                        key={`active-${star.id}`}
                        className="absolute w-full h-full flex items-center justify-center"
                        style={{ 
                            rotate: `${star.angle}deg`,
                        }}
                    >
                        <motion.div
                            className="absolute rounded-full"
                            style={{
                                width: star.size,
                                height: star.size,
                                backgroundColor: theme.text,
                                mixBlendMode: mode === 'dark' ? 'screen' : 'multiply'
                            }}
                            initial={{ x: 400, opacity: 0 }}
                            animate={{
                                x: [400, 0], // Move from outside to center
                                scaleX: [1, 1, 12], // Stretch at end
                                scaleY: [1, 1, 0.1], // Thin at end
                                opacity: [0, 1, 1, 0], // Fade in, stay, fade out
                            }}
                            transition={{
                                duration: 3.5 / star.speedMultiplier, 
                                repeat: Infinity, 
                                ease: [0.95, 0, 1, 1], // "Event Horizon" Ease
                                delay: star.delay, // Random start time prevents the "Ring"
                                
                                scaleX: { 
                                    duration: 3.5 / star.speedMultiplier, 
                                    repeat: Infinity, 
                                    times: [0, 0.7, 1],
                                    ease: "circIn", 
                                    delay: star.delay 
                                },
                                scaleY: { 
                                    duration: 3.5 / star.speedMultiplier, 
                                    repeat: Infinity, 
                                    times: [0, 0.7, 1],
                                    ease: "circIn", 
                                    delay: star.delay 
                                },
                                opacity: { 
                                    duration: 3.5 / star.speedMultiplier, 
                                    repeat: Infinity, 
                                    times: [0, 0.15, 0.9, 1],
                                    ease: "linear", 
                                    delay: star.delay 
                                }
                            }}
                        />
                    </motion.div>
                ))}
            </div>
        )}


        {/* 3. The Visualizer Core */}
        <div className="absolute inset-0 flex items-center justify-center overflow-hidden z-20">
            
            {/* Outer Glow (Stable & Soft) */}
            <motion.div
                animate={{ rotate: isPlaying ? 360 : 0 }}
                transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
                className="absolute w-[85%] h-[85%] rounded-full opacity-20 mix-blend-screen blur-[40px]"
                style={{
                    background: `conic-gradient(from 0deg, transparent, ${theme.primary}30, transparent, ${theme.primaryMuted}30, transparent)`
                }}
            />
            
            {/* Inner Ring (Pulsing Opacity) */}
            <motion.div
                animate={{ 
                    rotate: isPlaying ? -360 : 0,
                    opacity: isPlaying ? 0.6 + (volume/300) : 0.5 
                }}
                transition={{ 
                    rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                    opacity: { duration: 0.1 }
                }}
                className="absolute w-[50%] h-[50%] rounded-full blur-md mix-blend-screen"
                style={{
                    background: `conic-gradient(from 180deg, ${theme.primary} 0%, ${theme.text} 50%, ${theme.primary} 100%)`
                }}
            />

            {/* Photon Ring (Fixed Size, On Edge) */}
            <motion.div 
                // Matches the event horizon size exactly (35%)
                className="absolute w-[35%] h-[35%] rounded-full border-[1.5px] z-30" 
                style={{ 
                    borderColor: theme.text,
                }}
                animate={{
                    boxShadow: isPlaying 
                        ? [
                            `0 0 ${8 + volume * 0.5}px ${1 + volume/20}px ${theme.primary}90`, // Sharp inner
                            `0 0 ${25 + volume * 0.8}px ${5 + volume/10}px ${theme.primary}50`, // Medium
                            `0 0 ${70 + volume * 1.5}px ${15 + volume/5}px ${theme.primary}20`, // Soft wide
                            `inset 0 0 ${10 + volume/3}px ${theme.primary}50` // Inner spill
                          ].join(',')
                        : `0 0 10px 1px ${theme.primary}80, 0 0 30px 5px ${theme.primary}30, inset 0 0 5px ${theme.primary}40`,
                    scale: 1 
                }}
                transition={{ duration: 0.1, ease: "linear" }}
            />

            {/* The Event Horizon (Void) */}
            <motion.div 
                // Matches Photon Ring size
                className="absolute w-[35%] h-[35%] rounded-full z-20"
                style={{ backgroundColor: theme.background }}
                animate={{
                     boxShadow: isPlaying 
                        ? `0 0 ${30 + volume * 0.6}px ${theme.primary}50`
                        : `0 0 25px ${theme.primary}40`
                }}
                transition={{ duration: 0.1 }}
            />
        </div>

        {/* 4. Controls */}
        <div className="absolute z-40 inset-0 flex items-center justify-center pointer-events-none">
            <motion.div
                initial={false}
                animate={{ 
                    scale: isPlaying ? 0.8 : 1,
                    opacity: isPlaying ? 0 : 1
                }}
                whileHover={{ scale: 1.1 }}
                className="w-16 h-16 rounded-full flex items-center justify-center backdrop-blur-md border border-white/10 transition-all duration-300 pointer-events-auto cursor-pointer shadow-2xl"
                style={{ 
                    backgroundColor: `${theme.primary}20`,
                    borderColor: theme.border
                }}
                onClick={togglePlay}
            >
                 <Play className="w-6 h-6 ml-1" style={{ fill: theme.text, color: theme.text }} />
            </motion.div>
        </div>
        
        {/* Title */}
        {!isPlaying && (
            <div className="absolute bottom-5 left-0 right-0 z-30 text-center px-4 pointer-events-none">
                <p className="text-[10px] font-bold tracking-[0.25em] uppercase opacity-60 drop-shadow-lg" style={{ color: theme.text }}>
                    {post.title || 'Archive'}
                </p>
            </div>
        )}
    </div>
  );
}