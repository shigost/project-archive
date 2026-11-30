import { motion, useInView } from 'motion/react';
import { Settings, Grid, Heart, MapPin, Calendar } from 'lucide-react';
import { Button } from './ui/button';
import { ChatBubble } from './ChatBubble';
import { PhoneFrame } from './PhoneFrame';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { demoProfileGallery, familyMemberPhotos } from '../data/familyData';
import logoMark from 'figma:asset/a6aa1118cb7d1863174fa74104b9197b492db75a.png';
import { useRef } from 'react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { StatusBar } from './StatusBar';

interface ProfileSceneProps {
  theme: 'dark' | 'light';
}

export function ProfileScene({ theme }: ProfileSceneProps) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, margin: "-100px" });

  return (
    <section ref={ref} className="min-h-screen flex items-center justify-center py-20 px-4" style={{ position: 'relative' }}>
      <div className="w-full max-w-6xl flex flex-col lg:grid lg:grid-cols-12 gap-8 items-start mx-auto">
        {/* Left chat bubbles */}
        <div className="hidden lg:block lg:col-span-3 sticky top-32">
          <ChatBubble side="left" delay={0.2} theme={theme}>
            "Everyone has a voice here."
          </ChatBubble>
          <ChatBubble side="left" delay={0.5} theme={theme}>
            "Your stories. Your space."
          </ChatBubble>
        </div>

        {/* Center profile mockup */}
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
                  <h2 className={`text-lg relative ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#2d4238]'}`}>Profile</h2>
                </div>

                {/* Profile content */}
                <div className="flex-1 overflow-y-auto prototype-scroll">
                  {/* Profile header with cover */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={isInView ? { opacity: 1 } : {}}
                    transition={{ delay: 0.3 }}
                    className="relative h-40 bg-gradient-to-br from-[#6B8E7F] to-[#5A7A6D]"
                  >
                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1764965819237-565f258e05a0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjYWxpZm9ybmlhJTIwY29hc3RhbCUyMGdhcmRlbiUyMHZpYnJhbnR8ZW58MXx8fHwxNzY5MjE0Mjg1fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral')] bg-cover bg-center opacity-70" />
                    {/* Industrial overlay */}
                    <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(212,165,116,0.05)_50%,transparent_100%)] pointer-events-none" 
                         style={{ backgroundSize: '60px 60px' }} />
                  </motion.div>

                  {/* Profile info */}
                  <div className="px-6 pb-6 relative">
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={isInView ? { scale: 1, opacity: 1 } : {}}
                      transition={{ delay: 0.5, type: "spring" }}
                      className="w-24 h-24 rounded-full border-4 border-slate-900 -mt-12 mb-4 relative shadow-lg shadow-[#6B8E7F]/30 overflow-hidden"
                    >
                      <div className="absolute -inset-1 rounded-full bg-gradient-to-br from-[#8BAAA0]/20 to-transparent blur-md" />
                      <ImageWithFallback
                        src={familyMemberPhotos.parentC}
                        alt="Demo User"
                        className="w-full h-full object-cover relative"
                      />
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={isInView ? { opacity: 1, y: 0 } : {}}
                      transition={{ delay: 0.7 }}
                    >
                      <h2 className={`text-xl mb-1 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#2d4238]'}`}>Sarah Williams</h2>
                      <p className={`text-sm mb-4 ${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}`}>@sarah.williams</p>

                      <p className={`text-sm mb-4 ${theme === 'dark' ? 'text-[#B8D4C8]' : 'text-[#3d5850]'}`}>
                        Photographer and keeper of cherished memories 📸✨
                      </p>

                      <div className={`flex items-center gap-4 text-sm mb-6 ${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}`}>
                        <div className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          <span>Richmond, VA</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>Joined 2025</span>
                        </div>
                      </div>

                      <div className="flex gap-2 mb-6">
                        <div 
                          style={{
                            backgroundColor: theme === 'dark' ? 'rgba(30, 41, 59, 0.2)' : 'rgba(255, 255, 255, 0.5)',
                            borderColor: theme === 'dark' ? 'rgba(107, 142, 127, 0.2)' : 'rgba(107, 142, 127, 0.3)'
                          }}
                          className="flex-1 text-center px-1 py-2 rounded-lg border min-w-0"
                        >
                          <p className={`font-medium ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#2d4238]'}`}>127</p>
                          <p className={`text-[10px] uppercase tracking-wide truncate ${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}`}>Posts</p>
                        </div>
                        <div 
                          style={{
                            backgroundColor: theme === 'dark' ? 'rgba(30, 41, 59, 0.2)' : 'rgba(255, 255, 255, 0.5)',
                            borderColor: theme === 'dark' ? 'rgba(107, 142, 127, 0.2)' : 'rgba(107, 142, 127, 0.3)'
                          }}
                          className="flex-1 text-center px-1 py-2 rounded-lg border min-w-0"
                        >
                          <p className={`font-medium ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#2d4238]'}`}>12</p>
                          <p className={`text-[10px] uppercase tracking-wide truncate ${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}`}>Members</p>
                        </div>
                        <div 
                          style={{
                            backgroundColor: theme === 'dark' ? 'rgba(30, 41, 59, 0.2)' : 'rgba(255, 255, 255, 0.5)',
                            borderColor: theme === 'dark' ? 'rgba(107, 142, 127, 0.2)' : 'rgba(107, 142, 127, 0.3)'
                          }}
                          className="flex-1 text-center px-1 py-2 rounded-lg border min-w-0"
                        >
                          <p className={`font-medium ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#2d4238]'}`}>2.4k</p>
                          <p className={`text-[10px] uppercase tracking-wide truncate ${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}`}>Memories</p>
                        </div>
                      </div>
                    </motion.div>

                    {/* Gallery grid */}
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={isInView ? { opacity: 1 } : {}}
                      transition={{ delay: 0.9 }}
                    >
                      <div className="border-t border-[#6B8E7F]/30 pt-6">
                        <h3 className={`text-sm mb-4 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#2d4238]'}`}>Recent Memories</h3>
                        <div className="grid grid-cols-3 gap-1">
                          {demoProfileGallery.map((img, index) => (
                            <motion.div
                              key={index}
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={isInView ? { opacity: 1, scale: 1 } : {}}
                              transition={{ delay: 1 + index * 0.1 }}
                              className="aspect-square relative overflow-hidden rounded-lg border border-[#6B8E7F]/20"
                            >
                              <ImageWithFallback
                                src={img}
                                alt={`Memory ${index + 1}`}
                                className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                                style={
                                  // Add subtle vintage filter to some older archive photos
                                  index >= 3 ? { 
                                    filter: 'sepia(0.15) contrast(1.05) brightness(0.98)',
                                  } : undefined
                                }
                              />
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  </div>
                </div>
              </div>
            </PhoneFrame>
          </motion.div>
        </div>

        {/* Right chat bubbles */}
        <div className="hidden lg:block lg:col-span-3 sticky top-32">
          <ChatBubble side="right" delay={1.0} theme={theme}>
            Building legacy together
          </ChatBubble>
          <ChatBubble side="right" delay={1.3} theme={theme}>
            Intuitive design. Simple to start.
          </ChatBubble>
        </div>
      </div>
    </section>
  );
}