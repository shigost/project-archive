import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Home, Users, User, Bell, Search, Heart, MessageCircle, Share2, MoreHorizontal, Camera, Settings, Archive, Calendar, Image, MapPin, Phone, Video, MessageSquare, UserPlus, Smartphone, Tablet, Monitor, ZoomIn, ZoomOut, ArrowLeft, ChevronRight, Clock, ChefHat, FileText, Grid3x3, Mic } from 'lucide-react';
import { AudioGridItem } from './AudioGridItem';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { DeviceFrame, DeviceType } from './DeviceFrame';
import { StatusBar } from './StatusBar';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Slider } from './ui/slider';
import { GroupChatSimulation } from './GroupChatSimulation';
import { FeedPostRenderer, FeedPost } from './FeedPostRenderer';
import { FamilyTreeViewEnhanced as FamilyTreeView } from './FamilyTreeViewEnhanced';
import { FamilyHistoryTimeline } from './FamilyHistoryTimeline';
import { ShareMemoryModal } from './ShareMemoryModal';
import { Calendar as CalendarComponent } from './ui/calendar';
import logoMark from 'figma:asset/a6aa1118cb7d1863174fa74104b9197b492db75a.png';
import { familyMemberPhotos, uploadDemoPhotos as uploadPhotos, prototypeAppFeedPhotos } from '../data/familyData';
import { useTheme } from './ThemeContext';
import { ThemeSwitcher } from './ThemeSwitcher';

interface PrototypeAppProps {
  onClose: () => void;
}

const familyMembers = [
  // Online members first - Generation 3 - Parents + Spouses
  { id: 5, name: 'Michael Smith', avatar: familyMemberPhotos.parentA, role: 'Family', status: 'online', location: 'Seattle, WA', lat: 47.6062, lng: -122.3321 },
  { id: 6, name: 'Jennifer Smith', avatar: familyMemberPhotos.parentB, role: 'Family', status: 'online', location: 'Seattle, WA', lat: 47.6062, lng: -122.3321 },
  { id: 7, name: 'Sarah Williams', avatar: familyMemberPhotos.parentC, role: 'Family', status: 'online', location: 'Richmond, VA', lat: 37.5407, lng: -77.4360 },
  { id: 8, name: 'David Williams', avatar: familyMemberPhotos.parentD, role: 'Family', status: 'online', location: 'Vancouver, BC', lat: 49.2827, lng: -123.1207 },
  { id: 9, name: 'Thomas Jones', avatar: familyMemberPhotos.parentE, role: 'Family', status: 'online', location: 'Denver, CO', lat: 39.7392, lng: -104.9903 },
  { id: 10, name: 'Lisa Jones', avatar: familyMemberPhotos.parentF, role: 'Family', status: 'online', location: 'Denver, CO', lat: 39.7392, lng: -104.9903 },
  { id: 11, name: 'Christopher Brown', avatar: familyMemberPhotos.parentG, role: 'Family', status: 'online', location: 'San Francisco, CA', lat: 37.7749, lng: -122.4194 },
  { id: 12, name: 'Amanda Brown', avatar: familyMemberPhotos.parentH, role: 'Family', status: 'online', location: 'San Francisco, CA', lat: 37.7749, lng: -122.4194 },
  
  // Generation 4 - Adult Children (Online)
  { id: 13, name: 'Daniel Smith', avatar: familyMemberPhotos.childA, role: 'Family', status: 'online', location: 'Boston, MA', lat: 42.3601, lng: -71.0589 },
  { id: 14, name: 'Emily Davis', avatar: familyMemberPhotos.childB, role: 'Family', status: 'online', location: 'Chicago, IL', lat: 41.8781, lng: -87.6298 },
  { id: 15, name: 'Andrew Smith', avatar: familyMemberPhotos.childC, role: 'Family', status: 'online', location: 'Seattle, WA', lat: 47.6062, lng: -122.3321 },
  { id: 16, name: 'Matthew Wilson', avatar: familyMemberPhotos.childD, role: 'Family', status: 'online', location: 'Austin, TX', lat: 30.2672, lng: -97.7431 },
  { id: 19, name: 'Ryan Jones', avatar: familyMemberPhotos.childG, role: 'Family', status: 'online', location: 'Nashville, TN', lat: 36.1627, lng: -86.7816 },
  { id: 20, name: 'Lauren Martinez', avatar: familyMemberPhotos.childH, role: 'Family', status: 'online', location: 'Atlanta, GA', lat: 33.7490, lng: -84.3880 },
  { id: 21, name: 'Tyler Brown', avatar: familyMemberPhotos.childI, role: 'Family', status: 'online', location: 'San Francisco, CA', lat: 37.7749, lng: -122.4194 },
  
  // Offline members at the bottom
  { id: 17, name: 'Rachel Taylor', avatar: familyMemberPhotos.childE, role: 'Family', status: 'offline', location: 'San Diego, CA', lat: 32.7157, lng: -117.1611 },
  { id: 18, name: 'Jessica Anderson', avatar: familyMemberPhotos.childF, role: 'Family', status: 'offline', location: 'Phoenix, AZ', lat: 33.4484, lng: -112.0740 },
  
  // Generation 1 - Great-grandparents (Deceased - offline)
  { id: 1, name: 'Dorothy Miller', avatar: familyMemberPhotos.greatGrandmotherA, role: 'Family', status: 'offline', location: 'San Francisco, CA', lat: 37.7749, lng: -122.4194 },
  { id: 2, name: 'Robert Miller', avatar: familyMemberPhotos.greatGrandfatherA, role: 'Family', status: 'offline', location: 'San Francisco, CA', lat: 37.7749, lng: -122.4194 },
  
  // Generation 2 - Grandparents (Deceased - offline)
  { id: 3, name: 'Richard Johnson', avatar: familyMemberPhotos.grandfatherB, role: 'Family', status: 'offline', location: 'Portland, OR', lat: 45.5152, lng: -122.6784 },
  { id: 4, name: 'Patricia Johnson', avatar: familyMemberPhotos.grandmotherB, role: 'Family', status: 'offline', location: 'Portland, OR', lat: 45.5152, lng: -122.6784 },
];

// Photos that will rotate through the upload demonstration
const uploadDemoPhotos = [
  {
    author: 'Sarah Williams',
    caption: 'Remembering this special family dinner at the cabin. Everyone together around the table 🍽️❤️',
    image: uploadPhotos.familyDinner,
  },
  {
    author: 'Christopher Brown',
    caption: 'Sunset at the lake with the kids. Moments like these make everything worthwhile 🌅💜',
    image: uploadPhotos.sunsetMoment,
  },
  {
    author: 'Michael Smith',
    caption: 'Remembering our beloved grandfather today. Your love and wisdom live on in all of us 💙🕊️',
    image: uploadPhotos.grandpaPortrait,
  },
  {
    author: 'Matthew Wilson',
    caption: 'Family picnic in the park! Can\'t believe how much fun we had 👶💕',
    image: uploadPhotos.familyPicnic,
  },
  {
    author: 'Tyler Brown',
    caption: 'Just came across this pic from the family celebration. What a blast that was! 🎉🎸',
    image: uploadPhotos.celebration,
  },
];

