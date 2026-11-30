import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, X, Send, ChevronRight, HelpCircle, AlertCircle, CheckCircle2, Bot } from 'lucide-react';
import { useTheme } from './ThemeContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { createSupportTicket } from '../utils/api';
import { useAuth } from './AuthContext';

interface Message {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  options?: { label: string; action: string }[];
}

const GUIDE_FLOW: Record<string, { text: string; options: { label: string; action: string }[] }> = {
  start: {
    text: "Hello! I'm your Archive Assistant. How can I help you today?",
    options: [
      { label: "What is an Archive?", action: "explain_archive" },
      { label: "How do I invite people?", action: "explain_invite" },
      { label: "I want to report a problem", action: "report_problem" },
    ]
  },
  explain_archive: {
    text: "An Archive is a private, shared space for preserving memories. Unlike social media, it's designed for permanence and intimacy. You can store photos, recipes, oral histories, and thoughts without ads or algorithms.",
    options: [
      { label: "What can I post?", action: "explain_content" },
      { label: "Is it private?", action: "explain_privacy" },
      { label: "Back to menu", action: "start" },
    ]
  },
  explain_invite: {
    text: "We use a 'Ticket' system for security. Archivists generate unique one-time codes. To join an archive, ask a friend for a code, or ask them to request an invitation for you via email.",
    options: [
      { label: "I don't have a code", action: "no_code" },
      { label: "Back to menu", action: "start" },
    ]
  },
  no_code: {
    text: "No problem! You can wait in this Lobby. If you know someone with an Archive, send them your email address. They can request an invite for you. Once approved, you'll receive a code.",
    options: [
      { label: "Back to menu", action: "start" },
    ]
  },
  explain_content: {
    text: "You can post almost anything: Photos (with stories), Recipes (with ingredients/steps), Voice Notes (Oral Histories), and even simple Thoughts. We're also adding Timeline support soon!",
    options: [
      { label: "Back to menu", action: "start" },
    ]
  },
  explain_privacy: {
    text: "Yes. Your data belongs to the Archive. We don't sell it. If an Archive 'rests' (subscription pauses), data is frozen but preserved. Only members can see content.",
    options: [
      { label: "Back to menu", action: "start" },
    ]
  },
  report_problem: {
    text: "I can help with that. Please switch to the 'Support' tab above to send a direct message to our team.",
    options: [
      { label: "Back to menu", action: "start" },
    ]
  }
};

