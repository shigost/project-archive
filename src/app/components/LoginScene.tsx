import { motion, useInView } from 'motion/react';
import { Lock, Mail, Eye, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { PhoneFrame } from './PhoneFrame';
import logoMark from 'figma:asset/a6aa1118cb7d1863174fa74104b9197b492db75a.png';
import { useState, useEffect, useRef } from 'react';
import { ChatBubble } from './ChatBubble';
import { StatusBar } from './StatusBar';

interface LoginSceneProps {
  theme: 'dark' | 'light';
}

export function LoginScene({ theme }: LoginSceneProps) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, margin: "-200px" });
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const currentUserIndexRef = useRef(0);

  // Array of family member emails to rotate through
  const familyEmails = [
    'sarah.williams@outlook.com',
    'emma.davis@gmail.com',
    'michael.smith@yahoo.com',
    'jessica.martinez@gmail.com',
    'emily.johnson@hotmail.com',
  ];

  useEffect(() => {
    if (!isInView) {
      // Reset state when out of view
      setUsername('');
      setPassword('');
      setIsLoading(false);
      setIsSuccess(false);
      currentUserIndexRef.current = 0;
      return;
    }

    const runAnimation = () => {
      // Reset everything first
      setUsername('');
      setPassword('');
      setIsLoading(false);
      setIsSuccess(false);

      const fullUsername = familyEmails[currentUserIndexRef.current];

      // Type username
      let index = 0;
      const usernameTimer = setInterval(() => {
        if (index <= fullUsername.length) {
          setUsername(fullUsername.slice(0, index));
          index++;
        } else {
          clearInterval(usernameTimer);
          // Type password
          setTimeout(() => {
            let dots = '';
            const passwordTimer = setInterval(() => {
              if (dots.length < 8) {
                dots += '•';
                setPassword(dots);
              } else {
                clearInterval(passwordTimer);
                // Show loading
                setTimeout(() => {
                  setIsLoading(true);
                  // Show success
                  setTimeout(() => {
                    setIsLoading(false);
                    setIsSuccess(true);
                    // Pause for 2.5 seconds then restart with next user
                    setTimeout(() => {
                      currentUserIndexRef.current = (currentUserIndexRef.current + 1) % familyEmails.length;
                      runAnimation();
                    }, 2500);
                  }, 2000);
                }, 600);
              }
            }, 120);
          }, 400);
        }
      }, 70);

      return usernameTimer;
    };

    const timer = runAnimation();
    return () => clearInterval(timer);
  }, [isInView]);

  return (
    <section ref={ref} className="min-h-screen flex items-center justify-center py-20 px-4" style={{ position: 'relative' }}>
      <div className="w-full max-w-6xl flex flex-col lg:grid lg:grid-cols-12 gap-8 items-center mx-auto">
        {/* Left chat bubbles */}
        <div className="hidden lg:block lg:col-span-3">
          <ChatBubble side="left" delay={0.3} theme={theme}>
            "A space that's truly ours."
          </ChatBubble>
          <ChatBubble side="left" delay={0.6} theme={theme}>
            "Where everyone belongs."
          </ChatBubble>
        </div>

        {/* Center mockup */}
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

                {/* Login content */}
                <div className="px-8 py-12 flex-1 flex flex-col relative">
                  {/* Industrial grid overlay */}
                  <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(107,142,127,0.02)_50%,transparent_100%)] pointer-events-none" 
                       style={{ backgroundSize: '40px 40px' }} />
                  
                  {!isSuccess ? (
                    <>
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center mb-12 relative"
                      >
                          <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center relative">
                            <div className={`absolute -inset-1 rounded-full blur-md ${
                              theme === 'dark' 
                                ? 'bg-gradient-to-br from-[#8BAAA0]/20 to-[#6B8E7F]/10' 
                                : 'bg-gradient-to-br from-[#6B8E7F]/40 to-[#5A7A6D]/25'
                            }`} />
                            <img src={logoMark} alt="Project Archive" className="w-full h-full object-contain relative" />
                          </div>
                          <h2 className={`text-lg mb-1 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#2d4238]'}`}>Welcome Back</h2>
                          <p className={`text-xs ${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}`}>Sign in to continue</p>
                        </motion.div>

                        <div className="space-y-3 flex-1 relative">
                          <div>
                            <label className={`text-[10px] uppercase tracking-wider mb-1.5 block ${
                              theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'
                            }`}>Email</label>
                            <div 
                              style={{
                                backgroundColor: theme === 'dark' ? 'rgba(30, 41, 59, 0.3)' : 'rgba(255, 255, 255, 0.5)',
                                borderColor: theme === 'dark' ? 'rgba(107, 142, 127, 0.3)' : 'rgba(107, 142, 127, 0.4)'
                              }}
                              className="rounded-xl p-3 border backdrop-blur-sm relative overflow-hidden"
                            >
                              <div className="absolute inset-0 bg-gradient-to-r from-[#6B8E7F]/5 to-transparent" />
                              <p className={`text-sm ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#2d4238]'}`} style={{ position: 'relative' }}>{username}</p>
                            </div>
                          </div>

                          <div>
                            <label className={`text-[10px] uppercase tracking-wider mb-1.5 block ${
                              theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'
                            }`}>Password</label>
                            <div 
                              style={{
                                backgroundColor: theme === 'dark' ? 'rgba(30, 41, 59, 0.3)' : 'rgba(255, 255, 255, 0.5)',
                                borderColor: theme === 'dark' ? 'rgba(107, 142, 127, 0.3)' : 'rgba(107, 142, 127, 0.4)'
                              }}
                              className="rounded-xl p-3 border backdrop-blur-sm relative overflow-hidden"
                            >
                              <div className="absolute inset-0 bg-gradient-to-r from-[#6B8E7F]/5 to-transparent" />
                              <p className={`tracking-widest text-sm ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#2d4238]'}`} style={{ position: 'relative' }}>{password}</p>
                            </div>
                          </div>

                          <motion.button
                            animate={isLoading ? { scale: [1, 0.98, 1] } : {}}
                            transition={{ duration: 0.5, repeat: isLoading ? Infinity : 0 }}
                            className="w-full bg-gradient-to-r from-[#6B8E7F] to-[#5A7A6D] hover:from-[#7A9D8F] hover:to-[#6B8E7F] text-[#E8F1ED] rounded-xl p-3 mt-6 flex items-center justify-center gap-2 relative overflow-hidden group transition-all shadow-lg shadow-[#6B8E7F]/20"
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-[#D4A574]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                            {isLoading ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin relative" />
                                <span className="relative text-sm font-medium">Signing in...</span>
                              </>
                            ) : (
                              <span className="relative text-sm font-medium">Sign In</span>
                            )}
                          </motion.button>
                        </div>
                    </>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex-1 flex items-center justify-center relative"
                    >
                      <div className="text-center">
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", duration: 0.6 }}
                          className="w-20 h-20 bg-gradient-to-br from-[#6B8E7F] to-[#5A7A6D] rounded-full mx-auto mb-6 flex items-center justify-center relative shadow-lg shadow-[#6B8E7F]/30"
                        >
                          <div className="absolute -inset-1 rounded-full bg-gradient-to-br from-[#8BAAA0]/30 to-transparent blur-md" />
                          <svg className="w-10 h-10 text-[#E8F1ED] relative" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        </motion.div>
                        <h3 className={`text-lg font-medium ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#2d4238]'}`}>Welcome Home</h3>
                        <p className={`text-sm mt-2 ${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}`}>Loading your archive...</p>
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>
            </PhoneFrame>
          </motion.div>
        </div>

        {/* Right chat bubbles */}
        <div className="hidden lg:block lg:col-span-3">
          <ChatBubble side="right" delay={0.9} theme={theme}>
            Private. Protected. Preserved.
          </ChatBubble>
          <ChatBubble side="right" delay={1.2} theme={theme}>
            No ads. No algorithms. Just us.
          </ChatBubble>
        </div>
      </div>
    </section>
  );
}