const feedPosts = [
  {
    id: 0.5,
    type: 'audio' as const,
    author: 'Thomas Jones',
    avatar: familyMemberPhotos.parentE,
    time: '1h ago',
    title: 'Deep Focus Beats 🎧',
    description: 'Found this incredible track for getting into the zone. The production quality is amazing.',
    mediaUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', 
    likes: 12,
    comments: 3,
    liked: false,
    image: undefined // Explicitly undefined to ensure no image is rendered if logic fails
  },
  {
    id: 1,
    type: 'photo' as const,
    author: 'Sarah Williams',
    avatar: familyMemberPhotos.parentC,
    time: '2h ago',
    caption: 'Beautiful day with the whole family! Nothing better than being surrounded by the ones you love 🌲💚',
    image: prototypeAppFeedPhotos.post1_sunsetFamily,
    likes: 28,
    comments: 12,
    liked: true,
  },
  {
    id: 2,
    type: 'thought' as const,
    author: 'Michael Smith',
    avatar: familyMemberPhotos.parentA,
    time: '3h ago',
    text: 'Just want to say how grateful I am for this family. Through every season, every challenge, every celebration - you all have been my rock. Feeling blessed today. 💙',
    likes: 42,
    comments: 18,
    liked: true,
  },
  {
    id: 3,
    type: 'recipe' as const,
    author: 'Sarah Williams',
    avatar: familyMemberPhotos.parentC,
    time: '4h ago',
    title: 'Grandma\'s Homemade Pizza from Scratch',
    description: 'This is the recipe my grandmother taught me when I was 10. Every Friday night, we\'d make pizza together. Now I make it with my own kids, keeping the tradition alive. 🍕',
    image: prototypeAppFeedPhotos.post2_familyDinner,
    prepTime: '2 hours',
    cookTime: '15 mins',
    servings: '4-6 pizzas',
    ingredients: [
      '4 cups all-purpose flour',
      '1½ cups warm water (110°F)',
      '2 tsp active dry yeast',
      '2 tbsp olive oil',
      '2 tsp salt',
      '1 tsp sugar',
      'San Marzano tomatoes for sauce',
      'Fresh mozzarella cheese',
      'Fresh basil leaves',
    ],
    instructions: [
      'Mix warm water, yeast, and sugar. Let sit for 5 minutes until foamy.',
      'Add flour, salt, and olive oil. Knead for 10 minutes until smooth and elastic.',
      'Let dough rise in oiled bowl for 1 hour until doubled.',
      'Divide into 4-6 balls. Let rest for 20 minutes.',
      'Stretch each ball into a circle. Don\'t use a rolling pin - use your hands!',
      'Top with crushed tomatoes, fresh mozzarella, and basil.',
      'Bake at 500°F for 12-15 minutes until crust is golden and cheese is bubbly.',
    ],
    likes: 56,
    comments: 23,
    liked: true,
  },
  {
    id: 4,
    type: 'photo' as const,
    author: 'Christopher Brown',
    avatar: familyMemberPhotos.parentG,
    time: '5h ago',
    caption: 'Found this gem from the wedding reception! Great memories with great people 🎉✨',
    image: prototypeAppFeedPhotos.post3_kayaks,
    likes: 32,
    comments: 15,
    liked: true,
  },
  {
    id: 5,
    type: 'recipe' as const,
    author: 'Amanda Brown',
    avatar: familyMemberPhotos.parentH,
    time: '8h ago',
    title: 'Lemon Lavender Bars',
    description: 'A family favorite for summer gatherings! The lavender adds such a delicate floral note. These disappear in minutes at every family picnic. 🍋💜',
    image: prototypeAppFeedPhotos.post4_floating,
    prepTime: '20 mins',
    cookTime: '45 mins',
    servings: '16 bars',
    ingredients: [
      '2 cups all-purpose flour',
      '½ cup powdered sugar',
      '1 cup butter, softened',
      '4 large eggs',
      '2 cups granulated sugar',
      '⅓ cup fresh lemon juice',
      '¼ cup all-purpose flour',
      '1 tbsp dried culinary lavender',
      'Zest of 2 lemons',
      'Powdered sugar for dusting',
    ],
    instructions: [
      'Preheat oven to 350°F. Line a 9x13 pan with parchment paper.',
      'Mix 2 cups flour, ½ cup powdered sugar, and butter. Press into pan.',
      'Bake crust for 20 minutes until lightly golden.',
      'Whisk eggs, granulated sugar, lemon juice, ¼ cup flour, lavender, and lemon zest.',
      'Pour filling over hot crust. Return to oven for 25 minutes.',
      'Cool completely. Dust with powdered sugar before serving.',
      'Pro tip: Grind the lavender slightly to release more flavor!',
    ],
    likes: 67,
    comments: 31,
    liked: true,
  },
  {
    id: 6,
    type: 'article' as const,
    author: 'Lisa Jones',
    avatar: familyMemberPhotos.parentF,
    time: '1d ago',
    title: 'Reflections on Family: What Home Really Means',
    body: 'I\'ve been thinking a lot about what "home" means lately. It\'s not just a place - it\'s the people, the memories, the stories we tell around the dinner table. It\'s my mom\'s laugh, my dad\'s terrible jokes, my siblings\' constant teasing.\n\nHome is where someone notices when you\'re quiet. Where you can be yourself without explanation. Where your quirks aren\'t just tolerated, they\'re celebrated.\n\nAs we all spread out across the country, building our own lives and families, I\'m realizing that home isn\'t about geography. It\'s about the invisible threads that connect us, no matter how many miles apart we are.\n\nThis archive we\'re building together - it\'s become a kind of home too. A place where we can all gather, share our moments, and stay connected to what matters most.\n\nThank you all for being my home. 💛',
    image: prototypeAppFeedPhotos.post5_swimming,
    likes: 89,
    comments: 34,
    liked: true,
  },
  {
    id: 7,
    type: 'thought' as const,
    author: 'Daniel Smith',
    avatar: familyMemberPhotos.childA,
    time: '1d ago',
    text: 'Sometimes I scroll through these memories and just smile. We\'re really lucky, you know? Love you all. ❤️',
    likes: 51,
    comments: 14,
    liked: true,
  },
  {
    id: 8,
    type: 'photo' as const,
    author: 'Sarah Williams',
    avatar: familyMemberPhotos.parentC,
    time: '1d ago',
    caption: 'What an incredible celebration! So much love and joy in one room. Grandma was beaming the whole night 💕✨',
    image: prototypeAppFeedPhotos.post6_weddingCelebration,
    likes: 38,
    comments: 16,
    liked: true,
  },
  {
    id: 8.5,
    type: 'photo' as const,
    author: 'Daniel Smith',
    avatar: familyMemberPhotos.childA,
    time: '1d ago',
    caption: 'Throwback to the colonial fair! Always fun stepping back in time 🎩🌾',
    image: prototypeAppFeedPhotos.post6b_colonialFair,
    likes: 24,
    comments: 10,
    liked: true,
  },
  {
    id: 9,
    type: 'photo' as const,
    author: 'David Williams',
    avatar: familyMemberPhotos.parentD,
    time: '2d ago',
    caption: 'Old photos are the best! Time flies 📸🌤️',
    image: prototypeAppFeedPhotos.post7_dockFeet,
    likes: 19,
    comments: 6,
    liked: false,
  },
  {
    id: 10,
    type: 'article' as const,
    author: 'Christopher Brown',
    avatar: familyMemberPhotos.parentG,
    time: '2d ago',
    title: 'The Day We Started This Archive: A Love Letter to Memory',
    body: 'When Sarah first suggested we create a family archive, I\'ll admit - I was skeptical. Another app? Another place to check? But she explained it differently.\n\n"This isn\'t social media," she said. "This is us. Just us. Our stories, our memories, our history. Private. Sacred. Ours."\n\nAnd she was right.\n\nIn the six months since we started, this space has become something I check every day. Not out of obligation, but out of genuine excitement. What did Mom post today? What old photo did Uncle Tom dig up? What recipe is Amanda sharing?\n\nWe\'re not performing for strangers here. We\'re not curating a highlight reel. We\'re just... being family. Together. Even when we\'re apart.\n\nEvery photo, every recipe, every little thought someone shares - it\'s all part of our collective story. And that story matters.\n\nThank you, Sarah, for pushing us to do this. And thank you, everyone, for showing up and making this space feel like home. 🏡',
    image: prototypeAppFeedPhotos.post8_crafts,
    likes: 94,
    comments: 41,
    liked: true,
  },
  {
    id: 11,
    type: 'photo' as const,
    author: 'Lauren Martinez',
    avatar: familyMemberPhotos.childH,
    time: '3d ago',
    caption: 'Throwback to family band practice! Nothing like making music together in the sunshine 🎸🎶☀️',
    image: prototypeAppFeedPhotos.post9_dockCousins,
    likes: 26,
    comments: 9,
    liked: true,
  },
  {
    id: 12,
    type: 'thought' as const,
    author: 'Emily Davis',
    avatar: familyMemberPhotos.childB,
    time: '3d ago',
    text: '@Daniel Smith Your speech at dinner last night made me cry (happy tears!). You put into words what we all feel. We\'re so grateful for you. 🥹💕',
    likes: 38,
    comments: 9,
    liked: true,
  },
  {
    id: 13,
    type: 'photo' as const,
    author: 'Andrew Smith',
    avatar: familyMemberPhotos.childC,
    time: '3d ago',
    caption: 'Happy 4th of July! Celebrating with the family, vintage style 🇺🇸🎆',
    image: prototypeAppFeedPhotos.post10_indoorFun,
    likes: 17,
    comments: 5,
    liked: false,
  },
  {
    id: 14,
    type: 'photo' as const,
    author: 'Thomas Jones',
    avatar: familyMemberPhotos.parentE,
    time: '1w ago',
    caption: 'Brothers at the cabin! Through and through 🏕️👬',
    image: prototypeAppFeedPhotos.post11_goldenHour,
    likes: 31,
    comments: 14,
    liked: true,
  },
  {
    id: 15,
    type: 'photo' as const,
    author: 'Sarah Williams',
    avatar: familyMemberPhotos.parentC,
    time: '2w ago',
    caption: 'Chilly night at the cabin! All bundled up but still having a great time 🧥🌙',
    image: prototypeAppFeedPhotos.post12_lakePortrait,
    likes: 27,
    comments: 10,
    liked: true,
  },
  {
    id: 16,
    type: 'audio' as const,
    author: 'Thomas Jones',
    avatar: familyMemberPhotos.parentE,
    time: '3w ago',
    title: 'Summer Festival Energy ⚡',
    description: 'Throwback to the most electric night of the year. Can\'t wait to go back! 🎧💃',
    mediaUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', // Placeholder
    likes: 45,
    comments: 8,
    liked: true,
  },
  {
    id: 17,
    type: 'audio' as const,
    author: 'Michael Smith',
    avatar: familyMemberPhotos.parentA,
    time: '4w ago',
    title: 'Rainy Day Jazz 🎷',
    description: 'Listening to the rain and some jazz. Pure vibes.',
    mediaUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', // Placeholder
    likes: 32,
    comments: 4,
    liked: false,
  },
];

