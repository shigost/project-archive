import { motion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Quote } from 'lucide-react';
import { aboutScenePhotos } from '../data/familyData';

interface AboutSceneProps {
  theme: 'dark' | 'light';
}

export function AboutScene({ theme }: AboutSceneProps) {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);
  const y = useTransform(scrollYProgress, [0, 0.2], [50, 0]);

  return (
    <section ref={containerRef} className="min-h-screen py-32 px-4 relative" style={{ position: 'relative' }}>
      <motion.div 
        style={{ opacity }}
        className="max-w-4xl mx-auto"
      >
        {/* Article Header */}
        <motion.div 
          style={{ y }}
          className="text-center mb-16 relative"
        >
          {/* Chrome accent line above header */}
          <div className={`h-1 w-32 mx-auto mb-8 rounded-full bg-gradient-to-r ${
            theme === 'dark' 
              ? 'from-transparent via-[#8BAAA0]/60 to-transparent' 
              : 'from-transparent via-[#6B8E7F]/60 to-transparent'
          }`} />
          
          <p className={`text-sm tracking-widest uppercase mb-4 ${
            theme === 'dark' ? 'text-[#6B8E7F]' : 'text-[#5A7A6D]'
          }`}>How It Works</p>
          <h2 className={`text-5xl md:text-6xl mb-6 tracking-tight ${
            theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#2d4238]'
          }`}>
            Project Archive
          </h2>
          <p className={`text-xl max-w-2xl mx-auto leading-relaxed ${
            theme === 'dark' ? 'text-[#B8D4C8]' : 'text-[#3d5850]'
          }`}>
            Build and preserve shared memory together
          </p>
          
          {/* Chrome accent line below header */}
          <div className={`h-1 w-24 mx-auto mt-8 rounded-full bg-gradient-to-r ${
            theme === 'dark' 
              ? 'from-transparent via-[#8BAAA0]/60 to-transparent' 
              : 'from-transparent via-[#6B8E7F]/60 to-transparent'
          }`} />
        </motion.div>

        {/* Article Content */}
        <div className="space-y-40">
          {/* Section 1 - The Problem */}
          <motion.article
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            {/* Hero Image - Full Width Landscape */}
            <motion.div
              whileHover={{ scale: 1.01 }}
              transition={{ duration: 0.3 }}
              className="relative aspect-[5/3] rounded-3xl overflow-hidden shadow-2xl"
            >
              <ImageWithFallback
                src={aboutScenePhotos.image1_problem}
                alt="Family memories"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1a3329]/60 to-transparent" />
            </motion.div>

            {/* Text Content Below */}
            <div className="max-w-4xl mx-auto">
              <h3 className={`text-3xl md:text-4xl mb-6 ${
                theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#2d4238]'
              }`}>
                Your real life isn't on social media
              </h3>
              <div className={`space-y-4 leading-relaxed text-lg ${
                theme === 'dark' ? 'text-[#B8D4C8]' : 'text-[#3d5850]'
              }`}>
                <p>
                  Your real memories aren't on Instagram. They're in private texts, camera rolls, and conversations with your inner circle.
                  The candid laughs, messy dinners, unflattering photos that capture genuine joy all stay buried because they don't fit social media's performance culture.
                </p>
                <p>
                  And they're disappearing. Lost phones, forgotten passwords, platform changes. 
                  The moments that matter most, the unfiltered and beautifully imperfect ones, have nowhere safe to live.
                </p>
                <div className={`border-l-4 p-6 rounded-r-lg space-y-3 my-8 ${
                  theme === 'dark' 
                    ? 'bg-[#1a3329]/50 border-[#6B8E7F]' 
                    : 'bg-[#E8F1ED]/60 border-[#5A7A6D]'
                }`}>
                  <p className={theme === 'dark' ? 'text-[#6B8E7F]' : 'text-[#3d5850]'}>
                    When only your inner circle can see, you stop curating and start capturing reality.
                  </p>
                </div>
                <p>
                  You deserve a safe space where your people can share the real moments. Permission to be yourselves without 
                  performing for strangers. A home for memories that actually matter.
                </p>
              </div>
            </div>
          </motion.article>

          {/* Section 2 - Social Media Problem */}
          <motion.article
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto"
          >
            {/* Candid Pool Photo - Contrast to the picturesque first photo */}
            <motion.div
              whileHover={{ scale: 1.01 }}
              transition={{ duration: 0.3 }}
              className="relative aspect-video rounded-3xl overflow-hidden shadow-2xl mb-8"
            >
              <ImageWithFallback
                src={aboutScenePhotos.image1b_realMoments}
                alt="Genuine moments - kids being silly at the pool"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1a3329]/60 to-transparent" />
            </motion.div>

            <div className={`backdrop-blur-sm border rounded-2xl p-8 md:p-12 ${
            theme === 'dark' 
              ? 'bg-[#1a3329]/30 border-[#6B8E7F]/20' 
              : 'bg-white/70 border-[#6B8E7F]/30 shadow-lg shadow-[#6B8E7F]/5'
          }`}>
              <Quote className={`w-12 h-12 mb-6 ${
                theme === 'dark' ? 'text-[#6B8E7F]' : 'text-[#5A7A6D]'
              }`} />
              <h3 className={`text-3xl mb-6 ${
                theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#2d4238]'
              }`}>
                The problem with public platforms
              </h3>
              <div className={`space-y-4 leading-relaxed ${
                theme === 'dark' ? 'text-[#B8D4C8]' : 'text-[#3d5850]'
              }`}>
                <p>
                  Public platforms don't promote genuine human moments because they can't monetize them. Algorithms push 
                  viral content, divisive content, content that can be capitalized on. Your reunion photo? Buried. 
                  A heated political take? Amplified.
                </p>
                <p>
                  The candid laugh with your best friend gets three likes. The rage bait gets three million views. 
                  This isn't an accident. It's the business model. Controversy keeps people scrolling. Authenticity doesn't.
                </p>
                <p>
                  Your real moments don't just get lost in the noise. They get actively deprioritized because they don't 
                  drive engagement metrics that sell ads.
                </p>
                <p className={`italic ${
                  theme === 'dark' ? 'text-[#6B8E7F]' : 'text-[#5A7A6D]'
                }`}>
                  What if your circle had its own space, where genuine moments got the attention they deserve?
                </p>
              </div>
            </div>
          </motion.article>

          {/* Section 3 - The Solution */}
          <motion.article
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="grid md:grid-cols-2 gap-8 items-center"
          >
            <div>
              <motion.div
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.3 }}
                className="relative aspect-[4/5] rounded-2xl overflow-hidden shadow-2xl"
              >
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1758274525887-d95d19269f76?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx5b2dhJTIwY2xhc3MlMjBvdXRkb29yJTIwZ3JvdXB8ZW58MXx8fHwxNzY5MTQ2MzYxfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                  alt="Community gathering"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1a3329]/70 to-transparent" />
              </motion.div>
            </div>
            <div>
              <h3 className={`text-3xl mb-6 ${
                theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#2d4238]'
              }`}>
                Introducing Project Archive
              </h3>
              <div className={`space-y-4 leading-relaxed ${
                theme === 'dark' ? 'text-[#B8D4C8]' : 'text-[#3d5850]'
              }`}>
                <p>
                  You deserve a space that feels like home.
                </p>
                <p>
                  Project Archive is a secure, private platform where communities gather without the noise—no algorithms, no ads, no performing for strangers. Just real connection, preserved beautifully.
                </p>
                <p>
                  Your curated gathering space. Where your circle creates memories that last. Where technology serves belonging, not profit.
                </p>
                <p className={theme === 'dark' ? 'text-[#6B8E7F]' : 'text-[#4A6B5C]'}>
                  This is the future we're building.
                </p>
                <ul className="space-y-3 my-6">
                  {[
                    { icon: '📸', text: 'All your photos and videos in one beautiful archive' },
                    { icon: '🗓️', text: 'Shared calendar for events, milestones, and gatherings' },
                    { icon: '💬', text: 'Comment threads that stay organized and easy to find' },
                    { icon: '🩵', text: 'Every member gets their own profile and voice' },
                  ].map((item, index) => (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-start gap-3"
                    >
                      <span className="text-2xl flex-shrink-0">{item.icon}</span>
                      <span>{item.text}</span>
                    </motion.li>
                  ))}
                </ul>
                <p className={theme === 'dark' ? 'text-[#6B8E7F]' : 'text-[#4A6B5C]'}>
                  Chronological, intentional, and calm. Everything appears where it belongs.
                </p>
                <div className={`rounded-lg p-4 mt-6 ${
                  theme === 'dark' 
                    ? 'bg-gradient-to-r from-[#6B8E7F]/10 to-[#5A7A6D]/10 border border-[#6B8E7F]/20' 
                    : 'bg-gradient-to-r from-[#B8D4C8]/30 to-[#C9E4D8]/30 border border-[#5A7A6D]/40'
                }`}>
                  <p className={`text-sm ${
                    theme === 'dark' ? 'text-[#6B8E7F]' : 'text-[#3d5850]'
                  }`}>
                    The prototype you're about to see shows how Project Archive could work for your circle.
                  </p>
                </div>
              </div>
            </div>
          </motion.article>

          {/* Section 4 - The Benefits */}
          <motion.article
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto"
          >
            <h3 className={`text-3xl mb-8 text-center ${
              theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#2d4238]'
            }`}>
              What this means for your circle
            </h3>
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              {[
                { 
                  stat: 'Everything together', 
                  desc: 'Photos, events, and conversations in one place',
                  source: ''
                },
                { 
                  stat: 'Truly private', 
                  desc: 'Invite-only access for your people',
                  source: ''
                },
                { 
                  stat: 'Built to last', 
                  desc: 'Your history stays safe and accessible',
                  source: ''
                },
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className={`backdrop-blur-sm border rounded-xl p-6 text-center ${
                    theme === 'dark' 
                      ? 'bg-[#1a3329]/40 border-[#6B8E7F]/20' 
                      : 'bg-white/70 border-[#6B8E7F]/30 shadow-md'
                  }`}
                >
                  <p className={`text-2xl mb-3 ${
                    theme === 'dark' ? 'text-[#6B8E7F]' : 'text-[#5A7A6D]'
                  }`}>{item.stat}</p>
                  <p className={`text-sm ${
                    theme === 'dark' ? 'text-[#B8D4C8]' : 'text-[#3d5850]'
                  }`}>{item.desc}</p>
                </motion.div>
              ))}
            </div>
            <div className={`leading-relaxed space-y-4 ${
              theme === 'dark' ? 'text-[#B8D4C8]' : 'text-[#3d5850]'
            }`}>
              <p>
                Imagine being able to pull up any photo from the last five years in seconds. 
                Or seeing when everyone's birthdays are without digging through old texts.
              </p>
              <p className={`text-lg text-center ${
                theme === 'dark' ? 'text-[#6B8E7F]' : 'text-[#5A7A6D]'
              }`}>
                Project Archive gives you a space that grows with your community.
              </p>
            </div>
          </motion.article>

          {/* Section 5 - Why Now */}
          <motion.article
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="grid md:grid-cols-2 gap-8 items-center"
          >
            <div className="order-2 md:order-1">
              <h3 className={`text-3xl mb-6 ${
                theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#2d4238]'
              }`}>
                You already have the moments
              </h3>
              <div className={`space-y-4 leading-relaxed ${
                theme === 'dark' ? 'text-[#B8D4C8]' : 'text-[#3d5850]'
              }`}>
                <p>
                  That camping trip from 2015. The reunion last summer. Your friend's wedding. The moments already exist, 
                  scattered across phones and conversations. They just don't have a home yet.
                </p>
                <p>
                  Most people never start because it feels overwhelming. Where do you even begin? What if nobody participates? 
                  What if you're the only one who cares about preserving this?
                </p>
                <p>
                  But here's what actually happens: you create the space, invite your people, and someone drops in that photo 
                  you forgot existed. Then someone else adds their version of the same night. Suddenly you're all remembering together.
                </p>
                <div className={`rounded-xl p-6 my-8 ${
                  theme === 'dark' 
                    ? 'bg-gradient-to-r from-[#6B8E7F]/20 to-[#5A7A6D]/20 border border-[#6B8E7F]/30' 
                    : 'bg-gradient-to-r from-[#B8D4C8]/40 to-[#C9E4D8]/40 border border-[#5A7A6D]/40'
                }`}>
                  <p className={`text-lg ${
                    theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#2d4238]'
                  }`}>
                    The hardest part is giving yourself permission to start.
                  </p>
                  <p className={`mt-2 ${
                    theme === 'dark' ? 'text-[#6B8E7F]' : 'text-[#5A7A6D]'
                  }`}>
                    Once you do, the memories find their way home.
                  </p>
                </div>
              </div>
            </div>
            <div className="order-1 md:order-2">
              <motion.div
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.3 }}
                className="relative aspect-[4/5] rounded-2xl overflow-hidden shadow-2xl"
              >
                <ImageWithFallback
                  src={aboutScenePhotos.image3_whyNow}
                  alt="Family memories"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1a3329]/70 to-transparent" />
              </motion.div>
            </div>
          </motion.article>

          {/* About Project Archive */}
          <motion.article
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto"
          >
            <div className={`backdrop-blur-sm border rounded-2xl p-8 md:p-12 ${
              theme === 'dark' 
                ? 'bg-[#1a3329]/30 border-[#6B8E7F]/20' 
                : 'bg-white/70 border-[#6B8E7F]/30 shadow-lg shadow-[#6B8E7F]/5'
            }`}>
              <h3 className={`text-3xl mb-6 ${
                theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#2d4238]'
              }`}>
                How Project Archive Works
              </h3>
              <div className={`space-y-4 leading-relaxed ${
                theme === 'dark' ? 'text-[#B8D4C8]' : 'text-[#3d5850]'
              }`}>
                <p>
                  Project Archive is a subscription platform by Studio Stills that lets you create or join private shared archives in seconds.
                </p>
                <p>
                  You can <strong>create a new archive</strong> and invite your people, or <strong>join an existing one</strong> with an invite code. 
                  Archives are invite-only spaces where memories live, conversations flow, and nothing gets lost.
                </p>
                <p>
                  Think of it like starting a group, except everything has a place over time. Photos don't disappear into feeds. 
                  Events stay organized. Stories don't get buried.
                </p>
                <p className={`text-sm italic ${
                  theme === 'dark' ? 'text-[#6B8E7F]' : 'text-[#5A7A6D]'
                }`}>
                  Built for keeping, not performing. Designed for real relationships.
                </p>
              </div>
            </div>
          </motion.article>

          {/* Closing Statement */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-3xl mx-auto py-16"
          >
            <div className={`h-px bg-gradient-to-r from-transparent to-transparent mb-12 ${
              theme === 'dark' ? 'via-[#6B8E7F]' : 'via-[#5A7A6D]'
            }`} />
            <p className={`text-3xl md:text-4xl mb-6 leading-relaxed ${
              theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#2d4238]'
            }`}>
              You deserve your own corner of the internet.
            </p>
            <p className={`text-2xl mb-4 ${
              theme === 'dark' ? 'text-[#6B8E7F]' : 'text-[#5A7A6D]'
            }`}>
              A place where you're free to be you.
            </p>
            <p className={`text-lg leading-relaxed ${
              theme === 'dark' ? 'text-[#B8D4C8]' : 'text-[#4A6B5C]'
            }`}>
              That's what Project Archive is built to be.
            </p>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}