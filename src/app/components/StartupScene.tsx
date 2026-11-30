import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import logoFull from 'figma:asset/8fdb9dbb8287a068075af4946eba666f629db904.png';
import { Button } from './ui/button';

interface StartupSceneProps {
  theme: 'dark' | 'light';
  onGetStarted: () => void;
  onLogin?: () => void;
}

export function StartupScene({ theme, onGetStarted, onLogin }: StartupSceneProps) {
  const [text, setText] = useState('');
  const fullText = "A shared archive for the people who matter most.";

  useEffect(() => {
    let index = 0;
    const timer = setInterval(() => {
      if (index <= fullText.length) {
        setText(fullText.slice(0, index));
        index++;
      } else {
        clearInterval(timer);
      }
    }, 50);

    return () => clearInterval(timer);
  }, []);

  return (
    <section className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden" style={{ position: 'relative' }}>
      {/* Login button in top right corner */}
      {onLogin && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="fixed top-4 left-4 sm:top-8 sm:right-32 z-20"
        >
          <Button
            onClick={onLogin}
            variant="ghost"
            className={`h-10 px-5 py-2 rounded-full backdrop-blur-sm border transition-all duration-300 ${
              theme === 'dark' 
                ? 'text-[#E8F1ED] border-[#6B8E7F]/30 hover:bg-[#6B8E7F]/10 hover:border-[#6B8E7F]/50' 
                : 'text-[#2d4238] border-[#6B8E7F]/30 hover:bg-[#6B8E7F]/10 hover:border-[#6B8E7F]/50'
            }`}
          >
            Log In
          </Button>
        </motion.div>
      )}

      {/* Industrial grid background */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute inset-0" 
             style={{
               backgroundImage: `linear-gradient(${theme === 'dark' ? 'rgba(107,142,127,0.1)' : 'rgba(90,122,109,0.1)'} 1px, transparent 1px),
                                 linear-gradient(90deg, ${theme === 'dark' ? 'rgba(107,142,127,0.1)' : 'rgba(90,122,109,0.1)'} 1px, transparent 1px)`,
               backgroundSize: '40px 40px'
             }} 
        />
      </div>

      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="relative z-10 flex flex-col items-center"
      >
        {/* Logo with chrome accents */}
        <motion.div
          className="relative max-w-[80vw]"
          animate={{
            filter: [
              'drop-shadow(0 0 20px rgba(107, 142, 127, 0.3))',
              'drop-shadow(0 0 35px rgba(107, 142, 127, 0.4))',
              'drop-shadow(0 0 20px rgba(107, 142, 127, 0.3))',
            ],
          }}
          transition={{ duration: 4, repeat: Infinity }}
        >
          {/* Chrome corner accents */}
          <div className="absolute -top-2 -left-2 sm:-top-4 sm:-left-4 w-6 h-6 sm:w-16 sm:h-16 border-l-2 border-t-2 sm:border-l-4 sm:border-t-4 border-[#8BAAA0]/40 rounded-tl-xl sm:rounded-tl-2xl" />
          <div className="absolute -top-2 -right-2 sm:-top-4 sm:-right-4 w-6 h-6 sm:w-16 sm:h-16 border-r-2 border-t-2 sm:border-r-4 sm:border-t-4 border-[#8BAAA0]/40 rounded-tr-xl sm:rounded-tr-2xl" />
          <div className="absolute -bottom-2 -left-2 sm:-bottom-4 sm:-left-4 w-6 h-6 sm:w-16 sm:h-16 border-l-2 border-b-2 sm:border-l-4 sm:border-b-4 border-[#8BAAA0]/40 rounded-bl-xl sm:rounded-bl-2xl" />
          <div className="absolute -bottom-2 -right-2 sm:-bottom-4 sm:-right-4 w-6 h-6 sm:w-16 sm:h-16 border-r-2 border-b-2 sm:border-r-4 sm:border-b-4 border-[#8BAAA0]/40 rounded-br-xl sm:rounded-br-2xl" />
          
          <div className={`p-5 sm:p-12 rounded-3xl backdrop-blur-sm border-2 shadow-2xl relative ${
            theme === 'dark'
              ? 'bg-[#1a3329]/50 border-[#6B8E7F]/30 shadow-[#6B8E7F]/20'
              : 'bg-white/70 border-[#6B8E7F]/30 shadow-[#6B8E7F]/10'
          }`}>
            {/* Metallic grid overlay on card */}
            <div className="absolute inset-0 rounded-3xl bg-[linear-gradient(45deg,transparent_0%,rgba(139,170,160,0.03)_50%,transparent_100%)] pointer-events-none" 
                 style={{ backgroundSize: '30px 30px' }} />
            
            <img 
              src={logoFull} 
              alt="Project Archive" 
              className="w-32 h-32 sm:w-96 sm:h-96 object-contain relative z-10"
            />
          </div>
        </motion.div>

        {/* Subtle Studio Stills credit */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.8 }}
          className="mt-4 text-center"
        >
          <p className={`text-xs tracking-wider opacity-40 ${
            theme === 'dark' ? 'text-[#B8D4C8]' : 'text-[#6B8E7F]'
          }`}>
            BROUGHT TO YOU BY{' '}
            <a 
              href="https://studiostills.io" 
              target="_blank" 
              rel="noopener noreferrer"
              className="hover:opacity-100 transition-opacity underline"
            >
              STUDIO STILLS
            </a>
          </p>
        </motion.div>
      </motion.div>

      {/* Typing text */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 1 }}
        className="mt-6 sm:mt-12 text-center max-w-2xl px-4 min-h-[3rem]"
      >
        <p className={`text-lg sm:text-xl ${
          theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#2d4238]'
        }`}>
          {text}
          <motion.span
            animate={{ opacity: [1, 0] }}
            transition={{ duration: 0.8, repeat: Infinity }}
            className={`inline-block w-0.5 h-6 ml-1 align-middle ${
              theme === 'dark' ? 'bg-[#6B8E7F]' : 'bg-[#6B8E7F]'
            }`}
          />
        </p>
      </motion.div>

      {/* Get Started Button */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.5, duration: 1 }}
        className="mt-6 sm:mt-12 flex items-center gap-4 mb-20 sm:mb-0"
      >
        <Button
          onClick={onGetStarted}
          className={`relative overflow-hidden bg-[#6B8E7F] text-white px-6 py-3 rounded-full shadow-lg ${
            theme === 'dark' ? 'shadow-[#6B8E7F]/20' : 'shadow-[#6B8E7F]/10'
          } group transition-all duration-300 hover:bg-[#5A7A6D] hover:shadow-2xl hover:shadow-[#6B8E7F]/30`}
        >
          {/* Chrome shine effect on hover */}
          <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out bg-gradient-to-r from-transparent via-white/30 to-transparent" />
          
          {/* Button text */}
          <span className="relative z-10">Get Started</span>
        </Button>
      </motion.div>

      {/* Scroll prompt */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: [0.5, 1, 0.5], y: [0, 10, 0] }}
        transition={{ delay: 3, duration: 2, repeat: Infinity }}
        className="absolute bottom-12 left-1/2 -translate-x-1/2"
      >
        <p className={`text-sm tracking-wide ${
          theme === 'dark' ? 'text-[#B8D4C8]/60' : 'text-[#6B8E7F]/70'
        }`}>scroll to explore</p>
        <div className={`w-6 h-10 border-2 rounded-full mx-auto mt-4 flex items-start justify-center p-2 ${
          theme === 'dark' ? 'border-[#6B8E7F]/30' : 'border-[#6B8E7F]/40'
        }`}>
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className={`w-1.5 h-1.5 rounded-full ${
              theme === 'dark' ? 'bg-[#6B8E7F]' : 'bg-[#6B8E7F]'
            }`}
          />
        </div>
      </motion.div>
    </section>
  );
}