export function PrototypeApp({ onClose }: PrototypeAppProps) {
  const { currentTheme, mode } = useTheme();
  const theme = currentTheme.colors; // Shorthand for easy access
  const [device, setDevice] = useState<DeviceType>('iphone');
  const [activeTab, setActiveTab] = useState<'feed' | 'family' | 'archive' | 'profile' | 'calendar' | 'notifications'>('feed');
  const [posts, setPosts] = useState(feedPosts);
  const [selectedPost, setSelectedPost] = useState<typeof feedPosts[0] | null>(null);
  const [newPostOpen, setNewPostOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<typeof familyMembers[0] | null>(null);
  const [profileUser, setProfileUser] = useState<typeof familyMembers[0] | null>(familyMembers[2]); // Default to Sarah Williams
  const [feedFilter, setFeedFilter] = useState<string | null>(null); // Filter feed by author name
  const [profileContentFilter, setProfileContentFilter] = useState<'all' | 'photo' | 'thought' | 'recipe' | 'article' | 'audio'>('all');
  const [viewAllModalOpen, setViewAllModalOpen] = useState(false);
  const [showGroupChat, setShowGroupChat] = useState(false);
  const [showFamilyTree, setShowFamilyTree] = useState(false);
  const [showFamilyHistory, setShowFamilyHistory] = useState(false);
  const [archiveView, setArchiveView] = useState<'main' | 'calendar' | 'albums' | 'map'>('main');
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [scale, setScale] = useState([100]); // Default scale at 100%
  
  // Upload walkthrough states
  const [uploadPhase, setUploadPhase] = useState<'idle' | 'selecting' | 'uploading' | 'typing' | 'posting' | 'complete'>('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [currentUploadIndex, setCurrentUploadIndex] = useState(0);
  const [newPostId, setNewPostId] = useState<number | null>(null);
  const [typedCaption, setTypedCaption] = useState('');
  
  // Device-specific properties
  const isMobile = device === 'iphone' || device === 'android';
  const isTablet = device === 'ipad';
  const isDesktop = device === 'desktop';

  // Dynamic background colors based on mode
  const cardBg = mode === 'light' ? '#f9fafb' : '#1e293b33'; // slate-800/20
  const cardBgHover = mode === 'light' ? '#f3f4f6' : '#1e293b66'; // slate-800/40
  const inputBg = mode === 'light' ? '#f9fafb' : '#1e293b80'; // slate-800/50
  const borderColor = mode === 'light' ? '#e5e7eb' : '#334155'; // slate-700

  const handleLike = (postId: number) => {
    setPosts(posts.map(post => 
      post.id === postId 
        ? { ...post, liked: !post.liked, likes: post.liked ? post.likes - 1 : post.likes + 1 }
        : post
    ));
  };

  // Upload walkthrough animation effect
  useEffect(() => {
    if (!newPostOpen) return;

    const runUploadWalkthrough = async () => {
      // Reset typed caption
      setTypedCaption('');
      
      // Wait 1s, then start selecting photo
      await new Promise(resolve => setTimeout(resolve, 1000));
      setUploadPhase('selecting');

      // Wait 2s for photo selection animation
      await new Promise(resolve => setTimeout(resolve, 2000));
      setUploadPhase('uploading');

      // Simulate upload progress (slower)
      for (let i = 0; i <= 100; i += 5) {
        await new Promise(resolve => setTimeout(resolve, 40));
        setUploadProgress(i);
      }

      // Wait 500ms after upload completes
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Get the current demo photo
      const currentPhoto = uploadDemoPhotos[currentUploadIndex];
      const fullCaption = currentPhoto.caption;
      
      // Switch to typing phase to show caption typing (button stays as "Share with Family")
      setUploadPhase('typing');

      // Type out the caption character by character
      for (let i = 0; i <= fullCaption.length; i++) {
        setTypedCaption(fullCaption.slice(0, i));
        await new Promise(resolve => setTimeout(resolve, 40)); // 40ms per character
      }

      // Wait 800ms after caption is fully typed
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Now animate the button press - switch to posting phase
      setUploadPhase('posting');
      
      // Wait 1.2s for button animation
      await new Promise(resolve => setTimeout(resolve, 1200));

      const memberAvatar = familyMembers.find(m => m.name === currentPhoto.author)?.avatar || familyMembers[0].avatar;
      
      // Create new post
      const newPost = {
        id: Date.now(),
        type: 'photo' as const,
        author: currentPhoto.author,
        avatar: memberAvatar,
        time: 'Just now',
        caption: currentPhoto.caption,
        image: currentPhoto.image,
        likes: 0,
        comments: 0,
        liked: false,
      };

      setNewPostId(newPost.id);
      
      // Add to top of feed
      setPosts(prev => [newPost, ...prev]);

      // Show complete phase
      setUploadPhase('complete');

      // Wait 3s to show the new post in feed, then reset and cycle to next photo
      await new Promise(resolve => setTimeout(resolve, 3000));
      setUploadPhase('idle');
      setUploadProgress(0);
      setNewPostId(null);
      setTypedCaption('');
      setCurrentUploadIndex((prev) => (prev + 1) % uploadDemoPhotos.length);
    };

    runUploadWalkthrough();
  }, [newPostOpen, currentUploadIndex]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 overflow-hidden"
      style={{
        backgroundColor: mode === 'light' ? '#E5E7EB' : '#0F172A',
        // @ts-ignore - CSS variables for dynamic theming
        '--theme-primary': theme.primary,
        '--theme-primary-light': theme.primaryLight,
        '--theme-primary-dark': theme.primaryDark,
        '--theme-primary-muted': theme.primaryMuted,
        '--theme-accent': theme.accent,
        '--theme-accent-light': theme.accentLight,
        '--theme-text': theme.text,
        '--theme-text-muted': theme.textMuted,
        '--theme-background': theme.background,
        '--theme-background-secondary': mode === 'light' ? '#ffffff' : '#0f172a',
        '--theme-card-bg': mode === 'light' ? '#f9fafb' : 'rgba(30, 41, 59, 0.2)',
        '--theme-card-bg-hover': mode === 'light' ? '#f3f4f6' : 'rgba(30, 41, 59, 0.4)',
        '--theme-input-bg': mode === 'light' ? '#f9fafb' : 'rgba(30, 41, 59, 0.5)',
        '--theme-border': theme.border,
        '--theme-ring': theme.ring,
      } as React.CSSProperties}
    >
      {/* Top controls */}
      <div className="fixed top-4 right-4 z-50 flex flex-col items-end gap-3">
        <div className="flex items-center gap-3">
          {/* Context label */}
          <div className="backdrop-blur-sm rounded-lg px-4 py-2 ring-1" style={{ 
            backgroundColor: mode === 'light' ? 'rgba(255, 255, 255, 0.9)' : 'rgba(15, 23, 42, 0.8)',
            borderColor: theme.primaryMuted 
          }}>
            <p className="text-sm" style={{ color: theme.text }}>
              <span style={{ color: theme.textMuted }}>Example:</span> A Family Archive
            </p>
          </div>
          {/* Theme Switcher */}
          <ThemeSwitcher />
          {/* Device toggle buttons */}
          <div className="flex items-center gap-2 backdrop-blur-sm rounded-lg p-1.5 ring-1" style={{ 
            backgroundColor: mode === 'light' ? 'rgba(255, 255, 255, 0.9)' : 'rgba(15, 23, 42, 0.8)',
            borderColor: theme.primaryMuted 
          }}>
            <Button
              onClick={() => setDevice('iphone')}
              variant="ghost"
              size="sm"
              className="px-3 h-8"
              style={device === 'iphone' ? { backgroundColor: theme.primary, color: 'white' } : { color: theme.textMuted }}
            >
              <Smartphone className="w-4 h-4 mr-1.5" />
              iPhone
            </Button>
            <Button
              onClick={() => setDevice('android')}
              variant="ghost"
              size="sm"
              className="px-3 h-8"
              style={device === 'android' ? { backgroundColor: theme.primary, color: 'white' } : { color: theme.textMuted }}
            >
              <Smartphone className="w-4 h-4 mr-1.5" />
              Android
            </Button>
            <Button
              onClick={() => setDevice('ipad')}
              variant="ghost"
              size="sm"
              className="px-3 h-8"
              style={device === 'ipad' ? { backgroundColor: theme.primary, color: 'white' } : { color: theme.textMuted }}
            >
              <Tablet className="w-4 h-4 mr-1.5" />
              iPad
            </Button>
            <Button
              onClick={() => setDevice('desktop')}
              variant="ghost"
              size="sm"
              className="px-3 h-8"
              style={device === 'desktop' ? { backgroundColor: theme.primary, color: 'white' } : { color: theme.textMuted }}
            >
              <Monitor className="w-4 h-4 mr-1.5" />
              Desktop
            </Button>
          </div>
          
          {/* Close button */}
          <Button
            onClick={onClose}
            variant="ghost"
            size="icon"
            className="hover:bg-white/10 ring-1 backdrop-blur-sm"
            style={{ 
              backgroundColor: mode === 'light' ? 'rgba(255, 255, 255, 0.9)' : 'rgba(15, 23, 42, 0.8)',
              color: theme.text,
              borderColor: theme.primaryMuted 
            }}
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Scale slider */}
        <div className="flex items-center gap-3 backdrop-blur-sm rounded-lg px-4 py-2.5 ring-1" style={{ 
          backgroundColor: mode === 'light' ? 'rgba(255, 255, 255, 0.9)' : 'rgba(15, 23, 42, 0.8)',
          borderColor: theme.primaryMuted 
        }}>
          <ZoomOut className="w-4 h-4" style={{ color: theme.textMuted }} />
          <div className="relative w-32">
            <div 
              className="h-1.5 rounded-full overflow-hidden"
              style={{ backgroundColor: theme.primaryMuted }}
            >
              {/* Filled portion (left side from min to current value) */}
              <div 
                className="h-full rounded-full transition-all duration-200"
                style={{ 
                  backgroundColor: theme.primary,
                  width: `${((scale[0] - 20) / (150 - 20)) * 100}%`
                }}
              />
            </div>
            {/* Hidden slider for interaction */}
            <Slider
              value={scale}
              onValueChange={setScale}
              min={20}
              max={150}
              step={5}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            {/* Visible thumb */}
            <div 
              className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full transition-all duration-200 pointer-events-none"
              style={{ 
                backgroundColor: theme.accent,
                left: `calc(${((scale[0] - 20) / (150 - 20)) * 100}% - 6px)`,
                boxShadow: `0 0 0 2px ${theme.background}`
              }}
            />
          </div>
          <ZoomIn className="w-4 h-4" style={{ color: theme.textMuted }} />
          <span className="text-xs min-w-[3ch] text-center" style={{ color: theme.textMuted }}>{scale[0]}%</span>
        </div>
      </div>

      {/* Device mockup container */}
      <div className="h-full w-full flex items-center justify-center p-4 md:p-8">
        <div style={{ transform: `scale(${scale[0] / 100})`, transformOrigin: 'center', transition: 'transform 0.2s ease-out' }}>
          <DeviceFrame device={device} mode={mode}>
          <div className="h-full flex flex-col relative">
            {/* Status bar - only for mobile devices */}
            {isMobile && (
              <StatusBar textColor={theme.textMuted} />
            )}

            {/* Header - Enhanced with chrome elements */}
            <div className={`border-b-2 backdrop-blur-sm flex-shrink-0 relative ${
              isDesktop ? 'px-12 py-6' : 'px-6 py-4'
            }`} style={{ 
              borderColor: theme.border,
              background: mode === 'light' 
                ? 'linear-gradient(to bottom, #ffffff, #fafafa, #f5f5f5)'
                : 'linear-gradient(to bottom, #0f172a, #0f172aF2, #0f172aE6)'
            }}>
              {/* Subtle tech grid overlay */}
                <div className="absolute inset-0 pointer-events-none" 
                     style={{ 
                       backgroundImage: `linear-gradient(90deg,transparent_0%,${theme.primaryMuted}_50%,transparent_100%)`,
                       backgroundSize: '40px 40px' 
                     }} />
                
                <div className="flex items-center justify-between mb-3 relative">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      {/* Chrome ring around logo */}
                      <div className="absolute -inset-1 rounded-full blur-sm" style={{ background: `linear-gradient(to bottom right, ${theme.primaryLight}, ${theme.primaryMuted})` }} />
                      <img src={logoMark} alt="Project Archive" className="w-10 h-10 object-contain relative" />
                    </div>
                    <div>
                      <h1 className="text-xl mb-0.5" style={{ color: theme.text }}>Project Archive</h1>
                      <p className="text-xs" style={{ color: theme.textMuted }}>by Studio Stills</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" className="border" style={{ color: theme.textMuted, borderColor: theme.border }}>
                      <Search className="w-5 h-5" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="border relative"
                      style={{ color: theme.textMuted, borderColor: theme.border }}
                      onClick={() => setActiveTab('notifications')}
                    >
                      <Bell className="w-5 h-5" />
                      <span className="absolute top-1 right-1 w-2 h-2 rounded-full ring-2 ring-slate-900" style={{ backgroundColor: theme.accent }} />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Content area */}
              <div className="flex-1 overflow-hidden">
                <AnimatePresence mode="wait">
                  {activeTab === 'feed' && (
                    <motion.div
                      key="feed"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.2 }}
                      className="h-full overflow-y-auto prototype-scroll"
                    >
                        {/* Filter tag */}
                        {feedFilter && (
                          <motion.div 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="px-6 pt-4"
                          >
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border theme-bg-card" style={{ borderColor: theme.border }}>
                              <span className="theme-text text-sm">Filtered by: {feedFilter}</span>
                              <button
                                onClick={() => {
                                  setFeedFilter(null);
                                  setActiveTab('profile');
                                }}
                                className="w-4 h-4 rounded-full flex items-center justify-center hover:theme-bg-primary-20 transition-colors theme-text-muted hover:theme-text"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          </motion.div>
                        )}

                        {/* New post button */}
                        <div className="px-6 py-4 border-b" style={{ borderColor: theme.border }}>
                          <Button
                            onClick={() => setNewPostOpen(true)}
                            className={`text-white shadow-lg ${isDesktop ? 'w-auto px-8' : 'w-full'}`}
                            style={{ 
                              background: `linear-gradient(to right, ${theme.primary}, ${theme.primaryDark})`,
                              boxShadow: `0 10px 25px ${theme.primaryMuted}`
                            }}
                          >
                            <Camera className="w-4 h-4 mr-2" />
                            Share a Memory
                          </Button>
                        </div>

                        {/* Feed posts */}
                        {posts.filter(post => !feedFilter || post.author === feedFilter).map((post, index) => {
                          const isNewPost = newPostId === post.id;
                          return (
                          <motion.div 
                            key={post.id} 
                            className="border-b relative"
                            style={isNewPost ? { 
                              background: `linear-gradient(to right, ${theme.primaryMuted}, transparent)`,
                              borderColor: theme.border
                            } : {
                              borderColor: theme.border
                            }}
                            initial={isNewPost ? { opacity: 0, y: -50, scale: 0.9 } : false}
                            animate={isNewPost ? { opacity: 1, y: 0, scale: 1 } : {}}
                            transition={{ 
                              type: "spring",
                              stiffness: 200,
                              damping: 20,
                              delay: 0.2 
                            }}
                          >
                            {/* New post badge */}
                            {isNewPost && (
                              <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.5 }}
                                className="absolute top-3 right-3 z-10"
                              >
                                <span 
                                  className="px-3 py-1 text-white text-xs rounded-full shadow-lg flex items-center gap-1.5"
                                  style={{ background: `linear-gradient(to right, ${theme.primary}, ${theme.primaryDark})` }}
                                >
                                  <motion.span
                                    animate={{ scale: [1, 1.2, 1] }}
                                    transition={{ repeat: 3, duration: 0.5 }}
                                  >
                                    ✨
                                  </motion.span>
                                  New
                                </span>
                              </motion.div>
                            )}

                            {/* Render non-photo posts (thoughts, recipes, articles) */}
                            {post.type !== 'photo' ? (
                              <FeedPostRenderer 
                                post={post as FeedPost}
                                isNewPost={isNewPost}
                                isDesktop={isDesktop}
                                onReact={(id) => handleLike(Number(id))}
                                onComment={() => {}}
                                members={familyMembers}
                              />
                            ) : (
                              /* Photo posts use the existing layout */
                              <>
                            {/* Desktop two-column layout */}
                            {isDesktop ? (
                              <div className="flex gap-0">
                                {/* Left column - Image (2/3) */}
                                <div className="w-2/3 flex-shrink-0">
                                  <ImageWithFallback
                                    src={post.type === 'photo' ? post.image : ''}
                                    alt={post.type === 'photo' ? post.caption : ''}
                                    className="w-full h-full object-cover"
                                  />
                                </div>

                                {/* Right column - Content (1/3) */}
                                <div className="flex-1 flex flex-col">
                                  {/* Post header */}
                                  <div className="px-6 py-3 flex items-center gap-3 border-b" style={{ borderColor: theme.border }}>
                                    <motion.div
                                      animate={isNewPost ? { scale: [1, 1.1, 1] } : {}}
                                      transition={{ delay: 0.6, duration: 0.4 }}
                                    >
                                      <Avatar className={`w-9 h-9 ring-2 ${isNewPost ? 'theme-avatar-ring-active' : 'theme-avatar-ring'}`}>
                                        <AvatarImage src={post.avatar} alt={post.author} className="object-cover" />
                                        <AvatarFallback className="theme-avatar-fallback">
                                          {post.author.split(' ').map(n => n[0]).join('')}
                                        </AvatarFallback>
                                      </Avatar>
                                    </motion.div>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-sm truncate" style={{ color: theme.text }}>{post.author}</p>
                                      <p className="text-xs" style={{ color: `${theme.textMuted}b3` }}>{post.time}</p>
                                    </div>
                                    <Button variant="ghost" size="icon" className="flex-shrink-0" style={{ color: `${theme.textMuted}b3` }}>
                                      <MoreHorizontal className="w-5 h-5" />
                                    </Button>
                                  </div>

                                  {/* Caption */}
                                  <div className="px-6 py-4 border-b" style={{ borderColor: theme.border }}>
                                    <p className="text-sm">
                                      <span className="mr-2" style={{ color: theme.text }}>{post.author}</span>
                                      <span style={{ color: theme.textMuted }}>{post.type === 'photo' ? post.caption : ''}</span>
                                    </p>
                                  </div>

                                  {/* Comments section */}
                                  <div className="flex-1 px-6 py-4 overflow-y-auto prototype-scroll space-y-3">
                                    {[
                                      { user: 'Christopher Brown', text: 'Love this! ❤️', avatar: familyMembers[10].avatar },
                                      { user: 'Amanda Brown', text: 'Best day ever!', avatar: familyMembers[11].avatar },
                                      { user: 'Matthew Wilson', text: 'Beautiful memories! 💚', avatar: familyMembers[15].avatar },
                                    ].map((comment, i) => (
                                      <div key={i} className="flex items-start gap-2">
                                        <Avatar className="w-7 h-7 flex-shrink-0">
                                          <AvatarImage src={comment.avatar} alt={comment.user} className="object-cover" />
                                          <AvatarFallback className="theme-avatar-fallback text-xs">
                                            {comment.user.split(' ').map(n => n[0]).join('')}
                                          </AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1 min-w-0">
                                          <p className="text-sm">
                                            <span className="mr-1.5" style={{ color: theme.text }}>{comment.user}</span>
                                            <span style={{ color: theme.textMuted }}>{comment.text}</span>
                                          </p>
                                        </div>
                                      </div>
                                    ))}
                                  </div>

                                  {/* Actions and comment input */}
                                  <div className="border-t" style={{ borderColor: theme.border }}>
                                    <div className="px-6 py-2.5 flex items-center gap-4">
                                      <button 
                                        onClick={() => handleLike(post.id)}
                                        className="flex items-center gap-2 transition-colors theme-text-muted hover:theme-text-accent"
                                      >
                                        <Heart 
                                          className={`w-5 h-5 ${post.liked ? 'fill-[#D4A574] text-[#D4A574]' : ''}`} 
                                        />
                                        <span className="text-sm">{post.likes}</span>
                                      </button>
                                      <button className="flex items-center gap-2 transition-colors theme-text-muted hover:theme-text-accent">
                                        <MessageCircle className="w-5 h-5" />
                                        <span className="text-sm">{post.comments}</span>
                                      </button>
                                      <button className="transition-colors theme-text-muted hover:theme-text-accent">
                                        <Share2 className="w-5 h-5" />
                                      </button>
                                    </div>
                                    <div className="px-6 pb-3 flex items-center gap-2">
                                      <Input
                                        placeholder="Add a comment..."
                                        className="flex-1"
                                        style={{ 
                                          backgroundColor: mode === 'light' ? '#f9fafb' : 'rgba(30, 41, 59, 0.5)',
                                          borderColor: theme.border,
                                          color: theme.text
                                        }}
                                      />
                                      <Button 
                                        size="sm" 
                                        className="text-white px-4"
                                        style={{ background: theme.primary }}
                                      >
                                        Post
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              /* Mobile/Tablet single-column layout */
                              <>
                                {/* Post header */}
                                <div className="px-6 py-3 flex items-center gap-3">
                                  <motion.div
                                    animate={isNewPost ? { scale: [1, 1.1, 1] } : {}}
                                    transition={{ delay: 0.6, duration: 0.4 }}
                                  >
                                    <Avatar className="w-9 h-9 ring-2" style={{ borderColor: isNewPost ? theme.primary : theme.border }}>
                                      <AvatarImage src={post.avatar} alt={post.author} className="object-cover" />
                                      <AvatarFallback style={{ background: `linear-gradient(to bottom right, ${theme.primary}, ${theme.primaryDark})` }} className="text-white">
                                        {post.author.split(' ').map(n => n[0]).join('')}
                                      </AvatarFallback>
                                    </Avatar>
                                  </motion.div>
                                  <div className="flex-1 min-w-0">
                                    <p className="theme-text text-sm truncate">{post.author}</p>
                                    <p className="theme-text-muted-70 text-xs">{post.time}</p>
                                  </div>
                                  <Button variant="ghost" size="icon" className="theme-text-muted-70 hover:theme-text flex-shrink-0" style={{ backgroundColor: 'transparent' }}
                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = mode === 'light' ? 'rgba(0,0,0,0.05)' : theme.primaryMuted}
                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                                    <MoreHorizontal className="w-5 h-5" />
                                  </Button>
                                </div>

                                {/* Post image */}
                                <div 
                                  className="relative w-full aspect-square cursor-pointer"
                                  onClick={() => setSelectedPost(post)}
                                >
                                  <ImageWithFallback
                                    src={post.type === 'photo' ? post.image : ''}
                                    alt={post.type === 'photo' ? post.caption : ''}
                                    className="w-full h-full object-cover"
                                  />
                                </div>

                                {/* Post actions */}
                                <div className="px-6 py-2.5 flex items-center gap-4">
                                  <button 
                                    onClick={() => handleLike(post.id)}
                                    className="flex items-center gap-2 transition-colors theme-text-muted hover:theme-text-accent"
                                  >
                                    <Heart 
                                      className="w-5 h-5" 
                                      style={post.liked ? { fill: theme.accent, color: theme.accent } : {}}
                                    />
                                    <span className="text-sm">{post.likes}</span>
                                  </button>
                                  <button 
                                    onClick={() => setSelectedPost(post)}
                                    className="flex items-center gap-2 transition-colors theme-text-muted hover:theme-text-accent"
                                  >
                                    <MessageCircle className="w-5 h-5" />
                                    <span className="text-sm">{post.comments}</span>
                                  </button>
                                  <button className="transition-colors theme-text-muted hover:theme-text-accent">
                                    <Share2 className="w-5 h-5" />
                                  </button>
                                </div>

                                {/* Caption */}
                                <div className="px-6 pb-3">
                                  <p className="text-sm">
                                    <span className="theme-text mr-2">{post.author}</span>
                                    <span className="theme-text-muted">{post.type === 'photo' ? post.caption : ''}</span>
                                  </p>
                                </div>
                              </>
                            )}
                            </>
                            )}
                          </motion.div>
                        );
                        })}
                    </motion.div>
                  )}

                  {activeTab === 'family' && (
                    <motion.div
                      key="family"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.2 }}
                      className="h-full overflow-y-auto prototype-scroll"
                    >
                      <div className="px-6 py-6">
                          <h2 className="theme-text text-lg mb-4">Family Members</h2>
                          {device === 'desktop' ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                              {familyMembers.map((member) => (
                                <motion.div
                                  key={member.id}
                                  whileHover={{ scale: 1.05, y: -4 }}
                                  whileTap={{ scale: 0.98 }}
                                  onClick={() => setSelectedMember(member)}
                                  className="flex flex-col items-center gap-3 p-5 rounded-xl border transition-all cursor-pointer group theme-bg-card hover:theme-bg-card-hover"
                                  style={{ borderColor: theme.border }}
                                >
                                  <div className="relative">
                                    <Avatar className="w-16 h-16 ring-2 transition-all" style={{ 
                                      ringColor: `${theme.primaryMuted}33` 
                                    }}>
                                      <AvatarImage 
                                        src={member.avatar} 
                                        alt={member.name}
                                        className="object-cover"
                                        style={member.id === 4 ? { objectPosition: 'center 100%' } : undefined}
                                      />
                                      <AvatarFallback style={{ background: `linear-gradient(to bottom right, ${theme.primary}, ${theme.primaryDark})` }} className="text-white">
                                        {member.name.split(' ').map(n => n[0]).join('')}
                                      </AvatarFallback>
                                    </Avatar>
                                    {member.status === 'online' && (
                                      <div className="absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 ring-1 theme-online-indicator" 
                                        style={{ 
                                          backgroundColor: theme.primary,
                                          borderColor: mode === 'light' ? '#ffffff' : '#0f172a'
                                        }} />
                                    )}
                                  </div>
                                  <div className="text-center flex-1 w-full">
                                    <p className="theme-text truncate">{member.name}</p>
                                    <p className="theme-text-muted-70 text-sm">{member.role}</p>
                                  </div>
                                  <div className="text-xs px-3 py-1 rounded-full" style={{
                                    backgroundColor: member.status === 'online' ? theme.primaryMuted : (mode === 'light' ? '#e5e7eb' : 'rgba(51, 65, 85, 0.5)'),
                                    color: member.status === 'online' ? theme.textMuted : (mode === 'light' ? '#6b7280' : '#94a3b8')
                                  }}>
                                    {member.status}
                                  </div>
                                </motion.div>
                              ))}
                            </div>
                          ) : (
                            <div className="space-y-3">
                              {familyMembers.map((member) => (
                                <motion.div
                                  key={member.id}
                                  whileHover={{ scale: 1.02 }}
                                  whileTap={{ scale: 0.98 }}
                                  onClick={() => setSelectedMember(member)}
                                  className="flex items-center gap-4 p-4 rounded-xl border transition-all cursor-pointer theme-bg-card hover:theme-bg-card-hover"
                                  style={{ borderColor: theme.border }}
                                >
                                  <div className="relative">
                                    <Avatar className="w-12 h-12 ring-2" style={{ 
                                      ringColor: `${theme.primaryMuted}33` 
                                    }}>
                                      <AvatarImage 
                                        src={member.avatar} 
                                        alt={member.name}
                                        className="object-cover"
                                        style={member.id === 4 ? { objectPosition: 'center 100%' } : undefined}
                                      />
                                      <AvatarFallback style={{ background: `linear-gradient(to bottom right, ${theme.primary}, ${theme.primaryDark})` }} className="text-white">
                                        {member.name.split(' ').map(n => n[0]).join('')}
                                      </AvatarFallback>
                                    </Avatar>
                                    {member.status === 'online' && (
                                      <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 ring-1 theme-online-indicator" 
                                        style={{ 
                                          backgroundColor: theme.primary,
                                          borderColor: mode === 'light' ? '#ffffff' : '#0f172a'
                                        }} />
                                    )}
                                  </div>
                                  <div className="flex-1">
                                    <p className="theme-text">{member.name}</p>
                                    <p className="theme-text-muted-70 text-sm">{member.role}</p>
                                  </div>
                                  <div className="text-xs px-2 py-1 rounded-full" style={{
                                    backgroundColor: member.status === 'online' ? theme.primaryMuted : (mode === 'light' ? '#e5e7eb' : 'rgba(51, 65, 85, 0.5)'),
                                    color: member.status === 'online' ? theme.textMuted : (mode === 'light' ? '#6b7280' : '#94a3b8')
                                  }}>
                                    {member.status}
                                  </div>
                                </motion.div>
                              ))}
                            </div>
                          )}
                        </div>
                    </motion.div>
                  )}

                  {activeTab === 'archive' && (
                    <motion.div
                      key="archive"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.2 }}
                      className="h-full overflow-y-auto prototype-scroll"
                    >
                      {archiveView === 'main' && (
                        <div className="px-6 py-6">
                          <h2 className="theme-text text-lg mb-2">Family Archive</h2>
                          <p className="theme-text-muted-70 text-sm mb-6">Access your family's shared memories and stay connected</p>
                          
                          {device === 'desktop' ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                              <motion.div
                                whileHover={{ scale: 1.05, y: -4 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setShowFamilyHistory(true)}
                                className="flex flex-col items-center gap-4 p-6 rounded-xl border transition-all cursor-pointer group theme-bg-card hover:theme-bg-card-hover"
                                style={{ borderColor: theme.border }}
                              >
                                <div 
                                  className="w-16 h-16 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform"
                                  style={{ background: `linear-gradient(to bottom right, ${theme.primaryLight}, ${theme.primary})` }}
                                >
                                  <Calendar className="w-8 h-8 text-white" />
                                </div>
                                <div className="text-center">
                                  <p className="theme-text">Family History</p>
                                  <p className="theme-text-muted-70 text-sm">Timeline of memories</p>
                                </div>
                              </motion.div>

                              <motion.div
                                whileHover={{ scale: 1.05, y: -4 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setArchiveView('calendar')}
                                className="flex flex-col items-center gap-4 p-6 rounded-xl border transition-all cursor-pointer group theme-bg-card hover:theme-bg-card-hover"
                                style={{ borderColor: theme.border }}
                              >
                                <div 
                                  className="w-16 h-16 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform"
                                  style={{ background: `linear-gradient(to bottom right, ${theme.primaryLight}, ${theme.primary})` }}
                                >
                                  <Calendar className="w-8 h-8 text-white" />
                                </div>
                                <div className="text-center">
                                  <p className="theme-text">Family Calendar</p>
                                  <p className="theme-text-muted-70 text-sm">Shared events & milestones</p>
                                </div>
                              </motion.div>

                              <motion.div
                                whileHover={{ scale: 1.05, y: -4 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setArchiveView('albums')}
                                className="flex flex-col items-center gap-4 p-6 rounded-xl border transition-all cursor-pointer group theme-bg-card hover:theme-bg-card-hover"
                                style={{ borderColor: theme.border }}
                              >
                                <div 
                                  className="w-16 h-16 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform"
                                  style={{ background: `linear-gradient(to bottom right, ${theme.primaryLight}, ${theme.primary})` }}
                                >
                                  <Image className="w-8 h-8 text-white" />
                                </div>
                                <div className="text-center">
                                  <p className="theme-text">Family Albums</p>
                                  <p className="theme-text-muted-70 text-sm">Curated photo collections</p>
                                </div>
                              </motion.div>

                              <motion.div
                                whileHover={{ scale: 1.05, y: -4 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setArchiveView('map')}
                                className="flex flex-col items-center gap-4 p-6 rounded-xl border transition-all cursor-pointer group theme-bg-card hover:theme-bg-card-hover"
                                style={{ borderColor: theme.border }}
                              >
                                <div className="w-16 h-16 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform"
                                  style={{ background: `linear-gradient(to bottom right, ${theme.primaryLight}, ${theme.primary})` }}>
                                  <MapPin className="w-8 h-8 text-white" />
                                </div>
                                <div className="text-center">
                                  <p className="theme-text">Location Sharing</p>
                                  <p className="theme-text-muted-70 text-sm">See where family is</p>
                                </div>
                              </motion.div>

                              <motion.div
                                whileHover={{ scale: 1.05, y: -4 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setShowFamilyTree(true)}
                                className="flex flex-col items-center gap-4 p-6 rounded-xl border transition-all cursor-pointer group theme-bg-card hover:theme-bg-card-hover"
                                style={{ borderColor: theme.border }}
                              >
                                <div 
                                  className="w-16 h-16 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform"
                                  style={{ background: `linear-gradient(to bottom right, ${theme.primaryLight}, ${theme.primary})` }}
                                >
                                  <Users className="w-8 h-8 text-white" />
                                </div>
                                <div className="text-center">
                                  <p className="theme-text">Family Tree</p>
                                  <p className="theme-text-muted-70 text-sm">Explore your heritage</p>
                                </div>
                              </motion.div>
                            </div>
                          ) : (
                            <div className="space-y-3">
                              <motion.div
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setShowFamilyHistory(true)}
                                className="flex items-center gap-4 p-5 rounded-xl border transition-all cursor-pointer group theme-bg-card hover:theme-bg-card-hover"
                                style={{ borderColor: theme.border }}
                              >
                                <div 
                                  className="w-12 h-12 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform"
                                  style={{ background: `linear-gradient(to bottom right, ${theme.primaryLight}, ${theme.primary})` }}
                                >
                                  <Calendar className="w-6 h-6 text-white" />
                                </div>
                                <div className="flex-1">
                                  <p className="theme-text">Family History</p>
                                  <p className="theme-text-muted-70 text-sm">Timeline of memories</p>
                                </div>
                                <ChevronRight className="w-5 h-5 theme-text-muted-70 group-hover:theme-text-muted transition-colors" />
                              </motion.div>

                              <motion.div
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setArchiveView('calendar')}
                                className="flex items-center gap-4 p-5 rounded-xl border transition-all cursor-pointer group theme-bg-card hover:theme-bg-card-hover"
                                style={{ borderColor: theme.border }}
                              >
                                <div 
                                  className="w-12 h-12 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform"
                                  style={{ background: `linear-gradient(to bottom right, ${theme.primaryLight}, ${theme.primary})` }}
                                >
                                  <Calendar className="w-6 h-6 text-white" />
                                </div>
                                <div className="flex-1">
                                  <p className="theme-text">Family Calendar</p>
                                  <p className="theme-text-muted-70 text-sm">Shared events & milestones</p>
                                </div>
                                <ChevronRight className="w-5 h-5 theme-text-muted-70 group-hover:theme-text-muted transition-colors" />
                              </motion.div>

                              <motion.div
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setArchiveView('albums')}
                                className="flex items-center gap-4 p-5 rounded-xl border transition-all cursor-pointer group theme-bg-card hover:theme-bg-card-hover"
                                style={{ borderColor: theme.border }}
                              >
                                <div 
                                  className="w-12 h-12 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform"
                                  style={{ background: `linear-gradient(to bottom right, ${theme.primaryLight}, ${theme.primary})` }}
                                >
                                  <Image className="w-6 h-6 text-white" />
                                </div>
                                <div className="flex-1">
                                  <p className="theme-text">Family Albums</p>
                                  <p className="theme-text-muted-70 text-sm">Curated photo collections</p>
                                </div>
                                <ChevronRight className="w-5 h-5 theme-text-muted-70 group-hover:theme-text-muted transition-colors" />
                              </motion.div>

                              <motion.div
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setArchiveView('map')}
                                className="flex items-center gap-4 p-5 rounded-xl border transition-all cursor-pointer group theme-bg-card hover:theme-bg-card-hover"
                                style={{ borderColor: theme.border }}
                              >
                                <div className="w-12 h-12 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform"
                                  style={{ background: `linear-gradient(to bottom right, ${theme.primaryLight}, ${theme.primary})` }}>
                                  <MapPin className="w-6 h-6 text-white" />
                                </div>
                                <div className="flex-1">
                                  <p className="theme-text">Location Sharing</p>
                                  <p className="theme-text-muted-70 text-sm">See where family is</p>
                                </div>
                                <ChevronRight className="w-5 h-5 theme-text-muted-70 group-hover:theme-text-muted transition-colors" />
                              </motion.div>

                              <motion.div
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setShowFamilyTree(true)}
                                className="flex items-center gap-4 p-5 rounded-xl border transition-all cursor-pointer group theme-bg-card hover:theme-bg-card-hover"
                                style={{ borderColor: theme.border }}
                              >
                                <div 
                                  className="w-12 h-12 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform"
                                  style={{ background: `linear-gradient(to bottom right, ${theme.primaryLight}, ${theme.primary})` }}
                                >
                                  <Users className="w-6 h-6 text-white" />
                                </div>
                                <div className="flex-1">
                                  <p className="theme-text">Family Tree</p>
                                  <p className="theme-text-muted-70 text-sm">Explore your heritage</p>
                                </div>
                                <ChevronRight className="w-5 h-5 theme-text-muted-70 group-hover:theme-text-muted transition-colors" />
                              </motion.div>
                            </div>
                          )}
                        </div>
                      )}

                      {archiveView === 'calendar' && (
                        <div className="px-6 py-6">
                          <div className="flex items-center gap-3 mb-6">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setArchiveView('main')}
                              className="theme-text-muted hover:theme-bg-primary-20"
                            >
                              <ArrowLeft className="w-5 h-5" />
                            </Button>
                            <h2 className="theme-text text-lg">Family Calendar</h2>
                          </div>
                          
                          <CalendarComponent
                            mode="single"
                            selected={date}
                            onSelect={setDate}
                            className="rounded-xl border theme-bg-card p-3"
                            style={{ borderColor: theme.border }}
                          />

                          <div className="mt-6 space-y-3">
                            <h3 className="theme-text text-sm mb-3">Upcoming Events</h3>
                            {[
                              { title: 'McKenna\'s Birthday', date: 'Nov 5, 2025', time: 'All Day', colorType: 'accent' },
                              { title: 'Paul & Betty Anniversary', date: 'Nov 12, 2025', time: 'All Day', colorType: 'primary' },
                              { title: 'Family Dinner', date: 'Nov 15, 2025', time: '6:30 PM', colorType: 'primary' },
                              { title: 'Ted\'s Birthday', date: 'Nov 20, 2025', time: 'All Day', colorType: 'accent' },
                            ].map((event, i) => (
                              <div key={i} className="flex gap-3 p-3 theme-bg-card rounded-lg border" style={{ borderColor: theme.border }}>
                                <div className="w-1 rounded-full" style={{ backgroundColor: event.colorType === 'accent' ? theme.accent : theme.primary }} />
                                <div className="flex-1">
                                  <p className="theme-text text-sm">{event.title}</p>
                                  <p className="theme-text-muted-70 text-xs">{event.date} · {event.time}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {archiveView === 'albums' && (
                        <div className="px-6 py-6">
                          <div className="flex items-center gap-3 mb-6">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setArchiveView('main')}
                              className="theme-text-muted hover:theme-bg-primary-20"
                            >
                              <ArrowLeft className="w-5 h-5" />
                            </Button>
                            <h2 className="theme-text text-lg">Family Albums</h2>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            {[
                              { title: 'Lake Cabin 2025', count: 47, cover: 'https://images.unsplash.com/photo-1644458728926-9b295a06a5c0?w=400' },
                              { title: 'Summer Adventures', count: 89, cover: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=400' },
                              { title: 'Holiday Memories', count: 62, cover: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400' },
                              { title: 'Family Gatherings', count: 124, cover: 'https://images.unsplash.com/photo-1606922299863-63688a231a7d?w=400' },
                            ].map((album, i) => (
                              <motion.div
                                key={i}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="aspect-square rounded-xl overflow-hidden relative cursor-pointer group"
                              >
                                <ImageWithFallback
                                  src={album.cover}
                                  alt={album.title}
                                  className="w-full h-full object-cover"
                                />
                                <div 
                                  className="absolute inset-0 bg-gradient-to-t opacity-70 group-hover:opacity-90 transition-opacity" 
                                  style={{
                                    backgroundImage: mode === 'light'
                                      ? 'linear-gradient(to top, rgba(0, 0, 0, 0.9), rgba(0, 0, 0, 0.4), transparent)'
                                      : `linear-gradient(to top, ${theme.background}, ${theme.background}80, transparent)`
                                  }}
                                />
                                <div className="absolute bottom-0 left-0 right-0 p-3">
                                  <p className="theme-text text-sm">{album.title}</p>
                                  <p className="theme-text-muted text-xs">{album.count} photos</p>
                                </div>
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      )}

                      {archiveView === 'map' && (
                        <div className="px-6 py-6">
                          <div className="flex items-center gap-3 mb-6">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setArchiveView('main')}
                              className="theme-text-muted hover:theme-bg-primary-20"
                            >
                              <ArrowLeft className="w-5 h-5" />
                            </Button>
                            <h2 className="theme-text text-lg">Family Locations</h2>
                          </div>

                          {/* Interactive map with detailed visualization */}
                          <div className="relative w-full h-[400px] theme-bg-input rounded-xl overflow-hidden mb-6 border shadow-xl" style={{ borderColor: theme.border }}>
                            {/* Actual map background using OpenStreetMap */}
                            <iframe
                              src="https://www.openstreetmap.org/export/embed.html?bbox=-77.5100%2C37.5200%2C-77.4200%2C37.5800&layer=mapnik&marker=37.5500,-77.4650"
                              className="absolute inset-0 w-full h-full pointer-events-none"
                              style={{ 
                                filter: mode === 'light' ? 'grayscale(0.3) contrast(0.9)' : 'grayscale(0.5) brightness(0.6) contrast(0.8)',
                                border: 'none'
                              }}
                            />
                            
                            {/* Subtle overlay to blend with theme */}
                            <div className="absolute inset-0 pointer-events-none" style={{
                              background: mode === 'light' 
                                ? 'linear-gradient(to bottom, rgba(255,255,255,0.1), rgba(255,255,255,0.05))'
                                : 'linear-gradient(to bottom, rgba(26, 51, 41, 0.3), rgba(13, 33, 26, 0.2))'
                            }} />

                            {/* Interactive location markers for online family members */}
                            {familyMembers.filter(m => m.status === 'online').slice(0, 5).map((member, idx) => {
                              const positions = [
                                { top: '25%', left: '30%' },
                                { top: '42%', left: '58%' },
                                { top: '58%', left: '23%' },
                                { top: '32%', left: '72%' },
                                { top: '68%', left: '62%' },
                              ];
                              const pos = positions[idx] || positions[0];
                              
                              return (
                                <motion.div
                                  key={member.id}
                                  className="absolute cursor-pointer group z-10"
                                  style={{ top: pos.top, left: pos.left }}
                                  whileHover={{ scale: 1.15, zIndex: 20 }}
                                  initial={{ scale: 0, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  transition={{ delay: idx * 0.15, type: "spring", stiffness: 300 }}
                                >
                                  {/* Outer pulsing ring */}
                                  <motion.div 
                                    className="absolute inset-0 -m-6 rounded-full" 
                                    style={{ backgroundColor: theme.primary }}
                                    animate={{ 
                                      scale: [1, 1.4, 1],
                                      opacity: [0.4, 0, 0.4]
                                    }}
                                    transition={{ 
                                      duration: 2.5,
                                      repeat: Infinity,
                                      ease: "easeInOut"
                                    }}
                                  />
                                  
                                  {/* Inner glow ring */}
                                  <div 
                                    className="absolute -inset-2 rounded-full opacity-30 blur-md" 
                                    style={{ backgroundColor: theme.primary }}
                                  />
                                  
                                  {/* Avatar marker with enhanced styling */}
                                  <Avatar className="w-14 h-14 ring-[3px] shadow-2xl relative" style={{ 
                                    ringColor: mode === 'light' ? 'white' : 'rgba(255,255,255,0.3)',
                                    boxShadow: `0 4px 20px rgba(0,0,0,0.3), 0 0 0 2px ${theme.primary}40`
                                  }}>
                                    <AvatarImage src={member.avatar} alt={member.name} className="object-cover" />
                                    <AvatarFallback style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.primaryDark})` }} className="text-white text-xs font-medium">
                                      {member.name.split(' ').map(n => n[0]).join('')}
                                    </AvatarFallback>
                                  </Avatar>
                                  
                                  {/* Location pin indicator - enhanced */}
                                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[7px] border-r-[7px] border-t-[10px] border-transparent drop-shadow-lg" 
                                    style={{ borderTopColor: theme.primary }} 
                                  />
                                  
                                  {/* Hover tooltip - improved design */}
                                  <div className="absolute top-full left-1/2 -translate-x-1/2 mt-4 px-4 py-3 rounded-xl shadow-2xl whitespace-nowrap pointer-events-none z-30 theme-bg-card border-2 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                                    style={{ borderColor: theme.primary }}
                                  >
                                    <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-r-[6px] border-b-[8px] border-transparent" 
                                      style={{ borderBottomColor: theme.primary }}
                                    />
                                    <p className="theme-text text-sm font-semibold">{member.name}</p>
                                    <p className="theme-text-muted-70 text-xs flex items-center gap-1.5 mt-1">
                                      <MapPin className="w-3 h-3" style={{ color: theme.primary }} />
                                      {member.location}
                                    </p>
                                    <div className="flex items-center gap-1.5 mt-1.5">
                                      <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: theme.accent }} />
                                      <p className="theme-text-muted-70 text-xs">Active now</p>
                                    </div>
                                  </div>
                                </motion.div>
                              );
                            })}
                            
                            {/* Map controls overlay - enhanced */}
                            <div className="absolute top-4 right-4 flex flex-col gap-2">
                              <Button
                                size="icon"
                                variant="secondary"
                                className="w-9 h-9 theme-bg-card border shadow-lg backdrop-blur-sm hover:scale-110 transition-transform"
                                style={{ borderColor: theme.border }}
                              >
                                <ZoomIn className="w-4 h-4 theme-text" />
                              </Button>
                              <Button
                                size="icon"
                                variant="secondary"
                                className="w-9 h-9 theme-bg-card border shadow-lg backdrop-blur-sm hover:scale-110 transition-transform"
                                style={{ borderColor: theme.border }}
                              >
                                <ZoomOut className="w-4 h-4 theme-text" />
                              </Button>
                            </div>
                            
                            {/* Legend - enhanced design */}
                            <div className="absolute bottom-4 left-4 theme-bg-card border rounded-xl p-4 shadow-2xl backdrop-blur-md" 
                              style={{ 
                                borderColor: theme.border,
                                maxWidth: '200px'
                              }}
                            >
                              <p className="theme-text text-xs font-semibold mb-3 flex items-center gap-2">
                                <MapPin className="w-3.5 h-3.5" style={{ color: theme.primary }} />
                                Richmond Area
                              </p>
                              <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <div className="w-2.5 h-2.5 rounded-full animate-pulse" style={{ backgroundColor: theme.accent }} />
                                  <span className="theme-text-muted-70 text-xs">{familyMembers.filter(m => m.status === 'online').length} members active</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: theme.primary, opacity: 0.3 }} />
                                  <span className="theme-text-muted-70 text-xs">Parks</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-3">
                            <h3 className="theme-text text-sm mb-3">Sharing Location</h3>
                            {familyMembers.filter(m => m.status === 'online').map((member) => (
                              <motion.div
                                key={member.id}
                                whileHover={{ x: 4 }}
                                className="flex items-center gap-3 p-3 theme-bg-card rounded-lg border cursor-pointer hover:theme-bg-card-hover transition-all"
                                style={{ borderColor: theme.border }}
                              >
                                <Avatar className="w-10 h-10">
                                  <AvatarImage src={member.avatar} alt={member.name} className="object-cover" />
                                  <AvatarFallback style={{ background: `linear-gradient(to bottom right, ${theme.primary}, ${theme.primaryDark})` }} className="text-white text-xs">
                                    {member.name.split(' ').map(n => n[0]).join('')}
                                  </AvatarFallback>
                                </Avatar>
                                <div className="flex-1">
                                  <p className="theme-text text-sm">{member.name}</p>
                                  <p className="theme-text-muted-70 text-xs flex items-center gap-1">
                                    <MapPin className="w-3 h-3" />
                                    {member.location}
                                  </p>
                                </div>
                                <div className="flex flex-col items-end gap-1">
                                  <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: theme.primary }} />
                                  <span className="theme-text-muted-70 text-xs">Active now</span>
                                </div>
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}

                  {activeTab === 'profile' && (
                    <motion.div
                      key="profile"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.2 }}
                      className="h-full overflow-y-auto prototype-scroll"
                    >
                        {/* Profile header - Dynamic theme banner */}
                        <div className="relative h-32" style={{ 
                          background: `linear-gradient(to bottom right, ${theme.primary}, ${theme.primaryDark})`
                        }}>
                          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1606922299863-63688a231a7d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsYWtlJTIwc3Vuc2V0JTIwZG9ja3xlbnwxfHx8fDE3NjA3NzAwNzJ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral')] bg-cover bg-center opacity-30" />
                          {/* Chrome accent line */}
                          <div className="absolute bottom-0 left-0 right-0 h-px" style={{ 
                            background: `linear-gradient(to right, transparent, ${theme.primaryLight}, transparent)` 
                          }} />
                        </div>

                        <div className="px-6 pb-6">
                          <div className="flex items-end justify-between -mt-10 mb-6">
                            <Avatar className="w-20 h-20 ring-4 shadow-lg" style={{ ringColor: mode === 'light' ? theme.backgroundSecondary : theme.background }}>
                              <AvatarImage 
                                src={profileUser?.avatar} 
                                alt={profileUser?.name}
                                className="object-cover"
                              />
                              <AvatarFallback style={{ background: `linear-gradient(to bottom right, ${theme.primary}, ${theme.primaryDark})` }} className="text-white text-2xl">
                                {profileUser?.name.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <Button 
                              className="border"
                              style={{ 
                                backgroundColor: theme.primaryMuted, 
                                color: theme.text,
                                borderColor: theme.border 
                              }}
                            >
                              <Settings className="w-4 h-4 mr-2" />
                              Edit Profile
                            </Button>
                          </div>

                          <div className="mb-6">
                            <h2 className="theme-text text-xl mb-1">{profileUser?.name}</h2>
                            <p className="theme-text-muted mb-3">@{profileUser?.name.toLowerCase().replace(' ', '.')}</p>
                            <p className="theme-text text-sm mb-3" style={{ opacity: 0.85 }}>
                              {profileUser?.id === 2 ? 'Grandmother, photographer, and keeper of family memories 📸✨' : 'Family member sharing precious moments together 💙'}
                            </p>
                            <div className="flex items-center gap-1 theme-text-muted text-sm">
                              <MapPin className="w-4 h-4" />
                              <span>{profileUser?.location || 'Richmond, VA'}</span>
                            </div>
                          </div>

                          <div className="flex gap-6 mb-6 pb-6 border-b" style={{ borderColor: theme.border }}>
                            <div className="text-center">
                              <p className="theme-text">{posts.filter(p => p.author === profileUser?.name).length}</p>
                              <p className="theme-text-muted text-xs" style={{ opacity: 0.7 }}>Posts</p>
                            </div>
                            <div className="text-center">
                              <p className="theme-text">8</p>
                              <p className="theme-text-muted text-xs" style={{ opacity: 0.7 }}>Family</p>
                            </div>
                            <div className="text-center">
                              <p className="theme-text">2.4k</p>
                              <p className="theme-text-muted text-xs" style={{ opacity: 0.7 }}>Memories</p>
                            </div>
                          </div>

                          <Button 
                            variant="outline" 
                            className="w-full gap-2 mb-6"
                            onClick={() => setShowFamilyHistory(true)}
                            style={{ 
                              borderColor: theme.border,
                              color: theme.text,
                              backgroundColor: `${theme.primary}10`
                            }}
                          >
                            <Clock className="w-4 h-4" />
                            View Family History
                          </Button>

                          <div>
                            {/* Content filter tabs */}
                            <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-2">
                              {(['all', 'photo', 'audio', 'recipe', 'article', 'thought'] as const).map((filter) => (
                                <button
                                  key={filter}
                                  onClick={() => setProfileContentFilter(filter)}
                                  className="px-3 py-1.5 rounded-full text-xs whitespace-nowrap transition-all"
                                  style={
                                    profileContentFilter === filter
                                      ? {
                                          backgroundColor: theme.primary,
                                          color: '#ffffff',
                                        }
                                      : {
                                          backgroundColor: `${theme.primary}20`,
                                          color: theme.textMuted,
                                        }
                                  }
                                >
                                  {filter === 'all' && <Grid3x3 className="w-3 h-3 inline mr-1" />}
                                  {filter === 'photo' && <Image className="w-3 h-3 inline mr-1" />}
                                  {filter === 'audio' && <Mic className="w-3 h-3 inline mr-1" />}
                                  {filter === 'recipe' && <ChefHat className="w-3 h-3 inline mr-1" />}
                                  {filter === 'article' && <FileText className="w-3 h-3 inline mr-1" />}
                                  {filter === 'thought' && <MessageCircle className="w-3 h-3 inline mr-1" />}
                                  {filter.charAt(0).toUpperCase() + filter.slice(1)}
                                  {filter !== 'all' && (
                                    <span className="ml-1 opacity-60">
                                      ({posts.filter(p => p.author === profileUser?.name && (filter === 'all' || p.type === filter)).length})
                                    </span>
                                  )}
                                </button>
                              ))}
                            </div>

                            <div className="flex items-center justify-between mb-4">
                              <h3 className="theme-text">Recent Posts</h3>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setViewAllModalOpen(true)}
                                style={{ color: theme.primary }}
                              >
                                View All →
                              </Button>
                            </div>
                            <div className="grid grid-cols-3 gap-1">
                              {posts
                                .filter(p => p.author === profileUser?.name && (profileContentFilter === 'all' || p.type === profileContentFilter))
                                .filter(p => p.type === 'photo' || p.type === 'audio') // Show photos and audio in grid
                                .slice(0, 6)
                                .map((post, index) => (
                                <div key={post.id} className="aspect-square rounded-lg overflow-hidden relative">
                                  {post.type === 'photo' ? (
                                    <ImageWithFallback
                                      src={post.image}
                                      alt={post.caption}
                                      className="w-full h-full object-cover hover:scale-110 transition-transform cursor-pointer"
                                      onClick={() => {
                                        setFeedFilter(profileUser?.name || null);
                                        setActiveTab('feed');
                                      }}
                                      style={
                                        // Add subtle vintage filter to some older archive photos
                                        index >= 3 ? { 
                                          filter: 'sepia(0.15) contrast(1.05) brightness(0.98)',
                                        } : undefined
                                      }
                                    />
                                  ) : post.type === 'audio' ? (
                                    <div className="w-full h-full p-2">
                                        <AudioGridItem 
                                            post={post} 
                                            onClick={() => {
                                                setFeedFilter(profileUser?.name || null);
                                                setActiveTab('feed');
                                            }}
                                            isTimeline={false} 
                                        />
                                    </div>
                                  ) : null}
                                </div>
                              ))}
                            </div>

                            {/* Show non-photo posts in list view */}
                            {(profileContentFilter === 'thought' || profileContentFilter === 'recipe' || profileContentFilter === 'article') && (
                              <div className="mt-4 space-y-3">
                                {posts
                                  .filter(p => p.author === profileUser?.name && p.type === profileContentFilter)
                                  .slice(0, 3)
                                  .map((post) => (
                                    <div 
                                      key={post.id} 
                                      className="p-4 rounded-lg border cursor-pointer theme-bg-card hover:theme-bg-card-hover transition-all"
                                      style={{ borderColor: theme.border }}
                                      onClick={() => setViewAllModalOpen(true)}
                                    >
                                      {post.type === 'thought' && (
                                        <p className="theme-text text-sm line-clamp-2">{post.text}</p>
                                      )}
                                      {post.type === 'recipe' && (
                                        <>
                                          <div className="flex items-center gap-2 mb-2">
                                            <ChefHat className="w-4 h-4" style={{ color: theme.primary }} />
                                            <span className="theme-text text-sm">{post.title}</span>
                                          </div>
                                          <p className="theme-text-muted text-xs line-clamp-2">{post.description}</p>
                                        </>
                                      )}
                                      {post.type === 'article' && (
                                        <>
                                          <div className="flex items-center gap-2 mb-2">
                                            <FileText className="w-4 h-4" style={{ color: theme.primary }} />
                                            <span className="theme-text text-sm">{post.title}</span>
                                          </div>
                                          <p className="theme-text-muted text-xs line-clamp-2">{post.body}</p>
                                        </>
                                      )}
                                      <p className="theme-text-muted text-xs mt-2">{post.time}</p>
                                    </div>
                                  ))}
                              </div>
                            )}
                          </div>
                        </div>
                    </motion.div>
                  )}

                  {activeTab === 'notifications' && (
                    <motion.div
                      key="notifications"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.2 }}
                      className="h-full overflow-y-auto prototype-scroll"
                    >
                      <div className="px-6 py-6">
                          <h2 className="theme-text text-lg mb-4">Notifications</h2>
                          <div className="space-y-3">
                            {[
                              { user: 'Clarence Hall', action: 'liked your post', time: '2m ago', avatar: familyMembers[1].avatar },
                              { user: 'Richard Johnson', action: 'commented on your post', time: '1h ago', avatar: familyMembers[2].avatar },
                              { user: 'Patricia Johnson', action: 'shared your memory', time: '3h ago', avatar: familyMembers[3].avatar },
                              { user: 'Michael Smith', action: 'mentioned you in a comment', time: '5h ago', avatar: familyMembers[4].avatar },
                              { user: 'Jennifer Smith', action: 'started following you', time: '1d ago', avatar: familyMembers[5].avatar },
                            ].map((notif, index) => (
                              <div key={index} className="flex items-center gap-3 p-3 theme-bg-card rounded-xl border hover:theme-bg-card-hover transition-all cursor-pointer" style={{ borderColor: theme.border }}>
                                <Avatar className="w-10 h-10 ring-2 flex-shrink-0" style={{ borderColor: theme.border }}>
                                  <AvatarImage src={notif.avatar} alt={notif.user} className="object-cover" />
                                  <AvatarFallback style={{ background: `linear-gradient(to bottom right, ${theme.primary}, ${theme.primaryDark})` }} className="text-white">
                                    {notif.user.split(' ').map(n => n[0]).join('')}
                                  </AvatarFallback>
                                </Avatar>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm">
                                    <span className="theme-text">{notif.user}</span>
                                    <span className="theme-text-muted-70 ml-1">{notif.action}</span>
                                  </p>
                                  <p className="theme-text-muted-70 text-xs">{notif.time}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Family Tree View - Inside phone screen */}
              <AnimatePresence>
                {showFamilyTree && (
                  <FamilyTreeView onClose={() => setShowFamilyTree(false)} />
                )}
              </AnimatePresence>

              {/* Group chat simulation - Inside phone screen */}
              <AnimatePresence>
                {showGroupChat && (
                  <GroupChatSimulation
                    onClose={() => setShowGroupChat(false)}
                    members={[
                      { name: 'Sarah Williams', avatar: familyMembers[6].avatar },
                      { name: 'Christopher Brown', avatar: familyMembers[10].avatar },
                      { name: 'Michael Smith', avatar: familyMembers[4].avatar },
                      { name: 'Andrew Smith', avatar: familyMembers[14].avatar },
                      { name: 'Matthew Wilson', avatar: familyMembers[15].avatar },
                      { name: 'Richard Johnson', avatar: familyMembers[2].avatar },
                    ]}
                    groupName="Family Dinner Plans"
                  />
                )}
              </AnimatePresence>

              {/* Family History Timeline - Inside phone screen */}
              <AnimatePresence>
                {showFamilyHistory && (
                  <FamilyHistoryTimeline 
                    onClose={() => setShowFamilyHistory(false)} 
                    device={device}
                  />
                )}
              </AnimatePresence>

              {/* Share a Memory Modal - Inside phone screen */}
              <ShareMemoryModal
                isOpen={newPostOpen}
                onClose={() => setNewPostOpen(false)}
                uploadPhase={uploadPhase}
                uploadProgress={uploadProgress}
                currentPhoto={uploadDemoPhotos[currentUploadIndex]}
                typedCaption={typedCaption}
              />

              {/* Bottom navigation - Enhanced chrome design */}
              {!showFamilyTree && !showGroupChat && !showFamilyHistory && (
                <div className="border-t-2 backdrop-blur-sm px-6 py-3 flex-shrink-0 relative" style={{ 
                  borderColor: theme.border,
                  background: mode === 'light'
                    ? 'linear-gradient(to top, #ffffff, #fafafa, #f5f5f5)'
                    : 'linear-gradient(to top, #020617, #0f172a, #0f172aE6)'
                }}>
                  {/* Chrome accent line */}
                  <div className="absolute top-0 left-0 right-0 h-px" style={{ background: `linear-gradient(to right, transparent, ${theme.primaryLight}, transparent)`, opacity: 0.6 }} />
                  
                  <div className="flex items-center justify-around">
                  <button
                    onClick={() => setActiveTab('feed')}
                    className="flex flex-col items-center gap-1 transition-all relative"
                    style={{ color: activeTab === 'feed' ? theme.primaryLight : 'rgb(100 116 139)' }}
                  >
                    {activeTab === 'feed' && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-12 h-0.5 rounded-full" style={{ background: `linear-gradient(to right, transparent, ${theme.primaryLight}, transparent)` }} />
                    )}
                    <Home className="w-6 h-6" style={activeTab === 'feed' ? { filter: `drop-shadow(0 0 8px ${theme.ring})` } : {}} />
                    <span className="text-xs">Feed</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('family')}
                    className="flex flex-col items-center gap-1 transition-all relative"
                    style={{ color: activeTab === 'family' ? theme.primaryLight : 'rgb(100 116 139)' }}
                  >
                    {activeTab === 'family' && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-12 h-0.5 rounded-full" style={{ background: `linear-gradient(to right, transparent, ${theme.primaryLight}, transparent)` }} />
                    )}
                    <Users className="w-6 h-6" style={activeTab === 'family' ? { filter: `drop-shadow(0 0 8px ${theme.ring})` } : {}} />
                    <span className="text-xs">Family</span>
                  </button>
                  <button
                    onClick={() => { setActiveTab('archive'); setArchiveView('main'); }}
                    className="flex flex-col items-center gap-1 transition-all relative"
                    style={{ color: activeTab === 'archive' ? theme.primaryLight : 'rgb(100 116 139)' }}
                  >
                    {activeTab === 'archive' && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-12 h-0.5 rounded-full" style={{ background: `linear-gradient(to right, transparent, ${theme.primaryLight}, transparent)` }} />
                    )}
                    <Archive className="w-6 h-6" style={activeTab === 'archive' ? { filter: `drop-shadow(0 0 8px ${theme.ring})` } : {}} />
                    <span className="text-xs">Archive</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('profile')}
                    className="flex flex-col items-center gap-1 transition-all relative"
                    style={{ color: activeTab === 'profile' ? theme.primaryLight : 'rgb(100 116 139)' }}
                  >
                    {activeTab === 'profile' && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-12 h-0.5 rounded-full" style={{ background: `linear-gradient(to right, transparent, ${theme.primaryLight}, transparent)` }} />
                    )}
                    <User className="w-6 h-6" style={activeTab === 'profile' ? { filter: `drop-shadow(0 0 8px ${theme.ring})` } : {}} />
                    <span className="text-xs">Profile</span>
                  </button>
                </div>
              </div>
              )}
            </div>
          </DeviceFrame>
        </div>
      </div>

      {/* View All Posts Modal */}
      <Dialog open={viewAllModalOpen} onOpenChange={setViewAllModalOpen}>
        <DialogContent 
          className="max-w-[90vw] sm:max-w-2xl max-h-[85vh] overflow-y-auto" 
          style={{ 
            backgroundColor: mode === 'light' ? '#ffffff' : '#0f172a',
            borderColor: theme.border,
            color: theme.text,
            margin: '1rem'
          }}
        >
          <DialogHeader>
            <DialogTitle className="theme-text">{profileUser?.name}'s Archive</DialogTitle>
            <DialogDescription className="theme-text-muted">
              All posts and contributions
            </DialogDescription>
          </DialogHeader>

          {/* Content filter tabs */}
          <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-2">
            {(['all', 'photo', 'recipe', 'article', 'thought', 'audio'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setProfileContentFilter(filter)}
                className="px-3 py-1.5 rounded-full text-xs whitespace-nowrap transition-all"
                style={
                  profileContentFilter === filter
                    ? {
                        backgroundColor: theme.primary,
                        color: '#ffffff',
                      }
                    : {
                        backgroundColor: `${theme.primary}20`,
                        color: theme.textMuted,
                      }
                }
              >
                {filter === 'all' && <Grid3x3 className="w-3 h-3 inline mr-1" />}
                {filter === 'photo' && <Image className="w-3 h-3 inline mr-1" />}
                {filter === 'recipe' && <ChefHat className="w-3 h-3 inline mr-1" />}
                {filter === 'article' && <FileText className="w-3 h-3 inline mr-1" />}
                {filter === 'thought' && <MessageCircle className="w-3 h-3 inline mr-1" />}
                {filter === 'audio' && <Mic className="w-3 h-3 inline mr-1" />}
                {filter.charAt(0).toUpperCase() + filter.slice(1)}
                {filter !== 'all' && (
                  <span className="ml-1 opacity-60">
                    ({posts.filter(p => p.author === profileUser?.name && (filter === 'all' || p.type === filter)).length})
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Posts grid/list */}
          <div className="space-y-4">
            {posts
              .filter(p => p.author === profileUser?.name && (profileContentFilter === 'all' || p.type === profileContentFilter))
              .map((post) => (
                <div key={post.id} className="border rounded-lg overflow-hidden" style={{ borderColor: theme.border }}>
                  {post.type === 'photo' ? (
                    <div>
                      <ImageWithFallback
                        src={post.image}
                        alt={post.caption}
                        className="w-full h-64 object-cover"
                      />
                      <div className="p-4">
                        <p className="theme-text text-sm">{post.caption}</p>
                        <p className="theme-text-muted text-xs mt-2">{post.time}</p>
                      </div>
                    </div>
                  ) : post.type === 'audio' ? (
                     <div className="h-48 p-4">
                        <AudioGridItem 
                            post={post} 
                            onClick={() => {}} 
                            isTimeline={true} // Use timeline mode here for playback controls
                        />
                     </div>
                  ) : (
                    <FeedPostRenderer 
                      post={post as FeedPost}
                      isNewPost={false}
                      isDesktop={true}
                      onReact={(id) => handleLike(Number(id))}
                      onComment={() => {}}
                      members={familyMembers}
                    />
                  )}
                </div>
              ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Post detail dialog */}
      <Dialog open={selectedPost !== null} onOpenChange={() => setSelectedPost(null)}>
        <DialogContent className="max-w-[90vw] sm:max-w-md max-h-[85vh] overflow-y-auto" style={{ 
          backgroundColor: mode === 'light' ? '#ffffff' : '#0f172a',
          borderColor: theme.border,
          color: theme.text,
          margin: '1rem'
        }}>
          {selectedPost && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={selectedPost.avatar} alt={selectedPost.author} className="object-cover" />
                    <AvatarFallback style={{ background: `linear-gradient(to bottom right, ${theme.primary}, ${theme.primaryDark})` }} className="text-white">
                      {selectedPost.author.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="theme-text">{selectedPost.author}</p>
                    <p className="theme-text-muted-70 text-xs">{selectedPost.time}</p>
                  </div>
                </DialogTitle>
                <DialogDescription className="sr-only">
                  View post details, likes, and comments
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                {selectedPost.type === 'photo' && (
                  <div className="relative w-full aspect-square rounded-lg overflow-hidden">
                    <ImageWithFallback
                      src={selectedPost.image}
                      alt={selectedPost.caption}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                {selectedPost.type === 'audio' && (
                  <div className="relative w-full h-64 rounded-lg overflow-hidden border p-4" style={{ borderColor: theme.border }}>
                     <AudioGridItem 
                        post={selectedPost}
                        onClick={() => {}}
                        isTimeline={true}
                     />
                  </div>
                )}
                <p className="theme-text-muted">{selectedPost.caption || selectedPost.description}</p>
                <div className="flex items-center gap-4 pt-2 border-t" style={{ borderColor: theme.border }}>
                  <button 
                    onClick={() => handleLike(selectedPost.id)}
                    className="flex items-center gap-2 theme-text-muted"
                  >
                    <Heart className={`w-5 h-5 ${selectedPost.liked ? 'fill-[#D4A574] text-[#D4A574]' : ''}`} />
                    <span className="text-sm">{selectedPost.likes}</span>
                  </button>
                  <div className="flex items-center gap-2 theme-text-muted">
                    <MessageCircle className="w-5 h-5" />
                    <span className="text-sm">{selectedPost.comments}</span>
                  </div>
                </div>
                <div className="space-y-3 max-h-48 overflow-y-auto prototype-scroll">
                    <p className="text-sm theme-text-muted-70">Comments</p>
                    {[
                      { user: 'Christopher Brown', text: 'Love this! ❤️', avatar: familyMembers[10].avatar },
                      { user: 'Amanda Brown', text: 'Best day ever!', avatar: familyMembers[11].avatar },
                      { user: 'Matthew Wilson', text: 'Beautiful memories! 💚', avatar: familyMembers[15].avatar },
                      { user: 'Tyler Brown', text: 'Can we go again tomorrow?', avatar: familyMembers[20].avatar },
                    ].map((comment, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <Avatar className="w-8 h-8 flex-shrink-0">
                          <AvatarImage src={comment.avatar} alt={comment.user} className="object-cover" />
                          <AvatarFallback style={{ background: `linear-gradient(to bottom right, ${theme.primary}, ${theme.primaryDark})` }} className="text-white text-xs">
                            {comment.user.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 theme-bg-card rounded-lg p-2">
                          <p className="text-sm theme-text">{comment.user}</p>
                          <p className="text-sm theme-text-muted">{comment.text}</p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* New post dialog - Moved inside DeviceFrame as ShareMemoryModal */}

      {/* Member contact options dialog */}
      <Dialog open={selectedMember !== null} onOpenChange={() => setSelectedMember(null)}>
        <DialogContent className="max-w-[90vw] sm:max-w-sm max-h-[85vh] overflow-y-auto" style={{ 
          backgroundColor: mode === 'light' ? '#ffffff' : '#0f172a',
          borderColor: theme.border,
          color: theme.text,
          margin: '1rem'
        }}>
          <DialogHeader>
            <DialogTitle>Share a Memory</DialogTitle>
            <DialogDescription className="sr-only">
              Upload a photo and write a caption to share with your family
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {/* Photo upload area with animation */}
            <div className="w-full aspect-square theme-bg-input rounded-lg overflow-hidden relative border-2 border-dashed" style={{ borderColor: theme.border }}>
              <AnimatePresence mode="wait">
                {uploadPhase === 'idle' && (
                  <motion.div
                    key="idle"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <div className="text-center">
                      <motion.div
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                      >
                        <Camera className="w-12 h-12 mx-auto mb-2" style={{ color: theme.textMuted }} />
                      </motion.div>
                      <p className="theme-text-muted-70 text-sm">Tap to upload a photo</p>
                    </div>
                  </motion.div>
                )}
                
                {uploadPhase === 'selecting' && (
                  <motion.div
                    key="selecting"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.1 }}
                    className="absolute inset-0"
                  >
                    <ImageWithFallback
                      src={uploadDemoPhotos[currentUploadIndex].image}
                      alt="Selected photo"
                      className="w-full h-full object-cover opacity-30"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: [0, 1.2, 1] }}
                        className="w-16 h-16 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: theme.primary }}
                      >
                        <Camera className="w-8 h-8 text-white" />
                      </motion.div>
                    </div>
                  </motion.div>
                )}

                {(uploadPhase === 'uploading' || uploadPhase === 'posting' || uploadPhase === 'complete') && (
                  <motion.div
                    key="uploading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0"
                  >
                    <ImageWithFallback
                      src={uploadDemoPhotos[currentUploadIndex].image}
                      alt="Uploaded photo"
                      className="w-full h-full object-cover"
                    />
                    
                    {/* Upload progress overlay */}
                    {uploadPhase === 'uploading' && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-4"
                      >
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                          className="w-12 h-12 border-4 border-t-transparent rounded-full"
                          style={{ borderColor: theme.primary }}
                        />
                        <div className="w-3/4">
                          <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: theme.background }}>
                            <motion.div
                              className="h-full"
                              style={{ background: `linear-gradient(to right, ${theme.primary}, ${theme.primaryLight})` }}
                              initial={{ width: '0%' }}
                              animate={{ width: `${uploadProgress}%` }}
                            />
                          </div>
                          <p className="text-white text-sm text-center mt-2">{uploadProgress}% uploaded</p>
                        </div>
                      </motion.div>
                    )}

                    {/* Success checkmark */}
                    {uploadPhase === 'posting' && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-black/40 flex items-center justify-center"
                      >
                        <motion.div
                          initial={{ scale: 0, rotate: -180 }}
                          animate={{ scale: 1, rotate: 0 }}
                          className="w-20 h-20 rounded-full flex items-center justify-center"
                          style={{ backgroundColor: theme.primary }}
                        >
                          <svg className="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <motion.path
                              initial={{ pathLength: 0 }}
                              animate={{ pathLength: 1 }}
                              transition={{ duration: 0.5 }}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={3}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        </motion.div>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Caption input with animated text */}
            <div className="relative">
              <Textarea 
                value={uploadPhase === 'posting' || uploadPhase === 'complete' ? typedCaption : ''}
                placeholder="Write a caption..." 
                className="theme-bg-input resize-none"
                style={{ borderColor: theme.border, color: theme.text }}
                rows={3}
                readOnly
              />
              {uploadPhase === 'selecting' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 1, 0] }}
                  transition={{ duration: 0.5 }}
                  className="absolute inset-0 rounded-md pointer-events-none"
                  style={{ backgroundColor: `${theme.primary}20` }}
                />
              )}
              {/* Typing cursor effect - positioned inline with text */}
              {uploadPhase === 'posting' && typedCaption.length < uploadDemoPhotos[currentUploadIndex].caption.length && (
                <div className="absolute top-2 left-3 pointer-events-none text-base md:text-sm">
                  <span className="invisible whitespace-pre-wrap break-words max-w-full inline">
                    {typedCaption}
                  </span>
                  <motion.span
                    animate={{ opacity: [1, 0] }}
                    transition={{ repeat: Infinity, duration: 0.8 }}
                    className="text-white inline"
                  >
                    |
                  </motion.span>
                </div>
              )}
            </div>

            {/* Animated button */}
            <motion.div
              animate={
                uploadPhase === 'posting' 
                  ? { scale: [1, 0.95, 1] }
                  : {}
              }
            >
              <Button 
                className="w-full bg-gradient-to-r from-[#6B8E7F] to-[#5A7A6D] hover:from-[#5A7A6D] hover:to-[#4A6B5C] relative overflow-hidden"
                disabled={uploadPhase === 'uploading' || uploadPhase === 'posting'}
              >
                <AnimatePresence mode="wait">
                  {uploadPhase === 'complete' ? (
                    <motion.span
                      key="complete"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex items-center gap-2"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Posted!
                    </motion.span>
                  ) : uploadPhase === 'posting' ? (
                    <motion.span
                      key="posting"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      Posting...
                    </motion.span>
                  ) : (
                    <motion.span
                      key="default"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      Share with Family
                    </motion.span>
                  )}
                </AnimatePresence>
              </Button>
            </motion.div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Member contact options dialog */}
      <Dialog open={selectedMember !== null} onOpenChange={() => setSelectedMember(null)}>
        <DialogContent className="max-w-sm" style={{ 
          backgroundColor: mode === 'light' ? '#ffffff' : '#0f172a',
          borderColor: theme.border,
          color: theme.text
        }}>
          {selectedMember && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={selectedMember.avatar} alt={selectedMember.name} className="object-cover" />
                    <AvatarFallback style={{ background: `linear-gradient(to bottom right, ${theme.primary}, ${theme.primaryDark})` }} className="text-white">
                      {selectedMember.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="theme-text">{selectedMember.name}</p>
                    <p className="theme-text-muted-70 text-sm">{selectedMember.role}</p>
                  </div>
                </DialogTitle>
                <DialogDescription className="sr-only">
                  Contact options for {selectedMember.name}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-2 pt-4">
                <Button
                  onClick={() => {
                    setProfileUser(selectedMember);
                    setActiveTab('profile');
                    setSelectedMember(null);
                  }}
                  className="w-full justify-start gap-3 h-auto py-3 theme-bg-card hover:theme-bg-card-hover"
                  style={{ color: theme.text }}
                >
                  <div 
                    className="w-10 h-10 rounded-full flex items-center justify-center"
                    style={{ background: `linear-gradient(to bottom right, ${theme.accent}, ${theme.accentLight})` }}
                  >
                    <User className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p>Recent Memories</p>
                    <p className="text-xs theme-text-muted-70">View their profile & posts</p>
                  </div>
                </Button>

                <Button
                  onClick={() => {
                    setSelectedMember(null);
                    setShowGroupChat(true);
                  }}
                  className="w-full justify-start gap-3 h-auto py-3 theme-bg-card hover:theme-bg-card-hover"
                  style={{ color: theme.text }}
                >
                  <div 
                    className="w-10 h-10 rounded-full flex items-center justify-center"
                    style={{ background: `linear-gradient(to bottom right, ${theme.primaryLight}, ${theme.primary})` }}
                  >
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p>Direct Message</p>
                    <p className="text-xs theme-text-muted-70">Start a private chat</p>
                  </div>
                </Button>

                <Button
                  className="w-full justify-start gap-3 h-auto py-3 theme-bg-card hover:theme-bg-card-hover"
                  style={{ color: theme.text }}
                >
                  <div className="w-10 h-10 rounded-full flex items-center justify-center"
                    style={{ background: `linear-gradient(to bottom right, ${theme.primaryLight}, ${theme.primary})` }}>
                    <Phone className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p>Voice Call</p>
                    <p className="text-xs theme-text-muted-70">Start an audio call</p>
                  </div>
                </Button>

                <Button
                  className="w-full justify-start gap-3 h-auto py-3 theme-bg-card hover:theme-bg-card-hover"
                  style={{ color: theme.text }}
                >
                  <div 
                    className="w-10 h-10 rounded-full flex items-center justify-center"
                    style={{ background: `linear-gradient(to bottom right, ${theme.accent}, ${theme.accentLight})` }}
                  >
                    <Video className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p>Video Call</p>
                    <p className="text-xs theme-text-muted-70">Start a FaceTime call</p>
                  </div>
                </Button>

                <Button
                  onClick={() => {
                    setSelectedMember(null);
                    setShowGroupChat(true);
                  }}
                  className="w-full justify-start gap-3 h-auto py-3 theme-bg-card hover:theme-bg-card-hover"
                  style={{ color: theme.text }}
                >
                  <div 
                    className="w-10 h-10 rounded-full flex items-center justify-center"
                    style={{ background: `linear-gradient(to bottom right, ${theme.primary}, ${theme.primaryLight})` }}
                  >
                    <UserPlus className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p>Add to Group Chat</p>
                    <p className="text-xs theme-text-muted-70">Create a group conversation</p>
                  </div>
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
