import { motion } from 'motion/react';
import { MessageSquare, Send, Settings as SettingsIcon, Calendar, ChevronRight, Clock, Users as UsersIcon, Shield, Trash2, DollarSign, Bell, ArrowLeft, Plus, X, Search, Filter, Grid3x3, List, Image as ImageIcon, FileText, Heart, Download, Share2, Tag, Palette, Sun, Moon, LayoutDashboard } from 'lucide-react';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Button } from './ui/button';
import { BackButton } from './BackButton';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Switch } from './ui/switch';
import { useTheme } from './ThemeContext';
import { Calendar as CalendarComponent } from './ui/calendar';
import { useState, useEffect, useRef } from 'react';
import { getMessages, sendMessage, getConversations, createConversation, createInvitation, requestInvitation, getInvitationRequests, approveInvitationRequest, denyInvitationRequest, updateArchive, batchInvite } from '../utils/api';
import { Mail, LogOut, Check, Copy, Loader2, MessageSquarePlus } from 'lucide-react';
import { useAuth } from './AuthContext';

interface Member {
  id: string;
  name: string;
  email: string;
  isArchivist: boolean;
  avatar?: string;
}

interface ContentItem {
  id: string;
  type: string;
  title: string;
  content: string;
  createdByName: string;
  createdAt: string;
}

interface Conversation {
  id: string;
  type: 'direct' | 'group';
  participants: string[]; // ids
  name?: string;
  lastMessage?: {
    content: string;
    createdAt: string;
    senderId: string;
  };
  updatedAt: string;
}

