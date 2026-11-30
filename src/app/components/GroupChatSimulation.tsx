import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { familyMemberPhotos } from '../data/familyData';
import { useTheme } from './ThemeContext';

interface GroupChatSimulationProps {
  onClose: () => void;
  members: { name: string; avatar: string }[];
  groupName: string;
}

const demoMessages = [
  { id: 1, sender: 'Sarah Williams', text: "Hey everyone! Who's up for a family dinner this weekend?", avatar: familyMemberPhotos.parentC, delay: 500 },
  { id: 2, sender: 'Christopher Brown', text: "Count me in! 🙌", avatar: familyMemberPhotos.parentG, delay: 1500 },
  { id: 3, sender: 'Lauren Martinez', text: "Sounds great! Can we make pizza?", avatar: familyMemberPhotos.childH, delay: 2800 },
  { id: 4, sender: 'Tyler Brown', text: "Pizza! Pizza! 🍕", avatar: familyMemberPhotos.childI, delay: 3500 },
  { id: 5, sender: 'Matthew Wilson', text: "I can bring my famous spring rolls!", avatar: familyMemberPhotos.childD, delay: 4800 },
  { id: 6, sender: 'Richard Johnson', text: "And I'll bring dessert! 🍰", avatar: familyMemberPhotos.grandfatherB, delay: 6100 },
];

export function GroupChatSimulation({ onClose, members, groupName }: GroupChatSimulationProps) {
  const [messages, setMessages] = useState<typeof demoMessages>([]);
  const [typingUser, setTypingUser] = useState<string | null>(null);

  useEffect(() => {
    // Simulate messages appearing over time
    demoMessages.forEach((msg) => {
      setTimeout(() => {
        // Show typing indicator first
        setTypingUser(msg.sender);
        
        setTimeout(() => {
          setTypingUser(null);
          setMessages(prev => [...prev, msg]);
        }, 1200);
      }, msg.delay);
    });
  }, []);

  const { currentTheme, mode } = useTheme();
  const themeColors = currentTheme.colors;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ backgroundColor: `${themeColors.background}f2` }} // 95% opacity
      className="absolute inset-0 z-[60] backdrop-blur-sm"
      onClick={onClose}
    >
      <div 
        className="h-full w-full flex items-center justify-center p-4"
        onClick={(e) => e.stopPropagation()}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          style={{ 
            backgroundColor: themeColors.backgroundSecondary,
            borderColor: themeColors.border
          }}
          className="rounded-2xl w-full max-w-md h-[600px] flex flex-col border shadow-2xl"
        >
          {/* Chat Header */}
          <div 
            style={{ borderColor: themeColors.border }}
            className="px-6 py-4 border-b flex items-center justify-between rounded-t-2xl"
          >
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {members.slice(0, 3).map((member, i) => (
                  <Avatar 
                    key={i} 
                    className="w-8 h-8 border-2" 
                    style={{ borderColor: themeColors.backgroundSecondary }}
                  >
                    <AvatarImage 
                      src={member.avatar} 
                      alt={member.name}
                      className="object-cover"
                    />
                    <AvatarFallback 
                      style={{ 
                        background: `linear-gradient(to br, ${themeColors.primary}, ${themeColors.primaryDark})` 
                      }}
                      className="text-white text-xs"
                    >
                      {member.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                ))}
              </div>
              <div>
                <p style={{ color: themeColors.text }}>{groupName}</p>
                <p className="text-xs" style={{ color: themeColors.textMuted }}>{members.length} members</p>
              </div>
            </div>
            <Button
              onClick={onClose}
              variant="ghost"
              size="icon"
              style={{ color: themeColors.textMuted }}
              className="hover:text-white"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto prototype-scroll px-6 py-4 space-y-4">
            <AnimatePresence mode="popLayout">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start gap-3"
                >
                  <Avatar className="w-8 h-8 flex-shrink-0">
                    <AvatarImage 
                      src={msg.avatar} 
                      alt={msg.sender}
                      className="object-cover"
                    />
                    <AvatarFallback 
                      style={{ 
                        background: `linear-gradient(to br, ${themeColors.primary}, ${themeColors.primaryDark})` 
                      }}
                      className="text-white text-xs"
                    >
                      {msg.sender.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="text-xs mb-1" style={{ color: themeColors.textMuted }}>{msg.sender}</p>
                    <div 
                      style={{ backgroundColor: themeColors.primaryMuted }}
                      className="rounded-2xl rounded-tl-sm px-4 py-2.5 inline-block"
                    >
                      <p className="text-sm" style={{ color: themeColors.text }}>{msg.text}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Typing Indicator */}
            <AnimatePresence>
              {typingUser && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex items-center gap-3"
                >
                  <Avatar className="w-8 h-8 flex-shrink-0 opacity-50">
                    <AvatarFallback 
                      style={{ 
                        background: `linear-gradient(to br, ${themeColors.primary}, ${themeColors.primaryDark})` 
                      }}
                      className="text-white text-xs"
                    >
                      {typingUser.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div 
                    style={{ backgroundColor: themeColors.primaryMuted }}
                    className="rounded-2xl rounded-tl-sm px-4 py-2.5"
                  >
                    <div className="flex gap-1">
                      <motion.div
                        style={{ backgroundColor: themeColors.textMuted }}
                        className="w-2 h-2 rounded-full"
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                      />
                      <motion.div
                        style={{ backgroundColor: themeColors.textMuted }}
                        className="w-2 h-2 rounded-full"
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                      />
                      <motion.div
                        style={{ backgroundColor: themeColors.textMuted }}
                        className="w-2 h-2 rounded-full"
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Input Area */}
          <div 
            style={{ borderColor: themeColors.border }}
            className="px-6 py-4 border-t"
          >
            <div className="flex items-center gap-2">
              <Input
                placeholder="Type a message..."
                style={{
                  backgroundColor: themeColors.background,
                  borderColor: themeColors.border,
                  color: themeColors.text
                }}
                className="flex-1 placeholder:opacity-50"
              />
              <Button
                size="icon"
                style={{
                  background: `linear-gradient(to br, ${themeColors.accent}, ${themeColors.primary})`,
                  color: mode === 'dark' ? 'white' : themeColors.text
                }}
                className="hover:opacity-90"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}