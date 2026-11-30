import { useState } from 'react';
import { motion } from 'motion/react';
import { Shield, Lock, FileText, Upload, Plus, Crown, CheckCircle2 } from 'lucide-react';
import { useTheme } from './ThemeContext';
import { Button } from './ui/button';

export function LegalView() {
  const { currentTheme } = useTheme();
  const theme = currentTheme.colors;
  const [isUnlocked, setIsUnlocked] = useState(false); // Mock paid state

  if (!isUnlocked) {
      return (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
              <div className="relative z-10 max-w-md mx-auto space-y-6">
                  <div className="w-20 h-20 rounded-full mx-auto flex items-center justify-center shadow-2xl mb-8 border-4" style={{ backgroundColor: theme.background, borderColor: theme.primary }}>
                      <Shield className="w-10 h-10" style={{ color: theme.primary }} />
                  </div>
                  
                  <h2 className="text-3xl font-bold" style={{ color: theme.text }}>
                      Secure Legal Vault
                  </h2>
                  <p className="text-lg leading-relaxed" style={{ color: theme.textMuted }}>
                      A private, encrypted space to share wills, deeds, power of attorney, and other critical documents with trusted members.
                  </p>
                  
                  <div className="grid grid-cols-1 gap-3 text-left bg-white/5 p-6 rounded-2xl border" style={{ borderColor: theme.border }}>
                      {[
                          "End-to-End Encryption",
                          "Designated Access Control",
                          "Emergency Release Conditions",
                          "Legacy Planning Tools"
                      ].map((feature, i) => (
                          <div key={i} className="flex items-center gap-3">
                              <Lock className="w-4 h-4 flex-shrink-0" style={{ color: theme.primary }} />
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
                      Unlock Legal Vault
                  </Button>
                  <p className="text-xs opacity-60" style={{ color: theme.textMuted }}>
                      Secure add-on for this archive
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
               <h2 className="text-2xl font-bold flex items-center gap-2" style={{ color: theme.text }}>
                   <Shield className="w-6 h-6" style={{ color: theme.primary }} />
                   Legal Vault
               </h2>
               <p className="text-sm" style={{ color: theme.textMuted }}>Secure document storage</p>
           </div>
           <Button size="sm" style={{ backgroundColor: theme.primary, color: 'white' }}>
               <Upload className="w-4 h-4 mr-1" /> Upload Document
           </Button>
       </div>

       <div className="flex-1 p-6 overflow-y-auto">
           {/* Empty State Mock */}
           <div className="text-center py-12 border-2 border-dashed rounded-2xl" style={{ borderColor: theme.border, backgroundColor: `${theme.primary}05` }}>
               <div className="w-16 h-16 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center mx-auto mb-4 shadow-sm">
                   <Lock className="w-8 h-8 opacity-50" style={{ color: theme.primary }} />
               </div>
               <h3 className="text-lg font-medium mb-1" style={{ color: theme.text }}>Vault is empty</h3>
               <p className="text-sm max-w-xs mx-auto mb-6" style={{ color: theme.textMuted }}>
                   Upload sensitive documents like wills, trusts, or medical directives. Only designated members can view them.
               </p>
               <Button variant="outline">Add Secure Document</Button>
           </div>
       </div>
    </div>
  );
}