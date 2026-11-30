import { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Play, Heart, Pause } from 'lucide-react';
import { useTheme } from './ThemeContext';
import { AudioGridItem } from './AudioGridItem';

interface GridPostProps {
    item: any;
    onClick: () => void;
    onReact?: (id: string | number, type: 'like') => void;
}

export function GridPost({ item, onClick, onReact }: GridPostProps) {
    const { currentTheme } = useTheme();
    const theme = currentTheme.colors;
    
    // Video play state
    const [isPlayingVideo, setIsPlayingVideo] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    
    // Optimistic like state
    const [isLiked, setIsLiked] = useState(item.userReaction === 'like');
    const [likeCount, setLikeCount] = useState(
        Object.values(item.reactions || {}).reduce((acc: number, curr: string[]) => acc + (curr?.length || 0), 0)
    );

    // Calculate media properties
    const mediaUrl = item.metadata?.mediaUrl || item.metadata?.bannerUrl || '';
    const hasMedia = !!mediaUrl;
    const isAudio = item.type === 'audio' || item.metadata?.mediaType?.startsWith('audio');
    const isVideo = item.metadata?.mediaType?.startsWith('video');

    const handleVideoClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (videoRef.current) {
            if (isPlayingVideo) {
                videoRef.current.pause();
                setIsPlayingVideo(false);
            } else {
                 // Stop other media
                const audios = document.querySelectorAll('audio');
                audios.forEach(a => a.pause());
                const videos = document.querySelectorAll('video');
                videos.forEach(v => {
                    if (v !== videoRef.current) v.pause();
                });

                videoRef.current.play();
                setIsPlayingVideo(true);
            }
        }
    };

    const handleReaction = (e: React.MouseEvent) => {
        e.stopPropagation();
        
        // Optimistic update
        const newIsLiked = !isLiked;
        setIsLiked(newIsLiked);
        setLikeCount(prev => newIsLiked ? prev + 1 : Math.max(0, prev - 1));

        if (onReact) {
            onReact(item.id, 'like');
        }
    };

    return (
        <motion.div 
            variants={{
            hidden: { opacity: 0, y: 20 },
            show: { opacity: 1, y: 0 }
            }}
            onClick={onClick}
            className="cursor-pointer group relative overflow-hidden rounded-xl shadow-sm hover:shadow-md transition-all duration-300 border hover:scale-[1.02] w-full"
            style={{ 
                borderColor: theme.border,
                backgroundColor: theme.backgroundSecondary
            }}
        >
            {isAudio ? (
                <div className="w-full min-h-[160px] p-2 flex items-center justify-center">
                    <AudioGridItem 
                        post={{
                            ...item,
                            mediaUrl: mediaUrl
                        }}
                        onClick={onClick}
                        playable={true}
                    />
                </div>
            ) : hasMedia ? (
            <>
                {isVideo ? (
                <div className="relative aspect-video bg-black group w-full">
                    <video 
                        ref={videoRef}
                        src={mediaUrl} 
                        className="w-full h-full object-cover" 
                        muted={!isPlayingVideo} // Unmute when playing
                        loop
                        onPlay={() => setIsPlayingVideo(true)}
                        onPause={() => setIsPlayingVideo(false)}
                    />
                    
                    {/* Play Button Overlay */}
                    {!isPlayingVideo && (
                        <div 
                            className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/10 transition-colors cursor-pointer"
                            onClick={handleVideoClick}
                        >
                            <div className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center border border-white/20 transition-transform group-hover:scale-110">
                                <Play className="w-6 h-6 text-white opacity-90 ml-0.5" fill="currentColor" />
                            </div>
                        </div>
                    )}

                     {/* Pause Button Overlay (Bottom Left) - Subtle */}
                     {isPlayingVideo && (
                        <div 
                            className="absolute bottom-2 left-2 p-2 rounded-full bg-black/40 backdrop-blur-sm cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={handleVideoClick}
                        >
                             <Pause className="w-4 h-4 text-white" fill="currentColor" />
                        </div>
                     )}
                </div>
                ) : (
                <img 
                    src={mediaUrl} 
                    alt={item.title || 'Post image'} 
                    className="w-full h-auto object-cover block" 
                    loading="lazy" 
                />
                )}
                
                {/* Hover Overlay for Title/Likes */}
                <div className={`absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4 pointer-events-none`}>
                    {item.title && (
                        <h3 className="text-white font-medium text-sm line-clamp-1 mb-1">{item.title}</h3>
                    )}
                    <div className="flex items-center gap-3 pointer-events-auto">
                        <button 
                            className="flex items-center gap-1 text-white/90 text-xs hover:scale-110 transition-transform"
                            onClick={handleReaction}
                        >
                            <Heart className="w-3.5 h-3.5" fill={isLiked ? '#ef4444' : 'currentColor'} color={isLiked ? '#ef4444' : 'currentColor'} />
                            <span>{likeCount}</span>
                        </button>
                        <div className="text-white/70 text-xs truncate">
                            by {item.createdByName}
                        </div>
                    </div>
                </div>
            </>
            ) : (
            <div className="p-6 relative overflow-hidden h-full flex flex-col justify-between min-h-[160px] w-full" style={{ 
                backgroundColor: `${theme.primary}10`, // Subtle primary bg
            }}>
                {/* Decorative accent */}
                <div className="absolute top-0 right-0 w-16 h-16 rounded-bl-full opacity-10" style={{ backgroundColor: theme.primary }} />
                
                <div>
                {item.title && (
                    <h3 className="font-semibold text-lg mb-2 line-clamp-2" style={{ color: theme.text }}>{item.title}</h3>
                )}
                <p className="text-sm line-clamp-4" style={{ color: theme.textMuted }}>{item.content}</p>
                </div>
                
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-black/5 dark:border-white/5">
                    <span className="text-xs font-medium" style={{ color: theme.primary }}>Read more</span>
                    <button 
                        className="flex items-center gap-1 text-xs hover:scale-110 transition-transform" 
                        style={{ color: theme.textMuted }}
                        onClick={handleReaction}
                    >
                        <Heart className="w-3 h-3" fill={isLiked ? '#ef4444' : 'none'} color={isLiked ? '#ef4444' : 'currentColor'} /> {likeCount}
                    </button>
                </div>
            </div>
            )}
        </motion.div>
    );
}