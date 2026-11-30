import { motion, AnimatePresence } from 'motion/react';
import { Heart, MessageCircle, Share2, MoreHorizontal, Clock, ChefHat, Sparkles, Send, PartyPopper, HeartHandshake, Hourglass, Lock, Mic, Download, AlertCircle, Pencil, Trash2, Star, ArrowRight } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { useTheme } from './ThemeContext';
import { useState, useRef, useEffect } from 'react';

import { CustomAudioPlayer } from './CustomAudioPlayer';
import { AudioGridItem } from './AudioGridItem';
import { CommentInput } from './CommentInput';

type BasePost = {
  id: string | number;
  author: string;
  authorId?: string;
  avatar: string;
  time: string;
  likes: number; // This is now total reactions count
  comments: number;
  // Current user's reaction
  userReaction?: 'like' | 'cherish' | 'celebrate' | 'support' | null;
  unlockAt?: string;
  commentsList?: Array<{
    id: string;
    userId: string;
    userName: string;
    text: string;
    createdAt: string;
  }>;
};

type PhotoPost = BasePost & {
  type: 'photo';
  caption: string;
  image: string;
  mediaType?: string;
  title?: string;
  trimStart?: number;
  trimEnd?: number;
};

type ThoughtPost = BasePost & {
  type: 'thought';
  text: string;
};

type RecipePost = BasePost & {
  type: 'recipe';
  title: string;
  description: string;
  image: string;
  prepTime: string;
  cookTime: string;
  servings: string;
  ingredients: string[];
  instructions: string[];
  ratings?: Record<string, number>;
};

type ArticlePost = BasePost & {
  type: 'article';
  title: string;
  body: string;
  image?: string;
};

type AudioPost = BasePost & {
  type: 'audio';
  title: string;
  description?: string;
  mediaUrl: string;
};

export type FeedPost = PhotoPost | ThoughtPost | RecipePost | ArticlePost | AudioPost;

interface FeedPostRendererProps {
  post: FeedPost;
  isNewPost?: boolean;
  isDesktop?: boolean;
  onReact: (id: string | number, type: 'like' | 'cherish' | 'celebrate' | 'support') => void;
  onRate?: (id: string | number, rating: number) => void;
  onComment: (id: string | number, text: string) => void;
  onUserClick?: (userId: string) => void;
  members?: any[];
  onEdit?: (post: FeedPost) => void;
  onDelete?: (postId: string | number) => void;
  onOpenRecipe?: (post: FeedPost, scrollToReviews?: boolean) => void;
  currentUserId?: string;
}

