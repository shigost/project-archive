import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Home, Users, Archive as ArchiveIcon, User, MessageSquare, Share2, X, Camera, Plus, Loader2, Check, Copy, ChefHat, Calendar, FileText, MapPin, Phone, ImageIcon, Settings, UserPlus, Hourglass, Mic, Square, Play, Pause, Trash2, Scissors, Grid, List, Lock, AlertCircle, LayoutGrid, LayoutList, Heart, Upload, Link as LinkIcon, Download, Wand2, Globe, Music, Pencil, Save } from 'lucide-react';
import Masonry, { ResponsiveMasonry } from "react-responsive-masonry"
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { useTheme } from './ThemeContext';
import { useAuth } from './AuthContext';
import { FeedPostRenderer } from './FeedPostRenderer';
import { ArchiveOnboarding } from './ArchiveOnboarding';
import { ThemeSwitcher } from './ThemeSwitcher';
import { MessagesView, SettingsView } from './ArchiveViews';
import { ArchiveCollections } from './ArchiveCollections';
import { AudioGridItem } from './AudioGridItem';
import { GridPost } from './GridPost';
import { MasonryLayout } from './MasonryLayout';
import { LocationsView } from './LocationsView';
import { EventsView } from './EventsView';
import { MembersView } from './MembersView';
import { ImageCropper } from './ImageCropper';
import { getArchive, getContent, getMembers, createContent, updateContent, deleteContent, uploadMedia, reactToContent, getProfile, getOtherProfile, updateProfile, addComment } from '../utils/api';
import { createClient } from '../utils/supabase/client';
import { projectId } from '../utils/supabase/info';
import logoMark from 'figma:asset/a6aa1118cb7d1863174fa74104b9197b492db75a.png';
import ExifReader from 'exifreader';
import heic2any from 'heic2any';

interface RealArchiveAppProps {
  archiveId: string;
  onClose: () => void;
  onSwitchArchive: (archiveId: string) => void;
  onCreateArchive: () => void;
  onJoinArchive: () => void;
}

type ContentType = 'photo' | 'thought' | 'recipe' | 'article' | 'event' | 'audio';
type View = 'feed' | 'locations' | 'archive' | 'events' | 'profile' | 'settings' | 'messages' | 'members';

export interface ContentItem {
  id: string;
  type: ContentType;
  title: string;
  content: string;
  metadata?: any;
  createdBy: string;
  createdByName: string;
  authorAvatar?: string;
  createdAt: string;
  reactions?: {
    cherish: string[];
    like: string[];
  };
  comments?: Array<{
    id: string;
    userId: string;
    userName: string;
    text: string;
    createdAt: string;
  }>;
}

export interface ArchiveData {
  id: string;
  name: string;
  description: string;
  inviteCode: string;
  status: string;
  createdAt: string;
  archivists: string[];
}

export interface Member {
  id: string;
  name: string;
  email: string;
  isArchivist: boolean;
  avatar?: string;
}

export interface SocialLink {
  id: string;
  platform: string;
  url: string;
}

export interface ImportantDate {
  id: string;
  label: string;
  date: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  bio: string;
  location: string;
  phone: string;
  avatar: string;
  coverImage: string;
  website: string;
  socials: SocialLink[];
  importantDates: ImportantDate[];
}

// --- Helper Components ---

const SafeBannerImage = ({ src, alt, className, theme, avatarFallback }: { src: string, alt: string, className?: string, theme: any, avatarFallback?: string }) => {
    const [error, setError] = useState(false);
    
    if (error || !src) {
        return (
            <div 
                className={`w-full h-full flex items-center justify-center relative overflow-hidden ${className}`}
                style={{ 
                    background: `linear-gradient(135deg, ${theme.primary}40, ${theme.accent}40)`,
                }}
            >
                {avatarFallback && (
                    <img 
                        src={avatarFallback} 
                        className="absolute inset-0 w-full h-full object-cover opacity-30 blur-xl scale-110" 
                        alt="Background"
                    />
                )}
                <div className="absolute inset-0 opacity-20" 
                     style={{ 
                         backgroundImage: `radial-gradient(circle at center, ${theme.text} 1px, transparent 1px)`, 
                         backgroundSize: '24px 24px' 
                     }} 
                />
            </div>
        );
    }

    return (
        <img 
            src={src} 
            alt={alt} 
            className={className} 
            onError={() => setError(true)} 
        />
    );
};

const GridAudioVisualizer = ({ theme }: { theme: any }) => {
    const bars = Array.from({ length: 8 }, (_, i) => i);
    
    return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-black/5 dark:bg-white/5 relative overflow-hidden group">
            {/* Background Abstract */}
            <div className="absolute inset-0 opacity-30" 
                 style={{ 
                    background: `radial-gradient(circle at 50% 50%, ${theme.primary}40 0%, transparent 70%)` 
                 }} 
            />
            <div className="absolute inset-0 opacity-10"
                 style={{
                    backgroundImage: `repeating-linear-gradient(45deg, ${theme.primary} 10px, transparent 10px, transparent 20px)`
                 }}
            />
            
            {/* Visualizer Bars */}
            <div className="flex items-end justify-center gap-1 h-16 z-10 w-full px-8">
                {bars.map((i) => (
                    <motion.div 
                        key={i}
                        className="w-full rounded-full opacity-80"
                        style={{ backgroundColor: theme.primary }}
                        animate={{
                            height: ["20%", "80%", "40%", "90%", "30%"],
                            opacity: [0.6, 1, 0.7, 1, 0.5]
                        }}
                        transition={{
                            duration: 1.5,
                            repeat: Infinity,
                            repeatType: "reverse",
                            ease: "easeInOut",
                            delay: i * 0.1
                        }}
                    />
                ))}
            </div>
            
            {/* Icon / Label */}
            <div className="mt-4 flex items-center gap-2 z-10 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20">
                <Mic className="w-3 h-3" style={{ color: theme.text }} />
                <span className="text-[10px] font-medium uppercase tracking-wider" style={{ color: theme.text }}>
                    Audio
                </span>
            </div>

            {/* Hover Play Overlay */}
            <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-20">
                 <div className="p-3 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white shadow-lg transform scale-90 group-hover:scale-100 transition-transform">
                    <Play className="w-6 h-6 fill-current pl-1" />
                 </div>
            </div>
        </div>
    );
};

// --- End Helper Components ---

