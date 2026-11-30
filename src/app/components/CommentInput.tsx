import { useState, useRef, useEffect } from 'react';
import { Send, AtSign } from 'lucide-react';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { useTheme } from './ThemeContext';

interface Member {
  id: string;
  name: string;
  avatar?: string;
}

interface CommentInputProps {
  onSubmit: (text: string) => void;
  members?: Member[];
  placeholder?: string;
}

export function CommentInput({ onSubmit, members = [], placeholder = "Write a comment..." }: CommentInputProps) {
  const { currentTheme } = useTheme();
  const theme = currentTheme.colors;
  
  const [text, setText] = useState('');
  const [showMentions, setShowMentions] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');
  const [cursorIndex, setCursorIndex] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [text]);

  // Handle typing and mentions detection
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;
    const newCursorPos = e.target.selectionStart;
    setText(newText);
    setCursorIndex(newCursorPos);

    // Detect if we are typing a mention
    // Look for @ symbol before cursor
    const textBeforeCursor = newText.slice(0, newCursorPos);
    const lastAtSymbol = textBeforeCursor.lastIndexOf('@');
    
    if (lastAtSymbol !== -1) {
      // Check if there are spaces between @ and cursor (allow spaces in names, but maybe limit logic?)
      // For simplicity, let's say we track from the last @ if it's not followed by a newline
      // and doesn't have too many chars (e.g. < 20) to avoid false positives.
      // Better: check if @ is at start or preceded by space
      const charBeforeAt = lastAtSymbol > 0 ? textBeforeCursor[lastAtSymbol - 1] : ' ';
      
      if (charBeforeAt === ' ' || charBeforeAt === '\n') {
        const query = textBeforeCursor.slice(lastAtSymbol + 1);
        // Only show if query doesn't contain newlines and is reasonably short
        if (!query.includes('\n') && query.length < 20) {
          setShowMentions(true);
          setMentionQuery(query);
          return;
        }
      }
    }
    
    setShowMentions(false);
  };

  const handleSelectMember = (member: Member) => {
    const textBeforeCursor = text.slice(0, cursorIndex);
    const lastAtSymbol = textBeforeCursor.lastIndexOf('@');
    const textAfterCursor = text.slice(cursorIndex);
    
    // Replace @query with @Name
    const newText = textBeforeCursor.slice(0, lastAtSymbol) + `@${member.name} ` + textAfterCursor;
    
    setText(newText);
    setShowMentions(false);
    
    // Focus back and set cursor
    if (textareaRef.current) {
      textareaRef.current.focus();
      // We'll let the effect handle height, but cursor needs to be updated
      // setTimeout to ensure render happens first
      setTimeout(() => {
        if (textareaRef.current) {
           const newPos = lastAtSymbol + member.name.length + 2; // +2 for @ and space
           textareaRef.current.setSelectionRange(newPos, newPos);
        }
      }, 0);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (text.trim()) {
      onSubmit(text);
      setText('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      // If mentions menu is open and we have a selection, maybe select it?
      // For now, just submit if not handling mentions navigation
      if (!showMentions) {
        handleSubmit();
      }
    }
    
    if (e.key === 'Escape') {
      setShowMentions(false);
    }
  };

  // Filter members
  const filteredMembers = members.filter(m => 
    m.name.toLowerCase().includes(mentionQuery.toLowerCase())
  );

  return (
    <div className="relative" ref={containerRef}>
      {/* Mentions Popover */}
      {showMentions && filteredMembers.length > 0 && (
        <div 
          className="absolute bottom-full left-0 mb-2 w-64 max-h-48 overflow-y-auto rounded-lg shadow-xl border z-50"
          style={{ backgroundColor: theme.background, borderColor: theme.border }}
        >
          {filteredMembers.map(member => (
            <button
              key={member.id}
              className="w-full text-left px-3 py-2 flex items-center gap-2 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              onClick={() => handleSelectMember(member)}
            >
              <Avatar className="w-6 h-6">
                <AvatarImage src={member.avatar} />
                <AvatarFallback className="text-[10px]">{member.name.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium" style={{ color: theme.text }}>{member.name}</span>
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex gap-2 items-end">
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="w-full resize-none rounded-xl px-4 py-3 text-sm min-h-[44px] max-h-[150px] outline-none border transition-colors"
            style={{ 
              backgroundColor: `${theme.primary}05`, 
              borderColor: theme.border, 
              color: theme.text,
              fontFamily: 'inherit'
            }}
            rows={1}
          />
        </div>
        <Button 
          type="submit" 
          size="icon" 
          disabled={!text.trim()}
          className="rounded-full w-10 h-10 flex-shrink-0 mb-0.5"
          style={{ 
            backgroundColor: text.trim() ? theme.primary : `${theme.primary}20`,
            color: text.trim() ? '#fff' : theme.textMuted
          }}
        >
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </div>
  );
}