export function FeedPostRenderer({ post, isNewPost, isDesktop, onReact, onRate, onComment, onUserClick, members = [], onEdit, onDelete, onOpenRecipe, currentUserId }: FeedPostRendererProps) {
  const { currentTheme } = useTheme();
  const theme = currentTheme.colors;
  const [expanded, setExpanded] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [showReviews, setShowReviews] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const longPressTimer = useRef<number | null>(null);
  const isLongPress = useRef(false);

  const renderMarkdown = (text: string) => {
    if (!text) return null;
    
    // Split by lines to handle block elements like headers and quotes
    const lines = text.split('\n');
    return lines.map((line, i) => {
        // Headers
        if (line.startsWith('# ')) {
            return <h3 key={i} className="text-lg font-bold mt-4 mb-2" style={{ color: theme.text }}>{line.substring(2)}</h3>;
        }
        // Quotes
        if (line.startsWith('> ')) {
            return <blockquote key={i} className="pl-4 border-l-4 italic my-2" style={{ borderColor: theme.primary, color: theme.textMuted }}>{line.substring(2)}</blockquote>;
        }
        
        // Inline formatting (bold, italic)
        const parts = line.split(/(\*\*.*?\*\*|\*.*?\*)/g);
        
        return (
            <p key={i} className="min-h-[1.5em] mb-2">
                {parts.map((part, j) => {
                    if (part.startsWith('**') && part.endsWith('**')) {
                        return <strong key={j}>{part.slice(2, -2)}</strong>;
                    }
                    if (part.startsWith('*') && part.endsWith('*')) {
                        return <em key={j}>{part.slice(1, -1)}</em>;
                    }
                    return part;
                })}
            </p>
        );
    });
  };

  const renderImage = (src: string, alt: string, className: string) => {
    if (src.startsWith('http') || src.startsWith('blob:') || src.startsWith('/')) {
      return <img src={src} alt={alt} className={className} />;
    }
    return <ImageWithFallback src={src} alt={alt} className={className} />;
  };

  const handleMouseDown = () => {
    isLongPress.current = false;
    longPressTimer.current = window.setTimeout(() => {
      isLongPress.current = true;
      setShowReactions(true);
    }, 500); // 500ms long press
  };

  const handleMouseUp = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
    }
  };

  const PostMenu = () => {
    const isAuthor = currentUserId && (post.authorId === currentUserId);
    
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="flex-shrink-0" style={{ color: `${theme.textMuted}b3` }}>
            <MoreHorizontal className="w-5 h-5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="z-[200]" style={{ backgroundColor: theme.background, borderColor: theme.border }}>
          {isAuthor ? (
            <>
              <DropdownMenuItem onClick={() => onEdit?.(post)} className="cursor-pointer" style={{ color: theme.text }}>
                <Pencil className="w-4 h-4 mr-2" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDelete?.(post.id)} className="text-red-500 focus:text-red-500 cursor-pointer">
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </>
          ) : (
            <DropdownMenuItem disabled style={{ color: theme.textMuted }}>
              Report
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };

  const handleClick = () => {
    if (!isLongPress.current) {
      // Normal click - toggle default (like) or current
      // If user has a reaction, toggle it off. If not, default to 'like'.
      const reactionToToggle = post.userReaction || 'like';
      onReact(post.id, reactionToToggle);
    }
    // If it was a long press, the menu is already open, do nothing here.
  };

  // Close reaction menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (showReactions) {
        setShowReactions(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [showReactions]);

  useEffect(() => {
    if (post.type === 'audio' && post.mediaUrl) {
      const isAiff = post.mediaUrl.toLowerCase().endsWith('.aif') || post.mediaUrl.toLowerCase().endsWith('.aiff');
      // Simple heuristic for Safari detection (Safari supports AIFF, Chrome/Firefox do not)
      const isSafari = typeof navigator !== 'undefined' && /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
      
      if (isAiff && !isSafari) {
        setAudioError(true);
      }
    }
  }, [post]);

  const reactionIcons = {
    like: { icon: Heart, color: '#ef4444', label: 'Like' },
    cherish: { icon: Sparkles, color: '#fbbf24', label: 'Cherish' },
    celebrate: { icon: PartyPopper, color: '#8b5cf6', label: 'Celebrate' },
    support: { icon: HeartHandshake, color: '#10b981', label: 'Support' },
  };

  const ActionButtons = () => {
    const CurrentIcon = post.userReaction ? reactionIcons[post.userReaction].icon : Heart;
    const currentColor = post.userReaction ? reactionIcons[post.userReaction].color : theme.textMuted;
    
    return (
      <div className="flex items-center gap-4 pt-3 border-t relative" style={{ borderColor: theme.border }}>
        {/* Reaction Popover */}
        <AnimatePresence>
          {showReactions && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.9 }}
              className="absolute bottom-full left-0 mb-2 p-2 rounded-full shadow-lg flex gap-2 items-center z-10"
              style={{ backgroundColor: theme.background, border: `1px solid ${theme.border}` }}
              onClick={(e) => e.stopPropagation()}
            >
              {Object.entries(reactionIcons).map(([type, { icon: Icon, color, label }]) => (
                <button
                  key={type}
                  onClick={() => {
                    onReact(post.id, type as any);
                    setShowReactions(false);
                  }}
                  className="p-2 rounded-full transition-transform hover:scale-125 focus:outline-none"
                  title={label}
                >
                  <Icon 
                    className={`w-6 h-6 ${type === 'like' || type === 'support' ? 'fill-current' : ''}`} 
                    style={{ color }} 
                  />
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative">
          <button 
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleMouseDown}
            onTouchEnd={handleMouseUp}
            onClick={handleClick}
            className="flex items-center gap-2 transition-colors hover:scale-105 active:scale-95"
            style={{ color: currentColor }}
          >
            <CurrentIcon className={`w-5 h-5 ${post.userReaction && (post.userReaction === 'like' || post.userReaction === 'support') ? 'fill-current' : ''}`} />
            <span className="text-sm font-medium">{post.likes > 0 ? post.likes : 'Like'}</span>
          </button>
        </div>
        
        <button 
          onClick={() => setShowComments(!showComments)}
          className="flex items-center gap-2 transition-colors hover:text-primary"
          style={{ color: showComments ? theme.primary : theme.textMuted }}
        >
          <MessageCircle className="w-5 h-5" />
          <span className="text-sm">{post.comments > 0 ? post.comments : 'Comment'}</span>
        </button>
        
        <div className="flex-1" />
        
        <button className="transition-colors hover:text-primary" style={{ color: theme.textMuted }}>
          <Share2 className="w-5 h-5" />
        </button>
      </div>
    );
  };

  const commentsElement = (
    <RenderComments 
      showComments={showComments} 
      post={post} 
      theme={theme} 
      onComment={onComment} 
      members={members} 
      onUserClick={onUserClick}
    />
  );

  const handleUserClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onUserClick && post.authorId) {
      onUserClick(post.authorId);
    }
  };

  // Time Capsule Logic
  const isLocked = post.unlockAt && new Date(post.unlockAt) > new Date();

  if (isLocked) {
    const unlockDate = new Date(post.unlockAt!).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    return (
      <div className="px-6 py-4">
        {/* Header (Author) */}
        <div className="flex items-center gap-3 mb-3">
           <Avatar className="w-9 h-9 cursor-pointer hover:opacity-80 transition-opacity" onClick={handleUserClick}>
            <AvatarImage src={post.avatar} alt={post.author} className="object-cover" />
            <AvatarFallback className="theme-avatar-fallback">
              {post.author.split(' ').map(n => n[0]).join('')}
            </AvatarFallback>
          </Avatar>
           <div className="flex-1">
            <p className="theme-text text-sm font-medium cursor-pointer hover:underline" onClick={handleUserClick} style={{ color: theme.text }}>{post.author}</p>
            <p className="theme-text-muted text-xs">{post.time}</p>
          </div>
        </div>

        {/* Locked Card */}
        <div className="rounded-xl border p-8 flex flex-col items-center text-center relative overflow-hidden group" style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}>
           <div className="absolute inset-0 opacity-10" style={{ 
             backgroundImage: `radial-gradient(circle at center, ${theme.primary} 1px, transparent 1px)`,
             backgroundSize: '16px 16px' 
           }} />
           
           <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4 z-10 transition-transform group-hover:scale-110 duration-500" style={{ backgroundColor: `${theme.primary}15`, color: theme.primary }}>
             <Hourglass className="w-8 h-8" />
           </div>
           
           <h3 className="text-lg font-medium mb-2 z-10" style={{ color: theme.text }}>Time Capsule Buried</h3>
           <p className="text-sm mb-4 max-w-xs z-10" style={{ color: theme.textMuted }}>
             This memory is preserved for the future. It will bloom on <span className="font-medium" style={{ color: theme.primary }}>{unlockDate}</span>.
           </p>

           <div className="flex items-center gap-2 text-xs px-3 py-1 rounded-full z-10" style={{ backgroundColor: theme.background, color: theme.textMuted, border: `1px solid ${theme.border}` }}>
             <Lock className="w-3 h-3" />
             <span>Sealed Tight</span>
           </div>
        </div>

        {/* Actions */}
        <div className="mt-2">
           <ActionButtons />
           {commentsElement}
        </div>
      </div>
    );
  }

  if (post.type === 'audio') {
    return (
      <div className="px-6 py-4">
        <div className="flex items-center gap-3 mb-3">
          <Avatar className="w-9 h-9 cursor-pointer hover:opacity-80 transition-opacity" onClick={handleUserClick}>
            <AvatarImage src={post.avatar} alt={post.author} className="object-cover" />
            <AvatarFallback className="theme-avatar-fallback">
              {post.author.split(' ').map(n => n[0]).join('')}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <p className="theme-text text-sm font-medium cursor-pointer hover:underline" onClick={handleUserClick} style={{ color: theme.text }}>{post.author}</p>
            <p className="theme-text-muted text-xs">{post.time}</p>
          </div>
          <PostMenu />
        </div>

        <div className="p-4 rounded-xl mb-3" style={{ backgroundColor: `${theme.primary}08`, border: `1px solid ${theme.border}` }}>
          <div className="flex items-center gap-3 mb-3">
             <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${theme.primary}10`, color: theme.primary }}>
               <Mic className="w-4 h-4" />
             </div>
             <div>
               <h3 className="theme-text text-md font-medium leading-tight">{post.title || 'Voice Note'}</h3>
               <p className="text-xs" style={{ color: theme.textMuted }}>Audio Memory</p>
             </div>
          </div>
          
          {audioError ? (
            <div className="flex items-center gap-3 p-3 rounded-lg border border-dashed" style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}>
              <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${theme.textMuted}15` }}>
                <AlertCircle className="w-5 h-5" style={{ color: theme.textMuted }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium" style={{ color: theme.text }}>Format not supported</p>
                <p className="text-xs truncate" style={{ color: theme.textMuted }}>
                  This audio file type ({post.mediaUrl.split('.').pop()}) isn't supported by your browser.
                </p>
              </div>
              <a 
                href={post.mediaUrl} 
                download
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-colors hover:bg-black/5"
                style={{ color: theme.primary, border: `1px solid ${theme.primary}` }}
              >
                <Download className="w-3 h-3" />
                Download
              </a>
            </div>
          ) : (
             <div className="w-full relative pointer-events-auto mt-2">
                <AudioGridItem 
                    post={post}
                    onClick={() => {}} 
                    isTimeline={true}
                />
             </div>
          )}
        </div>

        {post.description && (
          <p className="theme-text text-sm mb-3 leading-relaxed">{post.description}</p>
        )}

        <ActionButtons />
        {commentsElement}
      </div>
    );
  }

  if (post.type === 'thought') {
    return (
      <div className="px-6 py-4">
        <div className="flex gap-3">
          <Avatar className="w-10 h-10 flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity" onClick={handleUserClick}>
            <AvatarImage src={post.avatar} alt={post.author} className="object-cover" />
            <AvatarFallback className="theme-avatar-fallback">
              {post.author.split(' ').map(n => n[0]).join('')}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
               <div className="flex items-center gap-2">
                  <span className="theme-text text-sm font-medium cursor-pointer hover:underline" onClick={handleUserClick} style={{ color: theme.text }}>{post.author}</span>
                  <span className="theme-text-muted text-xs">· {post.time}</span>
               </div>
               <PostMenu />
            </div>
            <p className="theme-text text-sm leading-relaxed mb-3 whitespace-pre-line">{post.text}</p>
            <ActionButtons />
            {commentsElement}
          </div>
        </div>
      </div>
    );
  }

  if (post.type === 'recipe') {
    return (
      <div className="px-6 py-4">
        {/* ... Header ... */}
        <div className="flex items-center gap-3 mb-3">
          <Avatar className="w-9 h-9 cursor-pointer hover:opacity-80 transition-opacity" onClick={handleUserClick}>
            <AvatarImage src={post.avatar} alt={post.author} className="object-cover" />
            <AvatarFallback className="theme-avatar-fallback">
              {post.author.split(' ').map(n => n[0]).join('')}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <p className="theme-text text-sm font-medium cursor-pointer hover:underline" onClick={handleUserClick} style={{ color: theme.text }}>{post.author}</p>
            <p className="theme-text-muted text-xs">{post.time}</p>
          </div>
          <PostMenu />
        </div>

        <div className="flex items-center gap-2 mb-3">
          <div className="px-2.5 py-1 rounded-full flex items-center gap-1.5" style={{ backgroundColor: `${theme.primary}20` }}>
            <ChefHat className="w-3.5 h-3.5" style={{ color: theme.primary }} />
            <span className="text-xs" style={{ color: theme.primary }}>Recipe</span>
          </div>
        </div>

        <h3 
          className="theme-text text-lg mb-1 cursor-pointer hover:underline transition-colors"
          onClick={() => onOpenRecipe?.(post, false)}
        >
          {post.title}
        </h3>
        <p className="theme-text-muted text-sm mb-3">{post.description}</p>

        {/* Rating Section */}
        <div className="flex items-center gap-2 mb-3">
            <div className="flex items-center">
                {[1, 2, 3, 4, 5].map((star) => {
                    const ratings = post.ratings || {};
                    const ratingValues = Object.values(ratings);
                    const averageRating = ratingValues.length > 0 
                        ? ratingValues.reduce((a, b) => a + b, 0) / ratingValues.length 
                        : 0;
                    const userRating = currentUserId ? ratings[currentUserId] || 0 : 0;
                    
                    const isFilled = star <= (userRating || Math.round(averageRating));
                    
                    return (
                        <button 
                            key={star}
                            onClick={(e) => {
                                e.stopPropagation();
                                onRate?.(post.id, star);
                            }}
                            className="focus:outline-none transition-transform hover:scale-110"
                        >
                            <Star 
                                className={`w-4 h-4 ${isFilled ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600'}`} 
                            />
                        </button>
                    );
                })}
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">
                {(() => {
                    const count = Object.keys(post.ratings || {}).length;
                    if (count === 0) return 'No ratings yet';
                    const avg = (Object.values(post.ratings || {}).reduce((a,b)=>a+b,0) / count).toFixed(1);
                    return `${avg} (${count} ${count === 1 ? 'vote' : 'votes'})`;
                })()}
            </span>
        </div>

        {post.image && (
          <div className="rounded-lg overflow-hidden mb-3">
            {renderImage(
              post.image,
              post.title,
              "w-full h-64 object-cover"
            )}
          </div>
        )}

        {/* ... Info Row ... */}
        <div className="flex items-center gap-4 mb-3 pb-3 border-b" style={{ borderColor: theme.border }}>
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 theme-text-muted" />
            <span className="theme-text-muted text-xs">Prep: {post.prepTime}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 theme-text-muted" />
            <span className="theme-text-muted text-xs">Cook: {post.cookTime}</span>
          </div>
          <div className="theme-text-muted text-xs">Serves: {post.servings}</div>
        </div>

        {/* ... Expand Button ... */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full text-left mb-3"
        >
          <span className="text-sm" style={{ color: theme.primary }}>
            {expanded ? '↑ Hide Recipe' : '↓ View Full Recipe'}
          </span>
        </button>

        {/* ... Expanded Content ... */}
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="space-y-4 mb-4"
          >
            <div>
              <h4 className="theme-text text-sm mb-2">Ingredients:</h4>
              <ul className="space-y-1.5">
                {post.ingredients.map((ingredient, i) => (
                  <li key={i} className="theme-text-muted text-sm flex items-start gap-2">
                    <span className="mt-1.5 w-1 h-1 rounded-full flex-shrink-0" style={{ backgroundColor: theme.primary }} />
                    <span>{ingredient}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="theme-text text-sm mb-2">Instructions:</h4>
              <ol className="space-y-2">
                {post.instructions.map((instruction, i) => (
                  <li key={i} className="theme-text-muted text-sm flex gap-3">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-xs" style={{ backgroundColor: `${theme.primary}20`, color: theme.primary }}>
                      {i + 1}
                    </span>
                    <span className="flex-1">{instruction}</span>
                  </li>
                ))}
              </ol>
            </div>
            
            {/* Reviews Link in Expanded View */}
             <div className="pt-4 border-t" style={{ borderColor: theme.border }}>
                <button 
                  onClick={() => onOpenRecipe?.(post, true)}
                  className="text-sm flex items-center gap-1 font-bold hover:underline"
                  style={{ color: theme.text }}
                >
                  See all reviews in Recipe Book <ArrowRight className="w-4 h-4 ml-1" />
                </button>
             </div>
          </motion.div>
        )}

        <ActionButtons />
        {commentsElement}
      </div>
    );
  }

  if (post.type === 'article') {
    return (
      <div className="px-6 py-4">
        <div className="flex items-center gap-3 mb-3">
          <Avatar className="w-9 h-9 cursor-pointer hover:opacity-80 transition-opacity" onClick={handleUserClick}>
            <AvatarImage src={post.avatar} alt={post.author} className="object-cover" />
            <AvatarFallback className="theme-avatar-fallback">
              {post.author.split(' ').map(n => n[0]).join('')}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <p className="theme-text text-sm font-medium cursor-pointer hover:underline" onClick={handleUserClick} style={{ color: theme.text }}>{post.author}</p>
            <p className="theme-text-muted text-xs">{post.time}</p>
          </div>
          <PostMenu />
        </div>

        <h2 className="theme-text text-xl mb-3 leading-snug">{post.title}</h2>

        {post.image && (
          <div className="rounded-lg overflow-hidden mb-4">
            {renderImage(
              post.image,
              post.title,
              "w-full h-64 object-cover"
            )}
          </div>
        )}

        <div className="mb-4">
          <div className="theme-text-muted text-sm leading-relaxed">
            {expanded ? renderMarkdown(post.body) : <p className="whitespace-pre-line">{post.body.slice(0, 300)}{post.body.length > 300 ? '...' : ''}</p>}
          </div>
          {post.body.length > 300 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-sm mt-2"
              style={{ color: theme.primary }}
            >
              {expanded ? 'Show less' : 'Read more'}
            </button>
          )}
        </div>

        <ActionButtons />
        {commentsElement}
      </div>
    );
  }

  // Default: Photo post
  if (post.type === 'photo') {
    const isVideo = post.mediaType?.startsWith('video/');
    
    return (
      <div className="px-6 py-4">
        <div className="flex items-center gap-3 mb-3">
          <Avatar className="w-9 h-9 cursor-pointer hover:opacity-80 transition-opacity" onClick={handleUserClick}>
            <AvatarImage src={post.avatar} alt={post.author} className="object-cover" />
            <AvatarFallback className="theme-avatar-fallback">
              {post.author.split(' ').map(n => n[0]).join('')}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <p className="theme-text text-sm font-medium cursor-pointer hover:underline" onClick={handleUserClick} style={{ color: theme.text }}>{post.author}</p>
            <p className="theme-text-muted text-xs">{post.time}</p>
          </div>
          <PostMenu />
        </div>

        {post.title && (
          <h3 className="theme-text text-lg font-medium mb-2 leading-tight">{post.title}</h3>
        )}

        {post.image && (
          <div className="rounded-lg overflow-hidden mb-3">
            {isVideo ? (
              <video 
                src={post.image} 
                controls 
                className="w-full h-auto bg-black"
                style={{ objectFit: 'contain' }}
                onLoadedMetadata={(e) => {
                  if (post.trimStart) e.currentTarget.currentTime = post.trimStart;
                }}
                onTimeUpdate={(e) => {
                   if (post.trimEnd && e.currentTarget.currentTime >= post.trimEnd) {
                     e.currentTarget.pause();
                     if (post.trimStart) e.currentTarget.currentTime = post.trimStart;
                   }
                }}
              />
            ) : (
              renderImage(
                post.image,
                post.caption || 'Photo',
                "w-full h-auto object-cover"
              )
            )}
          </div>
        )}

        {post.caption && (
          <p className="theme-text text-sm mb-3 leading-relaxed">{post.caption}</p>
        )}

        <ActionButtons />
        {commentsElement}
      </div>
    );
  }
  
  return null;
}

