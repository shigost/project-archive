import { motion } from 'motion/react';

interface FooterProps {
  theme: 'dark' | 'light';
}

export function Footer({ theme }: FooterProps) {
  return (
    <motion.footer
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      className={`relative z-10 py-8 px-4 border-t ${
        theme === 'dark' ? 'border-[#6B8E7F]/10' : 'border-[#6B8E7F]/20'
      }`}
    >
      <div className="max-w-6xl mx-auto flex flex-col items-center gap-2 text-sm text-center">
        <p className={theme === 'dark' ? 'text-[#B8D4C8]/50' : 'text-[#3d5850]'}>
          © 2025 Studio Stills. Project Archive™ is a proprietary platform by Studio Stills. All rights reserved.
        </p>
        <a
          href="https://studiostills.io"
          target="_blank"
          rel="noopener noreferrer"
          className={`transition-colors ${
            theme === 'dark' 
              ? 'text-[#6B8E7F] hover:text-[#5A7A6D]' 
              : 'text-[#5A7A6D] hover:text-[#4A6B5C]'
          }`}
        >
          Visit Studio Stills →
        </a>
      </div>
    </motion.footer>
  );
}
