import { ReactNode } from 'react';

interface PhoneFrameProps {
  children: ReactNode;
  className?: string;
  theme?: 'dark' | 'light';
}

export function PhoneFrame({ children, className = '', theme = 'dark' }: PhoneFrameProps) {
  return (
    <div className={`relative ${className} w-full max-w-[85%] sm:max-w-[375px] mx-auto`}>
      {/* Outer frame - realistic iPhone Pro style */}
      <div className="relative w-full aspect-[375/812]">
        {/* Phone body with metallic frame */}
        <div className="absolute inset-0 rounded-[40px] sm:rounded-[55px] bg-gradient-to-br from-[#2c2c2e] via-[#1c1c1e] to-[#000000] shadow-xl sm:shadow-2xl">
          {/* Side buttons and details */}
          {/* Volume buttons */}
          <div className="absolute left-0 top-[18%] w-[2px] sm:w-1 h-[4%] sm:h-8 bg-gradient-to-r from-[#3a3a3c] to-[#2c2c2e] rounded-l" />
          <div className="absolute left-0 top-[23%] w-[2px] sm:w-1 h-[4%] sm:h-8 bg-gradient-to-r from-[#3a3a3c] to-[#2c2c2e] rounded-l" />
          
          {/* Power button */}
          <div className="absolute right-0 top-[22%] w-[2px] sm:w-1 h-[8%] sm:h-16 bg-gradient-to-l from-[#3a3a3c] to-[#2c2c2e] rounded-r" />
          
          {/* Antenna lines */}
          <div className="absolute top-[12%] left-0 w-full h-px bg-gradient-to-r from-transparent via-[#3a3a3c]/50 to-transparent" />
          <div className="absolute bottom-[12%] left-0 w-full h-px bg-gradient-to-r from-transparent via-[#3a3a3c]/50 to-transparent" />
          
          {/* Inner bezel */}
          <div className="absolute inset-[8px] sm:inset-[12px] rounded-[34px] sm:rounded-[48px] overflow-hidden bg-black">
            {/* Screen */}
            <div className={`relative w-full h-full transition-colors duration-500 ${
              theme === 'dark'
                ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950'
                : 'bg-gradient-to-br from-[#FAF7F2] via-[#F5F2EA] to-[#FAF7F2]'
            }`}>
              {/* Dynamic Island / Notch */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 z-50">
                <div className="relative">
                  {/* Main notch shape */}
                  <div className="w-[90px] h-[26px] sm:w-[120px] sm:h-[35px] bg-black rounded-b-[16px] sm:rounded-b-[20px] shadow-lg">
                    {/* Camera */}
                    <div className="absolute top-[8px] left-[18px] sm:top-[12px] sm:left-[25px] w-[8px] h-[8px] sm:w-[10px] sm:h-[10px] rounded-full bg-gradient-to-br from-[#1a1a2e] to-[#0a0a14] ring-1 ring-[#2a2a3e]/50">
                      <div className="absolute inset-[1.5px] sm:inset-[2px] rounded-full bg-gradient-to-br from-blue-900/20 to-purple-900/20" />
                    </div>
                    
                    {/* Speaker grille */}
                    <div className="absolute top-[10px] left-[36px] sm:top-[14px] sm:left-[48px] flex gap-[1px] sm:gap-0.5">
                      {[...Array(12)].map((_, i) => (
                        <div key={i} className="w-[2px] h-[4px] sm:w-[3px] sm:h-[6px] rounded-full bg-[#1a1a2e]" />
                      ))}
                    </div>
                  </div>
                  
                  {/* Notch shadow/depth */}
                  <div className="absolute inset-0 rounded-b-[16px] sm:rounded-b-[20px] bg-gradient-to-b from-black/80 to-transparent pointer-events-none" />
                </div>
              </div>
              
              {/* Screen content */}
              <div className="absolute inset-0">
                {children}
              </div>
              
              {/* Screen glare effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] via-transparent to-transparent pointer-events-none rounded-[34px] sm:rounded-[48px]" />
            </div>
          </div>
          
          {/* Frame highlight */}
          <div className="absolute inset-0 rounded-[40px] sm:rounded-[55px] ring-1 ring-inset ring-white/5 pointer-events-none" />
          
          {/* Metallic shine on edges */}
          <div className="absolute inset-0 rounded-[40px] sm:rounded-[55px] bg-gradient-to-tr from-white/[0.03] via-transparent to-transparent pointer-events-none" />
        </div>
        
        {/* Outer glow/shadow */}
        <div className="absolute inset-0 rounded-[40px] sm:rounded-[55px] shadow-[0_20px_40px_-10px_rgba(0,0,0,0.8)] sm:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)] pointer-events-none" />
      </div>
    </div>
  );
}