interface RenderCommentsProps {
  showComments: boolean;
  post: FeedPost;
  theme: any;
  onComment: (id: string | number, text: string) => void;
  members: any[];
  onUserClick?: (userId: string) => void;
}

function RenderComments({ showComments, post, theme, onComment, members, onUserClick }: RenderCommentsProps) {
  return (
    <AnimatePresence>
      {showComments && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="overflow-hidden"
        >
          <div className="pt-4 space-y-4">
            {post.commentsList && post.commentsList.length > 0 ? (
              <div className="space-y-3 pl-4 border-l-2" style={{ borderColor: `${theme.primary}20` }}>
                {post.commentsList.map((comment) => (
                  <div key={comment.id} className="text-sm">
                    <div className="flex items-center gap-2 mb-1">
                      <span 
                        className={`font-semibold ${onUserClick ? 'cursor-pointer hover:underline' : ''}`} 
                        style={{ color: theme.text }}
                        onClick={() => onUserClick?.(comment.userId)}
                      >
                        {comment.userName}
                      </span>
                      <span className="text-xs" style={{ color: theme.textMuted }}>
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p style={{ color: theme.textMuted }}>{comment.text}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-center py-2" style={{ color: theme.textMuted }}>
                No comments yet. Be the first to share your thoughts.
              </p>
            )}

            <CommentInput onSubmit={(text) => onComment(post.id, text)} members={members} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}