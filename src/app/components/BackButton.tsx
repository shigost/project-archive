import { ArrowLeft } from 'lucide-react';
import { cn } from './ui/utils';
import { useState } from 'react';

interface BackButtonProps {
  onClick: () => void;
  theme: any;
  label?: string | null;
  className?: string;
}

export function BackButton({ onClick, theme, label = null, className }: BackButtonProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "group flex items-center gap-2 rounded-full border transition-all duration-300 shadow-sm backdrop-blur-md px-4 py-2 text-sm font-medium",
        !label && "px-2 py-2", // Adjust padding for icon-only
        className
      )}
      style={{
        backgroundColor: isHovered ? theme.primary : theme.primaryMuted,
        borderColor: isHovered ? theme.primary : theme.border,
        color: isHovered ? '#ffffff' : theme.text,
      }}
    >
      <ArrowLeft 
        className={cn("w-4 h-4 transition-transform group-hover:-translate-x-1", !label && "w-5 h-5")} 
        style={{ color: isHovered ? '#ffffff' : theme.primary }}
      />
      {label && <span>{label}</span>}
    </button>
  );
}