// MESSAGES VIEW
export function MessagesView({ members, archiveId, currentUserId }: { members: Member[]; archiveId: string; currentUserId: string }) {
  const { currentTheme, mode } = useTheme();
  const theme = currentTheme.colors;
  
  // State
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingConversations, setLoadingConversations] = useState(true);
  
  // New Message Modal State
  const [showNewMessageModal, setShowNewMessageModal] = useState(false);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [groupName, setGroupName] = useState('');
  const [creatingConversation, setCreatingConversation] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load conversations on mount
  useEffect(() => {
    if (archiveId) {
      setLoadingConversations(true);
      getConversations(archiveId)
        .then((data) => {
          setConversations(data.conversations || []);
        })
        .catch((err) => console.error('Error loading conversations:', err))
        .finally(() => setLoadingConversations(false));
    }
  }, [archiveId]);

  // Load messages when conversation is selected
  useEffect(() => {
    if (selectedConversation) {
      setLoading(true);
      getMessages(selectedConversation.id)
        .then((data) => {
          setMessages(data.messages || []);
        })
        .catch((error) => {
          console.error('Error loading messages:', error);
          setMessages([]);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [selectedConversation]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!messageText.trim() || !selectedConversation) return;

    const content = messageText.trim();
    setMessageText('');

    try {
      await sendMessage(selectedConversation.id, content);
      
      // Reload messages
      const data = await getMessages(selectedConversation.id);
      setMessages(data.messages || []);
      
      // Refresh conversation list to update last message
      getConversations(archiveId).then(data => setConversations(data.conversations || []));
      
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message. Please try again.');
    }
  };

  const handleCreateConversation = async () => {
    if (selectedMembers.length === 0) return;
    
    setCreatingConversation(true);
    try {
      // Create conversation
      const { conversation } = await createConversation(
        archiveId, 
        selectedMembers,
        groupName.trim() || undefined
      );
      
      // Add to list and select it
      setConversations(prev => {
        const exists = prev.find(c => c.id === conversation.id);
        if (exists) return prev;
        return [conversation, ...prev];
      });
      
      setSelectedConversation(conversation);
      setShowNewMessageModal(false);
      setSelectedMembers([]);
      setGroupName('');
      
    } catch (error) {
      console.error('Error creating conversation:', error);
      alert('Failed to create conversation');
    } finally {
      setCreatingConversation(false);
    }
  };

  const toggleMemberSelection = (memberId: string) => {
    if (selectedMembers.includes(memberId)) {
      setSelectedMembers(prev => prev.filter(id => id !== memberId));
    } else {
      setSelectedMembers(prev => [...prev, memberId]);
    }
  };

  // Helper to get conversation display info
  const getConversationInfo = (conv: Conversation) => {
    if (conv.type === 'group') {
      return {
        name: conv.name || `Group (${conv.participants.length})`,
        avatar: null, // Could implement a group avatar grid
        isGroup: true
      };
    } else {
      // Direct message: Find the other participant
      const otherId = conv.participants.find(id => id !== currentUserId) || conv.participants[0]; // fallback to self if self-chat
      const member = members.find(m => m.id === otherId);
      return {
        name: member?.name || 'Unknown User',
        avatar: member?.avatar,
        isGroup: false
      };
    }
  };

  if (selectedConversation) {
    const info = getConversationInfo(selectedConversation);
    
    return (
      <div className="h-full flex flex-col">
        {/* Conversation header */}
        <div className="px-6 py-4 border-b flex items-center gap-3" style={{ borderColor: theme.border }}>
          <BackButton onClick={() => setSelectedConversation(null)} theme={theme} label={null} />
          
          <Avatar className="w-10 h-10" style={{ backgroundColor: theme.primary }}>
            {info.avatar ? (
              <img src={info.avatar} alt={info.name} className="w-full h-full object-cover" />
            ) : (
              <AvatarFallback style={{ color: 'white', backgroundColor: info.isGroup ? theme.accent : theme.primary }}>
                {info.isGroup ? <UsersIcon className="w-5 h-5" /> : info.name.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            )}
          </Avatar>
          
          <div className="flex-1">
            <p className="font-medium" style={{ color: theme.text }}>{info.name}</p>
            <p className="text-xs" style={{ color: theme.textMuted }}>
               {info.isGroup 
                 ? `${selectedConversation.participants.length} members` 
                 : 'Active now'}
            </p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="space-y-4">
            {messages.map((msg) => {
              const isMe = msg.senderId === currentUserId;
              const sender = members.find(m => m.id === msg.senderId);
              
              return (
                <div key={msg.id} className={`flex gap-3 ${isMe ? 'justify-end' : ''}`}>
                  {!isMe && (
                    <Avatar className="w-8 h-8" style={{ backgroundColor: theme.primary }}>
                       {sender?.avatar ? (
                         <img src={sender.avatar} alt={sender.name} className="w-full h-full object-cover" />
                       ) : (
                         <AvatarFallback style={{ color: 'white', fontSize: '10px' }}>
                           {sender?.name?.slice(0, 2).toUpperCase() || '?'}
                         </AvatarFallback>
                       )}
                    </Avatar>
                  )}
                  
                  <div className={`max-w-[75%] ${isMe ? 'order-1' : 'order-2'}`}>
                    {!isMe && info.isGroup && (
                       <p className="text-xs mb-1 ml-1" style={{ color: theme.textMuted }}>{sender?.name}</p>
                    )}
                    <div 
                      className={`rounded-2xl px-4 py-2 inline-block ${isMe ? 'rounded-tr-none' : 'rounded-tl-none'}`} 
                      style={{ 
                        backgroundColor: isMe ? theme.primary : `${theme.primary}20`,
                        color: isMe ? 'white' : theme.text
                      }}
                    >
                      <p className="text-sm">{msg.content}</p>
                    </div>
                    <p className={`text-xs mt-1 ${isMe ? 'text-right mr-1' : 'ml-1'}`} style={{ color: theme.textMuted }}>
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Message input */}
        <div className="px-6 py-4 border-t" style={{ borderColor: theme.border }}>
          <div className="flex gap-2">
            <Input
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Type a message..."
              className="flex-1"
              style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && messageText.trim()) {
                  handleSendMessage();
                }
              }}
            />
            <Button
              onClick={handleSendMessage}
              disabled={!messageText.trim()}
              style={{ background: `linear-gradient(to right, ${theme.primary}, ${theme.primaryDark})`, color: 'white' }}
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 py-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-2xl" style={{ color: theme.text, fontWeight: 600 }}>
          Messages
        </h2>
        <Button
          onClick={() => setShowNewMessageModal(true)}
          size="sm"
          style={{ background: `linear-gradient(to right, ${theme.primary}, ${theme.primaryDark})`, color: 'white' }}
        >
          <MessageSquarePlus className="w-4 h-4 mr-1" />
          New Group Chat
        </Button>
      </div>
      <p className="text-sm mb-6" style={{ color: theme.textMuted }}>
        Connect privately with archive members
      </p>

      {loadingConversations ? (
        <div className="flex justify-center py-8">
           <Loader2 className="w-8 h-8 animate-spin" style={{ color: theme.primary }} />
        </div>
      ) : (
        <div className="space-y-2 overflow-y-auto flex-1 pb-20">
          {conversations.map((conv) => {
            const info = getConversationInfo(conv);
            const lastMsg = conv.lastMessage;
            
            return (
              <motion.div
                key={conv.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedConversation(conv)}
                className="flex items-center gap-4 p-4 rounded-xl border cursor-pointer"
                style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}
              >
                <Avatar className="w-12 h-12" style={{ backgroundColor: theme.primary }}>
                   {info.avatar ? (
                      <img src={info.avatar} alt={info.name} className="w-full h-full object-cover" />
                    ) : (
                      <AvatarFallback style={{ 
                        color: theme.primaryForeground, 
                        backgroundColor: info.isGroup ? theme.accent : theme.primary 
                      }}>
                        {info.isGroup ? <UsersIcon className="w-5 h-5" /> : info.name.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    )}
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <p className="font-medium truncate" style={{ color: theme.text }}>
                      {info.name}
                    </p>
                    {lastMsg && (
                      <span className="text-xs whitespace-nowrap ml-2" style={{ color: theme.textMuted }}>
                         {new Date(lastMsg.createdAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <p className="text-sm truncate" style={{ color: theme.textMuted }}>
                    {lastMsg 
                      ? (lastMsg.senderId === currentUserId ? `You: ${lastMsg.content}` : lastMsg.content)
                      : 'Start a conversation...'}
                  </p>
                </div>
                <ChevronRight className="w-5 h-5 flex-shrink-0" style={{ color: theme.textMuted }} />
              </motion.div>
            );
          })}
          
          {conversations.length === 0 && (
            <div className="text-center py-12">
              <MessageSquare className="w-16 h-16 mx-auto mb-4" style={{ color: theme.primary, opacity: 0.5 }} />
              <p style={{ color: theme.textMuted }}>No conversations yet</p>
              <Button 
                variant="outline" 
                className="mt-4"
                onClick={() => setShowNewMessageModal(true)}
              >
                Start Chatting
              </Button>
            </div>
          )}
        </div>
      )}

      {/* New Message/Group Modal */}
      {showNewMessageModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 flex items-center justify-center p-4 z-[200]"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)' }}
          onClick={() => setShowNewMessageModal(false)}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: 'spring', damping: 25 }}
            className="w-full max-w-md max-h-[80vh] overflow-hidden rounded-3xl flex flex-col"
            style={{ backgroundColor: theme.background }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b flex items-center justify-between" style={{ borderColor: theme.border }}>
              <h3 className="text-xl" style={{ color: theme.text, fontWeight: 600 }}>
                New Chat
              </h3>
              <button onClick={() => setShowNewMessageModal(false)} style={{ color: theme.textMuted }}>
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-4 border-b space-y-3" style={{ borderColor: theme.border }}>
              {selectedMembers.length > 1 && (
                <div>
                   <Label style={{ color: theme.textMuted }}>Group Name (Optional)</Label>
                   <Input 
                     value={groupName}
                     onChange={(e) => setGroupName(e.target.value)}
                     placeholder="e.g. Family Dinner Planning"
                     className="mt-1"
                     style={{ 
                       backgroundColor: `${theme.primary}10`, 
                       borderColor: theme.border, 
                       color: theme.text 
                     }}
                   />
                </div>
              )}
              
              <div className="flex gap-2 overflow-x-auto pb-2">
                 {selectedMembers.map(id => {
                   const m = members.find(mem => mem.id === id);
                   if (!m) return null;
                   return (
                     <div key={id} className="flex items-center gap-1 pl-2 pr-1 py-1 rounded-full text-xs" 
                          style={{ 
                            backgroundColor: `${theme.primary}20`,
                            color: theme.text
                          }}>
                       <span>{m.name.split(' ')[0]}</span>
                       <button onClick={() => toggleMemberSelection(id)} className="p-0.5 hover:bg-black/10 rounded-full" style={{ color: theme.textMuted }}>
                         <X className="w-3 h-3" />
                       </button>
                     </div>
                   );
                 })}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2">
              {members.filter(m => m.id !== currentUserId).map((member) => {
                const isSelected = selectedMembers.includes(member.id);
                return (
                  <div
                    key={member.id}
                    onClick={() => toggleMemberSelection(member.id)}
                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer mb-2 transition-all ${isSelected ? 'ring-2' : ''}`}
                    style={{ 
                       borderColor: isSelected ? theme.primary : theme.border, 
                       backgroundColor: isSelected ? `${theme.primary}10` : 'transparent',
                       ringColor: theme.primary
                    }}
                  >
                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${isSelected ? 'bg-primary text-white' : 'bg-transparent'}`}
                         style={{ borderColor: theme.border, backgroundColor: isSelected ? theme.primary : 'transparent' }}>
                       {isSelected && <Check className="w-3 h-3 text-white" />}
                    </div>
                    
                    <Avatar className="w-10 h-10" style={{ backgroundColor: theme.primary }}>
                      {member.avatar ? (
                        <img src={member.avatar} alt={member.name} className="w-full h-full object-cover" />
                      ) : (
                        <AvatarFallback style={{ color: 'white' }}>
                          {member.name.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      )}
                    </Avatar>
                    <div className="flex-1">
                      <p className="font-medium text-sm" style={{ color: theme.text }}>{member.name}</p>
                      <p className="text-xs" style={{ color: theme.textMuted }}>{member.email}</p>
                    </div>
                  </div>
                );
              })}
              
              {members.length <= 1 && (
                 <p className="text-center py-8 text-sm" style={{ color: theme.textMuted }}>No other members to message.</p>
              )}
            </div>
            
            <div className="p-4 border-t" style={{ borderColor: theme.border }}>
               <Button 
                 className="w-full"
                 disabled={selectedMembers.length === 0 || creatingConversation}
                 onClick={handleCreateConversation}
                 style={{ background: `linear-gradient(to right, ${theme.primary}, ${theme.primaryDark})`, color: 'white' }}
               >
                 {creatingConversation ? <Loader2 className="w-4 h-4 animate-spin" /> : 
                   (selectedMembers.length > 1 ? `Create Group (${selectedMembers.length})` : 'Start Chat')
                 }
               </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}

import { ArchiveSwitcher } from './ArchiveSwitcher';

// SETTINGS VIEW  
export function SettingsView({ 
  archive, 
  isArchivist,
  members,
  user,
  onSwitchArchive,
  onCreateArchive,
  onJoinArchive,
  onBackToLobby,
  onCloseSettings
}: { 
  archive: any;
  isArchivist: boolean;
  members: Member[];
  user: any;
  onSwitchArchive: (archiveId: string) => void;
  onCreateArchive: () => void;
  onJoinArchive: () => void;
  onBackToLobby?: () => void;
  onCloseSettings?: () => void;
}) {
  const { currentTheme, setTheme, themes, mode, setMode } = useTheme();
  const { signOut } = useAuth();
  const theme = currentTheme.colors;
  const [archiveName, setArchiveName] = useState(archive?.name || '');
  const [archiveDesc, setArchiveDesc] = useState(archive?.description || '');
  const [archiveStatus, setArchiveStatus] = useState<'active' | 'resting'>(archive?.status || 'active');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [showArchiveSwitcher, setShowArchiveSwitcher] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  // Invitation State
  const [inviteEmail, setInviteEmail] = useState('');
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  
  // Batch Invite State
  const [inviteListText, setInviteListText] = useState('');
  const [inviteResults, setInviteResults] = useState<{email: string, code: string, status: string}[]>([]);
  const [sendingInvites, setSendingInvites] = useState(false);
  const [copiedCodeIndex, setCopiedCodeIndex] = useState<number | null>(null);

  // Load pending requests for archivists
  useEffect(() => {
    if (isArchivist && archive?.id) {
        setLoadingRequests(true);
        getInvitationRequests(archive.id)
            .then(data => {
                setPendingRequests(data.requests || []);
            })
            .catch(err => console.error('Error loading requests:', err))
            .finally(() => setLoadingRequests(false));
    }
  }, [isArchivist, archive?.id]);

  const handleRequestInvite = async () => {
    if (!inviteEmail.trim() || !inviteEmail.includes('@')) {
        alert('Please enter a valid email address');
        return;
    }

    try {
        await requestInvitation(archive.id, inviteEmail);
        setInviteEmail('');
        alert('Invitation requested! An archivist will review your request.');
    } catch (error) {
        console.error('Request failed:', error);
        alert('Failed to send request. Please try again.');
    }
  };

  const handleApproveRequest = async (requestId: string) => {
    try {
        const { code, recipientEmail } = await approveInvitationRequest(archive.id, requestId);
        
        // Remove from list
        setPendingRequests(prev => prev.filter(r => r.id !== requestId));
        
        alert(`✅ Request approved! An email with the invite code has been sent to ${recipientEmail}.`);

    } catch (error) {
        console.error('Approval failed:', error);
        alert('Failed to approve request.');
    }
  };

  const handleDenyRequest = async (requestId: string) => {
    if (!confirm('Are you sure you want to deny this request?')) return;
    try {
        await denyInvitationRequest(archive.id, requestId);
        setPendingRequests(prev => prev.filter(r => r.id !== requestId));
    } catch (error) {
        console.error('Denial failed:', error);
    }
  };

  const handleBatchInvite = async () => {
    if (!inviteListText.trim()) return;
    
    // Parse emails (comma, newline, space separated)
    const emails = inviteListText.split(/[\n, ]+/).map(e => e.trim()).filter(e => e.includes('@'));
    
    if (emails.length === 0) {
        alert('No valid emails found. Please separate emails with commas or newlines.');
        return;
    }

    setSendingInvites(true);
    try {
        const data = await batchInvite(archive.id, emails);
        // Append new results to existing ones (or replace? user probably wants to see just what they sent)
        // Let's replace for clarity of the current action, or prepend?
        // Let's just set it to the new batch to avoid confusion.
        setInviteResults(data.results || []);
        setInviteListText(''); 
    } catch (error) {
        console.error('Batch invite failed:', error);
        alert('Failed to send invites. Please try again.');
    } finally {
        setSendingInvites(false);
    }
  };

  const copyCode = (code: string, index: number) => {
      navigator.clipboard.writeText(code);
      setCopiedCodeIndex(index);
      setTimeout(() => setCopiedCodeIndex(null), 2000);
  };

  return (
    <div className="px-6 py-6 pb-20 overflow-y-auto h-full relative">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl" style={{ color: theme.text, fontWeight: 600 }}>
          Settings
        </h2>
        {onCloseSettings && (
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onCloseSettings}
            className="rounded-full hover:bg-black/5 dark:hover:bg-white/10"
            style={{ color: theme.textMuted }}
          >
            <X className="w-6 h-6" />
          </Button>
        )}
      </div>

      {/* Archivist notice */}
      {isArchivist && (
        <div className="p-4 rounded-xl mb-6" style={{ backgroundColor: `${theme.accent}10`, borderLeft: `4px solid ${theme.accent}` }}>
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-5 h-5" style={{ color: theme.accent }} />
            <p className="font-medium" style={{ color: theme.accent }}>Archivist Controls</p>
          </div>
          <p className="text-sm" style={{ color: theme.textMuted }}>
            You have full control over this archive's settings and membership
          </p>
        </div>
      )}

      {/* INVITATION SECTION (NEW) */}
      <div className="mb-8">
         <h3 className="text-lg mb-4 flex items-center gap-2" style={{ color: theme.text, fontWeight: 600 }}>
           <UsersIcon className="w-5 h-5" />
           Invitations
         </h3>

         {isArchivist ? (
            <div className="space-y-4">
               {/* Pending Requests */}
               {pendingRequests.length > 0 && (
                   <div className="p-4 rounded-xl border mb-4" style={{ borderColor: theme.accent, backgroundColor: `${theme.accent}10` }}>
                       <h4 className="font-medium mb-3 flex items-center gap-2" style={{ color: theme.text }}>
                          <Bell className="w-4 h-4 text-red-500 animate-pulse" />
                          Pending Requests
                       </h4>
                       <div className="space-y-3">
                           {pendingRequests.map(req => (
                               <div key={req.id} className="bg-white/10 p-3 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                   <div>
                                       <p className="text-sm font-medium" style={{ color: theme.text }}>{req.recipientEmail}</p>
                                       <p className="text-xs" style={{ color: theme.textMuted }}>Requested by {req.requesterName}</p>
                                   </div>
                                   <div className="flex gap-2">
                                       <Button size="sm" onClick={() => handleApproveRequest(req.id)} className="bg-green-600 hover:bg-green-700 text-white h-8 text-xs">
                                           Approve & Email
                                       </Button>
                                       <Button size="sm" onClick={() => handleDenyRequest(req.id)} variant="outline" className="h-8 text-xs border-red-500/50 text-red-500 hover:bg-red-500/10">
                                           Deny
                                       </Button>
                                   </div>
                               </div>
                           ))}
                       </div>
                   </div>
               )}

               {/* Batch Invite Manager */}
               <div className="p-4 rounded-xl border" style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}>
                   <p className="font-medium mb-2" style={{ color: theme.text }}>Invite New Members</p>
                   <p className="text-sm mb-4" style={{ color: theme.textMuted }}>
                       Enter email addresses (separated by commas or new lines) to generate unique invites and send emails.
                   </p>
                   
                   <Textarea 
                       value={inviteListText}
                       onChange={(e) => setInviteListText(e.target.value)}
                       placeholder="alice@example.com, bob@example.com..."
                       className="mb-4 min-h-[100px]"
                       style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
                   />
                   
                   <div className="flex justify-end mb-2">
                       <Button 
                           onClick={handleBatchInvite} 
                           disabled={sendingInvites || !inviteListText.trim()} 
                           style={{ background: `linear-gradient(to right, ${theme.primary}, ${theme.primaryDark})`, color: 'white' }}
                       >
                           {sendingInvites ? (
                               <>
                                   <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                   Sending...
                               </>
                           ) : (
                               <>
                                   Send Invites
                                   <Mail className="w-4 h-4 ml-2" />
                               </>
                           )}
                       </Button>
                   </div>

                   {/* Results Table */}
                   {inviteResults.length > 0 && (
                       <div className="mt-6 border-t pt-4" style={{ borderColor: theme.border }}>
                           <h4 className="font-medium mb-3 text-sm" style={{ color: theme.text }}>Recently Sent Invites</h4>
                           <div className="space-y-2">
                               {inviteResults.map((res, idx) => (
                                   <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-black/5 dark:bg-white/5 text-sm">
                                       <div className="overflow-hidden">
                                           <p className="font-medium truncate" style={{ color: theme.text }}>{res.email}</p>
                                           <div className="flex items-center gap-2 mt-1">
                                               <code className="px-1.5 py-0.5 rounded text-xs bg-black/10 dark:bg-white/10" style={{ color: theme.primary }}>
                                                   {res.code}
                                               </code>
                                               <span className="text-xs text-green-500 flex items-center gap-1">
                                                   <Check className="w-3 h-3" /> Sent
                                               </span>
                                           </div>
                                       </div>
                                       <Button 
                                           variant="ghost" 
                                           size="sm"
                                           onClick={() => copyCode(res.code, idx)}
                                           style={{ color: theme.textMuted }}
                                           title="Copy Code"
                                       >
                                           {copiedCodeIndex === idx ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                       </Button>
                                   </div>
                               ))}
                           </div>
                       </div>
                   )}
               </div>
            </div>
         ) : (
            // Member View
            <div className="p-4 rounded-xl border" style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}>
                <p className="font-medium mb-2" style={{ color: theme.text }}>Invite a friend</p>
                <p className="text-sm mb-4" style={{ color: theme.textMuted }}>
                    Enter their email address to request an invitation from the archivists.
                </p>
                <div className="flex gap-2">
                    <Input 
                        placeholder="friend@example.com" 
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
                    />
                    <Button onClick={handleRequestInvite} style={{ background: `linear-gradient(to right, ${theme.primary}, ${theme.primaryDark})`, color: 'white' }}>
                        Request
                    </Button>
                </div>
            </div>
         )}
      </div>

      {/* Appearance Settings (Accessible to All) */}
      <div className="mb-8">
        <h3 className="text-lg mb-4 flex items-center gap-2" style={{ color: theme.text, fontWeight: 600 }}>
          <Palette className="w-5 h-5" />
          Appearance
        </h3>
        
        <div className="p-4 rounded-xl border mb-4" style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}>
           <div className="flex items-center justify-between mb-4">
              <div>
                <p className="font-medium" style={{ color: theme.text }}>Interface Mode</p>
                <p className="text-sm" style={{ color: theme.textMuted }}>Choose between light and dark mode</p>
              </div>
              <div className="flex gap-1 rounded p-1 border" style={{ borderColor: theme.border }}>
                <button
                  onClick={() => setMode('light')}
                  className={`px-3 py-1.5 rounded text-xs flex items-center gap-1.5 transition-all ${
                    mode === 'light'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'hover:opacity-80'
                  }`}
                  style={mode === 'light' ? {} : { color: theme.textMuted }}
                >
                  <Sun className="w-3 h-3" />
                  Light
                </button>
                <button
                  onClick={() => setMode('dark')}
                  className={`px-3 py-1.5 rounded text-xs flex items-center gap-1.5 transition-all ${
                    mode === 'dark'
                      ? 'text-white shadow-sm'
                      : 'hover:opacity-80'
                  }`}
                  style={mode === 'dark' ? { backgroundColor: theme.primary } : { color: theme.textMuted }}
                >
                  <Moon className="w-3 h-3" />
                  Dark
                </button>
              </div>
           </div>

           <div>
              <p className="font-medium mb-3" style={{ color: theme.text }}>Color Theme</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {themes.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTheme(t.id)}
                    className="flex items-center gap-2 p-2 rounded-lg border transition-all text-left"
                    style={{ 
                      borderColor: currentTheme.id === t.id ? theme.primary : theme.border,
                      backgroundColor: currentTheme.id === t.id ? `${theme.primary}10` : 'transparent'
                    }}
                  >
                    <div className="flex gap-1">
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: t.colors.primary }} />
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: t.colors.accent }} />
                    </div>
                    <span className="text-sm truncate" style={{ color: theme.text }}>{t.name}</span>
                  </button>
                ))}
              </div>
           </div>
        </div>
      </div>

      {/* Archive Settings Section (Archivists Only) */}
      {isArchivist && (
        <div className="space-y-6 mb-8">
          <div>
            <h3 className="text-lg mb-4 flex items-center gap-2" style={{ color: theme.text, fontWeight: 600 }}>
              <SettingsIcon className="w-5 h-5" />
              Archive Settings
            </h3>

            <div className="space-y-4">
              <div>
                <Label style={{ color: theme.text }}>Archive Name</Label>
                <Input
                  value={archiveName}
                  onChange={(e) => setArchiveName(e.target.value)}
                  className="mt-1"
                  style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
                />
              </div>

              <div>
                <Label style={{ color: theme.text }}>Description</Label>
                <Textarea
                  value={archiveDesc}
                  onChange={(e) => setArchiveDesc(e.target.value)}
                  rows={3}
                  className="mt-1"
                  style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
                />
              </div>

              {/* Archive Status Toggle */}
              <div className="flex items-center justify-between p-3 rounded-xl border" style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium" style={{ color: theme.text }}>Resting State</p>
                    {archiveStatus === 'resting' && (
                       <span className="px-2 py-0.5 rounded-full text-xs bg-amber-500/20 text-amber-500">
                         Active
                       </span>
                    )}
                  </div>
                  <p className="text-xs max-w-xs mt-1" style={{ color: theme.textMuted }}>
                    When resting, the archive is read-only. No new memories can be added.
                  </p>
                </div>
                <Switch 
                   checked={archiveStatus === 'resting'}
                   onCheckedChange={(checked) => setArchiveStatus(checked ? 'resting' : 'active')}
                />
              </div>

              <Button
                className="w-full"
                style={{ background: `linear-gradient(to right, ${theme.primary}, ${theme.primaryDark})`, color: 'white' }}
                onClick={async () => {
                  try {
                    setSavingSettings(true);
                    await updateArchive(archive.id, {
                      name: archiveName,
                      description: archiveDesc,
                      status: archiveStatus
                    });
                    alert('✅ Archive settings updated!');
                    // Reload to reflect changes (especially status)
                    window.location.reload();
                  } catch (error) {
                    console.error('Failed to update archive:', error);
                    alert('Failed to update settings');
                  } finally {
                    setSavingSettings(false);
                  }
                }}
                disabled={savingSettings}
              >
                {savingSettings ? 'Saving...' : 'Save Archive Settings'}
              </Button>
            </div>
          </div>

          {/* Member Management */}
          <div>
            <h3 className="text-lg mb-4 flex items-center gap-2" style={{ color: theme.text, fontWeight: 600 }}>
              <UsersIcon className="w-5 h-5" />
              Member Management
            </h3>

            <div className="space-y-3">
              {members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center gap-4 p-4 rounded-xl border"
                  style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}
                >
                  <Avatar className="w-10 h-10" style={{ backgroundColor: theme.primary }}>
                    {member.avatar ? (
                      <img src={member.avatar} alt={member.name} className="w-full h-full object-cover" />
                    ) : (
                      <AvatarFallback style={{ color: 'white', fontSize: '12px' }}>
                        {member.name.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    )}
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-medium text-sm" style={{ color: theme.text }}>{member.name}</p>
                    <p className="text-xs" style={{ color: theme.textMuted }}>{member.email}</p>
                  </div>
                  {member.isArchivist ? (
                    <span className="px-2 py-1 rounded-full text-xs font-medium" style={{ 
                      backgroundColor: `${theme.accent}20`, 
                      color: theme.accent 
                    }}>
                      Archivist
                    </span>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => alert('🚫 Member removal coming soon!')}
                      style={{ color: theme.textMuted }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Subscription & Billing */}
          <div>
            <h3 className="text-lg mb-4 flex items-center gap-2" style={{ color: theme.text, fontWeight: 600 }}>
              <DollarSign className="w-5 h-5" />
              Subscription & Funding
            </h3>

            <div className="p-4 rounded-xl border mb-4" style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}>
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium" style={{ color: theme.text }}>Archive Status</span>
                <span className="px-3 py-1 rounded-full text-xs font-medium" style={{ 
                  backgroundColor: `${theme.accent}20`, 
                  color: theme.accent 
                }}>
                  Active
                </span>
              </div>
              <p className="text-sm mb-3" style={{ color: theme.textMuted }}>
                Your archive is fully funded and active
              </p>
              <div className="h-2 rounded-full overflow-hidden mb-2" style={{ backgroundColor: `${theme.primary}20` }}>
                <div className="h-full rounded-full" style={{ width: '75%', background: `linear-gradient(to right, ${theme.accent}, ${theme.primary})` }} />
              </div>
              <p className="text-xs" style={{ color: theme.textMuted }}>
                $75 of $100 monthly funding goal
              </p>
            </div>

            <Button
              variant="outline"
              className="w-full"
              onClick={() => alert('💳 Subscription management coming soon!')}
              style={{ 
                borderColor: theme.border, 
                color: theme.text, 
                backgroundColor: 'transparent' 
              }}
            >
              Manage Subscription
            </Button>
          </div>

          {/* Danger Zone */}
          <div className="pt-6 border-t" style={{ borderColor: theme.border }}>
            <h3 className="text-lg mb-4 flex items-center gap-2" style={{ color: '#ef4444', fontWeight: 600 }}>
              <Trash2 className="w-5 h-5" />
              Danger Zone
            </h3>

            <div className="space-y-3">
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  if (confirm('⚠️ Are you sure you want to pause this archive? Content will be preserved but new activity will stop.')) {
                    alert('Archive pause functionality coming soon!');
                  }
                }}
                style={{ 
                  borderColor: '#ef4444', 
                  color: '#ef4444',
                  backgroundColor: 'transparent'
                }}
              >
                Pause Archive
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* User Settings (for all users) */}
      <div>
        <h3 className="text-lg mb-4 flex items-center gap-2" style={{ color: theme.text, fontWeight: 600 }}>
          <Bell className="w-5 h-5" />
          Preferences
        </h3>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-xl border" style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}>
            <div>
              <p className="font-medium" style={{ color: theme.text }}>Push Notifications</p>
              <p className="text-sm" style={{ color: theme.textMuted }}>Get notified of new content</p>
            </div>
            <Switch
              checked={notificationsEnabled}
              onCheckedChange={setNotificationsEnabled}
            />
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl border" style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}>
            <div>
              <p className="font-medium" style={{ color: theme.text }}>Email Digest</p>
              <p className="text-sm" style={{ color: theme.textMuted }}>Weekly summary of activity</p>
            </div>
            <Switch defaultChecked />
          </div>
        </div>
      </div>

      <div className="pt-6 mt-6 border-t" style={{ borderColor: theme.border }}>
        <Button 
          variant="outline" 
          className="w-full flex items-center justify-center gap-2 mb-3"
          style={{ 
            borderColor: theme.border, 
            color: theme.text,
            backgroundColor: 'transparent'
          }}
          onClick={() => setShowArchiveSwitcher(true)}
        >
          <Grid3x3 className="w-4 h-4" />
          Switch Archive
        </Button>

        {onBackToLobby && (
          <Button 
            variant="outline" 
            className="w-full flex items-center justify-center gap-2 mb-3"
            style={{ 
              borderColor: theme.border, 
              color: theme.text,
              backgroundColor: 'transparent'
            }}
            onClick={onBackToLobby}
          >
            <LayoutDashboard className="w-4 h-4" />
            Back to Dashboard
          </Button>
        )}

        <Button 
          variant="outline" 
          className="w-full flex items-center justify-center gap-2"
          style={{ 
            borderColor: theme.border, 
            color: mode === 'light' ? theme.text : '#FFFFFF',
            backgroundColor: mode === 'light' ? 'transparent' : `${theme.primary}20`
          }}
          onClick={() => signOut()}
        >
          <LogOut className="w-4 h-4" />
          Log Out
        </Button>
        <p className="text-xs text-center mt-4" style={{ color: theme.textMuted }}>
          Project Archive v1.0.0
        </p>
      </div>

      {/* Archive Switcher Modal */}
      {showArchiveSwitcher && (
        <ArchiveSwitcher 
          currentArchiveId={archive.id}
          onSwitch={(id) => {
            setShowArchiveSwitcher(false);
            onSwitchArchive(id);
          }}
          onCreate={() => {
            setShowArchiveSwitcher(false);
            onCreateArchive();
          }}
          onJoin={() => {
            setShowArchiveSwitcher(false);
            onJoinArchive();
          }}
          onClose={() => setShowArchiveSwitcher(false)}
        />
      )}
    </div>
  );
}

