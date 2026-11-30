import { motion } from 'motion/react';

interface ParticleBackgroundProps {
  theme: 'dark' | 'light';
}

export function ParticleBackground({ theme }: ParticleBackgroundProps) {
  // Organic floating particles - like seeds or pollen
  const particles = Array.from({ length: 25 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 3 + 2,
    duration: Math.random() * 25 + 15,
    delay: Math.random() * 5,
  }));

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className={`absolute rounded-full ${
            theme === 'dark' ? 'bg-[#6B8E7F]/15' : 'bg-[#6B8E7F]/20'
          }`}
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: particle.size,
            height: particle.size,
          }}
          animate={{
            y: [0, -40, 0],
            x: [0, Math.random() * 20 - 10, 0],
            opacity: [0.15, 0.4, 0.15],
            scale: [1, 1.3, 1],
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            delay: particle.delay,
            ease: "easeInOut",
          }}
        />
      ))}
      
      {/* Soft natural ambient glows */}
      <motion.div
        className={`absolute top-20 left-10 w-[500px] h-[500px] rounded-full blur-3xl ${
          theme === 'dark' ? 'bg-[#6B8E7F]/8' : 'bg-[#B8D4C8]/25'
        }`}
        animate={{
          scale: [1, 1.15, 1],
          opacity: theme === 'dark' ? [0.2, 0.35, 0.2] : [0.3, 0.45, 0.3],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <motion.div
        className={`absolute bottom-20 right-10 w-[500px] h-[500px] rounded-full blur-3xl ${
          theme === 'dark' ? 'bg-[#4A6B5C]/8' : 'bg-[#C9E4D8]/22'
        }`}
        animate={{
          scale: [1.15, 1, 1.15],
          opacity: theme === 'dark' ? [0.35, 0.2, 0.35] : [0.45, 0.3, 0.45],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      
      {/* Additional warm accent glow */}
      <motion.div
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full blur-3xl ${
          theme === 'dark' ? 'bg-[#5A7A6D]/6' : 'bg-[#E8F1ED]/30'
        }`}
        animate={{
          scale: [1, 1.2, 1],
          opacity: theme === 'dark' ? [0.15, 0.25, 0.15] : [0.25, 0.4, 0.25],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
    </div>
  );
}
