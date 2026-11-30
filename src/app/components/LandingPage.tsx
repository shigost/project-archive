import { motion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { Archive, Users, Heart, Sparkles, BookOpen, Camera, Utensils, Calendar } from 'lucide-react';
import { Button } from './ui/button';

interface LandingPageProps {
  onCreateArchive: () => void;
  onJoinArchive?: () => void;
  theme?: 'dark' | 'light';
}

export function LandingPage({ onCreateArchive, onJoinArchive, theme = 'dark' }: LandingPageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const heroOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.15], [1, 0.95]);
  
  const problemY = useTransform(scrollYProgress, [0.05, 0.2], [100, 0]);
  const problemOpacity = useTransform(scrollYProgress, [0.05, 0.2], [0, 1]);
  
  const solutionY = useTransform(scrollYProgress, [0.25, 0.4], [100, 0]);
  const solutionOpacity = useTransform(scrollYProgress, [0.25, 0.4], [0, 1]);
  
  const howItWorksY = useTransform(scrollYProgress, [0.45, 0.6], [100, 0]);
  const howItWorksOpacity = useTransform(scrollYProgress, [0.45, 0.6], [0, 1]);
  
  const useCasesY = useTransform(scrollYProgress, [0.65, 0.75], [100, 0]);
  const useCasesOpacity = useTransform(scrollYProgress, [0.65, 0.75], [0, 1]);

  // Chrome accent color
  const chrome = theme === 'dark' ? '#C0D4DD' : '#8B9AA8';

  return (
    <div ref={containerRef} className="relative" style={{ position: 'relative' }}>
      {/* Solar punk background gradients */}
      <div className={`fixed inset-0 -z-10 ${
        theme === 'dark'
          ? 'bg-gradient-to-b from-[#2a4a3a] via-[#1a3329] to-[#0d211a]'
          : 'bg-gradient-to-b from-[#FAF7F2] via-[#F5F2EA] to-[#EBE8DD]'
      }`} />
      
      {/* Organic grid overlay */}
      <div className="fixed inset-0 opacity-[0.03] pointer-events-none -z-10">
        <div 
          className="absolute inset-0" 
          style={{
            backgroundImage: `linear-gradient(${theme === 'dark' ? 'rgba(139,170,160,0.4)' : 'rgba(90,122,109,0.4)'} 1px, transparent 1px),
                              linear-gradient(90deg, ${theme === 'dark' ? 'rgba(139,170,160,0.4)' : 'rgba(90,122,109,0.4)'} 1px, transparent 1px)`,
            backgroundSize: '60px 60px'
          }}
        />
      </div>

      {/* Hero Section */}
      <motion.section 
        style={{ opacity: heroOpacity, scale: heroScale }}
        className="min-h-screen flex flex-col justify-center px-4 relative pt-28 pb-12"
      >
        <div className="max-w-5xl mx-auto text-center relative z-10">
          {/* Floating accent elements */}
          <motion.div
            animate={{ 
              y: [0, -20, 0],
              rotate: [0, 5, 0]
            }}
            transition={{ 
              duration: 6, 
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className={`absolute -top-20 -left-20 w-40 h-40 rounded-full blur-3xl pointer-events-none ${
              theme === 'dark' ? 'bg-[#C0D4DD]/10' : 'bg-[#8B9AA8]/10'
            }`}
          />
          <motion.div
            animate={{ 
              y: [0, 20, 0],
              rotate: [0, -5, 0]
            }}
            transition={{ 
              duration: 7, 
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1
            }}
            className="absolute -bottom-20 -right-20 w-60 h-60 bg-[#6B8E7F]/10 rounded-full blur-3xl pointer-events-none"
          />
          
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mb-6"
          >
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border mb-8 ${
              theme === 'dark'
                ? 'bg-[#6B8E7F]/20 border-[#8BAAA0]/30'
                : 'bg-[#B8D4C8]/20 border-[#6B8E7F]/30'
            }`}>
              <Sparkles className="w-4 h-4" style={{ color: chrome }} />
              <span className={`text-sm ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#2d4238]'}`}>
                Preserve what matters, together
              </span>
            </div>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className={`text-5xl sm:text-6xl md:text-7xl lg:text-8xl mb-6 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#1a3329]'}`}
            style={{ fontWeight: 600, lineHeight: 1.1 }}
          >
            <span className="bg-gradient-to-r from-[#8BAAA0] via-[#6B8E7F] to-[#C0D4DD] bg-clip-text text-transparent">
              Your Private
            </span>
            <br />
            Sanctuary
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className={`text-xl max-w-3xl mx-auto mb-12 ${
              theme === 'dark' ? 'text-[#B8D4C8]' : 'text-[#4A6B5C]'
            }`}
          >
            A safe space for the moments too real for social media. Create private archives 
            with your chosen people, where authenticity lives unfiltered and preserved.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Button
              onClick={onCreateArchive}
              className="group relative px-8 py-6 text-lg overflow-hidden bg-gradient-to-r from-[#6B8E7F] to-[#5A7A6D] hover:from-[#5A7A6D] hover:to-[#4A6A5D] text-white border-0 transition-all duration-300"
            >
              <span className="relative z-10 flex items-center gap-2">
                <Archive className="w-5 h-5" />
                Create Your Archive
              </span>
            </Button>
            
            <Button
              variant="outline"
              className={`px-8 py-6 text-lg bg-transparent border-2 transition-colors ${
                theme === 'dark'
                  ? 'border-[#8BAAA0]/30 text-[#E8F1ED] hover:bg-[#6B8E7F]/10 hover:border-[#8BAAA0]/50'
                  : 'border-[#6B8E7F]/40 text-[#1a3329] hover:bg-[#B8D4C8]/20 hover:border-[#6B8E7F]/60'
              }`}
              onClick={() => {
                document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              How It Works
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1 }}
            className="mt-6 relative z-20"
          >
            <button
              onClick={() => onJoinArchive?.()}
              className={`text-sm transition-colors underline cursor-pointer ${
                theme === 'dark'
                  ? 'text-[#8BAAA0] hover:text-[#C0D4DD] decoration-[#8BAAA0]/30 hover:decoration-[#C0D4DD]/50'
                  : 'text-[#5A7A6D] hover:text-[#8B9AA8] decoration-[#5A7A6D]/40 hover:decoration-[#8B9AA8]/60'
              }`}
            >
              Already have an invite code? Join here →
            </button>
          </motion.div>

          {/* Scroll indicator */}
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="mt-20 flex justify-center"
          >
            <div className={`w-6 h-10 border-2 rounded-full flex items-start justify-center p-2 ${
              theme === 'dark' ? 'border-[#8BAAA0]/30' : 'border-[#6B8E7F]/40'
            }`}>
              <motion.div
                animate={{ y: [0, 12, 0], opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: chrome }}
              />
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* Problem Section */}
      <motion.section 
        style={{ y: problemY, opacity: problemOpacity }}
        className="min-h-screen flex items-center justify-center px-4 py-24"
      >
        <div className="max-w-4xl mx-auto text-center">
          <h2 className={`text-4xl sm:text-5xl md:text-6xl mb-8 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#1a3329]'}`} style={{ fontWeight: 600 }}>
            Your Real Life{' '}
            <span className={`bg-gradient-to-r bg-clip-text text-transparent ${
              theme === 'dark' ? 'from-[#C0D4DD] to-[#A8B8C2]' : 'from-[#8B9AA8] to-[#6B7A88]'
            }`}>
              Isn't on Social Media
            </span>
          </h2>
          
          <p className={`text-xl mb-16 max-w-2xl mx-auto ${
            theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'
          }`}>
            Your real memories aren't on Instagram. They're in private texts, camera rolls, and conversations with your inner circle. And they're disappearing.
          </p>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Camera, title: 'The Genuine Moments', desc: 'Candid laughs, messy dinners, unflattering photos all buried in your camera roll' },
              { icon: BookOpen, title: 'Too Real to Share', desc: 'The best memories don\'t fit social media\'s performance culture' },
              { icon: Heart, title: 'Permission to Be Real', desc: 'No safe space for unfiltered moments with your people' }
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className={`p-6 rounded-2xl border backdrop-blur-sm ${
                  theme === 'dark'
                    ? 'bg-[#1e2f2a]/50 border-[#8BAAA0]/20'
                    : 'bg-white/50 border-[#6B8E7F]/20'
                }`}
              >
                <item.icon className="w-12 h-12 mb-4 mx-auto" style={{ color: chrome }} />
                <h3 className={`text-xl mb-2 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#1a3329]'}`} style={{ fontWeight: 600 }}>
                  {item.title}
                </h3>
                <p className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Solution Section */}
      <motion.section 
        style={{ y: solutionY, opacity: solutionOpacity }}
        className="min-h-screen flex items-center justify-center px-4 py-24"
      >
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className={`text-4xl sm:text-5xl md:text-6xl mb-8 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#1a3329]'}`} style={{ fontWeight: 600 }}>
              Your Sanctuary.{' '}
              <span className="bg-gradient-to-r from-[#6B8E7F] to-[#8BAAA0] bg-clip-text text-transparent">
                Spam-Free.
              </span>
            </h2>
            
            <p className={`text-xl max-w-2xl mx-auto ${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}`}>
              Project Archive gives your group an enduring home for memories. 
              Share photos, thoughts, recipes, articles, and timeline events all in one beautiful space.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {[
              { 
                icon: Archive, 
                title: 'Your Shared Archive', 
                desc: 'A private space built for your group, not algorithms. Built to last.' 
              },
              { 
                icon: Users, 
                title: 'Built for Communities', 
                desc: 'Families, friends, book clubs, creative collectives. Any community preserving memories together.' 
              },
              { 
                icon: Sparkles, 
                title: 'Rich Content Types', 
                desc: 'Photos, thoughts, recipes, blog posts, videos, and timeline events. Your memories, your way.' 
              },
              { 
                icon: Heart, 
                title: 'Funded Together', 
                desc: 'Archivists lead subscriptions. Members can contribute. When funding pauses, archives rest safely.' 
              }
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className={`p-8 rounded-2xl border backdrop-blur-sm transition-all duration-300 ${
                  theme === 'dark'
                    ? 'bg-gradient-to-br from-[#1e2f2a]/50 to-[#1e2f2a]/30 border-[#8BAAA0]/20 hover:border-[#8BAAA0]/40'
                    : 'bg-gradient-to-br from-white/60 to-white/40 border-[#6B8E7F]/20 hover:border-[#6B8E7F]/40'
                }`}
              >
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#6B8E7F] to-[#5A7A6D] flex items-center justify-center mb-6">
                  <item.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className={`text-2xl mb-3 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#1a3329]'}`} style={{ fontWeight: 600 }}>
                  {item.title}
                </h3>
                <p className={`leading-relaxed ${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}`}>{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* How It Works Section */}
      <motion.section 
        id="how-it-works"
        style={{ y: howItWorksY, opacity: howItWorksOpacity }}
        className="min-h-screen flex items-center justify-center px-4 py-24"
      >
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className={`text-4xl sm:text-5xl md:text-6xl mb-8 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#1a3329]'}`} style={{ fontWeight: 600 }}>
              How It{' '}
              <span className={`bg-gradient-to-r bg-clip-text text-transparent ${
                theme === 'dark' ? 'from-[#C0D4DD] to-[#A8B8C2]' : 'from-[#8B9AA8] to-[#6B7A88]'
              }`}>
                Works
              </span>
            </h2>
            
            <p className={`text-xl mb-6 max-w-2xl mx-auto ${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}`}>
              When only your inner circle can see, you stop curating and start capturing reality.
            </p>
            
            <p className={`text-lg max-w-2xl mx-auto ${theme === 'dark' ? 'text-[#B8D4C8]' : 'text-[#4A6B5C]'}`}>
              Private archives preserve the moments that would never survive public social media. The genuine, unfiltered, beautifully imperfect moments that actually matter.
            </p>
          </div>

          <div className="space-y-8">
            {[
              {
                step: '1',
                title: 'Archivists Create & Lead',
                desc: 'One or more archivists create the archive and start the subscription. You control who joins and what gets preserved.'
              },
              {
                step: '2',
                title: 'Members Join & Contribute',
                desc: 'Invite your group with a simple code. Members can share content and optionally contribute to funding.'
              },
              {
                step: '3',
                title: 'Archive Grows Together',
                desc: 'Share photos, thoughts, recipes, articles, videos, and timeline events. Your shared history builds organically.'
              },
              {
                step: '4',
                title: 'Rest When Needed',
                desc: 'If funding pauses, archives enter a "resting" state. Content is preserved, just pause new activity until reactivation.'
              }
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className={`flex gap-6 p-6 rounded-2xl border-l-4 border-[#6B8E7F] ${
                  theme === 'dark'
                    ? 'bg-gradient-to-r from-[#1e2f2a]/30 to-transparent'
                    : 'bg-gradient-to-r from-white/40 to-transparent'
                }`}
              >
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-[#6B8E7F] to-[#5A7A6D] flex items-center justify-center text-white text-xl" style={{ fontWeight: 700 }}>
                  {item.step}
                </div>
                <div>
                  <h3 className={`text-2xl mb-2 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#1a3329]'}`} style={{ fontWeight: 600 }}>
                    {item.title}
                  </h3>
                  <p className={`leading-relaxed ${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}`}>{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Use Cases Section */}
      <motion.section 
        style={{ y: useCasesY, opacity: useCasesOpacity }}
        className="min-h-screen flex items-center justify-center px-4 py-24"
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className={`text-4xl sm:text-5xl md:text-6xl mb-8 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#1a3329]'}`} style={{ fontWeight: 600 }}>
              For Every Kind of{' '}
              <span className="bg-gradient-to-r from-[#6B8E7F] to-[#8BAAA0] bg-clip-text text-transparent">
                Group
              </span>
            </h2>
            
            <p className={`text-xl max-w-2xl mx-auto ${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}`}>
              Whatever brings you together, Project Archive preserves it
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { 
                icon: Users, 
                title: 'Families', 
                desc: 'Preserve generations of memories, recipes, and stories in one place',
                color: '#6B8E7F'
              },
              { 
                icon: BookOpen, 
                title: 'Book Clubs', 
                desc: 'Track readings, share thoughts, and build a literary timeline together',
                color: chrome
              },
              { 
                icon: Heart, 
                title: 'Friend Groups', 
                desc: 'Keep your adventures, inside jokes, and shared moments alive',
                color: '#8BAAA0'
              },
              { 
                icon: Sparkles, 
                title: 'Creative Collectives', 
                desc: 'Document your artistic journey, inspirations, and collaborations',
                color: chrome
              },
              { 
                icon: Calendar, 
                title: 'Research Teams', 
                desc: 'Preserve findings, notes, and the evolution of your work',
                color: '#5A7A6D'
              },
              { 
                icon: Utensils, 
                title: 'Cooking Groups', 
                desc: 'Share recipes, meal photos, and culinary experiments',
                color: chrome
              }
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                viewport={{ once: true }}
                whileHover={{ y: -5, transition: { duration: 0.2 } }}
                className={`p-6 rounded-2xl border backdrop-blur-sm transition-all duration-300 ${
                  theme === 'dark'
                    ? 'bg-[#1e2f2a]/40 border-[#8BAAA0]/20 hover:border-[#8BAAA0]/40'
                    : 'bg-white/40 border-[#6B8E7F]/20 hover:border-[#6B8E7F]/40'
                }`}
              >
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                  style={{ backgroundColor: `${item.color}20` }}
                >
                  <item.icon className="w-6 h-6" style={{ color: item.color }} />
                </div>
                <h3 className={`text-xl mb-2 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#1a3329]'}`} style={{ fontWeight: 600 }}>
                  {item.title}
                </h3>
                <p className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Final CTA Section */}
      <section className="min-h-screen flex items-center justify-center px-4 py-24">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto text-center"
        >
          <div className={`p-12 rounded-3xl border backdrop-blur-sm ${
            theme === 'dark'
              ? 'bg-gradient-to-br from-[#1e2f2a]/60 to-[#1e2f2a]/30 border-[#8BAAA0]/30'
              : 'bg-gradient-to-br from-white/70 to-white/50 border-[#6B8E7F]/30'
          }`}>
            <h2 className={`text-4xl sm:text-5xl md:text-6xl mb-6 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#1a3329]'}`} style={{ fontWeight: 600 }}>
              Start Preserving
              <br />
              <span className="bg-gradient-to-r from-[#6B8E7F] via-[#8BAAA0] to-[#C0D4DD] bg-clip-text text-transparent">
                What Matters
              </span>
            </h2>
            
            <p className={`text-xl mb-10 max-w-2xl mx-auto ${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}`}>
              Create your archive in minutes. Invite your group. Start building memories that last.
            </p>

            <Button
              onClick={onCreateArchive}
              className="group relative px-10 py-7 text-xl overflow-hidden bg-gradient-to-r from-[#6B8E7F] to-[#5A7A6D] hover:from-[#5A7A6D] hover:to-[#4A6A5D] text-white border-0 transition-all duration-300 shadow-lg hover:shadow-xl hover:shadow-[#6B8E7F]/20"
            >
              <span className="relative z-10 flex items-center gap-2">
                <Archive className="w-6 h-6" />
                Create Your Archive
              </span>
            </Button>

            <p className={`text-sm mt-6 ${theme === 'dark' ? 'text-[#8BAAA0]/70' : 'text-[#5A7A6D]/70'}`}>
              No credit card required to start
            </p>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className={`border-t backdrop-blur-sm ${
        theme === 'dark'
          ? 'border-[#8BAAA0]/20 bg-[#0d211a]/50'
          : 'border-[#6B8E7F]/20 bg-white/30'
      }`}>
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#6B8E7F] to-[#5A7A6D] flex items-center justify-center">
                  <Archive className="w-4 h-4 text-white" />
                </div>
                <span className={`text-xl ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#1a3329]'}`} style={{ fontWeight: 600 }}>Project Archive</span>
              </div>
              <p className={`text-sm ${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}`}>
                Preserve what matters, together.
              </p>
            </div>
            
            <div>
              <h4 className={`text-sm mb-3 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#1a3329]'}`} style={{ fontWeight: 600 }}>Product</h4>
              <ul className="space-y-2">
                <li>
                  <button 
                    onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
                    className={`text-sm transition-colors ${
                      theme === 'dark'
                        ? 'text-[#8BAAA0] hover:text-[#C0D4DD]'
                        : 'text-[#5A7A6D] hover:text-[#8B9AA8]'
                    }`}
                  >
                    How It Works
                  </button>
                </li>
                <li>
                  <button 
                    onClick={onCreateArchive}
                    className={`text-sm transition-colors ${
                      theme === 'dark'
                        ? 'text-[#8BAAA0] hover:text-[#C0D4DD]'
                        : 'text-[#5A7A6D] hover:text-[#8B9AA8]'
                    }`}
                  >
                    Create Archive
                  </button>
                </li>
                <li>
                  <button 
                    onClick={() => onJoinArchive?.()}
                    className={`text-sm transition-colors ${
                      theme === 'dark'
                        ? 'text-[#8BAAA0] hover:text-[#C0D4DD]'
                        : 'text-[#5A7A6D] hover:text-[#8B9AA8]'
                    }`}
                  >
                    Join Archive
                  </button>
                </li>
              </ul>
            </div>
            
            <div>
              <h4 className={`text-sm mb-3 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#1a3329]'}`} style={{ fontWeight: 600 }}>Legal</h4>
              <ul className="space-y-2">
                <li>
                  <button 
                    onClick={() => window.dispatchEvent(new CustomEvent('showTerms'))}
                    className={`text-sm transition-colors ${
                      theme === 'dark'
                        ? 'text-[#8BAAA0] hover:text-[#C0D4DD]'
                        : 'text-[#5A7A6D] hover:text-[#8B9AA8]'
                    }`}
                  >
                    Terms of Service
                  </button>
                </li>
                <li>
                  <a 
                    href="mailto:support@studiostills.io"
                    className={`text-sm transition-colors ${
                      theme === 'dark'
                        ? 'text-[#8BAAA0] hover:text-[#C0D4DD]'
                        : 'text-[#5A7A6D] hover:text-[#8B9AA8]'
                    }`}
                  >
                    Contact Us
                  </a>
                </li>
              </ul>
            </div>
          </div>
          
          <div className={`pt-8 border-t text-center ${
            theme === 'dark' ? 'border-[#8BAAA0]/20' : 'border-[#6B8E7F]/20'
          }`}>
            <p className={`text-sm ${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}`}>
              © 2026 Project Archive. Built for preservation, not profit.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}