export function ConciergeWidget() {
  const { currentTheme } = useTheme();
  const theme = currentTheme.colors;
  const { user } = useAuth();
  
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'support'>('chat');
  
  // Chat State
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', sender: 'bot', ...GUIDE_FLOW.start }
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Support Form State
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketCategory, setTicketCategory] = useState('bug'); // bug, feedback, question
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [ticketSent, setTicketSent] = useState(false);

  useEffect(() => {
    if (isOpen && activeTab === 'chat') {
      scrollToBottom();
    }
  }, [messages, isOpen, activeTab]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOptionClick = (action: string) => {
    // Add user selection
    const optionLabel = messages[messages.length - 1].options?.find(o => o.action === action)?.label || action;
    setMessages(prev => [...prev, { id: Date.now().toString(), sender: 'user', text: optionLabel }]);

    // Simulate bot thinking
    setTimeout(() => {
      const response = GUIDE_FLOW[action];
      if (response) {
        setMessages(prev => [...prev, { 
          id: (Date.now() + 1).toString(), 
          sender: 'bot', 
          text: response.text, 
          options: response.options 
        }]);
      }
    }, 600);
  };

  const handleSendTicket = async () => {
    if (!ticketMessage.trim()) return;

    setSubmittingTicket(true);
    try {
      await createSupportTicket({
        message: ticketMessage,
        category: ticketCategory,
        metadata: { path: window.location.pathname }
      });
      setTicketSent(true);
      setTicketMessage('');
      
      // Reset after delay
      setTimeout(() => {
        setTicketSent(false);
        setActiveTab('chat');
        // Add a bot message acknowledging the ticket
        setMessages(prev => [...prev, {
            id: Date.now().toString(),
            sender: 'bot',
            text: "We've received your support request. Our team will review it shortly.",
            options: [{ label: "Back to menu", action: "start" }]
        }]);
      }, 2000);
    } catch (error) {
      console.error('Error sending ticket:', error);
      alert('Failed to send message. Please try again.');
    } finally {
      setSubmittingTicket(false);
    }
  };

  return (
    <>
      {/* Trigger Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full shadow-xl flex items-center justify-center transition-all ${isOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
        style={{ 
          background: `linear-gradient(135deg, ${theme.primary}, ${theme.primaryDark})`,
          color: 'white' 
        }}
      >
        <Bot className="w-7 h-7" />
      </motion.button>

      {/* Widget Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 w-[380px] max-w-[calc(100vw-48px)] h-[600px] max-h-[80vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            style={{ backgroundColor: theme.background, borderColor: theme.border, borderWidth: 1 }}
          >
            {/* Header */}
            <div className="p-4 border-b flex items-center justify-between shrink-0" 
              style={{ backgroundColor: theme.primary, color: 'white' }}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">Concierge</h3>
                  <p className="text-xs opacity-80">Here to help</p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="opacity-80 hover:opacity-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex p-1 m-2 rounded-lg shrink-0" style={{ backgroundColor: theme.border }}>
              <button
                onClick={() => setActiveTab('chat')}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${activeTab === 'chat' ? 'bg-white shadow-sm text-black' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Assistant
              </button>
              <button
                onClick={() => setActiveTab('support')}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${activeTab === 'support' ? 'bg-white shadow-sm text-black' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Support
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-hidden relative">
              
              {/* CHAT TAB */}
              {activeTab === 'chat' && (
                <div className="h-full flex flex-col">
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[85%] p-3 rounded-2xl text-sm ${
                            msg.sender === 'user'
                              ? 'rounded-tr-none' 
                              : 'rounded-tl-none'
                          }`}
                          style={{
                            backgroundColor: msg.sender === 'user' ? theme.primary : `${theme.primary}10`,
                            color: msg.sender === 'user' ? 'white' : theme.text,
                          }}
                        >
                          {msg.text}
                        </div>
                        
                        {msg.options && (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {msg.options.map((opt) => (
                              <button
                                key={opt.action}
                                onClick={() => handleOptionClick(opt.action)}
                                className="text-xs px-3 py-1.5 rounded-full border transition-colors hover:bg-opacity-10"
                                style={{ 
                                  borderColor: theme.primary, 
                                  color: theme.primary,
                                  backgroundColor: 'transparent'
                                }}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                </div>
              )}

              {/* SUPPORT TAB */}
              {activeTab === 'support' && (
                <div className="h-full p-4 flex flex-col">
                  {ticketSent ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center">
                      <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4 text-green-600">
                        <CheckCircle2 className="w-8 h-8" />
                      </div>
                      <h3 className="font-semibold mb-2" style={{ color: theme.text }}>Message Sent!</h3>
                      <p className="text-sm opacity-70" style={{ color: theme.textMuted }}>
                        Thanks for your feedback. We'll get back to you via email if needed.
                      </p>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col gap-4">
                      <div>
                        <label className="text-xs font-medium mb-1.5 block" style={{ color: theme.text }}>Topic</label>
                        <select
                          value={ticketCategory}
                          onChange={(e) => setTicketCategory(e.target.value)}
                          className="w-full p-2 rounded-lg border text-sm outline-none"
                          style={{ 
                            backgroundColor: theme.backgroundSecondary, 
                            borderColor: theme.border,
                            color: theme.text
                          }}
                        >
                          <option value="bug">Report a Bug</option>
                          <option value="feedback">Feature Request</option>
                          <option value="question">General Question</option>
                          <option value="account">Account Issue</option>
                        </select>
                      </div>

                      <div className="flex-1">
                        <label className="text-xs font-medium mb-1.5 block" style={{ color: theme.text }}>Message</label>
                        <Textarea
                          value={ticketMessage}
                          onChange={(e) => setTicketMessage(e.target.value)}
                          placeholder="Describe your issue or idea..."
                          className="h-full resize-none text-sm"
                          style={{ 
                            backgroundColor: theme.backgroundSecondary, 
                            borderColor: theme.border,
                            color: theme.text
                          }}
                        />
                      </div>

                      <Button
                        onClick={handleSendTicket}
                        disabled={submittingTicket || !ticketMessage.trim()}
                        className="w-full text-white"
                        style={{ backgroundColor: theme.primary }}
                      >
                        {submittingTicket ? 'Sending...' : 'Send Message'}
                      </Button>
                    </div>
                  )}
                </div>
              )}

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}