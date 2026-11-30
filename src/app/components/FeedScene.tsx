import { motion, useInView } from 'motion/react';
import { Heart, MessageCircle, Share2, MapPin, Calendar, UserPlus } from 'lucide-react';
import { Button } from './ui/button';
import { ChatBubble } from './ChatBubble';
import { PhoneFrame } from './PhoneFrame';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import logoMark from 'figma:asset/a6aa1118cb7d1863174fa74104b9197b492db75a.png';
import { feedScenePhotos, familyMemberPhotos } from '../data/familyData';
import { useState, useEffect, useRef } from 'react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { StatusBar } from './StatusBar';

interface FeedSceneProps {
  theme: 'dark' | 'light';
}

const feedPosts = [
  {
    id: 1,
    author: 'Sarah Williams',
    avatar: familyMemberPhotos.parentC,
    time: '3h ago',
    caption: 'Best weekend with my favorite people 🌲 Can\'t wait for the next adventure!',
    image: 'https://images.unsplash.com/photo-1613924457585-03a4e286b32a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjYXVjYXNpYW4lMjBmYW1pbHklMjBvdXRkb29ycyUyMGhhcHB5fGVufDF8fHx8MTc2OTIxNDQxNnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    likes: 34,
  },
  {
    id: 2,
    author: 'Michael Smith',
    avatar: familyMemberPhotos.parentA,
    time: '6h ago',
    caption: 'Lake days with the crew 🚣‍♂️ Nothing better than this!',
    image: 'https://images.unsplash.com/photo-1766832945539-dca69ec08eb2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmllbmRzJTIwbGFrZSUyMGtheWFraW5nfGVufDF8fHx8MTc2OTE0NzAwM3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    likes: 42,
  },
  {
    id: 3,
    author: 'Emily Johnson',
    avatar: familyMemberPhotos.parentB,
    time: '1d ago',
    caption: 'Coffee dates with these amazing humans ☕️ My cup of tea (literally)!',
    image: 'https://images.unsplash.com/photo-1579454824457-8f6bf05a597c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmillmRzJTIwY29mZmVlJTIwc2hvcHxlbnwxfHx8fDE3NjkxNDcwMDN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    likes: 28,
  },
  {
    id: 4,
    author: 'Sarah Williams',
    avatar: familyMemberPhotos.parentC,
    time: '1d ago',
    caption: 'Beach days are the best days 🏖️ So grateful for this group!',
    image: 'https://images.unsplash.com/photo-1765852549059-7e92f1df6e2c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3aGl0ZSUyMGZhbWlseSUyMGJlYWNoJTIwdmFjYXRpb258ZW58MXx8fHwxNzY5MjE0NDE2fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    likes: 31,
  },
  {
    id: 5,
    author: 'Christopher Brown',
    avatar: familyMemberPhotos.parentG,
    time: '2d ago',
    caption: 'Sunset adventures with the squad 🌅 These are the memories that matter',
    image: 'https://images.unsplash.com/photo-1468357161629-c3c530741678?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmillmRzJTIwb3V0ZG9vciUyMGFkdmVudHVyZXxlbnwxfHx8fDE3NjkxNDcwMDJ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    likes: 38,
  },
  {
    id: 6,
    author: 'Emma Davis',
    avatar: familyMemberPhotos.childB,
    time: '2d ago',
    caption: 'Picnic season is officially here! 🧺 Love lazy Sundays with you all',
    image: 'https://images.unsplash.com/photo-1690827286637-18c0b8bc0b57?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmillmRzJTIwcGljbmljJTIwcGFya3xlbnwxfHx8fDE3NjkxNDcwMDN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    likes: 27,
  },
  {
    id: 7,
    author: 'David Williams',
    avatar: familyMemberPhotos.parentD,
    time: '3d ago',
    caption: 'Dinner party success! 🍽️ Thanks for another great night everyone',
    image: 'https://images.unsplash.com/photo-1621112904887-419379ce6824?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmillmRzJTIwZGlubmVyJTIwZ2F0aGVyaW5nfGVufDF8fHx8MTc2OTE0NzAwMXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    likes: 23,
  },
  {
    id: 8,
    author: 'Lauren Martinez',
    avatar: familyMemberPhotos.childH,
    time: '3d ago',
    caption: 'Squad photo! We clean up nice 📸 Until next time!',
    image: 'https://images.unsplash.com/photo-1607749111659-e1c8e05f5f24?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmillmRzJTIwZ3JvdXAlMjBwb3J0cmFpdHxlbnwxfHx8fDE3NjkxNDcwMDJ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    likes: 29,
  },
  {
    id: 9,
    author: 'Amanda Brown',
    avatar: familyMemberPhotos.parentH,
    time: '4d ago',
    caption: 'Spontaneous hangout turned into the best night 🎉 Love you guys!',
    image: 'https://images.unsplash.com/photo-1739373849400-94a4a207a733?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmillmRzJTIwY2FzdWFsJTIwaGFuZ291dHxlbnwxfHx8fDE3NjkxNDcwMDJ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    likes: 25,
  },
];

