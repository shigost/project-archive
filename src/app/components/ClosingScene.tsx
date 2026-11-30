import { motion } from 'motion/react';
import { Sparkles, Shield, Boxes, Lock } from 'lucide-react';
import { Button } from './ui/button';
import logoFull from 'figma:asset/8fdb9dbb8287a068075af4946eba666f629db904.png';
import logoMark from 'figma:asset/7d61bae21edb540acd08d935204b46b3daa2914f.png';

interface ClosingSceneProps {
  theme: 'dark' | 'light';
  onExploreClick: () => void;
  onGetStarted: () => void;
}

export function ClosingScene({ theme, onExploreClick, onGetStarted }: ClosingSceneProps) {
  return (
    <section className="min-h-screen flex flex-col items-center justify-center px-4 py-20 relative overflow-hidden" style={{ position: 'relative' }}>
      {/* Industrial grid background */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute inset-0" 
             style={{
               backgroundImage: `linear-gradient(${theme === 'dark' ? 'rgba(107,142,127,0.1)' : 'rgba(90,122,109,0.1)'} 1px, transparent 1px),
                                 linear-gradient(90deg, ${theme === 'dark' ? 'rgba(107,142,127,0.1)' : 'rgba(90,122,109,0.1)'} 1px, transparent 1px)`,
               backgroundSize: '50px 50px'
             }} 
        />
      </div>

      {/* Floating logo */}
      <motion.div
        initial={{ opacity: 0, scale: 0.5 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1, type: "spring" }}
        className="relative mb-12 z-10"
      >
        {/* Chrome corner accents */}
        <div className="absolute -top-3 -left-3 w-12 h-12 border-l-4 border-t-4 border-[#8BAAA0]/50 rounded-tl-xl" />
        <div className="absolute -top-3 -right-3 w-12 h-12 border-r-4 border-t-4 border-[#8BAAA0]/50 rounded-tr-xl" />
        <div className="absolute -bottom-3 -left-3 w-12 h-12 border-l-4 border-b-4 border-[#8BAAA0]/50 rounded-bl-xl" />
        <div className="absolute -bottom-3 -right-3 w-12 h-12 border-r-4 border-b-4 border-[#8BAAA0]/50 rounded-br-xl" />
        
        <motion.div
          animate={{
            filter: [
              'drop-shadow(0 0 30px rgba(107, 142, 127, 0.3))',
              'drop-shadow(0 0 50px rgba(107, 142, 127, 0.5))',
              'drop-shadow(0 0 30px rgba(107, 142, 127, 0.3))',
            ],
          }}
          transition={{ duration: 4, repeat: Infinity }}
          className={`p-8 rounded-3xl backdrop-blur-lg border-2 shadow-2xl relative ${
            theme === 'dark' 
              ? 'bg-[#1a3329]/60 border-[#6B8E7F]/30' 
              : 'bg-white/80 border-[#6B8E7F]/40 shadow-[#6B8E7F]/20'
          }`}
        >
          {/* Metallic overlay */}
          <div className="absolute inset-0 rounded-3xl bg-[linear-gradient(135deg,transparent_0%,rgba(139,170,160,0.05)_50%,transparent_100%)] pointer-events-none" />
          
          <img 
            src={logoFull} 
            alt="Project Archive" 
            className="w-64 h-64 object-contain relative z-10"
          />
        </motion.div>
      </motion.div>

      {/* Family crest/initials with leaf icon */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.3, duration: 0.8 }}
        className="mb-8"
      >
        <div className={`w-24 h-24 rounded-full border-2 flex items-center justify-center backdrop-blur-sm ${
          theme === 'dark' 
            ? 'border-[#6B8E7F]/30 bg-[#1a3329]/50' 
            : 'border-[#6B8E7F]/40 bg-white/70'
        }`}>
          <span className={`text-4xl ${
            theme === 'dark' ? 'text-[#6B8E7F]' : 'text-[#5A7A6D]'
          }`}>PA</span>
        </div>
      </motion.div>

      {/* Emotional text */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.5, duration: 0.8 }}
        className="text-center max-w-2xl space-y-6 mb-12"
      >
        <h2 className={`text-4xl md:text-5xl mb-6 text-center ${
          theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#1a3329]'
        }`} style={{ fontWeight: 600 }}>
          Built for <span className={`bg-clip-text text-transparent ${
            theme === 'dark' 
              ? 'bg-gradient-to-r from-[#6B8E7F] to-[#5A7A6D]' 
              : 'bg-gradient-to-r from-[#5A7A6D] to-[#4A6B5C]'
          }`}>Your Circle</span>
        </h2>
        
        <p className={`text-xl ${
          theme === 'dark' ? 'text-[#B8D4C8]' : 'text-[#4A6B5C]'
        }`}>
          Private, enduring, and beautifully designed for the people who matter most.
        </p>
        
        <p className={`text-2xl ${
          theme === 'dark' ? 'text-[#6B8E7F]' : 'text-[#5A7A6D]'
        }`}>
          From Studio Stills.
        </p>
      </motion.div>

      {/* Value propositions */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.8, duration: 0.8 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl w-full mb-12"
      >
        {[
          { 
            icon: Lock, 
            title: 'Private & Secure', 
            desc: 'Invite-only access for your circle',
            gradient: 'from-[#6B8E7F] to-[#5A7A6D]'
          },
          { 
            icon: Boxes, 
            title: 'All in One Place', 
            desc: 'Photos, events, and memories together',
            gradient: 'from-[#5A7A6D] to-[#4A6B5C]'
          },
          { 
            icon: Shield, 
            title: 'Easy to Use', 
            desc: 'Works like the apps you know',
            gradient: 'from-[#8BAAA0] to-[#6B8E7F]'
          },
        ].map((item, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 1 + index * 0.2 }}
            className={`backdrop-blur-md border-2 rounded-2xl p-8 text-center transition-all relative group overflow-hidden ${
              theme === 'dark' 
                ? 'bg-[#1a3329]/40 border-[#6B8E7F]/20 hover:border-[#8BAAA0]/60 hover:shadow-lg hover:shadow-[#6B8E7F]/20' 
                : 'bg-white/70 border-[#6B8E7F]/30 hover:border-[#5A7A6D]/60 hover:shadow-xl hover:shadow-[#6B8E7F]/10'
            }`}
          >
            {/* Animated gradient background on hover */}
            <div className={`absolute inset-0 bg-gradient-to-br ${item.gradient} opacity-0 group-hover:opacity-[0.03] transition-opacity duration-500`} />
            
            {/* Chrome accent corners */}
            <div className={`absolute top-2 left-2 w-4 h-4 border-l-2 border-t-2 rounded-tl transition-opacity ${
              theme === 'dark' ? 'border-[#8BAAA0]/30' : 'border-[#6B8E7F]/30'
            } group-hover:opacity-100 opacity-50`} />
            <div className={`absolute top-2 right-2 w-4 h-4 border-r-2 border-t-2 rounded-tr transition-opacity ${
              theme === 'dark' ? 'border-[#8BAAA0]/30' : 'border-[#6B8E7F]/30'
            } group-hover:opacity-100 opacity-50`} />
            
            {/* Icon container with gradient */}
            <motion.div 
              className={`w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center relative shadow-lg ${
                theme === 'dark'
                  ? 'bg-gradient-to-br from-[#C0C0C0] via-[#E8E8E8] to-[#A8A8A8]'
                  : 'bg-gradient-to-br from-[#D8D8D8] via-[#F0F0F0] to-[#C0C0C0]'
              }`}
              whileHover={{ scale: 1.05, rotate: 5 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              {/* Silver metallic sheen */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/40 via-transparent to-black/10" />
              {/* Colored glow overlay */}
              <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${item.gradient} opacity-20`} />
              <item.icon className={`w-8 h-8 relative z-10 ${
                theme === 'dark' ? 'text-[#1a3329]' : 'text-[#2d4238]'
              }`} strokeWidth={2} />
            </motion.div>
            
            <h3 className={`text-lg font-medium mb-2 relative z-10 ${
              theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#2d4238]'
            }`}>{item.title}</h3>
            <p className={`text-sm relative z-10 ${
              theme === 'dark' ? 'text-[#B8D4C8]' : 'text-[#4A6B5C]'
            }`}>{item.desc}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* CTA - natural green gradient */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 1.8, duration: 0.8 }}
        className="flex flex-col items-center gap-4"
      >
        <Button
          size="lg"
          onClick={onExploreClick}
          className={`px-8 py-6 rounded-full text-lg group shadow-lg ${
            theme === 'dark'
              ? 'bg-gradient-to-r from-[#6B8E7F] to-[#5A7A6D] hover:from-[#5A7A6D] hover:to-[#4A6B5C] text-white shadow-[#6B8E7F]/30'
              : 'bg-gradient-to-r from-[#5A7A6D] to-[#4A6B5C] hover:from-[#4A6B5C] hover:to-[#3d5850] text-white shadow-[#5A7A6D]/30'
          }`}
        >
          Explore the Prototype
          <Sparkles className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </Button>

        {/* Secondary Get Started button */}
        <Button
          variant="outline"
          size="lg"
          onClick={onGetStarted}
          className={`relative overflow-hidden px-8 py-4 rounded-full text-base border-2 backdrop-blur-sm group transition-all duration-300 ${
            theme === 'dark'
              ? 'bg-transparent border-[#6B8E7F]/40 text-[#8BAAA0] hover:bg-[#6B8E7F]/10 hover:border-[#8BAAA0]/60'
              : 'bg-transparent border-[#6B8E7F]/50 text-[#5A7A6D] hover:bg-[#6B8E7F]/10 hover:border-[#6B8E7F]/70'
          }`}
        >
          {/* Chrome shine effect on hover */}
          <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          
          {/* Button text */}
          <span className="relative z-10">Get Started</span>
        </Button>
      </motion.div>

      {/* Footer tagline */}
      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 2.2, duration: 1 }}
        className={`mt-16 text-sm tracking-wide ${
          theme === 'dark' ? 'text-[#6B8E7F]/40' : 'text-[#5A7A6D]/60'
        }`}
      >
        PROJECT ARCHIVE · EST. 2025
      </motion.p>
    </section>
  );
}