import { motion } from 'motion/react';
import { ReactNode } from 'react';

interface ChatBubbleProps {
  children: ReactNode;
  side: 'left' | 'right';
  delay?: number;
  theme?: 'dark' | 'light';
}

export function ChatBubble({ children, side, delay = 0, theme = 'dark' }: ChatBubbleProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: side === 'left' ? -50 : 50 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.6, delay }}
      className={`${
        side === 'left' ? 'text-left' : 'text-right'
      } mb-6`}
    >
      <div
        className={`inline-block max-w-xs px-5 py-4 rounded-2xl backdrop-blur-md border-2 shadow-lg ${
          side === 'left'
            ? theme === 'dark'
              ? 'bg-[#6B8E7F]/90 border-[#8BAAA0]/40 rounded-tl-none shadow-[#6B8E7F]/20 text-white'
              : 'bg-[#E8F1ED]/95 border-[#B8D4C8]/60 rounded-tl-none shadow-[#5A7A6D]/20 text-[#1a3329]'
            : theme === 'dark'
              ? 'bg-[#2d4238]/90 border-[#4A6B5C]/40 rounded-tr-none shadow-[#2d4238]/20 text-[#E8F1ED]'
              : 'bg-[#C9E4D8]/95 border-[#8BAAA0]/60 rounded-tr-none shadow-[#3d5850]/20 text-[#1a3329]'
        }`}
      >
        <p>{children}</p>
      </div>
    </motion.div>
  );
}
