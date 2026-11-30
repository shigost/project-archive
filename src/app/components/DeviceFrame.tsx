import { ReactNode } from 'react';

export type DeviceType = 'iphone' | 'android' | 'ipad' | 'desktop';

interface DeviceFrameProps {
  children: ReactNode;
  device: DeviceType;
  className?: string;
  mode?: 'light' | 'dark';
}

export function DeviceFrame({ children, device, className = '', mode = 'dark' }: DeviceFrameProps) {
  if (device === 'iphone') {
    return <IPhoneFrame className={className} mode={mode}>{children}</IPhoneFrame>;
  }
  
  if (device === 'android') {
    return <AndroidFrame className={className} mode={mode}>{children}</AndroidFrame>;
  }
  
  if (device === 'ipad') {
    return <IPadFrame className={className} mode={mode}>{children}</IPadFrame>;
  }
  
  return <DesktopFrame className={className} mode={mode}>{children}</DesktopFrame>;
}

// iPhone Frame Component
function IPhoneFrame({ children, className = '', mode = 'dark' }: { children: ReactNode; className?: string; mode?: 'light' | 'dark' }) {
  const screenBg = mode === 'light' 
    ? 'bg-gradient-to-br from-gray-50 via-white to-gray-100'
    : 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950';
    
  return (
    <div className={`relative ${className}`}>
      {/* Outer frame - realistic iPhone Pro style */}
      <div className="relative mx-auto" style={{ width: '375px', height: '812px' }}>
        {/* Phone body with metallic frame */}
        <div className="absolute inset-0 rounded-[55px] bg-gradient-to-br from-[#2c2c2e] via-[#1c1c1e] to-[#000000] shadow-2xl">
          {/* Side buttons and details */}
          {/* Volume buttons */}
          <div className="absolute left-0 top-[150px] w-1 h-8 bg-gradient-to-r from-[#3a3a3c] to-[#2c2c2e] rounded-l" />
          <div className="absolute left-0 top-[190px] w-1 h-8 bg-gradient-to-r from-[#3a3a3c] to-[#2c2c2e] rounded-l" />
          
          {/* Power button */}
          <div className="absolute right-0 top-[180px] w-1 h-16 bg-gradient-to-l from-[#3a3a3c] to-[#2c2c2e] rounded-r" />
          
          {/* Antenna lines */}
          <div className="absolute top-[100px] left-0 w-full h-px bg-gradient-to-r from-transparent via-[#3a3a3c]/50 to-transparent" />
          <div className="absolute bottom-[100px] left-0 w-full h-px bg-gradient-to-r from-transparent via-[#3a3a3c]/50 to-transparent" />
          
          {/* Inner bezel */}
          <div className="absolute inset-[12px] rounded-[48px] overflow-hidden bg-black">
            {/* Screen */}
            <div className={`relative w-full h-full ${screenBg}`}>
              {/* Dynamic Island / Notch */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 z-50">
                <div className="relative">
                  {/* Main notch shape */}
                  <div className="w-[120px] h-[35px] bg-black rounded-b-[20px] shadow-lg">
                    {/* Camera */}
                    <div className="absolute top-[12px] left-[25px] w-[10px] h-[10px] rounded-full bg-gradient-to-br from-[#1a1a2e] to-[#0a0a14] ring-1 ring-[#2a2a3e]/50">
                      <div className="absolute inset-[2px] rounded-full bg-gradient-to-br from-blue-900/20 to-purple-900/20" />
                    </div>
                    
                    {/* Speaker grille */}
                    <div className="absolute top-[14px] left-[48px] flex gap-0.5">
                      {[...Array(12)].map((_, i) => (
                        <div key={i} className="w-[3px] h-[6px] rounded-full bg-[#1a1a2e]" />
                      ))}
                    </div>
                  </div>
                  
                  {/* Notch shadow/depth */}
                  <div className="absolute inset-0 rounded-b-[20px] bg-gradient-to-b from-black/80 to-transparent pointer-events-none" />
                </div>
              </div>
              
              {/* Screen content */}
              <div className="absolute inset-0">
                {children}
              </div>
              
              {/* Screen glare effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] via-transparent to-transparent pointer-events-none rounded-[48px]" />
            </div>
          </div>
          
          {/* Frame highlight */}
          <div className="absolute inset-0 rounded-[55px] ring-1 ring-inset ring-white/5 pointer-events-none" />
          
          {/* Metallic shine on edges */}
          <div className="absolute inset-0 rounded-[55px] bg-gradient-to-tr from-white/[0.03] via-transparent to-transparent pointer-events-none" />
        </div>
        
        {/* Outer glow/shadow */}
        <div className="absolute inset-0 rounded-[55px] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)] pointer-events-none" />
      </div>
    </div>
  );
}

// Android Frame Component
function AndroidFrame({ children, className = '', mode = 'dark' }: { children: ReactNode; className?: string; mode?: 'light' | 'dark' }) {
  const screenBg = mode === 'light' 
    ? 'bg-gradient-to-br from-gray-50 via-white to-gray-100'
    : 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950';
    
  return (
    <div className={`relative ${className}`}>
      {/* Outer frame - Android phone style */}
      <div className="relative mx-auto" style={{ width: '375px', height: '812px' }}>
        {/* Phone body */}
        <div className="absolute inset-0 rounded-[45px] bg-gradient-to-br from-[#1a1a1a] via-[#0f0f0f] to-[#000000] shadow-2xl">
          {/* Side buttons */}
          {/* Volume buttons */}
          <div className="absolute right-0 top-[120px] w-1 h-12 bg-gradient-to-l from-[#2a2a2a] to-[#1a1a1a] rounded-r" />
          <div className="absolute right-0 top-[180px] w-1 h-16 bg-gradient-to-l from-[#2a2a2a] to-[#1a1a1a] rounded-r" />
          
          {/* Power button */}
          <div className="absolute right-0 top-[260px] w-1 h-14 bg-gradient-to-l from-[#2a2a2a] to-[#1a1a1a] rounded-r" />
          
          {/* Inner bezel */}
          <div className="absolute inset-[10px] rounded-[38px] overflow-hidden bg-black">
            {/* Screen */}
            <div className={`relative w-full h-full ${screenBg}`}>
              {/* Punch hole camera */}
              <div className="absolute top-[18px] left-1/2 -translate-x-1/2 z-50">
                <div className="w-[12px] h-[12px] rounded-full bg-black ring-[3px] ring-slate-950 shadow-lg" />
              </div>
              
              {/* Screen content */}
              <div className="absolute inset-0">
                {children}
              </div>
              
              {/* Screen glare effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] via-transparent to-transparent pointer-events-none rounded-[38px]" />
            </div>
          </div>
          
          {/* Frame highlight */}
          <div className="absolute inset-0 rounded-[45px] ring-1 ring-inset ring-white/5 pointer-events-none" />
        </div>
        
        {/* Outer glow/shadow */}
        <div className="absolute inset-0 rounded-[45px] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)] pointer-events-none" />
      </div>
    </div>
  );
}

// iPad Frame Component
function IPadFrame({ children, className = '', mode = 'dark' }: { children: ReactNode; className?: string; mode?: 'light' | 'dark' }) {
  const screenBg = mode === 'light' 
    ? 'bg-gradient-to-br from-gray-50 via-white to-gray-100'
    : 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950';
    
  return (
    <div className={`relative ${className}`}>
      {/* Outer frame - iPad style */}
      <div className="relative mx-auto" style={{ width: '768px', height: '1024px' }}>
        {/* Tablet body */}
        <div className="absolute inset-0 rounded-[55px] bg-gradient-to-br from-[#2c2c2e] via-[#1c1c1e] to-[#000000] shadow-2xl">
          {/* Power button */}
          <div className="absolute right-0 top-[200px] w-1 h-20 bg-gradient-to-l from-[#3a3a3c] to-[#2c2c2e] rounded-r" />
          
          {/* Volume buttons */}
          <div className="absolute right-0 top-[300px] w-1 h-16 bg-gradient-to-l from-[#3a3a3c] to-[#2c2c2e] rounded-r" />
          
          {/* Inner bezel */}
          <div className="absolute inset-[14px] rounded-[45px] overflow-hidden bg-black">
            {/* Screen */}
            <div className={`relative w-full h-full ${screenBg}`}>
              {/* Front camera */}
              <div className="absolute top-[20px] left-1/2 -translate-x-1/2 z-50">
                <div className="w-[10px] h-[10px] rounded-full bg-gradient-to-br from-[#1a1a2e] to-[#0a0a14] ring-1 ring-[#2a2a3e]/50">
                  <div className="absolute inset-[2px] rounded-full bg-gradient-to-br from-blue-900/20 to-purple-900/20" />
                </div>
              </div>
              
              {/* Screen content */}
              <div className="absolute inset-0">
                {children}
              </div>
              
              {/* Screen glare effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] via-transparent to-transparent pointer-events-none rounded-[45px]" />
            </div>
          </div>
          
          {/* Frame highlight */}
          <div className="absolute inset-0 rounded-[55px] ring-1 ring-inset ring-white/5 pointer-events-none" />
          
          {/* Metallic shine */}
          <div className="absolute inset-0 rounded-[55px] bg-gradient-to-tr from-white/[0.03] via-transparent to-transparent pointer-events-none" />
        </div>
        
        {/* Outer glow/shadow */}
        <div className="absolute inset-0 rounded-[55px] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)] pointer-events-none" />
      </div>
    </div>
  );
}

// Desktop Frame Component
function DesktopFrame({ children, className = '', mode = 'dark' }: { children: ReactNode; className?: string; mode?: 'light' | 'dark' }) {
  const screenBg = mode === 'light' 
    ? 'bg-gradient-to-br from-gray-50 via-white to-gray-100'
    : 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950';
    
  return (
    <div className={`relative ${className}`}>
      {/* Desktop browser window */}
      <div className="relative mx-auto" style={{ width: '1400px', height: '900px' }}>
        {/* Browser chrome */}
        <div className="absolute inset-0 rounded-xl bg-gradient-to-b from-[#1c1c1e] to-[#0f0f0f] shadow-2xl overflow-hidden">
          {/* Browser top bar */}
          <div className="h-12 bg-gradient-to-b from-[#2c2c2e] to-[#1c1c1e] border-b border-white/5 flex items-center px-4 gap-3">
            {/* Traffic lights */}
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-[#ff5f57]" />
              <div className="w-3 h-3 rounded-full bg-[#febc2e]" />
              <div className="w-3 h-3 rounded-full bg-[#28c840]" />
            </div>
            
            {/* URL bar */}
            <div className="flex-1 mx-4 h-7 bg-[#0f0f0f]/50 rounded-md border border-white/10 flex items-center px-3">
              <svg className="w-3 h-3 text-[#8BAAA0]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span className="text-xs text-[#8BAAA0]">projectarchive.app</span>
            </div>
          </div>
          
          {/* Browser content area */}
          <div className={`absolute inset-0 top-12 ${screenBg}`}>
            {/* Screen content */}
            <div className="absolute inset-0 overflow-hidden">
              {children}
            </div>
            
            {/* Screen glare effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.01] via-transparent to-transparent pointer-events-none" />
          </div>
        </div>
        
        {/* Outer glow/shadow */}
        <div className="absolute inset-0 rounded-xl shadow-[0_30px_80px_-15px_rgba(0,0,0,0.9)] pointer-events-none" />
      </div>
    </div>
  );
}