// ARCHIVE BROWSER WITH TIMELINE
export function ArchiveBrowser({ content }: { content: ContentItem[] }) {
  const { currentTheme, mode } = useTheme();
  const theme = currentTheme.colors;
  const [view, setView] = useState<'main' | 'timeline' | 'calendar'>('main');
  const [calendarDate, setCalendarDate] = useState<Date | undefined>(new Date());

  // Group content by date for timeline
  const groupedContent = content.reduce((acc, item) => {
    const date = new Date(item.createdAt).toLocaleDateString();
    if (!acc[date]) acc[date] = [];
    acc[date].push(item);
    return acc;
  }, {} as Record<string, ContentItem[]>);

  const sortedDates = Object.keys(groupedContent).sort((a, b) => 
    new Date(b).getTime() - new Date(a).getTime()
  );

  if (view === 'timeline') {
    return (
      <div className="h-full overflow-y-auto">
        <div className="px-6 py-6">
          <div className="flex items-center gap-3 mb-6">
            <BackButton onClick={() => setView('main')} theme={theme} />
            <div>
              <h2 className="text-xl" style={{ color: theme.text, fontWeight: 600 }}>
                Timeline
              </h2>
              <p className="text-xs" style={{ color: theme.textMuted }}>
                {content.length} memories
              </p>
            </div>
          </div>

          {/* Timeline */}
          <div className="space-y-8 relative">
            {/* Timeline line */}
            <div className="absolute left-[19px] top-8 bottom-0 w-0.5" style={{ backgroundColor: `${theme.primary}30` }} />

            {sortedDates.map((date) => (
              <div key={date}>
                {/* Date header */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center relative z-10" style={{ background: `linear-gradient(to bottom right, ${theme.primary}, ${theme.primaryDark})` }}>
                    <Calendar className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-medium" style={{ color: theme.text }}>{date}</p>
                    <p className="text-xs" style={{ color: theme.textMuted }}>
                      {groupedContent[date].length} {groupedContent[date].length === 1 ? 'memory' : 'memories'}
                    </p>
                  </div>
                </div>

                {/* Content items */}
                <div className="ml-14 space-y-3 mb-6">
                  {groupedContent[date].map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl border"
                      style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-medium text-sm" style={{ color: theme.text }}>
                            {item.title || item.type.charAt(0).toUpperCase() + item.type.slice(1)}
                          </p>
                          <p className="text-xs" style={{ color: theme.textMuted }}>
                            by {item.createdByName} · {new Date(item.createdAt).toLocaleTimeString()}
                          </p>
                        </div>
                        <span className="px-2 py-1 rounded-full text-xs" style={{ 
                          backgroundColor: `${theme.accent}20`, 
                          color: theme.accent 
                        }}>
                          {item.type}
                        </span>
                      </div>
                      {item.content && (
                        <p className="text-sm line-clamp-2" style={{ color: theme.textMuted }}>
                          {item.content}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {sortedDates.length === 0 && (
              <div className="text-center py-12">
                <Clock className="w-16 h-16 mx-auto mb-4" style={{ color: theme.primary, opacity: 0.5 }} />
                <p style={{ color: theme.textMuted }}>No memories yet</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (view === 'calendar') {
    return (
      <div className="h-full overflow-y-auto">
        <div className="px-6 py-6">
          <div className="flex items-center gap-3 mb-6">
            <BackButton onClick={() => setView('main')} theme={theme} />
            <h2 className="text-xl" style={{ color: theme.text, fontWeight: 600 }}>
              Calendar View
            </h2>
          </div>

          <CalendarComponent
            mode="single"
            selected={calendarDate}
            onSelect={setCalendarDate}
            className="rounded-xl border p-3 mb-6"
            style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}
          />

          {calendarDate && (
            <div>
              <h3 className="text-sm font-medium mb-3" style={{ color: theme.text }}>
                Memories on {calendarDate.toLocaleDateString()}
              </h3>
              <p className="text-sm" style={{ color: theme.textMuted }}>
                Calendar integration coming soon!
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Main archive browser
  return (
    <div className="px-6 py-6">
      <h2 className="text-2xl mb-2" style={{ color: theme.text, fontWeight: 600 }}>
        Archive Browser
      </h2>
      <p className="text-sm mb-6" style={{ color: theme.textMuted }}>
        Explore and organize your memories
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setView('timeline')}
          className="flex items-center gap-4 p-5 rounded-xl border cursor-pointer"
          style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: `linear-gradient(to bottom right, ${theme.primaryLight}, ${theme.primary})` }}>
            <Clock className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <p className="font-medium" style={{ color: theme.text }}>Timeline</p>
            <p className="text-sm" style={{ color: theme.textMuted }}>Chronological view</p>
          </div>
          <ChevronRight className="w-5 h-5" style={{ color: theme.textMuted }} />
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setView('calendar')}
          className="flex items-center gap-4 p-5 rounded-xl border cursor-pointer"
          style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: `linear-gradient(to bottom right, ${theme.primaryLight}, ${theme.primary})` }}>
            <Calendar className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <p className="font-medium" style={{ color: theme.text }}>Calendar</p>
            <p className="text-sm" style={{ color: theme.textMuted }}>By date</p>
          </div>
          <ChevronRight className="w-5 h-5" style={{ color: theme.textMuted }} />
        </motion.div>
      </div>

      {/* Quick stats */}
      <div className="mt-8">
        <h3 className="text-sm font-medium mb-3" style={{ color: theme.text }}>
          Archive Statistics
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-4 rounded-xl border text-center" style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}>
            <p className="text-2xl font-bold mb-1" style={{ color: theme.primary }}>{content.length}</p>
            <p className="text-xs" style={{ color: theme.textMuted }}>Total Memories</p>
          </div>
          <div className="p-4 rounded-xl border text-center" style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}>
            <p className="text-2xl font-bold mb-1" style={{ color: theme.accent }}>
              {new Set(content.map(c => c.createdBy)).size}
            </p>
            <p className="text-xs" style={{ color: theme.textMuted }}>Contributors</p>
          </div>
        </div>
      </div>
    </div>
  );
}