// Create an infinite array by repeating posts multiple times
const infinitePosts = [...feedPosts, ...feedPosts, ...feedPosts];

export function FeedScene({ theme }: FeedSceneProps) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, margin: "-100px" });
  const [scrollOffset, setScrollOffset] = useState(0);

  // Calculate the height of one set of posts (approximate)
  const singleSetHeight = feedPosts.length * 520; // Approximate height per post

  useEffect(() => {
    if (!isInView) {
      setScrollOffset(0);
      return;
    }

    const timer = setInterval(() => {
      setScrollOffset((prev) => {
        const newOffset = prev + 1;
        // When we've scrolled through one full set, seamlessly reset to show the second set
        // This creates the illusion of infinite scrolling
        if (newOffset >= singleSetHeight) {
          return 0;
        }
        return newOffset;
      });
    }, 30);

    return () => clearInterval(timer);
  }, [isInView, singleSetHeight]);

  return (
    <section ref={ref} className="min-h-screen flex items-center justify-center py-20 px-4" style={{ position: 'relative' }}>
      <div className="w-full max-w-6xl flex flex-col lg:grid lg:grid-cols-12 gap-8 items-start mx-auto">
        {/* Left chat bubbles */}
        <div className="hidden lg:block lg:col-span-3 sticky top-32">
          <ChatBubble side="left" delay={0.2} theme={theme}>
            "Every moment matters."
          </ChatBubble>
          <ChatBubble side="left" delay={0.5} theme={theme}>
            "Remember Maui? It's all here."
          </ChatBubble>
          <ChatBubble side="left" delay={0.8} theme={theme}>
            "Our story, told by us."
          </ChatBubble>
        </div>

        {/* Center feed mockup */}
        <div className="w-full lg:col-span-6 flex justify-center order-first lg:order-none">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative w-full"
          >
            <PhoneFrame theme={theme}>
              <div className="h-full flex flex-col">
                {/* Status bar */}
                <StatusBar theme={theme} />

                {/* Header */}
                <div className={`px-6 py-3 border-b-2 backdrop-blur-md flex-shrink-0 flex items-center gap-3 relative ${
                  theme === 'dark'
                    ? 'border-[#6B8E7F]/30 bg-gradient-to-b from-slate-900/50 via-slate-900/95 to-slate-900'
                    : 'border-[#B8D4C8]/40 bg-gradient-to-b from-white/60 via-[#FAF7F2]/95 to-[#F5F2EA]'
                }`}>
                  <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(107,142,127,0.03)_50%,transparent_100%)] pointer-events-none" 
                       style={{ backgroundSize: '40px 40px' }} />
                  <div className="relative">
                    <div className={`absolute -inset-0.5 rounded-full blur-sm ${
                      theme === 'dark'
                        ? 'bg-gradient-to-br from-[#8BAAA0]/30 to-[#6B8E7F]/10'
                        : 'bg-gradient-to-br from-[#6B8E7F]/40 to-[#5A7A6D]/25'
                    }`} />
                    <img src={logoMark} alt="Project Archive" className="w-8 h-8 object-contain relative" />
                  </div>
                  <h2 className={`text-lg relative ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#2d4238]'}`}>Archive Feed</h2>
                </div>

                {/* Feed content with infinite scroll */}
                <div className="flex-1 overflow-hidden relative">
                  <motion.div
                    animate={{ y: -scrollOffset }}
                    transition={{ duration: 0.1, ease: "linear" }}
                    className="space-y-0"
                  >
                    {infinitePosts.map((post, index) => (
                      <motion.div
                        key={`${post.id}-${index}`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        style={{
                          borderColor: theme === 'dark' ? 'rgba(51, 65, 85, 0.3)' : 'rgba(107, 142, 127, 0.2)',
                          backgroundColor: theme === 'dark' ? 'rgba(15, 23, 42, 0.3)' : 'rgba(255, 255, 255, 0.4)'
                        }}
                        className="border-b"
                      >
                        {/* Post header */}
                        <div className="px-6 py-3 flex items-center gap-3">
                          <Avatar className="w-9 h-9 flex-shrink-0">
                            <AvatarImage src={post.avatar} alt={post.author} className="object-cover" />
                            <AvatarFallback className="bg-gradient-to-br from-[#6B8E7F] to-[#5A7A6D] text-white text-xs">
                              {post.author.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm truncate ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#2d4238]'}`}>{post.author}</p>
                            <p className={`text-xs ${theme === 'dark' ? 'text-[#8BAAA0]/70' : 'text-[#5A7A6D]/70'}`}>{post.time}</p>
                          </div>
                        </div>

                        {/* Post image */}
                        <div className="relative w-full aspect-square">
                          <ImageWithFallback
                            src={post.image}
                            alt={post.caption}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {/* Post actions */}
                        <div className="px-6 py-2.5 flex items-center gap-4">
                          <button className={`flex items-center gap-2 transition-colors ${
                            theme === 'dark'
                              ? 'text-[#8BAAA0] hover:text-[#D4A574]'
                              : 'text-[#5A7A6D] hover:text-[#D4A574]'
                          }`}>
                            <Heart className="w-5 h-5" />
                            <span className="text-sm">{post.likes}</span>
                          </button>
                          <button className={`transition-colors ${
                            theme === 'dark'
                              ? 'text-[#8BAAA0] hover:text-[#D4A574]'
                              : 'text-[#5A7A6D] hover:text-[#D4A574]'
                          }`}>
                            <MessageCircle className="w-5 h-5" />
                          </button>
                          <button className={`transition-colors ${
                            theme === 'dark'
                              ? 'text-[#8BAAA0] hover:text-[#D4A574]'
                              : 'text-[#5A7A6D] hover:text-[#D4A574]'
                          }`}>
                            <Share2 className="w-5 h-5" />
                          </button>
                        </div>

                        {/* Caption */}
                        <div className="px-6 pb-3">
                          <p className="text-sm">
                            <span className={`mr-2 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#2d4238]'}`}>{post.author}</span>
                            <span className={theme === 'dark' ? 'text-[#B8D4C8]' : 'text-[#3d5850]'}>{post.caption}</span>
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </motion.div>

                  {/* Gradient overlay at bottom */}
                  <div className={`absolute bottom-0 left-0 right-0 h-24 pointer-events-none ${
                    theme === 'dark'
                      ? 'bg-gradient-to-t from-slate-950 to-transparent'
                      : 'bg-gradient-to-t from-[#FAF7F2] to-transparent'
                  }`} />
                </div>
              </div>
            </PhoneFrame>
          </motion.div>
        </div>

        {/* Right chat bubbles */}
        <div className="hidden lg:block lg:col-span-3 sticky top-32">
          <ChatBubble side="right" delay={1.2} theme={theme}>
            Presence, not performance
          </ChatBubble>
          <ChatBubble side="right" delay={1.4} theme={theme}>
            Safe to share, preserved with care
          </ChatBubble>
        </div>
      </div>
    </section>
  );
}