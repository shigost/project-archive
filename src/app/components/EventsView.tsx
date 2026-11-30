import { useState } from 'react';
import { motion } from 'motion/react';
import { Calendar, Plus, Crown, Clock, MapPin, Users, CheckCircle2, ChevronRight, Lock } from 'lucide-react';
import { useTheme } from './ThemeContext';
import { Button } from './ui/button';

export function EventsView() {
  const { currentTheme } = useTheme();
  const theme = currentTheme.colors;
  const [isUnlocked, setIsUnlocked] = useState(false); // Mock paid state

  if (!isUnlocked) {
      return (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
              {/* Background Decoration */}
              <div className="absolute inset-0 opacity-10 pointer-events-none" 
                   style={{ 
                       backgroundImage: `radial-gradient(circle at center, ${theme.primary} 0%, transparent 70%)` 
                   }} 
              />
              
              <div className="relative z-10 max-w-md mx-auto space-y-6">
                  <div className="w-20 h-20 rounded-3xl rotate-3 mx-auto flex items-center justify-center shadow-2xl mb-8" style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.primaryDark})` }}>
                      <Calendar className="w-10 h-10 text-white" />
                  </div>
                  
                  <h2 className="text-3xl font-bold" style={{ color: theme.text }}>
                      Plan Your Events
                  </h2>
                  <p className="text-lg leading-relaxed" style={{ color: theme.textMuted }}>
                      Organize weddings, reunions, and community gatherings with our complete event planning suite.
                  </p>
                  
                  <div className="grid grid-cols-1 gap-3 text-left bg-white/5 p-6 rounded-2xl border" style={{ borderColor: theme.border }}>
                      {[
                          "Guest List Management",
                          "Digital Invitations & RSVPs",
                          "Timeline & Itinerary Builder",
                          "Photo Collection from Guests"
                      ].map((feature, i) => (
                          <div key={i} className="flex items-center gap-3">
                              <CheckCircle2 className="w-5 h-5 flex-shrink-0" style={{ color: theme.primary }} />
                              <span style={{ color: theme.text }}>{feature}</span>
                          </div>
                      ))}
                  </div>

                  <Button 
                    size="lg" 
                    className="w-full h-14 text-lg font-semibold shadow-xl transition-transform hover:scale-105"
                    onClick={() => setIsUnlocked(true)}
                    style={{ 
                        background: `linear-gradient(to right, ${theme.primary}, ${theme.primaryDark})`,
                        color: 'white'
                    }}
                  >
                      <Crown className="w-5 h-5 mr-2" />
                      Unlock Event Planner
                  </Button>
                  <p className="text-xs opacity-60" style={{ color: theme.textMuted }}>
                      One-time add-on for this archive
                  </p>
              </div>
          </div>
      );
  }

  // Unlocked View
  return (
    <div className="h-full flex flex-col">
       <div className="p-6 border-b flex items-center justify-between" style={{ borderColor: theme.border }}>
           <div>
               <h2 className="text-2xl font-bold" style={{ color: theme.text }}>Events</h2>
               <p className="text-sm" style={{ color: theme.textMuted }}>Upcoming gatherings</p>
           </div>
           <Button size="sm" style={{ backgroundColor: theme.primary, color: 'white' }}>
               <Plus className="w-4 h-4 mr-1" /> New Event
           </Button>
       </div>

       <div className="flex-1 p-6 overflow-y-auto">
           {/* Empty State Mock */}
           <div className="text-center py-12 border-2 border-dashed rounded-2xl" style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}>
               <div className="w-16 h-16 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center mx-auto mb-4 shadow-sm">
                   <Calendar className="w-8 h-8 opacity-50" style={{ color: theme.primary }} />
               </div>
               <h3 className="text-lg font-medium mb-1" style={{ color: theme.text }}>No upcoming events</h3>
               <p className="text-sm max-w-xs mx-auto mb-6" style={{ color: theme.textMuted }}>
                   Start planning your next gathering. Create timelines, track RSVPs, and collect memories.
               </p>
               <Button variant="outline">Create First Event</Button>
           </div>
       </div>
    </div>
  );
}