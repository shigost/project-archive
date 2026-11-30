import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Archive, Users as UsersIcon, DollarSign, Check, ArrowRight, ArrowLeft, Sparkles, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { useAuth } from './AuthContext';
import { createArchive as apiCreateArchive } from '../utils/api';

interface CreateArchiveWizardProps {
  onComplete: (data: { name: string; description?: string; id: string; inviteCode: string }) => void;
  onCancel: () => void;
}

type FundingModel = 'individual' | 'shared' | 'collaborative';

export function CreateArchiveWizard({ onComplete, onCancel }: CreateArchiveWizardProps) {
  const [step, setStep] = useState(1);
  const [archiveName, setArchiveName] = useState('');
  const [archiveDescription, setArchiveDescription] = useState('');
  const [fundingModel, setFundingModel] = useState<FundingModel>('individual');
  const [inviteEmails, setInviteEmails] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { user } = useAuth();

  const nextStep = () => setStep(s => Math.min(s + 1, 4));
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const handleComplete = async () => {
    if (!user) {
      setError('You must be signed in to create an archive');
      return;
    }

    setIsLoading(true);
    setError('');
    
    try {
      const result = await apiCreateArchive({
        name: archiveName,
        description: archiveDescription,
        fundingModel,
      });

      onComplete({
        name: archiveName,
        description: archiveDescription,
        id: result.archive.id,
        inviteCode: result.archive.inviteCode,
      });
    } catch (err: any) {
      console.error('Error creating archive:', err);
      setError(err.message || 'Failed to create archive');
    } finally {
      setIsLoading(false);
    }
  };

  const handleShowTerms = (e: React.MouseEvent) => {
    e.preventDefault();
    window.dispatchEvent(new CustomEvent('showTerms'));
    onCancel(); // Close the wizard so Terms can be shown
  };

  return (
    <div className="fixed inset-0 bg-[#0d211a]/95 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="max-w-3xl w-full max-h-[90vh] flex flex-col bg-gradient-to-br from-[#1e2f2a] to-[#152621] rounded-3xl border border-[#8BAAA0]/30 shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="relative p-6 md:p-8 border-b border-[#8BAAA0]/20 flex-shrink-0">
          <button
            onClick={onCancel}
            className="absolute top-4 right-4 md:top-6 md:right-6 p-2 hover:bg-[#8BAAA0]/10 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-[#8BAAA0]" />
          </button>
          
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#6B8E7F] to-[#5A7A6D] flex items-center justify-center flex-shrink-0">
              <Archive className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl text-[#E8F1ED]" style={{ fontWeight: 600 }}>
                Create Your Archive
              </h2>
              <p className="text-sm text-[#8BAAA0]">Step {step} of 4</p>
            </div>
          </div>

          {/* Progress bar */}
          <div className="flex gap-2">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                  s <= step ? 'bg-gradient-to-r from-[#6B8E7F] to-[#5A7A6D]' : 'bg-[#8BAAA0]/20'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 md:p-8 overflow-y-auto flex-1">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-lg bg-[#6B8E7F]/20 flex items-center justify-center">
                      <Archive className="w-5 h-5 text-[#6B8E7F]" />
                    </div>
                    <div>
                      <h3 className="text-xl text-[#E8F1ED]" style={{ fontWeight: 600 }}>
                        Name Your Archive
                      </h3>
                      <p className="text-sm text-[#8BAAA0]">What brings your group together?</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="archive-name" className="text-[#E8F1ED] mb-2 block">
                        Archive Name
                      </Label>
                      <Input
                        id="archive-name"
                        value={archiveName}
                        onChange={(e) => setArchiveName(e.target.value)}
                        placeholder="The Smith Family Archive"
                        className="bg-[#0d211a]/50 border-[#8BAAA0]/30 text-[#E8F1ED] placeholder:text-[#8BAAA0]/50 focus:border-[#6B8E7F] focus:ring-[#6B8E7F]/20"
                      />
                    </div>

                    <div>
                      <Label htmlFor="archive-description" className="text-[#E8F1ED] mb-2 block">
                        Description <span className="text-[#8BAAA0]/70 text-sm">(optional)</span>
                      </Label>
                      <Textarea
                        id="archive-description"
                        value={archiveDescription}
                        onChange={(e) => setArchiveDescription(e.target.value)}
                        placeholder="Our family's memories, recipes, and stories collected across generations..."
                        rows={4}
                        className="bg-[#0d211a]/50 border-[#8BAAA0]/30 text-[#E8F1ED] placeholder:text-[#8BAAA0]/50 focus:border-[#6B8E7F] focus:ring-[#6B8E7F]/20 resize-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#6B8E7F]/10 border border-[#6B8E7F]/20">
                  <p className="text-sm text-[#8BAAA0]">
                    <strong className="text-[#E8F1ED]">Tip:</strong> Choose a name that reflects your group's identity. 
                    This can be changed later if needed.
                  </p>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-lg bg-[#D4A574]/20 flex items-center justify-center">
                      <DollarSign className="w-5 h-5 text-[#D4A574]" />
                    </div>
                    <div>
                      <h3 className="text-xl text-[#E8F1ED]" style={{ fontWeight: 600 }}>
                        Choose Your Funding Model
                      </h3>
                      <p className="text-sm text-[#8BAAA0]">How will your archive be supported?</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <button
                      onClick={() => setFundingModel('individual')}
                      className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                        fundingModel === 'individual'
                          ? 'border-[#6B8E7F] bg-[#6B8E7F]/10'
                          : 'border-[#8BAAA0]/20 bg-[#0d211a]/30 hover:border-[#8BAAA0]/40'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${
                          fundingModel === 'individual' ? 'border-[#6B8E7F] bg-[#6B8E7F]' : 'border-[#8BAAA0]/40'
                        }`}>
                          {fundingModel === 'individual' && <Check className="w-3 h-3 text-white" />}
                        </div>
                        <div className="flex-1">
                          <h4 className="text-[#E8F1ED] mb-1" style={{ fontWeight: 600 }}>
                            Individual Archivist
                          </h4>
                          <p className="text-sm text-[#8BAAA0]">
                            You maintain the subscription. Members join and contribute content freely.
                          </p>
                        </div>
                      </div>
                    </button>

                    <button
                      onClick={() => setFundingModel('shared')}
                      className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                        fundingModel === 'shared'
                          ? 'border-[#6B8E7F] bg-[#6B8E7F]/10'
                          : 'border-[#8BAAA0]/20 bg-[#0d211a]/30 hover:border-[#8BAAA0]/40'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${
                          fundingModel === 'shared' ? 'border-[#6B8E7F] bg-[#6B8E7F]' : 'border-[#8BAAA0]/40'
                        }`}>
                          {fundingModel === 'shared' && <Check className="w-3 h-3 text-white" />}
                        </div>
                        <div className="flex-1">
                          <h4 className="text-[#E8F1ED] mb-1" style={{ fontWeight: 600 }}>
                            Shared Archivists
                          </h4>
                          <p className="text-sm text-[#8BAAA0]">
                            Multiple archivists split the subscription. Great for families or partners.
                          </p>
                        </div>
                      </div>
                    </button>

                    <button
                      onClick={() => setFundingModel('collaborative')}
                      className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                        fundingModel === 'collaborative'
                          ? 'border-[#6B8E7F] bg-[#6B8E7F]/10'
                          : 'border-[#8BAAA0]/20 bg-[#0d211a]/30 hover:border-[#8BAAA0]/40'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${
                          fundingModel === 'collaborative' ? 'border-[#6B8E7F] bg-[#6B8E7F]' : 'border-[#8BAAA0]/40'
                        }`}>
                          {fundingModel === 'collaborative' && <Check className="w-3 h-3 text-white" />}
                        </div>
                        <div className="flex-1">
                          <h4 className="text-[#E8F1ED] mb-1" style={{ fontWeight: 600 }}>
                            Collaborative Funding
                          </h4>
                          <p className="text-sm text-[#8BAAA0]">
                            Members can optionally contribute to keep the archive active together.
                          </p>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#D4A574]/10 border border-[#D4A574]/20">
                  <p className="text-sm text-[#8BAAA0]">
                    <strong className="text-[#E8F1ED]">Resting State:</strong> If funding pauses, your archive 
                    enters a safe "resting" mode. All content is preserved—new activity just pauses until reactivation.
                  </p>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-lg bg-[#8BAAA0]/20 flex items-center justify-center">
                      <UsersIcon className="w-5 h-5 text-[#8BAAA0]" />
                    </div>
                    <div>
                      <h3 className="text-xl text-[#E8F1ED]" style={{ fontWeight: 600 }}>
                        Invite Your First Members
                      </h3>
                      <p className="text-sm text-[#8BAAA0]">You can always invite more later</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="invite-emails" className="text-[#E8F1ED] mb-2 block">
                        Email Addresses <span className="text-[#8BAAA0]/70 text-sm">(optional)</span>
                      </Label>
                      <Textarea
                        id="invite-emails"
                        value={inviteEmails}
                        onChange={(e) => setInviteEmails(e.target.value)}
                        placeholder="sarah@example.com&#10;john@example.com&#10;emily@example.com"
                        rows={6}
                        className="bg-[#0d211a]/50 border-[#8BAAA0]/30 text-[#E8F1ED] placeholder:text-[#8BAAA0]/50 focus:border-[#6B8E7F] focus:ring-[#6B8E7F]/20 resize-none font-mono text-sm"
                      />
                      <p className="text-xs text-[#8BAAA0] mt-2">
                        Enter one email per line. They'll receive an invite link to join your archive.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#6B8E7F]/10 border border-[#6B8E7F]/20">
                  <p className="text-sm text-[#8BAAA0]">
                    <strong className="text-[#E8F1ED]">You can also share an invite code:</strong> After creating 
                    your archive, you'll get a unique code to share with your group however you'd like.
                  </p>
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-lg bg-[#6B8E7F]/20 flex items-center justify-center">
                      <Check className="w-5 h-5 text-[#6B8E7F]" />
                    </div>
                    <div>
                      <h3 className="text-xl text-[#E8F1ED]" style={{ fontWeight: 600 }}>
                        Review Your Archive
                      </h3>
                      <p className="text-sm text-[#8BAAA0]">Everything look good?</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-[#0d211a]/50 border border-[#8BAAA0]/20">
                      <p className="text-xs text-[#8BAAA0] mb-1">Archive Name</p>
                      <p className="text-[#E8F1ED]" style={{ fontWeight: 600 }}>
                        {archiveName || 'Untitled Archive'}
                      </p>
                      {archiveDescription && (
                        <>
                          <p className="text-xs text-[#8BAAA0] mt-3 mb-1">Description</p>
                          <p className="text-sm text-[#8BAAA0]">{archiveDescription}</p>
                        </>
                      )}
                    </div>

                    <div className="p-4 rounded-xl bg-[#0d211a]/50 border border-[#8BAAA0]/20">
                      <p className="text-xs text-[#8BAAA0] mb-1">Funding Model</p>
                      <p className="text-[#E8F1ED]" style={{ fontWeight: 600 }}>
                        {fundingModel === 'individual' && 'Individual Archivist'}
                        {fundingModel === 'shared' && 'Shared Archivists'}
                        {fundingModel === 'collaborative' && 'Collaborative Funding'}
                      </p>
                    </div>

                    {inviteEmails && (
                      <div className="p-4 rounded-xl bg-[#0d211a]/50 border border-[#8BAAA0]/20">
                        <p className="text-xs text-[#8BAAA0] mb-1">Initial Invites</p>
                        <p className="text-sm text-[#E8F1ED]">
                          {inviteEmails.split('\n').filter(e => e.trim()).length} member(s) will be invited
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-6 rounded-xl bg-gradient-to-br from-[#6B8E7F]/10 to-[#D4A574]/10 border border-[#6B8E7F]/30">
                  <h4 className="text-[#E8F1ED] mb-2" style={{ fontWeight: 600 }}>
                    🌱 Ready to start preserving!
                  </h4>
                  <p className="text-sm text-[#8BAAA0]">
                    Click "Create Archive" to set up your subscription and enter your new archive. 
                    You'll be able to start adding memories right away.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="p-4 md:p-6 border-t border-[#8BAAA0]/20 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between bg-[#0d211a]/30 flex-shrink-0 gap-3 sm:gap-0">
          <Button
            onClick={prevStep}
            disabled={step === 1}
            variant="ghost"
            className="w-full sm:w-auto text-[#8BAAA0] hover:text-[#E8F1ED] hover:bg-[#8BAAA0]/10 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
            {step === 4 && (
              <p className="text-[10px] sm:text-xs text-[#8BAAA0]/70 text-center sm:text-right sm:mr-4 order-last sm:order-first">
                By creating, you agree to our{' '}
                <button
                  onClick={handleShowTerms}
                  className="text-[#D4A574] hover:text-[#D4A574]/80 underline"
                >
                  Terms
                </button>
              </p>
            )}
            
            {step < 4 ? (
              <Button
                onClick={nextStep}
                disabled={step === 1 && !archiveName.trim()}
                className="w-full sm:w-auto bg-gradient-to-r from-[#6B8E7F] to-[#5A7A6D] hover:from-[#5A7A6D] hover:to-[#4A6A5D] text-white border-0 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continue
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button
                onClick={handleComplete}
                disabled={!archiveName.trim()}
                className="w-full sm:w-auto bg-gradient-to-r from-[#6B8E7F] to-[#5A7A6D] hover:from-[#5A7A6D] hover:to-[#4A6A5D] text-white border-0 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Check className="w-4 h-4 mr-2" />
                )}
                Create Archive
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}