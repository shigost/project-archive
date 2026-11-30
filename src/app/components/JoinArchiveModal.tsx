import { useState } from 'react';
import { motion } from 'motion/react';
import { Archive, ArrowRight, X, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { joinArchive as apiJoinArchive, getArchives } from '../utils/api';

interface JoinArchiveModalProps {
  onJoin: (archiveId: string) => void;
  onCancel: () => void;
  onSkip?: () => void;
}

export function JoinArchiveModal({ onJoin, onCancel, onSkip }: JoinArchiveModalProps) {
  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleJoin = async () => {
    if (!inviteCode.trim()) return;

    setLoading(true);
    setError('');

    try {
      const result = await apiJoinArchive(inviteCode.trim());
      onJoin(result.archive.id);
    } catch (err: any) {
      if (err.message && err.message.includes('Already a member')) {
        // User is already a member, try to find the archive and redirect
        try {
          const { archives } = await getArchives();
          const existingArchive = archives.find((a: any) => a.inviteCode === inviteCode.trim());
          
          if (existingArchive) {
            onJoin(existingArchive.id);
            return;
          }
        } catch (navError) {
          console.error('Failed to navigate to existing archive:', navError);
        }
        // If we couldn't find/redirect, show the message as info/warning instead of error
        setError('You are already a member of this archive.');
      } else {
        console.error('Error joining archive:', err);
        setError(err.message || 'Failed to join archive. Check your code and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#0d211a]/95 backdrop-blur-sm z-[300] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="max-w-md w-full bg-gradient-to-br from-[#1e2f2a] to-[#152621] rounded-3xl border border-[#8BAAA0]/30 shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="relative p-8 border-b border-[#8BAAA0]/20">
          <button
            onClick={onCancel}
            className="absolute top-6 right-6 p-2 hover:bg-[#8BAAA0]/10 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-[#8BAAA0]" />
          </button>
          
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#6B8E7F] to-[#5A7A6D] flex items-center justify-center">
              <Archive className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl text-[#E8F1ED]" style={{ fontWeight: 600 }}>
                Join an Archive
              </h2>
              <p className="text-sm text-[#8BAAA0]">Enter your invite code</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 space-y-6">
          <div>
            <Label htmlFor="invite-code" className="text-[#E8F1ED] mb-2 block">
              Invite Code
            </Label>
            <Input
              id="invite-code"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
              placeholder="ARCHIVE-XXXX-XXXX"
              className="bg-[#0d211a]/50 border-[#8BAAA0]/30 text-[#E8F1ED] placeholder:text-[#8BAAA0]/50 focus:border-[#6B8E7F] focus:ring-[#6B8E7F]/20 font-mono text-center text-lg tracking-wider"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleJoin();
                }
              }}
            />
            <p className="text-xs text-[#8BAAA0] mt-2">
              You should have received this code from an archivist in your group
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#6B8E7F]/10 border border-[#6B8E7F]/20">
            <p className="text-sm text-[#8BAAA0]">
              <strong className="text-[#E8F1ED]">New to Project Archive?</strong> Ask the person 
              who invited you for the invite code. Once you join, you'll be able to view and contribute 
              to your group's shared archive.
            </p>
            {onSkip && (
              <button 
                onClick={onSkip}
                className="mt-3 text-sm text-[#E8F1ED] font-medium hover:text-[#6B8E7F] transition-colors flex items-center gap-1"
              >
                I don't have a code yet
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-[#8BAAA0]/20 bg-[#0d211a]/30">
          <Button
            onClick={handleJoin}
            disabled={!inviteCode.trim() || loading}
            className="w-full bg-gradient-to-r from-[#6B8E7F] to-[#5A7A6D] hover:from-[#5A7A6D] hover:to-[#4A6A5D] text-white border-0 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Join Archive'}
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
          {error && <p className="text-sm text-red-500 mt-2">{error}</p>}
        </div>
      </motion.div>
    </div>
  );
}