export function RealArchiveApp({ archiveId, onClose, onSwitchArchive, onCreateArchive, onJoinArchive }: RealArchiveAppProps) {
  const { currentTheme, mode } = useTheme();
  const theme = currentTheme.colors;
  const { user } = useAuth();
  
  const [archive, setArchive] = useState<ArchiveData | null>(null);
  const [content, setContent] = useState<ContentItem[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [viewingProfile, setViewingProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<View>('feed');
  const [lastView, setLastView] = useState<View>('feed'); // Track previous view for back navigation
  const [feedLayout, setFeedLayout] = useState<'list' | 'grid'>('list');
  
  // Modal states
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [contentType, setContentType] = useState<ContentType>('photo');
  const [copiedCode, setCopiedCode] = useState(false);

  // Form states
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [bannerImage, setBannerImage] = useState<File | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  const [importUrl, setImportUrl] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [memoryDate, setMemoryDate] = useState('');
  const [recipeIngredients, setRecipeIngredients] = useState('');
  const [recipeInstructions, setRecipeInstructions] = useState('');
  const [recipeServings, setRecipeServings] = useState('');
  const [recipePrepTime, setRecipePrepTime] = useState('');
  const [recipeCuisine, setRecipeCuisine] = useState('');
  const [recipeMealType, setRecipeMealType] = useState('');
  const [isTimeCapsule, setIsTimeCapsule] = useState(false);
  const [unlockDate, setUnlockDate] = useState('');
  const [editingContentId, setEditingContentId] = useState<string | null>(null);
  const [eventRecurring, setEventRecurring] = useState(false);
  const [postToFeed, setPostToFeed] = useState(true);
  const [targetRecipeId, setTargetRecipeId] = useState<string | null>(null);
  const [targetRecipeScrollToReviews, setTargetRecipeScrollToReviews] = useState(false);

  // Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<number | null>(null);
  
  // Drag and Drop State
  const [isDragging, setIsDragging] = useState(false);
  const dragCounterRef = useRef(0);

  // Video Trimming State
  const [showTrimmer, setShowTrimmer] = useState(false);
  const [videoDuration, setVideoDuration] = useState(0);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const videoPreviewRef = useRef<HTMLVideoElement>(null);
  
  // Audio Preview State
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const audioPreviewRef = useRef<HTMLAudioElement>(null);

  // Profile View State
  const [profileViewMode, setProfileViewMode] = useState<'grid' | 'list'>('grid');
  const [profileFilter, setProfileFilter] = useState<'media' | 'text' | 'capsule'>('media');

  // Profile Viewing State
  const [viewingProfileId, setViewingProfileId] = useState<string | null>(null);

  // Profile edit states
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profileBio, setProfileBio] = useState('');
  const [profileLocation, setProfileLocation] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileWebsite, setProfileWebsite] = useState('');
  const [profileCoverImage, setProfileCoverImage] = useState(''); // URL string
  const [profileSocials, setProfileSocials] = useState<SocialLink[]>([]);
  const [profileDates, setProfileDates] = useState<ImportantDate[]>([]);
  const [newCoverFile, setNewCoverFile] = useState<File | null>(null); // For upload
  const [newCoverPreview, setNewCoverPreview] = useState<string | null>(null);
  const [newAvatarFile, setNewAvatarFile] = useState<File | null>(null);
  const [newAvatarPreview, setNewAvatarPreview] = useState<string | null>(null);
  
  // Image Cropping & Menu State
  const [croppingImage, setCroppingImage] = useState<string | null>(null);
  const [cropTarget, setCropTarget] = useState<'avatar' | 'banner' | null>(null);
  const [photoMenuTarget, setPhotoMenuTarget] = useState<'avatar' | 'banner' | null>(null);

  const handlePhotoClick = (target: 'avatar' | 'banner') => {
      // Determine if we have an existing image to edit
      const hasImage = target === 'avatar' 
          ? !!(newAvatarPreview || viewingProfile.avatar) 
          : !!(newCoverPreview || viewingProfile.coverImage);
      
      // If we have an image, show the menu to choose between "Edit Current" and "Upload New"
      if (hasImage) {
          setPhotoMenuTarget(target);
      } else {
          // If no image, go straight to upload
          document.getElementById(`${target}-upload`)?.click();
      }
  }

  const handlePhotoAction = (action: 'edit-current' | 'upload-new') => {
      if (!photoMenuTarget) return;
      
      if (action === 'upload-new') {
          // Trigger the file input
          document.getElementById(`${photoMenuTarget}-upload`)?.click();
      } else if (action === 'edit-current') {
          // Load current image into cropper
          const url = photoMenuTarget === 'avatar' 
              ? (newAvatarPreview || viewingProfile.avatar)
              : (newCoverPreview || viewingProfile.coverImage);
          
          if (url) {
              setCroppingImage(url);
              setCropTarget(photoMenuTarget);
          }
      }
      setPhotoMenuTarget(null);
  }

  const handleFileSelectForCrop = (file: File, target: 'avatar' | 'banner') => {
      const reader = new FileReader();
      reader.addEventListener('load', () => {
          setCroppingImage(reader.result as string);
          setCropTarget(target);
      });
      reader.readAsDataURL(file);
  };

  const handleCropComplete = (croppedBlob: Blob) => {
      if (!cropTarget) return;

      // Create a File from the Blob
      const file = new File([croppedBlob], `cropped-${cropTarget}.jpg`, { type: 'image/jpeg' });
      const preview = URL.createObjectURL(croppedBlob);

      if (cropTarget === 'avatar') {
          setNewAvatarFile(file);
          setNewAvatarPreview(preview);
      } else {
          setNewCoverFile(file);
          setNewCoverPreview(preview);
      }

      setCroppingImage(null);
      setCropTarget(null);
  };
  
  // Post Lightbox State
  const [selectedPost, setSelectedPost] = useState<ContentItem | null>(null);
  
  // File Processing State
  const [isProcessingFile, setIsProcessingFile] = useState(false);

  // Deduplicate content to avoid key warnings
  const uniqueContent = content.reduce((acc: ContentItem[], item) => {
    if (item.id && !acc.some(i => i.id === item.id)) {
      acc.push(item);
    }
    return acc;
  }, []);

  // Deduplicate members to avoid key warnings
  const uniqueMembers = members.reduce((acc: Member[], item) => {
    if (item.id && !acc.some(i => i.id === item.id)) {
      acc.push(item);
    }
    return acc;
  }, []);

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current++;
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current--;
    if (dragCounterRef.current === 0) {
      setIsDragging(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    dragCounterRef.current = 0;

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      resetUploadForm();
      const file = files[0];
      
      // Determine content type
      let type: ContentType = 'photo';
      if (file.type.startsWith('audio/')) {
        type = 'audio';
      }
      
      setContentType(type);
      
      await processFile(file, type);
      
      setShowUploadModal(true);
    }
  };

  useEffect(() => {
    setView('feed'); // Reset to feed view when switching archives
    loadArchiveData();
    loadUserProfile();
  }, [archiveId]);

  const loadArchiveData = async () => {
    try {
      setLoading(true);
      const [archiveData, contentData, membersData] = await Promise.all([
        getArchive(archiveId),
        getContent(archiveId),
        getMembers(archiveId),
      ]);

      setArchive(archiveData.archive);
      setContent(contentData.content || []);
      setMembers(membersData.members || []);
    } catch (error) {
      console.error('❌ Error loading archive:', error);
      alert(`Failed to load archive: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const loadUserProfile = async () => {
    try {
      const profileData = await getProfile();
      setProfile(profileData.profile);
      setProfileName(profileData.profile.name || '');
      setProfileBio(profileData.profile.bio || '');
      setProfileLocation(profileData.profile.location || '');
      setProfilePhone(profileData.profile.phone || '');
      setProfileWebsite(profileData.profile.website || '');
      setProfileCoverImage(profileData.profile.coverImage || '');
      setProfileSocials(profileData.profile.socials || []);
      setProfileDates(profileData.profile.importantDates || []);
    } catch (error) {
      console.error('❌ Error loading profile:', error);
    }
  };

  const handleUpdateProfile = async () => {
    if (!profile) return;

    try {
      let coverImageUrl = profileCoverImage;
      let avatarUrl = profile.avatar;

      // Handle Cover Image Upload if changed
      if (newCoverFile) {
         try {
           const { url, path } = await uploadMedia(newCoverFile, archiveId);
           coverImageUrl = path || url;
         } catch (uploadError) {
           console.error("Error uploading cover:", uploadError);
           alert("Failed to upload cover image. Please try again.");
           return;
         }
      }

      // Handle Avatar Upload if changed
      if (newAvatarFile) {
         try {
           const { url, path } = await uploadMedia(newAvatarFile, archiveId);
           avatarUrl = path || url;
         } catch (uploadError) {
           console.error("Error uploading avatar:", uploadError);
           alert("Failed to upload profile picture. Please try again.");
           return;
         }
      }

      const updatedProfile = await updateProfile({
        name: profileName,
        bio: profileBio,
        location: profileLocation,
        phone: profilePhone,
        website: profileWebsite,
        coverImage: coverImageUrl,
        avatar: avatarUrl,
        socials: profileSocials,
        importantDates: profileDates
      });
      setProfile(updatedProfile.profile);
      // If we are currently viewing our own profile, update that too
      if (viewingProfile?.id === user?.id) {
        setViewingProfile(updatedProfile.profile);
      }
      setEditingProfile(false);
      setNewCoverFile(null);
      setNewCoverPreview(null);
      setNewAvatarFile(null);
      setNewAvatarPreview(null);
      alert('✅ Profile updated successfully!');
    } catch (error) {
      console.error('❌ Error updating profile:', error);
      alert('Failed to update profile');
    }
  };

  const handleViewProfile = async (userId: string) => {
    // If clicking own profile
    if (user && userId === user.id) {
      setViewingProfileId(user.id);
      setViewingProfile(profile);
      setLastView(view);
      setView('profile');
      return;
    }

    // If clicking another user
    try {
      setLoading(true);
      // First check if we have member data for basic info
      const member = members.find(m => m.id === userId);
      
      // Fetch full profile
      const data = await getOtherProfile(userId);
      setViewingProfileId(userId);
      setViewingProfile(data.profile);
      setLastView(view);
      setView('profile');
    } catch (error) {
      console.error('Error viewing profile:', error);
      alert('Could not load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenRecipe = (post: any, scrollToReviews = false) => {
      setTargetRecipeId(post.id);
      setTargetRecipeScrollToReviews(scrollToReviews);
      setView('archive'); // Switches to ArchiveCollections view
  };

  const handleEditContent = (post: any) => {
    setEditingContentId(post.id);
    setNewTitle(post.title || '');
    
    // Determine type and content
    setContentType(post.type);
    
    // Check if we have metadata nested (ContentItem) or flat (FeedPost)
    const meta = post.metadata || {};

    if (post.type === 'thought') {
       setNewContent(post.text || post.content || '');
    } else if (post.type === 'article') {
       setNewContent(post.body || post.content || '');
       if (post.image) setBannerPreview(post.image);
       else if (meta.bannerUrl) setBannerPreview(meta.bannerUrl);
    } else if (post.type === 'recipe') {
       setNewContent(post.description || post.content || '');
       setNewTitle(post.title || '');
       
       // Handle ingredients (array)
       const ingredients = post.ingredients || meta.ingredients;
       if (Array.isArray(ingredients)) {
         setRecipeIngredients(ingredients.join('\n'));
       }

       // Handle instructions (array or string)
       const instructions = post.instructions || meta.instructions;
       if (Array.isArray(instructions)) {
          setRecipeInstructions(instructions.join('\n'));
       } else if (typeof instructions === 'string') {
          setRecipeInstructions(instructions);
       }

       setRecipeServings(post.servings || meta.servings || '');
       setRecipePrepTime(post.prepTime || meta.prepTime || '');
       setRecipeCuisine(post.cuisine || meta.cuisine || '');
       setRecipeMealType(post.mealType || meta.mealType || '');
       
       if (post.image) setFilePreview(post.image);
       else if (meta.mediaUrl) setFilePreview(meta.mediaUrl);
       
    } else {
       // Photo / Audio / Video
       setNewContent(post.caption || post.description || post.content || '');
       if (post.image) setFilePreview(post.image);
       else if (meta.mediaUrl) setFilePreview(meta.mediaUrl);
       else if (post.mediaUrl) setFilePreview(post.mediaUrl);
    }
    
    setShowUploadModal(true);
  };

  const handleDeleteContent = async (contentId: string | number) => {
    if (!confirm('Are you sure you want to delete this memory?')) return;
    try {
      await deleteContent(contentId.toString());
      setContent(content.filter(c => c.id !== contentId.toString()));
    } catch (error) {
      console.error('Error deleting content:', error);
      alert('Failed to delete content');
    }
  };

  const handleImportRecipe = async () => {
    if (!importUrl) return;
    
    if (importUrl.includes('google.com/search') || importUrl.includes('gemini.google.com')) {
        alert("Autofill works best with direct links to recipe websites. Google Search or AI overview links usually can't be read directly. Try clicking through to the actual recipe page first!");
        return;
    }
    
    setIsImporting(true);
    const supabase = createClient();
    try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) throw new Error("No session");

        const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a70b9b9a/extract-recipe`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session.access_token}`
            },
            body: JSON.stringify({ url: importUrl })
        });

        if (!response.ok) throw new Error('Failed to import');

        const data = await response.json();
        
        let foundData = false;
        
        if (data.title) {
            setNewTitle(data.title);
            foundData = true;
        }
        
        if (data.description) {
            setNewContent(prev => prev ? prev : data.description);
            foundData = true;
        }
        
        if (data.prepTime) {
            setRecipePrepTime(data.prepTime);
            foundData = true;
        }
        
        if (data.servings) {
            setRecipeServings(data.servings.toString());
            foundData = true;
        }
        
        if (data.cuisine) {
            setRecipeCuisine(data.cuisine);
            foundData = true;
        }
        
        if (data.mealType) {
            setRecipeMealType(data.mealType);
            foundData = true;
        }
        
        if (data.ingredients && Array.isArray(data.ingredients) && data.ingredients.length > 0) {
            setRecipeIngredients(data.ingredients.join('\n'));
            foundData = true;
        }
        
        if (data.instructions) {
            setRecipeInstructions(data.instructions);
            foundData = true;
        }

        if (data.image) {
            setFilePreview(data.image);
            foundData = true;
        }
        
        setImportUrl(''); 
        
        if (!foundData) {
            alert("We couldn't extract any recipe data from this URL. The site might be blocking our magic wand!");
        } else if (!data.ingredients || data.ingredients.length === 0) {
            alert("We found the recipe title and description, but couldn't magically extract the ingredients or instructions. You'll need to add those manually.");
        }

    } catch (error) {
        console.error("Import error:", error);
        alert("Could not import recipe from this URL. Please try entering details manually.");
    } finally {
        setIsImporting(false);
    }
  };

  const handleAddContent = async () => {
    if (!newContent.trim() && !selectedFile && !editingContentId && (!filePreview || !filePreview.startsWith('http'))) return;

    if (!archiveId) {
        alert("Archive configuration error: Missing Archive ID. Please refresh the page.");
        return;
    }

    if (contentType === 'photo') {
      const hasExistingPhoto = editingContentId && filePreview && typeof filePreview === 'string' && filePreview.startsWith('http');
      const hasNewPhoto = !!selectedFile;
      
      if (!hasExistingPhoto && !hasNewPhoto) {
          alert("Please add a photo or video to your post.");
          return;
      }
    }

    try {
      setSubmitting(true);
      
      let mediaUrl = '';
      let mediaType = '';
      
      if (selectedFile) {
        setUploading(true);
        try {
          const uploadResult = await uploadMedia(selectedFile, archiveId);
          mediaUrl = uploadResult.url;
          mediaType = uploadResult.type;
        } catch (uploadErr) {
          console.error('Upload failed details:', uploadErr);
          throw new Error(`Image upload failed: ${uploadErr instanceof Error ? uploadErr.message : 'Unknown upload error'}`);
        }
        setUploading(false);
      } else if (filePreview && typeof filePreview === 'string' && filePreview.startsWith('http')) {
         mediaUrl = filePreview;
      }

      let bannerUrl = '';
      if (contentType === 'article') {
        if (bannerImage) {
            try {
              const bannerUpload = await uploadMedia(bannerImage, archiveId);
              bannerUrl = bannerUpload.url;
            } catch (bannerErr) {
              console.error('Banner upload failed:', bannerErr);
              throw new Error(`Banner upload failed: ${bannerErr instanceof Error ? bannerErr.message : 'Unknown error'}`);
            }
        } else if (editingContentId && bannerPreview && typeof bannerPreview === 'string' && bannerPreview.startsWith('http')) {
            bannerUrl = bannerPreview;
        }
      }

      let metadata: any = {};

      if (editingContentId) {
          const originalItem = content.find(c => c.id === editingContentId);
          if (originalItem && originalItem.metadata) {
              metadata = { ...originalItem.metadata };
          }
      }
      
      if (mediaUrl) {
         metadata.mediaUrl = mediaUrl;
         if (mediaType) metadata.mediaType = mediaType;
      }
      
      if (isTimeCapsule && unlockDate) {
        metadata.unlockAt = unlockDate;
      }

      if (contentType === 'photo') {
        if (memoryDate) metadata.date = memoryDate;
        if (showTrimmer && trimEnd > 0) {
          metadata.trimStart = trimStart;
          metadata.trimEnd = trimEnd;
        }
      }

      if (contentType === 'article' && bannerUrl) {
        metadata.bannerUrl = bannerUrl;
      } else if (contentType === 'event') {
        metadata.date = eventDate;
        metadata.time = eventTime;
        metadata.location = eventLocation;
        if (eventRecurring) metadata.recurring = true;
      } else if (contentType === 'recipe') {
        metadata.ingredients = recipeIngredients.split('\n').filter(i => i.trim());
        metadata.instructions = recipeInstructions;
        metadata.servings = recipeServings;
        metadata.prepTime = recipePrepTime;
        metadata.cuisine = recipeCuisine;
        metadata.mealType = recipeMealType;
      }

      if (!postToFeed) {
        metadata.hiddenFromFeed = true;
      }

      if (editingContentId) {
          const result = await updateContent(editingContentId, {
            title: newTitle,
            content: newContent || 'Shared a memory',
            metadata: Object.keys(metadata).length ? metadata : undefined,
          });
          
          setContent(content.map(c => c.id === editingContentId ? result.content : c));
      } else {
          const result = await createContent(archiveId, {
            type: contentType,
            title: newTitle,
            content: newContent || 'Shared a photo',
            metadata,
          });
          setContent((prev) => {
            if (prev.some(c => c.id === result.content.id)) {
              return prev.map(c => c.id === result.content.id ? result.content : c);
            }
            return [result.content, ...prev];
          });
      }
      
      resetUploadForm();
      setShowUploadModal(false);
    } catch (error) {
      console.error('Error saving content:', error);
      alert(`Failed to save content: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setSubmitting(false);
      setUploading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioFile = new File([audioBlob], "voice-recording.webm", { type: 'audio/webm' });
        setSelectedFile(audioFile);
        
        const reader = new FileReader();
        reader.onloadend = () => setFilePreview(reader.result as string);
        reader.readAsDataURL(audioFile);
        
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      
      recordingTimerRef.current = window.setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Could not access microphone. Please check permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }
    }
  };

  const formatRecordingTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const resetUploadForm = () => {
    setNewTitle('');
    setNewContent('');
    setSelectedFile(null);
    setFilePreview(null);
    setBannerImage(null);
    setBannerPreview(null);
    setEventDate('');
    setEventTime('');
    setEventLocation('');
    setEventRecurring(false);
    setPostToFeed(true);
    setMemoryDate('');
    setRecipeIngredients('');
    setRecipeInstructions('');
    setRecipeServings('');
    setRecipePrepTime('');
    setRecipeCuisine('');
    setRecipeMealType('');
    setIsTimeCapsule(false);
    setUnlockDate('');
    setContentType('photo');
    setIsRecording(false);
    setRecordingTime(0);
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    setShowTrimmer(false);
    setVideoDuration(0);
    setTrimStart(0);
    setTrimEnd(0);
    setEditingContentId(null);
  };

  useEffect(() => {
    return () => {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stream.getTracks().forEach(t => t.stop());
      }
    };
  }, []);

  const processFile = async (file: File, typeOverride?: ContentType) => {
    const currentType = typeOverride || contentType;

    if (currentType === 'audio') {
      if (!file.type.startsWith('audio/')) {
        alert("Please upload a valid audio file.");
        return;
      }
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setFilePreview(reader.result as string);
      reader.readAsDataURL(file);
      return;
    }

    if (file.type === 'image/heic' || file.name.endsWith('.heic') || file.name.endsWith('.HEIC')) {
      try {
        setIsProcessingFile(true);
        const convertedBlob = await heic2any({
          blob: file,
          toType: "image/jpeg",
          quality: 0.8
        });
        
        const blobToUse = Array.isArray(convertedBlob) ? convertedBlob[0] : convertedBlob;
        const convertedFile = new File([blobToUse], file.name.replace(/\.heic$/i, '.jpg'), { type: 'image/jpeg' });
        
        setSelectedFile(convertedFile);
        const reader = new FileReader();
        reader.onloadend = () => setFilePreview(reader.result as string);
        reader.readAsDataURL(convertedFile);
      } catch (err) {
        console.error("HEIC conversion failed:", err);
        alert("Could not convert HEIC image. Please try a JPG or PNG.");
      } finally {
        setIsProcessingFile(false);
      }
    } else if (file.type.startsWith('image/')) {
       // Standard image (JPG, PNG, WEBP, GIF)
       setSelectedFile(file);
       const reader = new FileReader();
       reader.onloadend = () => setFilePreview(reader.result as string);
       reader.readAsDataURL(file);
    } else if (file.type.startsWith('video/')) {
        setSelectedFile(file);
        const reader = new FileReader();
        reader.onloadend = () => setFilePreview(reader.result as string);
        reader.readAsDataURL(file);
    } else {
        alert("Please upload a valid image, video, or audio file.");
    }
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  const handleReaction = async (contentId: string, reactionType: string) => {
    const userId = user?.id;
    if (!userId) return;

    // Helper to toggle reaction on an item
    const toggleOnItem = (item: any) => {
        const reactions = item.reactions ? { ...item.reactions } : { like: [], cherish: [], celebrate: [], support: [] };
        const list = reactions[reactionType] || [];
        const hasReacted = list.includes(userId);
        
        let newList;
        if (hasReacted) {
            newList = list.filter((id: string) => id !== userId);
        } else {
            newList = [...list, userId];
        }
        
        return {
            ...item,
            reactions: {
                ...reactions,
                [reactionType]: newList
            }
        };
    };

    // 1. Update Main Content State
    setContent(prev => prev.map(item => item.id === contentId ? toggleOnItem(item) : item));

    // 2. Update Selected Post (Lightbox)
    if (selectedPost && selectedPost.id === contentId) {
        setSelectedPost(prev => prev ? toggleOnItem(prev) : null);
    }

    // 3. Call API
    try {
        await reactToContent(contentId, reactionType);
    } catch (e) {
        console.error("Reaction failed:", e);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`;
    
    return date.toLocaleDateString();
  };

  const handleReview = async (contentId: string | number, rating: number, text?: string) => {
    if (!user) return;
    const idStr = contentId.toString();
    
    const itemIndex = content.findIndex(c => c.id === idStr);
    if (itemIndex === -1) return;
    
    const item = content[itemIndex];
    const currentMetadata = item.metadata || {};
    const currentRatings = currentMetadata.ratings || {};
    const currentReviews = currentMetadata.reviews || {};
    
    const newRatings = { ...currentRatings, [user.id]: rating };
    const newReviews = { 
        ...currentReviews, 
        [user.id]: {
            rating,
            text: text || currentReviews[user.id]?.text || '',
            updatedAt: new Date().toISOString()
        }
    };

    const newMetadata = { 
        ...currentMetadata, 
        ratings: newRatings,
        reviews: newReviews 
    };
    
    const updatedItem = { ...item, metadata: newMetadata };
    
    const newContent = [...content];
    newContent[itemIndex] = updatedItem;
    setContent(newContent);
    
    try {
        await updateContent(idStr, {
            metadata: newMetadata
        });
    } catch (error) {
        console.error("Failed to rate content:", error);
    }
  };

  const handleComment = async (contentId: string, text: string) => {
    if (!user) return;

    try {
        const result = await addComment(contentId, text);
        setContent(prev => prev.map(item => 
            item.id === contentId ? result.content : item
        ));
        return result.content;
    } catch (error) {
        console.error('Error adding comment:', error);
    }
  };

  const isArchivist = archive?.archivists.includes(user?.id || '') || false;

  if (loading) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center" style={{ backgroundColor: theme.background }}>
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" style={{ color: theme.primary }} />
          <p style={{ color: theme.textMuted }}>Loading archive...</p>
        </div>
      </div>
    );
  }

  if (!archive) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center" style={{ backgroundColor: theme.background }}>
        <div className="text-center">
          <p style={{ color: theme.text }}>Archive not found</p>
          <Button onClick={onClose} className="mt-4">Go Back</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex flex-col" style={{ backgroundColor: theme.background }}>
      {/* Header */}
      <div className="border-b-2 backdrop-blur-sm flex-shrink-0 relative px-6 py-3" style={{ 
        borderColor: theme.border,
        background: mode === 'light' 
          ? `linear-gradient(to right, ${theme.background}, ${theme.background}E6)`
          : `linear-gradient(to right, ${theme.background}, ${theme.background}E6)`
      }}>
        <div className="absolute inset-0 pointer-events-none" 
             style={{ 
               background: `linear-gradient(to right, transparent 5%, ${theme.primaryMuted} 100%)`,
               opacity: 0.6
             }} />
        
        <div className="flex items-center justify-between relative">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute -inset-2 rounded-full blur-md opacity-60" style={{ background: theme.primary }} />
              <img src={logoMark} alt="Project Archive" className="w-10 h-10 object-contain relative" />
            </div>
            <div>
              <h1 className="text-xl mb-0.5" style={{ color: theme.text, fontWeight: 600 }}>{archive.name}</h1>
              <p className="text-xs" style={{ color: theme.textMuted }}>{members.length} members · {isArchivist ? 'Archivist' : 'Member'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* View Toggle (Desktop Only) */}
            {view === 'feed' && (
              <div className="hidden sm:flex items-center gap-1 mr-2 bg-black/5 dark:bg-white/5 p-1 rounded-lg border" style={{ borderColor: theme.border }}>
                <button
                  onClick={() => setFeedLayout('list')}
                  className={`p-1.5 rounded-md transition-colors ${feedLayout === 'list' ? 'bg-white dark:bg-slate-800 shadow-sm' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}
                  style={{ color: feedLayout === 'list' ? theme.primary : theme.textMuted }}
                >
                  <LayoutList className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setFeedLayout('grid')}
                  className={`p-1.5 rounded-md transition-colors ${feedLayout === 'grid' ? 'bg-white dark:bg-slate-800 shadow-sm' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}
                  style={{ color: feedLayout === 'grid' ? theme.primary : theme.textMuted }}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
              </div>
            )}

            <Button 
              variant="ghost"  
              size="icon" 
              className="border hover:!text-[var(--theme-primary)] hover:!bg-[var(--theme-primary-muted)] hover:!border-[var(--theme-primary)]" 
              style={{ color: theme.textMuted, borderColor: theme.border }} 
              onClick={() => {
                if (view === 'settings') {
                  setView(lastView);
                } else {
                  setLastView(view);
                  setView('settings');
                }
              }}
            >
              <Settings className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main content area */}
      <div 
        className="flex-1 overflow-hidden relative"
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <AnimatePresence>
          {isDragging && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-8"
              style={{ pointerEvents: 'none' }}
            >
              <div 
                className="w-full h-full border-4 border-dashed rounded-3xl flex flex-col items-center justify-center"
                style={{ borderColor: theme.primary, backgroundColor: `${theme.primary}20` }}
              >
                <div className="p-6 rounded-full bg-white dark:bg-slate-900 shadow-xl mb-6">
                  <ImageIcon className="w-16 h-16" style={{ color: theme.primary }} />
                </div>
                <h3 className="text-3xl font-bold text-white mb-2">Drop to Share</h3>
                <p className="text-white/80">Add photos, videos, or audio to your archive</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {/* FEED VIEW */}
          {view === 'feed' && (
            <motion.div
              key="feed"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="h-full overflow-y-auto"
            >
              {archive.status === 'resting' && (
                <div className="px-6 py-4 border-b" style={{ borderColor: theme.border }}>
                  <div className="p-4 rounded-xl flex items-center gap-3" style={{ backgroundColor: `${theme.accent}15`, border: `1px solid ${theme.accent}40` }}>
                     <div className="p-2 rounded-full" style={{ backgroundColor: `${theme.accent}20`, color: theme.accent }}>
                       <ArchiveIcon className="w-5 h-5" />
                     </div>
                     <div>
                       <p className="font-medium text-sm" style={{ color: theme.text }}>Archive is Resting</p>
                       <p className="text-xs" style={{ color: theme.textMuted }}>Content creation is paused. Enjoy the memories.</p>
                     </div>
                  </div>
                </div>
              )}

              {content.length === 0 ? (
                <ArchiveOnboarding 
                  onUpload={() => {
                    resetUploadForm();
                    setShowUploadModal(true);
                  }}
                  onInvite={() => setShowInviteModal(true)}
                  onProfile={() => {
                    setViewingProfile(profile);
                    setLastView('feed');
                    setView('profile');
                  }}
                  hasMembers={members.length > 1}
                  hasProfile={!!(profile?.avatar && profile?.bio)}
                />
              ) : (
                <div className="pb-8">
                  {feedLayout === 'grid' ? (
                    <motion.div 
                      className="p-4"
                      initial="hidden"
                      animate="show"
                      variants={{
                        hidden: { opacity: 0 },
                        show: {
                          opacity: 1,
                          transition: {
                            staggerChildren: 0.1
                          }
                        }
                      }}
                    >
                      <MasonryLayout
                        items={uniqueContent.filter(i => !i.metadata?.hiddenFromFeed)}
                        gap={16}
                        itemHeightEstimator={(item) => {
                          const mediaType = item.metadata?.mediaType || '';
                          const hasMedia = !!(item.metadata?.mediaUrl || item.metadata?.bannerUrl);
                          
                          if (item.type === 'audio' || mediaType.startsWith('audio')) {
                             return 180;
                          }
                          
                          if (mediaType.startsWith('video')) {
                             return 250; 
                          }
                          
                          if (hasMedia) {
                             return 300; 
                          }
                          
                          const textLength = (item.title?.length || 0) * 2 + (item.content?.length || 0);
                          return Math.max(160, 100 + (textLength / 2));
                        }}
                        renderItem={(item) => (
                           <GridPost 
                             key={item.id}
                             item={item}
                             onClick={() => {
                               setFeedLayout('list');
                               setTimeout(() => {
                                 const el = document.getElementById(`post-${item.id}`);
                                 if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                               }, 100);
                             }}
                             onReact={(id, type) => reactToContent(id.toString(), type)}
                           />
                        )}
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      initial="hidden"
                      animate="show"
                      variants={{
                        hidden: { opacity: 0 },
                        show: {
                          opacity: 1,
                          transition: {
                            staggerChildren: 0.1
                          }
                        }
                      }}
                    >
                      {uniqueContent.filter(i => !i.metadata?.hiddenFromFeed).map((item) => {
                        const authorProfile = members.find(m => m.id === item.createdBy);
                        const currentAvatar = authorProfile?.avatar || item.authorAvatar || '';
                        
                        return (
                        <motion.div 
                          key={item.id} 
                          id={`post-${item.id}`} 
                          className="border-b" 
                          style={{ borderColor: theme.border }}
                          variants={{
                            hidden: { opacity: 0, y: 20 },
                            show: { opacity: 1, y: 0 }
                          }}
                        >
                          <FeedPostRenderer
                            onEdit={handleEditContent}
                            onDelete={handleDeleteContent}
                            currentUserId={user?.id}
                            post={{
                              id: item.id,
                              type: item.type,
                              author: item.createdByName,
                              authorId: item.createdBy,
                              avatar: currentAvatar,
                              time: item.metadata?.date 
                                ? formatDate(item.metadata.date)
                                : formatDate(item.createdAt),
                              title: item.title,
                              text: item.content,
                              caption: item.content,
                              description: item.content,
                              body: item.content,
                              image: item.metadata?.mediaUrl || item.metadata?.bannerUrl || '',
                              mediaUrl: item.metadata?.mediaUrl || '',
                              mediaType: item.metadata?.mediaType || '',
                              trimStart: item.metadata?.trimStart,
                              trimEnd: item.metadata?.trimEnd,
                              prepTime: item.metadata?.prepTime || '',
                              cookTime: '',
                              servings: item.metadata?.servings || '',
                              ingredients: item.metadata?.ingredients || [],
                              instructions: item.metadata?.instructions?.split('\n').filter((i: string) => i.trim()) || [],
                              unlockAt: item.metadata?.unlockAt,
                              ratings: item.metadata?.ratings,
                              reviews: item.metadata?.reviews,
                              likes: Object.values(item.reactions || {}).reduce((acc: number, curr: string[]) => acc + (curr?.length || 0), 0),
                              comments: item.comments?.length || 0,
                              userReaction: (() => {
                                 const r = item.reactions || {};
                                 if (r.like?.includes(user?.id || '')) return 'like';
                                 if (r.cherish?.includes(user?.id || '')) return 'cherish';
                                 if (r.celebrate?.includes(user?.id || '')) return 'celebrate';
                                 if (r.support?.includes(user?.id || '')) return 'support';
                                 return null;
                              })(),
                              liked: false,
                              cherished: false,
                              commentsList: item.comments || [],
                            }}
                            onReact={handleReaction}
                            onRate={(id, rating) => handleReview(id, rating)}
                            onComment={handleComment}
                            onOpenRecipe={handleOpenRecipe}
                            onUserClick={handleViewProfile}
                            members={members}
                          />
                        </motion.div>
                      );
                    })}
                    </motion.div>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {/* LOCATIONS VIEW */}
          {view === 'locations' && (
            <motion.div
              key="locations"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <LocationsView 
                members={members} 
                content={content} 
                onViewProfile={handleViewProfile}
                onOpenContent={(post) => {
                    // Logic to open content
                    if (post.type === 'recipe') handleOpenRecipe(post);
                    else {
                        // Scroll to post in feed
                        setFeedLayout('list');
                        setView('feed');
                        setTimeout(() => {
                            const el = document.getElementById(`post-${post.id}`);
                            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }, 100);
                    }
                }}
              />
            </motion.div>
          )}

          {/* EVENTS VIEW */}
          {view === 'events' && (
            <motion.div
              key="events"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <EventsView />
            </motion.div>
          )}

          {/* ARCHIVE VIEW */}
          {view === 'archive' && (
            <motion.div
              key="archive"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <ArchiveCollections 
                content={uniqueContent} 
                members={members} 
                onReview={handleReview}
                initialRecipeId={targetRecipeId}
                scrollToReviews={targetRecipeScrollToReviews}
                onClearInitialRecipe={() => setTargetRecipeId(null)}
                currentUserId={user?.id}
                onEditRecipe={handleEditContent}
                onViewProfile={handleViewProfile}
                onViewMembers={() => setView('members')}
                onOpenAddRecipe={() => {
                  resetUploadForm();
                  setContentType('recipe');
                  setShowUploadModal(true);
                }}
              />
            </motion.div>
          )}

          {/* MEMBERS VIEW */}
          {view === 'members' && (
             <motion.div
               key="members"
               initial={{ opacity: 0, x: 20 }}
               animate={{ opacity: 1, x: 0 }}
               exit={{ opacity: 0, x: -20 }}
               transition={{ duration: 0.2 }}
               className="h-full"
             >
               <MembersView 
                 members={members} 
                 onViewProfile={handleViewProfile}
                 onBack={() => setView('archive')} 
               />
             </motion.div>
          )}

          {/* PROFILE VIEW */}
          {view === 'profile' && viewingProfile && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="h-full overflow-y-auto"
            >
              {/* Copied from previous Profile Render Logic */}
              <div className="pb-6">
                <div className="h-32 sm:h-48 relative overflow-hidden" style={{ background: `linear-gradient(to bottom right, ${theme.primary}, ${theme.primaryDark})` }}>
                  <SafeBannerImage 
                     src={viewingProfile.coverImage || ''} 
                     alt="Cover" 
                     className="w-full h-full object-cover" 
                     theme={theme}
                     avatarFallback={viewingProfile.avatar}
                  />
                </div>

                <div className="px-6 -mt-10 sm:-mt-12 mb-6">
                  <div className="flex items-end gap-4 mb-4">
                    <div className="relative group">
                      <Avatar className="w-20 h-20 sm:w-24 sm:h-24 border-4 relative" style={{ backgroundColor: theme.primary, borderColor: theme.background }}>
                        <AvatarImage src={newAvatarPreview || viewingProfile.avatar || ''} alt={viewingProfile.name} className="object-cover" />
                        <AvatarFallback className="text-2xl" style={{ color: theme.primaryForeground }}>
                          {viewingProfile.name.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      
                      {editingProfile && (
                        <>
                          <div 
                            className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => handlePhotoClick('avatar')}
                          >
                            <Camera className="w-6 h-6 text-white" />
                          </div>
                          <input 
                            id="avatar-upload" 
                            type="file" 
                            className="hidden" 
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                handleFileSelectForCrop(file, 'avatar');
                                e.target.value = '';
                              }
                            }}
                          />
                        </>
                      )}
                    </div>

                    {viewingProfile.id === user?.id && (
                    <Button
                      onClick={() => {
                        if (editingProfile) {
                          handleUpdateProfile();
                        } else {
                          setEditingProfile(true);
                        }
                      }}
                      size="sm"
                      className="mb-2 transition-all border shadow-sm"
                      style={{ 
                          backgroundColor: editingProfile ? theme.primary : 'transparent',
                          borderColor: editingProfile ? theme.primary : theme.border,
                          color: editingProfile ? theme.primaryForeground : theme.text
                      }}
                    >
                      {editingProfile ? (
                        <>
                            <Save className="w-4 h-4 mr-2" />
                            Save Profile
                        </>
                      ) : (
                        <>
                            <Pencil className="w-4 h-4 mr-2" />
                            Edit Profile
                        </>
                      )}
                    </Button>
                    )}
                  </div>

                  {editingProfile ? (
                    // Edit Profile Form
                    <div className="space-y-6">
                      <div>
                        <Label style={{ color: theme.text }}>Banner Image</Label>
                        <div 
                          className="mt-2 h-32 rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer overflow-hidden relative group"
                          style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}
                          onClick={() => handlePhotoClick('banner')}
                        >
                           {newCoverPreview || profileCoverImage ? (
                             <img src={newCoverPreview || profileCoverImage} className="absolute inset-0 w-full h-full object-cover" alt="Banner" />
                           ) : null}
                           <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <div className="bg-black/50 p-2 rounded-full text-white">
                                <Camera className="w-6 h-6" />
                              </div>
                           </div>
                           {(!newCoverPreview && !profileCoverImage) && (
                             <div className="flex flex-col items-center text-slate-400">
                               <ImageIcon className="w-8 h-8 mb-2" />
                               <span className="text-xs">Upload Banner</span>
                             </div>
                           )}
                           <input 
                             id="banner-upload" 
                             type="file" 
                             className="hidden" 
                             accept="image/*"
                             onChange={(e) => {
                               const file = e.target.files?.[0];
                               if (file) {
                                 handleFileSelectForCrop(file, 'banner');
                                 e.target.value = '';
                               }
                             }}
                           />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4">
                        <div>
                          <Label style={{ color: theme.text }}>Name</Label>
                          <Input
                            value={profileName}
                            onChange={(e) => setProfileName(e.target.value)}
                            className="mt-1"
                            style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
                            placeholder="Your name"
                          />
                        </div>
                        <div>
                          <Label style={{ color: theme.text }}>Bio</Label>
                          <Textarea
                            value={profileBio}
                            onChange={(e) => setProfileBio(e.target.value)}
                            placeholder="Tell us about yourself..."
                            rows={3}
                            className="mt-1"
                            style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label style={{ color: theme.text }}>Location</Label>
                            <Input
                              value={profileLocation}
                              onChange={(e) => setProfileLocation(e.target.value)}
                              placeholder="City, Country"
                              className="mt-1"
                              style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
                            />
                          </div>
                          <div>
                            <Label style={{ color: theme.text }}>Phone</Label>
                            <Input
                              value={profilePhone}
                              onChange={(e) => setProfilePhone(e.target.value)}
                              placeholder="+1 (555) 000-0000"
                              className="mt-1"
                              style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
                            />
                          </div>
                        </div>
                        <div>
                          <Label style={{ color: theme.text }}>Website</Label>
                          <Input
                            value={profileWebsite}
                            onChange={(e) => setProfileWebsite(e.target.value)}
                            placeholder="https://your-website.com"
                            className="mt-1"
                            style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
                          />
                        </div>
                      </div>

                      <Button
                        onClick={() => setEditingProfile(false)}
                        variant="ghost"
                        className="w-full hover:bg-white/10 dark:hover:bg-black/20"
                        style={{ color: theme.textMuted }}
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    // Display Profile
                    <div className="space-y-6">
                      <div className="space-y-4">
                        <div>
                          <h2 className="text-2xl font-semibold mb-1" style={{ color: theme.text }}>{viewingProfile.name}</h2>
                          <p className="text-sm" style={{ color: theme.textMuted }}>{viewingProfile.email}</p>
                        </div>
                        
                        {viewingProfile.bio && (
                          <div>
                            <p style={{ color: theme.text }}>{viewingProfile.bio}</p>
                          </div>
                        )}
                        
                        <div className="flex flex-wrap gap-4">
                          {viewingProfile.location && (
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4" style={{ color: theme.textMuted }} />
                              <span style={{ color: theme.text }}>{viewingProfile.location}</span>
                            </div>
                          )}
                          {viewingProfile.phone && (
                            <div className="flex items-center gap-2">
                              <Phone className="w-4 h-4" style={{ color: theme.textMuted }} />
                              <span style={{ color: theme.text }}>{viewingProfile.phone}</span>
                            </div>
                          )}
                           {viewingProfile.website && (
                             <div className="flex items-center gap-2">
                               <a href={viewingProfile.website.startsWith('http') ? viewingProfile.website : `https://${viewingProfile.website}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:underline">
                                 <Share2 className="w-4 h-4" style={{ color: theme.textMuted }} />
                                 <span style={{ color: theme.text }}>Website</span>
                               </a>
                             </div>
                           )}
                        </div>
                      </div>

                      {/* Profile Toolbar */}
                      <div className="flex items-center justify-between mb-6 px-1">
                        {/* Left: Content Filter Toggles */}
                        <div className="flex items-center gap-1 p-1 rounded-lg border" style={{ borderColor: theme.border, backgroundColor: `${theme.text}05` }}>
                          <button
                            onClick={() => setProfileFilter('media')}
                            className={`p-2 rounded-md transition-all`}
                            style={{ 
                                backgroundColor: profileFilter === 'media' ? theme.background : 'transparent',
                                color: profileFilter === 'media' ? theme.primary : theme.textMuted,
                                boxShadow: profileFilter === 'media' ? '0 1px 2px rgba(0,0,0,0.1)' : 'none'
                            }}
                            title="Visuals (Photos, Videos, Audio)"
                          >
                            <ImageIcon className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setProfileFilter('text')}
                            className={`p-2 rounded-md transition-all`}
                            style={{ 
                                backgroundColor: profileFilter === 'text' ? theme.background : 'transparent',
                                color: profileFilter === 'text' ? theme.primary : theme.textMuted,
                                boxShadow: profileFilter === 'text' ? '0 1px 2px rgba(0,0,0,0.1)' : 'none'
                            }}
                            title="Writings (Thoughts, Articles, Recipes)"
                          >
                            <FileText className="w-4 h-4" />
                          </button>
                          <div className="w-px h-4 mx-1" style={{ backgroundColor: theme.border }} />
                          <button
                            onClick={() => setProfileFilter('capsule')}
                            className={`p-2 rounded-md transition-all`}
                            style={{ 
                                backgroundColor: profileFilter === 'capsule' ? theme.background : 'transparent',
                                color: profileFilter === 'capsule' ? theme.primary : theme.textMuted,
                                boxShadow: profileFilter === 'capsule' ? '0 1px 2px rgba(0,0,0,0.1)' : 'none'
                            }}
                            title="Time Capsules"
                          >
                            <Hourglass className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Right: View Mode Toggles (Only visible if not in capsule OR text mode) */}
                        {profileFilter !== 'capsule' && profileFilter !== 'text' && (
                          <div className="flex items-center gap-1 p-1 rounded-lg border" style={{ borderColor: theme.border, backgroundColor: `${theme.text}05` }}>
                            <button
                              onClick={() => setProfileViewMode('grid')}
                              className={`p-2 rounded-md transition-all`}
                              style={{ 
                                backgroundColor: profileViewMode === 'grid' ? theme.background : 'transparent',
                                color: profileViewMode === 'grid' ? theme.primary : theme.textMuted,
                                boxShadow: profileViewMode === 'grid' ? '0 1px 2px rgba(0,0,0,0.1)' : 'none'
                              }}
                              title="Grid View"
                            >
                              <LayoutGrid className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setProfileViewMode('list')}
                              className={`p-2 rounded-md transition-all`}
                              style={{ 
                                backgroundColor: profileViewMode === 'list' ? theme.background : 'transparent',
                                color: profileViewMode === 'list' ? theme.primary : theme.textMuted,
                                boxShadow: profileViewMode === 'list' ? '0 1px 2px rgba(0,0,0,0.1)' : 'none'
                              }}
                              title="List View"
                            >
                              <LayoutList className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Profile Content */}
                      <div className="min-h-[300px]">
                        {/* GRID VIEW (Only for media) */}
                        {profileFilter === 'media' && profileViewMode === 'grid' && (
                          <div className="grid grid-cols-3 gap-1">
                            {uniqueContent
                              .filter(item => {
                                if (item.createdBy !== viewingProfile.id) return false;
                                if (item.metadata?.unlockAt) return false;

                                const hasMedia = item.metadata?.mediaUrl || item.metadata?.bannerUrl || item.type === 'audio' || item.metadata?.mediaType?.startsWith('audio');
                                
                                if (profileFilter === 'media') return hasMedia;
                                if (profileFilter === 'text') return item.type === 'thought' || item.type === 'article' || item.type === 'recipe' || !hasMedia;
                                return true;
                              })
                              .map(item => {
                                const mediaUrl = item.metadata?.mediaUrl || item.metadata?.bannerUrl;
                                const isAudio = item.type === 'audio' || item.metadata?.mediaType?.startsWith('audio');
                                
                                return (
                                  <div 
                                    key={item.id} 
                                    className="aspect-square relative group overflow-hidden cursor-pointer border"
                                    style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}
                                    onClick={() => setSelectedPost(item)}
                                  >
                                    {isAudio ? (
                                        <GridAudioVisualizer theme={theme} />
                                    ) : mediaUrl && profileFilter === 'media' ? (
                                        item.metadata?.mediaType?.startsWith('video/') ? (
                                          <video src={mediaUrl} className="w-full h-full object-cover" />
                                        ) : (
                                          <img src={mediaUrl} alt={item.title} className="w-full h-full object-cover" />
                                        )
                                    ) : (
                                        // Text Card for Grid View (Optimized for Readability)
                                        <div className="w-full h-full p-3 flex flex-col justify-between text-left relative overflow-hidden">
                                            {/* Subtle Icon Background */}
                                            <div className="absolute -bottom-2 -right-2 opacity-5 pointer-events-none">
                                                {item.type === 'recipe' && <ChefHat className="w-16 h-16" style={{ color: theme.text }} />}
                                                {item.type === 'article' && <FileText className="w-16 h-16" style={{ color: theme.text }} />}
                                                {item.type === 'thought' && <MessageSquare className="w-16 h-16" style={{ color: theme.text }} />}
                                            </div>

                                            <div className="relative z-10">
                                                <p className="text-[10px] uppercase font-bold tracking-wider opacity-60 mb-1" style={{ color: theme.primary }}>
                                                    {item.type}
                                                </p>
                                                <p className="text-xs font-semibold line-clamp-2 leading-snug" style={{ color: theme.text }}>
                                                    {item.title || "Untitled Memory"}
                                                </p>
                                            </div>

                                            <div className="relative z-10 mt-2">
                                                <p className="text-[10px] line-clamp-3 opacity-80" style={{ color: theme.textMuted }}>
                                                    {item.content || item.metadata?.description || "No preview available"}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                  </div>
                                );
                            })}
                            {/* Empty State */}
                            {uniqueContent.filter(item => item.createdBy === viewingProfile.id && !item.metadata?.unlockAt && (
                                profileFilter === 'media' 
                                    ? (item.metadata?.mediaUrl || item.metadata?.bannerUrl || item.type === 'audio')
                                    : (item.type === 'thought' || item.type === 'article' || item.type === 'recipe')
                            )).length === 0 && (
                              <div className="col-span-3 text-center py-12 text-slate-400">
                                <Grid className="w-8 h-8 mx-auto mb-2 opacity-50" />
                                <p>No content found</p>
                              </div>
                            )}
                          </div>
                        )}

                        {/* LIST VIEW (For media list OR text view) */}
                        {(profileFilter === 'text' || (profileFilter === 'media' && profileViewMode === 'list')) && (
                          <div className="space-y-4">
                            {uniqueContent
                              .filter(item => {
                                if (item.createdBy !== viewingProfile.id) return false;
                                if (item.metadata?.unlockAt) return false;

                                const hasMedia = item.metadata?.mediaUrl || item.metadata?.bannerUrl || item.type === 'audio' || item.metadata?.mediaType?.startsWith('audio');
                                
                                if (profileFilter === 'media') return hasMedia;
                                if (profileFilter === 'text') return item.type === 'thought' || item.type === 'article' || item.type === 'recipe' || !hasMedia;
                                return true;
                              })
                              .map(item => {
                                const authorProfile = uniqueMembers.find(m => m.id === item.createdBy);
                                const currentAvatar = authorProfile?.avatar || item.authorAvatar || '';

                                return (
                                <div key={item.id} className="border rounded-xl overflow-hidden" style={{ borderColor: theme.border }}>
                                  <FeedPostRenderer
                                    onEdit={handleEditContent}
                                    onDelete={handleDeleteContent}
                                    currentUserId={user?.id}
                                    post={{
                                      id: item.id,
                                      type: item.type,
                                      author: item.createdByName,
                                      authorId: item.createdBy,
                                      avatar: currentAvatar,
                                      time: item.metadata?.date 
                                        ? formatDate(item.metadata.date)
                                        : formatDate(item.createdAt),
                                      title: item.title,
                                      text: item.content,
                                      caption: item.content,
                                      description: item.content,
                                      body: item.content,
                                      image: item.metadata?.mediaUrl || item.metadata?.bannerUrl || '',
                                      mediaUrl: item.metadata?.mediaUrl || '',
                                      mediaType: item.metadata?.mediaType || '',
                                      prepTime: item.metadata?.prepTime || '',
                                      cookTime: '',
                                      servings: item.metadata?.servings || '',
                                      ingredients: item.metadata?.ingredients || [],
                                      instructions: item.metadata?.instructions?.split('\n').filter((i: string) => i.trim()) || [],
                                      unlockAt: item.metadata?.unlockAt,
                                      ratings: item.metadata?.ratings,
                                      reviews: item.metadata?.reviews,
                                      likes: Object.values(item.reactions || {}).reduce((acc: number, curr: string[]) => acc + (curr?.length || 0), 0),
                                      comments: item.comments?.length || 0,
                                      userReaction: (() => {
                                         const r = item.reactions || {};
                                         if (r.like?.includes(user?.id || '')) return 'like';
                                         if (r.cherish?.includes(user?.id || '')) return 'cherish';
                                         if (r.celebrate?.includes(user?.id || '')) return 'celebrate';
                                         if (r.support?.includes(user?.id || '')) return 'support';
                                         return null;
                                      })(),
                                      liked: false,
                                      cherished: false,
                                      commentsList: item.comments || [],
                                    }}
                                    onReact={handleReaction}
                                    onRate={(id, rating) => handleReview(id, rating)}
                                    onComment={handleComment}
                                    onOpenRecipe={handleOpenRecipe}
                                    onUserClick={handleViewProfile}
                                    members={members}
                                  />
                                </div>
                                );
                            })}
                            {/* Empty State List */}
                            {uniqueContent.filter(item => item.createdBy === viewingProfile.id && !item.metadata?.unlockAt && (
                                profileFilter === 'media' 
                                    ? (item.metadata?.mediaUrl || item.metadata?.bannerUrl || item.type === 'audio')
                                    : (item.type === 'thought' || item.type === 'article' || item.type === 'recipe')
                            )).length === 0 && (
                              <div className="text-center py-12 text-slate-400">
                                <List className="w-8 h-8 mx-auto mb-2 opacity-50" />
                                <p>No entries found</p>
                              </div>
                            )}
                          </div>
                        )}

                        {/* CAPSULE VIEW */}
                        {profileFilter === 'capsule' && (
                          <div className="space-y-4">
                            {uniqueContent
                              .filter(item => item.createdBy === viewingProfile.id && item.metadata?.unlockAt)
                              .map(item => {
                                 const isLocked = new Date(item.metadata.unlockAt) > new Date();
                                 const unlockDate = new Date(item.metadata.unlockAt).toLocaleDateString();
                                 
                                 return (
                                   <div key={item.id} className="p-6 rounded-2xl border flex items-center justify-between" style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}>
                                      <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-full flex items-center justify-center bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
                                           {isLocked ? <Lock className="w-6 h-6" /> : <Hourglass className="w-6 h-6" />}
                                        </div>
                                        <div>
                                           <h3 className="font-semibold" style={{ color: theme.text }}>{item.title || 'Time Capsule'}</h3>
                                           <p className="text-sm" style={{ color: theme.textMuted }}>
                                             {isLocked ? `Unlocks on ${unlockDate}` : `Unlocked on ${unlockDate}`}
                                           </p>
                                        </div>
                                      </div>
                                      {isLocked && (
                                        <div className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-bold uppercase tracking-wider">
                                           LOCKED
                                        </div>
                                      )}
                                   </div>
                                 );
                            })}
                            {uniqueContent.filter(item => item.createdBy === viewingProfile.id && item.metadata?.unlockAt).length === 0 && (
                              <div className="text-center py-12 text-slate-400">
                                <Hourglass className="w-8 h-8 mx-auto mb-2 opacity-50" />
                                <p>No time capsules buried</p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}


          {/* SETTINGS VIEW */}
          {view === 'settings' && archive && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="h-full overflow-hidden"
            >
              <SettingsView 
                archive={archive} 
                isArchivist={isArchivist} 
                members={members}
                user={user}
                onSwitchArchive={onSwitchArchive}
                onCreateArchive={onCreateArchive}
                onJoinArchive={onJoinArchive}
                onBackToLobby={onClose}
                onCloseSettings={() => setView(lastView)}
              />
            </motion.div>
          )}

          {/* MESSAGES VIEW */}
          {view === 'messages' && (
            <motion.div
              key="messages"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <MessagesView members={members} archiveId={archiveId} currentUserId={user?.id || ''} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Navigation */}
      <div className="border-t backdrop-blur-md flex-shrink-0 safe-area-bottom pb-0 relative" style={{ 
        borderColor: theme.border,
        background: mode === 'light' 
          ? 'rgba(255, 255, 255, 0.9)'
          : 'rgba(15, 23, 42, 0.9)'
      }}>
        <div className="absolute inset-0 pointer-events-none" style={{
           background: `linear-gradient(to top, ${theme.primary}, transparent)`,
           opacity: 0.15
        }} />
        <div className="flex justify-between items-center h-12 w-full max-w-sm mx-auto px-6 relative z-10">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full w-10 h-10 hover:bg-transparent"
            onClick={() => setView('feed')}
            style={{ color: view === 'feed' ? theme.primary : theme.textMuted }}
          >
            <Home className={`w-5 h-5 ${view === 'feed' ? 'fill-current' : ''}`} />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="rounded-full w-10 h-10 hover:bg-transparent"
            onClick={() => setView('archive')}
            style={{ color: view === 'archive' ? theme.primary : theme.textMuted }}
          >
            <ArchiveIcon className={`w-5 h-5 ${view === 'archive' ? 'fill-current' : ''}`} />
          </Button>
          
          <div className="relative -top-4">
            <Button
              onClick={() => {
                resetUploadForm();
                setShowUploadModal(true);
              }}
              className="rounded-full w-12 h-12 shadow-lg flex items-center justify-center relative group overflow-hidden transition-all duration-300 hover:scale-105 active:scale-95"
              title="Share a post"
              style={{ 
                background: `linear-gradient(135deg, ${theme.primary}, ${theme.primaryDark})`,
                boxShadow: `0 4px 12px ${theme.primaryMuted}`,
                border: `2px solid ${theme.background}`
              }}
            >
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                   style={{ background: 'linear-gradient(to top, transparent, rgba(255,255,255,0.3), transparent)' }} />
              <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/20 to-transparent translate-y-[150%] group-hover:translate-y-[-150%] transition-transform duration-1000 ease-in-out blur-sm" />
              <Plus className="w-6 h-6 text-white" />
            </Button>
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="rounded-full w-10 h-10 hover:bg-transparent"
            onClick={() => setView('messages')}
            style={{ color: view === 'messages' ? theme.primary : theme.textMuted }}
          >
            <MessageSquare className={`w-5 h-5 ${view === 'messages' ? 'fill-current' : ''}`} />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="rounded-full w-10 h-10 hover:bg-transparent"
            onClick={() => {
                setViewingProfile(profile);
                setView('profile');
            }}
            style={{ color: view === 'profile' ? theme.primary : theme.textMuted }}
          >
            <User className={`w-5 h-5 ${view === 'profile' ? 'fill-current' : ''}`} />
          </Button>
        </div>
      </div>

      {/* Upload Modal */}
      <AnimatePresence>
        {(showUploadModal || isProcessingFile) && (
          <motion.div
            key="upload-modal-wrapper"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center p-4"
          >
            {isProcessingFile ? (
               <div className="flex flex-col items-center gap-4 text-center bg-black/60 backdrop-blur-sm p-8 rounded-2xl">
                  <div className="relative">
                    <Loader2 className="w-16 h-16 animate-spin text-white" />
                    <div className="absolute inset-0 flex items-center justify-center">
                       <div className="w-8 h-8 bg-white/10 rounded-full animate-pulse" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Processing File...</h3>
                    <p className="text-white/80 text-sm">Converting HEIC to high-quality JPG</p>
                  </div>
               </div>
            ) : (
              <>
                <div
                  className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                  onClick={() => setShowUploadModal(false)}
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="relative w-full max-w-lg rounded-2xl shadow-xl overflow-hidden max-h-[90vh] overflow-y-auto min-h-[500px] transition-all duration-300"
                  style={{ backgroundColor: theme.background }}
                  onDragEnter={(e) => { e.preventDefault(); e.stopPropagation(); }}
                  onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); }}
                  onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                  onDrop={(e) => { e.preventDefault(); e.stopPropagation(); }}
                >
                  <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: theme.border }}>
                    <h3 className="text-lg font-semibold" style={{ color: theme.text }}>{editingContentId ? 'Edit Memory' : 'Share Memory'}</h3>
                    <Button variant="ghost" size="icon" onClick={() => setShowUploadModal(false)}>
                      <X className="w-5 h-5" />
                    </Button>
                  </div>
                  
                  <div className="p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2 pb-4 overflow-x-auto">
                      {[
                        { type: 'photo' as const, icon: Camera, label: 'Photo' },
                        { type: 'audio' as const, icon: Mic, label: 'Voice' },
                        { type: 'thought' as const, icon: MessageSquare, label: 'Thought' },
                        { type: 'recipe' as const, icon: ChefHat, label: 'Recipe' },
                        { type: 'event' as const, icon: Calendar, label: 'Event' },
                        { type: 'article' as const, icon: FileText, label: 'Story' },
                      ].map((item) => {
                        const isActive = contentType === item.type;
                        const Icon = item.icon;
                        
                        return (
                          <button
                            key={item.type}
                            onClick={() => setContentType(item.type)}
                            className={`flex flex-col items-center justify-center py-2 px-3 rounded-lg transition-all duration-200 flex-1 min-w-[60px]`}
                            style={{
                                backgroundColor: isActive ? theme.primary : 'transparent',
                                color: isActive ? '#fff' : theme.textMuted,
                            }}
                          >
                            <Icon className={`w-5 h-5 mb-1 ${isActive ? 'text-white' : ''}`} style={{ color: isActive ? '#fff' : theme.textMuted }} />
                            <span className="text-xs font-medium whitespace-nowrap">{item.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="space-y-4">
                      {contentType !== 'thought' && (
                        <div>
                          <Label style={{ color: theme.text }}>Title</Label>
                          <Input
                            value={newTitle}
                            onChange={(e) => setNewTitle(e.target.value)}
                            placeholder={contentType === 'recipe' ? "Recipe Name" : "Title your memory"}
                            className="mt-1"
                            style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
                          />
                        </div>
                      )}

                      {contentType === 'audio' && (
                        <div className="space-y-4">
                          <div 
                            className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
                              isRecording ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : ''
                            }`}
                            style={{ 
                                borderColor: isRecording ? '#ef4444' : theme.border,
                                backgroundColor: isRecording ? undefined : `${theme.primary}05`
                            }}
                          >
                            {filePreview ? (
                              <div className="relative p-4 rounded-lg" style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, borderWidth: 1 }}>
                                <audio 
                                    ref={audioPreviewRef}
                                    src={filePreview} 
                                    onTimeUpdate={(e) => setAudioProgress(e.currentTarget.currentTime)}
                                    onLoadedMetadata={(e) => setAudioDuration(e.currentTarget.duration)}
                                    onEnded={() => setIsPlayingAudio(false)}
                                    className="hidden"
                                />
                                
                                <div className="flex items-center gap-3">
                                    <Button
                                        size="icon"
                                        className="rounded-full flex-shrink-0 h-10 w-10 shadow-sm"
                                        style={{ backgroundColor: theme.primary, color: theme.background }}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (audioPreviewRef.current) {
                                                if (isPlayingAudio) {
                                                    audioPreviewRef.current.pause();
                                                    setIsPlayingAudio(false);
                                                } else {
                                                    audioPreviewRef.current.play();
                                                    setIsPlayingAudio(true);
                                                }
                                            }
                                        }}
                                    >
                                        {isPlayingAudio ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                                    </Button>
                                    
                                    <div className="flex-1 space-y-1">
                                        <input 
                                            type="range"
                                            min={0}
                                            max={audioDuration || 100}
                                            value={audioProgress}
                                            onChange={(e) => {
                                                e.stopPropagation();
                                                const val = parseFloat(e.target.value);
                                                setAudioProgress(val);
                                                if (audioPreviewRef.current) {
                                                    audioPreviewRef.current.currentTime = val;
                                                }
                                            }}
                                            className="w-full cursor-pointer"
                                            style={{ 
                                                accentColor: theme.primary,
                                                height: '6px'
                                            }}
                                        />
                                        <div className="flex justify-between text-xs font-mono" style={{ color: theme.textMuted }}>
                                            <span>{formatRecordingTime(Math.floor(audioProgress))}</span>
                                            <span>{formatRecordingTime(Math.floor(audioDuration))}</span>
                                        </div>
                                    </div>
                                </div>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  className="absolute -top-2 -right-2 rounded-full w-8 h-8 p-0"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedFile(null);
                                    setFilePreview(null);
                                  }}
                                >
                                  <X className="w-4 h-4" />
                                </Button>
                              </div>
                            ) : (
                              <div className="flex flex-col items-center gap-4">
                                {isRecording ? (
                                  <div className="flex flex-col items-center gap-2 animate-pulse">
                                    <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ backgroundColor: `${theme.primary}20` }}>
                                      <Mic className="w-8 h-8" style={{ color: theme.primary }} />
                                    </div>
                                    <div className="text-2xl font-mono font-bold" style={{ color: theme.primary }}>
                                      {formatRecordingTime(recordingTime)}
                                    </div>
                                    <p className="text-sm" style={{ color: theme.text }}>Recording...</p>
                                    <Button 
                                      variant="destructive" 
                                      onClick={stopRecording}
                                      className="mt-2"
                                    >
                                      <Square className="w-4 h-4 mr-2 fill-current" /> Stop Recording
                                    </Button>
                                  </div>
                                ) : (
                                  <>
                                    <div className="flex gap-4">
                                       <Button 
                                         variant="outline"
                                         className="h-24 w-24 rounded-2xl flex flex-col gap-2 border-2"
                                         onClick={() => startRecording()}
                                         style={{ borderColor: theme.border, backgroundColor: theme.background }}
                                       >
                                         <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: `${theme.primary}15` }}>
                                           <Mic className="w-4 h-4" style={{ color: theme.primary }} />
                                         </div>
                                         <span style={{ color: theme.text }}>Record</span>
                                       </Button>
                                       
                                       <Button 
                                         variant="outline"
                                         className="h-24 w-24 rounded-2xl flex flex-col gap-2 border-2"
                                         onClick={() => document.getElementById('audio-upload')?.click()}
                                         style={{ borderColor: theme.border, backgroundColor: theme.background }}
                                       >
                                         <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: `${theme.text}10` }}>
                                           <Upload className="w-4 h-4" style={{ color: theme.text }} />
                                         </div>
                                         <span style={{ color: theme.text }}>Upload</span>
                                       </Button>
                                    </div>
                                    <p className="text-sm text-slate-500">Record a voice memory or upload a file</p>
                                  </>
                                )}
                              </div>
                            )}
                            <input
                              id="audio-upload"
                              type="file"
                              accept="audio/*"
                              className="hidden"
                              onChange={handleFileSelect}
                            />
                          </div>
                        </div>
                      )}

                      {contentType === 'photo' && (
                        <div 
                          className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                          style={{ borderColor: theme.border }}
                          onClick={() => document.getElementById('file-upload')?.click()}
                          onDrop={handleFileDrop}
                          onDragOver={handleFileDragOver}
                        >
                          {filePreview ? (
                            <div className="relative">
                              {selectedFile?.type.startsWith('video/') ? (
                                <div className="space-y-4" onClick={(e) => e.stopPropagation()}>
                                  <video 
                                    ref={videoPreviewRef}
                                    src={filePreview} 
                                    className="max-h-64 mx-auto rounded-lg" 
                                    controls={!showTrimmer}
                                    onLoadedMetadata={(e) => {
                                      const duration = e.currentTarget.duration;
                                      setVideoDuration(duration);
                                      if (trimEnd === 0) setTrimEnd(duration);
                                    }}
                                    onTimeUpdate={(e) => {
                                      if (isPlayingPreview && showTrimmer) {
                                        if (e.currentTarget.currentTime >= trimEnd) {
                                          e.currentTarget.currentTime = trimStart;
                                        }
                                      }
                                    }}
                                  />
                                  
                                  {!showTrimmer ? (
                                    <Button 
                                      size="sm"
                                      variant="secondary"
                                      onClick={() => setShowTrimmer(true)}
                                      className="w-full"
                                    >
                                      <Scissors className="w-4 h-4 mr-2" /> Trim Video
                                    </Button>
                                  ) : (
                                    <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border" style={{ borderColor: theme.border }}>
                                      <div className="flex items-center justify-between mb-2">
                                        <span className="text-sm font-medium">Trim Video</span>
                                        <Button size="sm" variant="ghost" onClick={() => setShowTrimmer(false)}>Done</Button>
                                      </div>
                                      
                                      <div className="space-y-4">
                                        <div className="flex gap-4">
                                          <div className="flex-1">
                                            <Label className="text-xs">Start: {trimStart.toFixed(1)}s</Label>
                                            <input 
                                              type="range" 
                                              min={0} 
                                              max={videoDuration} 
                                              step={0.1}
                                              value={trimStart}
                                              onChange={(e) => {
                                                const val = parseFloat(e.target.value);
                                                setTrimStart(Math.min(val, trimEnd - 1));
                                                if (videoPreviewRef.current) videoPreviewRef.current.currentTime = val;
                                              }}
                                              className="w-full"
                                            />
                                          </div>
                                          <div className="flex-1">
                                            <Label className="text-xs">End: {trimEnd.toFixed(1)}s</Label>
                                            <input 
                                              type="range" 
                                              min={0} 
                                              max={videoDuration} 
                                              step={0.1}
                                              value={trimEnd}
                                              onChange={(e) => {
                                                const val = parseFloat(e.target.value);
                                                setTrimEnd(Math.max(val, trimStart + 1));
                                              }}
                                              className="w-full"
                                            />
                                          </div>
                                        </div>
                                        
                                        <div className="flex justify-center">
                                          <Button
                                            size="sm"
                                            variant={isPlayingPreview ? "secondary" : "default"}
                                            onClick={() => {
                                              if (videoPreviewRef.current) {
                                                if (isPlayingPreview) {
                                                  videoPreviewRef.current.pause();
                                                  setIsPlayingPreview(false);
                                                } else {
                                                  videoPreviewRef.current.currentTime = trimStart;
                                                  videoPreviewRef.current.play();
                                                  setIsPlayingPreview(true);
                                                }
                                              }
                                            }}
                                          >
                                            {isPlayingPreview ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
                                            {isPlayingPreview ? 'Pause Preview' : 'Preview Trim'}
                                          </Button>
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <img src={filePreview} alt="Preview" className="max-h-64 mx-auto rounded-lg object-contain" draggable={false} />
                              )}
                              <Button
                                size="sm"
                                variant="destructive"
                                className="absolute top-2 right-2"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedFile(null);
                                  setFilePreview(null);
                                }}
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center gap-2">
                              <ImageIcon className="w-10 h-10 text-slate-400" />
                              <p className="text-sm text-slate-500">Click or drag to upload photo or video</p>
                              <input 
                                id="file-upload" 
                                type="file" 
                                accept="image/*,video/*,.heic,.HEIC"
                                className="hidden" 
                                onChange={handleFileSelect}
                              />
                            </div>
                          )}
                        </div>
                      )}

                      {contentType === 'article' && (
                        <div className="space-y-4">
                           <div>
                             <Label style={{ color: theme.text }}>Banner Image (Optional)</Label>
                             <div 
                               className="mt-1 h-32 rounded-xl border-2 border-dashed flex items-center justify-center cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                               style={{ borderColor: theme.border }}
                               onClick={() => document.getElementById('banner-upload')?.click()}
                             >
                               {bannerPreview ? (
                                 <div className="relative w-full h-full">
                                    <img src={bannerPreview} alt="Banner" className="w-full h-full object-cover rounded-lg" />
                                    <Button size="icon" variant="destructive" className="absolute top-2 right-2 h-6 w-6" 
                                      onClick={(e) => { e.stopPropagation(); setBannerImage(null); setBannerPreview(null); }}>
                                      <X className="w-3 h-3" />
                                    </Button>
                                 </div>
                               ) : (
                                 <div className="text-center text-slate-400">
                                   <ImageIcon className="w-6 h-6 mx-auto mb-1" />
                                   <span className="text-xs">Add Cover</span>
                                 </div>
                               )}
                               <input id="banner-upload" type="file" accept="image/*" className="hidden" 
                                 onChange={(e) => {
                                   if(e.target.files?.[0]) {
                                      setBannerImage(e.target.files[0]);
                                      const reader = new FileReader();
                                      reader.onloadend = () => setBannerPreview(reader.result as string);
                                      reader.readAsDataURL(e.target.files[0]);
                                   }
                                 }} 
                               />
                             </div>
                           </div>
                           <Textarea
                              value={newContent}
                              onChange={(e) => setNewContent(e.target.value)}
                              placeholder="Write your story..."
                              className="min-h-[200px]"
                              style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
                            />
                        </div>
                      )}
                      
                      {contentType === 'recipe' && (
                        <div className="space-y-4">
                           {/* Import Tool */}
                           <div className="flex gap-2 mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-900">
                                <div className="flex-1">
                                    <Label className="text-xs font-semibold text-blue-800 dark:text-blue-300 mb-1 flex items-center gap-1">
                                        <Wand2 className="w-3 h-3" /> Autofill from URL
                                    </Label>
                                    <div className="flex gap-2">
                                        <Input 
                                            placeholder="Paste recipe URL here..." 
                                            value={importUrl}
                                            onChange={(e) => setImportUrl(e.target.value)}
                                            className="h-8 text-sm bg-white dark:bg-black/20"
                                        />
                                        <Button 
                                            size="sm" 
                                            onClick={handleImportRecipe}
                                            disabled={isImporting || !importUrl}
                                            className="h-8"
                                        >
                                            {isImporting ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Import'}
                                        </Button>
                                    </div>
                                    <p className="text-[10px] text-blue-600 dark:text-blue-400 mt-1">
                                        Works with most major recipe sites.
                                    </p>
                                </div>
                           </div>

                           <div className="grid grid-cols-2 gap-4">
                             <div>
                               <Label style={{ color: theme.text }}>Preparation Time</Label>
                               <Input 
                                 placeholder="e.g. 30 mins" 
                                 value={recipePrepTime}
                                 onChange={(e) => setRecipePrepTime(e.target.value)}
                                 style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
                               />
                             </div>
                             <div>
                               <Label style={{ color: theme.text }}>Servings</Label>
                               <Input 
                                 placeholder="e.g. 4 people" 
                                 value={recipeServings}
                                 onChange={(e) => setRecipeServings(e.target.value)}
                                 style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
                               />
                             </div>
                           </div>
                           
                           <div className="grid grid-cols-2 gap-4">
                             <div>
                               <Label style={{ color: theme.text }}>Cuisine</Label>
                               <select 
                                 className="w-full h-10 rounded-md border px-3 text-sm appearance-none"
                                 value={recipeCuisine}
                                 onChange={(e) => setRecipeCuisine(e.target.value)}
                                 style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
                               >
                                 <option value="">Select...</option>
                                 <option value="Italian">Italian</option>
                                 <option value="Mexican">Mexican</option>
                                 <option value="Asian">Asian</option>
                                 <option value="American">American</option>
                                 <option value="French">French</option>
                                 <option value="Mediterranean">Mediterranean</option>
                                 <option value="Indian">Indian</option>
                                 <option value="Other">Other</option>
                               </select>
                             </div>
                             <div>
                               <Label style={{ color: theme.text }}>Meal Type</Label>
                               <select 
                                 className="w-full h-10 rounded-md border px-3 text-sm appearance-none"
                                 value={recipeMealType}
                                 onChange={(e) => setRecipeMealType(e.target.value)}
                                 style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
                               >
                                 <option value="">Select...</option>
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

                           <div>
                             <Label style={{ color: theme.text }}>Description / Notes</Label>
                             <Textarea
                                value={newContent}
                                onChange={(e) => setNewContent(e.target.value)}
                                placeholder="Share the story behind this recipe or helpful tips..."
                                style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
                              />
                           </div>

                           <div>
                             <Label style={{ color: theme.text }}>Ingredients (one per line)</Label>
                             <Textarea
                                value={recipeIngredients}
                                onChange={(e) => setRecipeIngredients(e.target.value)}
                                placeholder="2 cups flour&#10;1 tsp salt&#10;..."
                                rows={5}
                                style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
                              />
                           </div>

                           <div>
                             <Label style={{ color: theme.text }}>Instructions</Label>
                             <Textarea
                                value={recipeInstructions}
                                onChange={(e) => setRecipeInstructions(e.target.value)}
                                placeholder="Step 1: Mix dry ingredients..."
                                rows={6}
                                style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
                              />
                           </div>
                           
                           <div>
                             <Label style={{ color: theme.text }}>Photo (Optional)</Label>
                             <div 
                               className="mt-1 h-32 rounded-xl border-2 border-dashed flex items-center justify-center cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                               style={{ borderColor: theme.border }}
                               onClick={() => document.getElementById('recipe-photo-upload')?.click()}
                             >
                               {filePreview ? (
                                 <div className="relative w-full h-full">
                                    <img src={filePreview} alt="Recipe" className="w-full h-full object-cover rounded-lg" />
                                    <Button size="icon" variant="destructive" className="absolute top-2 right-2 h-6 w-6" 
                                      onClick={(e) => { e.stopPropagation(); setSelectedFile(null); setFilePreview(null); }}>
                                      <X className="w-3 h-3" />
                                    </Button>
                                 </div>
                               ) : (
                                 <div className="text-center text-slate-400">
                                   <Camera className="w-6 h-6 mx-auto mb-1" />
                                   <span className="text-xs">Add Photo</span>
                                 </div>
                               )}
                               <input id="recipe-photo-upload" type="file" accept="image/*" className="hidden" 
                                 onChange={(e) => {
                                   if(e.target.files?.[0]) {
                                      processFile(e.target.files[0], 'recipe');
                                   }
                                 }} 
                               />
                             </div>
                           </div>
                        </div>
                      )}

                      {contentType === 'event' && (
                        <div className="space-y-4">
                           <div className="grid grid-cols-2 gap-4">
                             <div>
                               <Label style={{ color: theme.text }}>Date</Label>
                               <Input 
                                 type="date"
                                 value={eventDate}
                                 onChange={(e) => setEventDate(e.target.value)}
                                 style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
                               />
                             </div>
                             <div>
                               <Label style={{ color: theme.text }}>Time</Label>
                               <Input 
                                 type="time"
                                 value={eventTime}
                                 onChange={(e) => setEventTime(e.target.value)}
                                 style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
                               />
                             </div>
                           </div>
                           <div>
                             <Label style={{ color: theme.text }}>Location</Label>
                             <Input 
                               placeholder="Where is it happening?"
                               value={eventLocation}
                               onChange={(e) => setEventLocation(e.target.value)}
                               style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
                             />
                           </div>
                           <div className="flex items-center gap-2">
                             <input 
                               type="checkbox" 
                               id="recurring"
                               checked={eventRecurring}
                               onChange={(e) => setEventRecurring(e.target.checked)}
                               className="rounded border-gray-300"
                             />
                             <Label htmlFor="recurring" style={{ color: theme.text }}>Yearly recurring event (Birthday/Anniversary)</Label>
                           </div>
                           <div>
                             <Label style={{ color: theme.text }}>Description</Label>
                             <Textarea
                                value={newContent}
                                onChange={(e) => setNewContent(e.target.value)}
                                placeholder="Details about the event..."
                                style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
                              />
                           </div>
                        </div>
                      )}

                      {contentType === 'thought' && (
                        <div>
                          <Textarea
                            value={newContent}
                            onChange={(e) => setNewContent(e.target.value)}
                            placeholder="What's on your mind?"
                            className="text-lg min-h-[150px] border-none focus-visible:ring-0 resize-none p-0"
                            style={{ backgroundColor: 'transparent', color: theme.text }}
                          />
                        </div>
                      )}
                      
                      {/* Additional Options */}
                      <div className="pt-4 border-t flex flex-col gap-3" style={{ borderColor: theme.border }}>
                         {/* Time Capsule Option */}
                         <div className="flex items-center justify-between p-3 rounded-lg border cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                              style={{ borderColor: isTimeCapsule ? theme.primary : theme.border }}
                              onClick={() => setIsTimeCapsule(!isTimeCapsule)}>
                            <div className="flex items-center gap-3">
                               <div className={`p-2 rounded-full ${isTimeCapsule ? 'bg-amber-100 text-amber-600' : 'bg-gray-100 text-gray-500'}`}>
                                  <Hourglass className="w-5 h-5" />
                               </div>
                               <div>
                                  <p className="font-medium text-sm" style={{ color: theme.text }}>Time Capsule</p>
                                  <p className="text-xs" style={{ color: theme.textMuted }}>Lock until a future date</p>
                               </div>
                            </div>
                            <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${isTimeCapsule ? 'bg-amber-500 border-amber-500' : 'border-gray-300'}`}>
                               {isTimeCapsule && <Check className="w-3 h-3 text-white" />}
                            </div>
                         </div>
                         
                         {isTimeCapsule && (
                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}>
                               <Label style={{ color: theme.text }}>Unlock Date</Label>
                               <Input 
                                 type="date" 
                                 value={unlockDate}
                                 onChange={(e) => setUnlockDate(e.target.value)}
                                 min={new Date().toISOString().split('T')[0]}
                                 className="mt-1"
                                 style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
                               />
                            </motion.div>
                         )}

                         {/* Feed Option */}
                         <div className="flex items-center gap-2 mt-2">
                             <input 
                               type="checkbox" 
                               id="feed-post"
                               checked={postToFeed}
                               onChange={(e) => setPostToFeed(e.target.checked)}
                               className="rounded border-gray-300"
                             />
                             <Label htmlFor="feed-post" style={{ color: theme.text }} className="text-xs">Post to main feed</Label>
                         </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 border-t bg-gray-50/50 dark:bg-black/20 flex items-center justify-end gap-3" style={{ borderColor: theme.border }}>
                    <Button variant="ghost" onClick={() => setShowUploadModal(false)} disabled={submitting}>
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleAddContent} 
                      disabled={submitting || (!newContent.trim() && !selectedFile && !editingContentId && !filePreview)}
                      style={{ backgroundColor: theme.primary, color: theme.primaryForeground }}
                      className="gap-2"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          {uploading ? 'Uploading...' : 'Saving...'}
                        </>
                      ) : (
                        <>
                          {editingContentId ? 'Save Changes' : 'Post Memory'}
                        </>
                      )}
                    </Button>
                  </div>
                </motion.div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Invite Modal */}
      <AnimatePresence>
        {showInviteModal && archive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center p-4"
          >
            <div
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => setShowInviteModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md rounded-2xl shadow-xl overflow-hidden p-6"
              style={{ backgroundColor: theme.background }}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold" style={{ color: theme.text }}>Invite Members</h3>
                <Button variant="ghost" size="icon" onClick={() => setShowInviteModal(false)}>
                  <X className="w-5 h-5" />
                </Button>
              </div>

              <div className="space-y-6">
                <div className="p-4 rounded-xl text-center space-y-2" style={{ backgroundColor: `${theme.primary}10` }}>
                  <p className="text-sm font-medium" style={{ color: theme.text }}>Archive Invite Code</p>
                  <div className="text-3xl font-mono font-bold tracking-widest" style={{ color: theme.primary }}>
                    {archive.inviteCode}
                  </div>
                  <p className="text-xs opacity-70" style={{ color: theme.textMuted }}>Share this code with family & friends</p>
                </div>

                <Button 
                  className="w-full gap-2"
                  variant="outline"
                  onClick={() => {
                    navigator.clipboard.writeText(archive.inviteCode);
                    setCopiedCode(true);
                    setTimeout(() => setCopiedCode(false), 2000);
                  }}
                >
                  {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copiedCode ? 'Copied!' : 'Copy Code'}
                </Button>

                <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t" style={{ borderColor: theme.border }} />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-white dark:bg-slate-900 px-2 text-muted-foreground" style={{ backgroundColor: theme.background }}>Or share link</span>
                    </div>
                </div>

                <div className="flex gap-2">
                    <Input readOnly value={`https://projectarchive.app/join/${archive.inviteCode}`} style={{ backgroundColor: `${theme.primary}05` }} />
                    <Button size="icon" variant="outline" onClick={() => {
                        navigator.clipboard.writeText(`https://projectarchive.app/join/${archive.inviteCode}`);
                        alert("Link copied!");
                    }}>
                        <LinkIcon className="w-4 h-4" />
                    </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Post Lightbox Modal */}
      <AnimatePresence>
        {selectedPost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center p-0 sm:p-4"
          >
            <div
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setSelectedPost(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-xl bg-background rounded-none sm:rounded-xl shadow-2xl overflow-hidden max-h-[100vh] sm:max-h-[90vh] flex flex-col"
              style={{ backgroundColor: theme.background }}
            >
                <div className="flex items-center justify-between p-4 border-b shrink-0" style={{ borderColor: theme.border }}>
                    <h3 className="font-semibold" style={{ color: theme.text }}>Memory</h3>
                    <Button variant="ghost" size="icon" onClick={() => setSelectedPost(null)} className="rounded-full">
                        <X className="w-5 h-5" />
                    </Button>
                </div>
                
                <div className="overflow-y-auto flex-1 p-0 sm:p-0">
                    {(() => {
                        const authorProfile = members.find(m => m.id === selectedPost.createdBy);
                        const currentAvatar = authorProfile?.avatar || selectedPost.authorAvatar || '';
                        
                        return (
                            <FeedPostRenderer
                                onEdit={(post) => {
                                    setSelectedPost(null);
                                    handleEditContent(post);
                                }}
                                onDelete={(id) => {
                                    setSelectedPost(null);
                                    handleDeleteContent(id);
                                }}
                                currentUserId={user?.id}
                                post={{
                                    id: selectedPost.id,
                                    type: selectedPost.type,
                                    author: selectedPost.createdByName,
                                    authorId: selectedPost.createdBy,
                                    avatar: currentAvatar,
                                    time: selectedPost.metadata?.date 
                                        ? formatDate(selectedPost.metadata.date)
                                        : formatDate(selectedPost.createdAt),
                                    title: selectedPost.title,
                                    text: selectedPost.content,
                                    caption: selectedPost.content,
                                    description: selectedPost.content,
                                    body: selectedPost.content,
                                    image: selectedPost.metadata?.mediaUrl || selectedPost.metadata?.bannerUrl || '',
                                    mediaUrl: selectedPost.metadata?.mediaUrl || '',
                                    mediaType: selectedPost.metadata?.mediaType || '',
                                    prepTime: selectedPost.metadata?.prepTime || '',
                                    cookTime: '',
                                    servings: selectedPost.metadata?.servings || '',
                                    ingredients: selectedPost.metadata?.ingredients || [],
                                    instructions: selectedPost.metadata?.instructions?.split('\n').filter((i: string) => i.trim()) || [],
                                    unlockAt: selectedPost.metadata?.unlockAt,
                                    ratings: selectedPost.metadata?.ratings,
                                    reviews: selectedPost.metadata?.reviews,
                                    likes: Object.values(selectedPost.reactions || {}).reduce((acc: number, curr: string[]) => acc + (curr?.length || 0), 0),
                                    comments: selectedPost.comments?.length || 0,
                                    userReaction: (() => {
                                        const r = selectedPost.reactions || {};
                                        if (r.like?.includes(user?.id || '')) return 'like';
                                        if (r.cherish?.includes(user?.id || '')) return 'cherish';
                                        if (r.celebrate?.includes(user?.id || '')) return 'celebrate';
                                        if (r.support?.includes(user?.id || '')) return 'support';
                                        return null;
                                    })(),
                                    liked: false,
                                    cherished: false,
                                    commentsList: selectedPost.comments || [],
                                }}
                                onReact={(id, type) => {
                                    handleReaction(id, type);
                                    // Optimistic update for the lightbox view
                                    if (selectedPost) {
                                        const r = selectedPost.reactions || { like: [], cherish: [], celebrate: [], support: [] };
                                        // This is a simplified optimistic update logic, ideally we rely on the parent state update
                                        // Since parent updates, this component should re-render if we passed the fresh object from `content`
                                        // But here we are using `selectedPost` state which might be stale.
                                        // We should find the latest version of this post from `content` array.
                                    }
                                }}
                                onRate={(id, rating) => handleReview(id, rating)}
                                onComment={async (id, text) => {
                                    const updatedPost = await handleComment(id, text);
                                    if (updatedPost) setSelectedPost(updatedPost);
                                }}
                                onOpenRecipe={(post) => {
                                    setSelectedPost(null);
                                    handleOpenRecipe(post);
                                }}
                                onUserClick={(id) => {
                                    setSelectedPost(null);
                                    handleViewProfile(id);
                                }}
                                members={members}
                            />
                        );
                    })()}
                </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {photoMenuTarget && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setPhotoMenuTarget(null)}>
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="bg-white dark:bg-slate-900 rounded-xl shadow-xl overflow-hidden w-full max-w-sm"
                    style={{ 
                        backgroundColor: theme.background, 
                        borderColor: theme.border, 
                        borderWidth: 1,
                        color: theme.text 
                    }}
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="p-4 border-b" style={{ borderColor: theme.border }}>
                        <h3 className="font-semibold text-center">
                            {photoMenuTarget === 'avatar' ? 'Profile Picture Options' : 'Banner Options'}
                        </h3>
                    </div>
                    <div className="p-2">
                        <button 
                            className="w-full text-left px-4 py-3 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg flex items-center gap-3 transition-colors"
                            onClick={() => handlePhotoAction('edit-current')}
                        >
                            <Pencil className="w-5 h-5" />
                            <div>
                                <div className="font-medium">Adjust Current Photo</div>
                                <div className="text-xs opacity-70">Zoom and reposition existing photo</div>
                            </div>
                        </button>
                        <button 
                            className="w-full text-left px-4 py-3 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg flex items-center gap-3 transition-colors"
                            onClick={() => handlePhotoAction('upload-new')}
                        >
                            <Upload className="w-5 h-5" />
                            <div>
                                <div className="font-medium">Upload New Photo</div>
                                <div className="text-xs opacity-70">Select a new image from your device</div>
                            </div>
                        </button>
                    </div>
                    <div className="p-2 border-t" style={{ borderColor: theme.border }}>
                        <button 
                            className="w-full py-2 text-center text-sm font-medium hover:underline"
                            style={{ color: theme.primary }}
                            onClick={() => setPhotoMenuTarget(null)}
                        >
                            Cancel
                        </button>
                    </div>
                </motion.div>
            </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {croppingImage && cropTarget && (
            <ImageCropper 
                image={croppingImage}
                aspect={cropTarget === 'avatar' ? 1 : 3}
                onCropComplete={handleCropComplete}
                onCancel={() => {
                    setCroppingImage(null);
                    setCropTarget(null);
                }}
                theme={theme}
                title={cropTarget === 'avatar' ? 'Adjust Profile Picture' : 'Adjust Banner Image'}
            />
        )}
      </AnimatePresence>
    </div>
  );
}