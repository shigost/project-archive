interface StatusBarProps {
  theme?: 'dark' | 'light';
  time?: string;
}

export function StatusBar({ theme = 'dark', time = '9:41' }: StatusBarProps) {
  const textColor = theme === 'dark' ? '#8BAAA0' : '#2d4238';
  
  return (
    <div className="h-12 flex items-end justify-between px-8 pb-1 flex-shrink-0">
      <span className="text-xs font-semibold" style={{ color: textColor }}>{time}</span>
      <div className="flex gap-1.5 items-center pb-0.5">
        {/* Cellular signal bars */}
        <svg width="18" height="12" viewBox="0 0 18 12" fill="none" className="opacity-100">
          <rect x="0" y="8" width="1.5" height="4" rx="0.5" fill={textColor} />
          <rect x="3" y="6" width="1.5" height="6" rx="0.5" fill={textColor} />
          <rect x="6" y="3" width="1.5" height="9" rx="0.5" fill={textColor} />
          <rect x="9" y="0" width="1.5" height="12" rx="0.5" fill={textColor} />
        </svg>
        
        {/* WiFi signal */}
        <svg width="16" height="12" viewBox="0 0 16 12" fill="none" className="opacity-100">
          <path 
            fillRule="evenodd" 
            clipRule="evenodd" 
            d="M8 2.5C5.15 2.5 2.55 3.6 0.65 5.5L2.05 6.9C3.55 5.4 5.65 4.5 8 4.5C10.35 4.5 12.45 5.4 13.95 6.9L15.35 5.5C13.45 3.6 10.85 2.5 8 2.5ZM8 7C6.35 7 4.85 7.65 3.75 8.75L5.15 10.15C5.85 9.45 6.85 9 8 9C9.15 9 10.15 9.45 10.85 10.15L12.25 8.75C11.15 7.65 9.65 7 8 7ZM9.5 11.5C9.5 10.67 8.83 10 8 10C7.17 10 6.5 10.67 6.5 11.5C6.5 12.33 7.17 13 8 13C8.83 13 9.5 12.33 9.5 11.5Z" 
            fill={textColor}
          />
        </svg>
        
        {/* Battery */}
        <svg width="27" height="13" viewBox="0 0 27 13" fill="none" className="opacity-100">
          {/* Battery outline */}
          <rect 
            x="0.5" 
            y="0.5" 
            width="21" 
            height="11" 
            rx="2.5" 
            stroke={textColor} 
            strokeOpacity="0.4"
            fill="none"
          />
          {/* Battery tip */}
          <path 
            d="M23 4v5c0 .552.448 1 1 1h1.5c.828 0 1.5-.672 1.5-1.5v-3c0-.828-.672-1.5-1.5-1.5H24c-.552 0-1 .448-1 1z" 
            fill={textColor}
            fillOpacity="0.4"
          />
          {/* Battery fill - full charge */}
          <rect 
            x="2" 
            y="2" 
            width="18" 
            height="9" 
            rx="1.5" 
            fill={textColor}
          />
        </svg>
      </div>
    </div>
  );
}
