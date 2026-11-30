import { motion } from 'motion/react';
import { ArrowLeft, Scale, Shield } from 'lucide-react';
import { Button } from './ui/button';

interface TermsOfServiceProps {
  onBack: () => void;
  theme?: 'dark' | 'light';
}

export function TermsOfService({ onBack, theme = 'dark' }: TermsOfServiceProps) {
  const chrome = theme === 'dark' ? '#C0D4DD' : '#8B9AA8';

  return (
    <div className={`min-h-screen relative overflow-y-auto transition-colors duration-500 ${
      theme === 'dark'
        ? 'bg-gradient-to-b from-[#2a4a3a] via-[#1a3329] to-[#0d211a]'
        : 'bg-gradient-to-b from-[#FAF7F2] via-[#F5F2EA] to-[#EBE8DD]'
    }`}>
      {/* Grid overlay */}
      <div className="fixed inset-0 opacity-[0.03] pointer-events-none">
        <div 
          className="absolute inset-0" 
          style={{
            backgroundImage: `linear-gradient(${theme === 'dark' ? 'rgba(139,170,160,0.4)' : 'rgba(90,122,109,0.4)'} 1px, transparent 1px),
                              linear-gradient(90deg, ${theme === 'dark' ? 'rgba(139,170,160,0.4)' : 'rgba(90,122,109,0.4)'} 1px, transparent 1px)`,
            backgroundSize: '60px 60px'
          }}
        />
      </div>

      {/* Header */}
      <div className={`sticky top-0 z-20 backdrop-blur-md border-b transition-colors ${
        theme === 'dark'
          ? 'bg-[#1a3329]/95 border-[#8BAAA0]/20'
          : 'bg-white/95 border-[#6B8E7F]/20'
      }`}>
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <Button
            onClick={onBack}
            variant="ghost"
            className={theme === 'dark'
              ? 'text-[#8BAAA0] hover:text-[#E8F1ED] hover:bg-[#8BAAA0]/10'
              : 'text-[#5A7A6D] hover:text-[#1a3329] hover:bg-[#B8D4C8]/20'
            }
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#6B8E7F]" />
            <span className={`text-sm ${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}`}>
              Last updated: January 14, 2026
            </span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Hero */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-3 mb-6">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#6B8E7F] to-[#5A7A6D] flex items-center justify-center">
                <Scale className="w-7 h-7 text-white" />
              </div>
            </div>
            <h1 className={`text-5xl md:text-6xl mb-4 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#1a3329]'}`} style={{ fontWeight: 600 }}>
              Terms of Service
            </h1>
            <p className={`text-xl ${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}`}>
              Project Archive – How we work together to preserve what matters
            </p>
          </div>

          {/* Terms Content */}
          <div className="prose prose-invert max-w-none">
            {/* Section 1 */}
            <div className={`mb-12 p-8 rounded-2xl border ${
              theme === 'dark'
                ? 'bg-[#1e2f2a]/50 border-[#8BAAA0]/20'
                : 'bg-white/50 border-[#6B8E7F]/20'
            }`}>
              <h2 className={`text-3xl mb-4 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#1a3329]'}`} style={{ fontWeight: 600 }}>
                1. Overview
              </h2>
              <p className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed mb-4`}>
                Project Archive ("the Platform") provides private, invite-only digital spaces ("Archives") for groups to collectively preserve, organize, and share memories, media, and communications over time.
              </p>
              <p className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                By creating, joining, or contributing to an Archive, you agree to these Terms.
              </p>
            </div>

            {/* Section 2 */}
            <div className={`mb-12 p-8 rounded-2xl border ${
              theme === 'dark'
                ? 'bg-[#1e2f2a]/50 border-[#8BAAA0]/20'
                : 'bg-white/50 border-[#6B8E7F]/20'
            }`}>
              <h2 className={`text-3xl mb-4 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#1a3329]'}`} style={{ fontWeight: 600 }}>
                2. Accounts and Roles
              </h2>
              
              <h3 className={`text-2xl mb-3 mt-6`} style={{ fontWeight: 600, color: chrome }}>
                Archivists
              </h3>
              <ul className="space-y-2 mb-6">
                <li className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                  An Archive may have one or more Archivists.
                </li>
                <li className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                  Archivists have equal administrative authority unless otherwise specified within the Archive settings.
                </li>
                <li className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                  Archivists act as stewards of the Archive, not sole owners.
                </li>
              </ul>

              <div className="pl-6 mb-6">
                <p className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} mb-2`} style={{ fontWeight: 600 }}>Archivist permissions include:</p>
                <ul className="space-y-1">
                  <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>Managing members and invitations</li>
                  <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>Selecting subscription plans</li>
                  <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>Enabling or disabling member contributions</li>
                  <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>Managing Archive settings and features</li>
                </ul>
              </div>

              <h3 className={`text-2xl mb-3 mt-6`} style={{ fontWeight: 600, color: chrome }}>
                Successors
              </h3>
              <ul className="space-y-2">
                <li className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                  Archivists may designate one or more Successors.
                </li>
                <li className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                  A Successor assumes archivist privileges if all existing archivists become inactive for an extended period, as defined by the Platform.
                </li>
              </ul>
            </div>

            {/* Section 3 */}
            <div className={`mb-12 p-8 rounded-2xl border ${
              theme === 'dark'
                ? 'bg-[#1e2f2a]/50 border-[#8BAAA0]/20'
                : 'bg-white/50 border-[#6B8E7F]/20'
            }`}>
              <h2 className={`text-3xl mb-4 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#1a3329]'}`} style={{ fontWeight: 600 }}>
                3. Members
              </h2>
              
              <h3 className={`text-2xl mb-3 mt-6`} style={{ fontWeight: 600, color: chrome }}>
                Joining and Participation
              </h3>
              <ul className="space-y-2 mb-6">
                <li className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                  Members may join an Archive only via invitation or invite code.
                </li>
                <li className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                  Membership grants participation access but does not confer ownership of the Archive.
                </li>
              </ul>

              <h3 className={`text-2xl mb-3 mt-6`} style={{ fontWeight: 600, color: chrome }}>
                Leaving an Archive
              </h3>
              <ul className="space-y-2">
                <li className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                  Members may leave an Archive at any time.
                </li>
                <li className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                  Upon leaving, access is revoked.
                </li>
                <li className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                  Content contributed by the member remains part of the Archive.
                </li>
              </ul>
            </div>

            {/* Section 4 */}
            <div className={`mb-12 p-8 rounded-2xl border ${
              theme === 'dark'
                ? 'bg-[#1e2f2a]/50 border-[#8BAAA0]/20'
                : 'bg-white/50 border-[#6B8E7F]/20'
            }`}>
              <h2 className={`text-3xl mb-4 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#1a3329]'}`} style={{ fontWeight: 600 }}>
                4. Content and Archive Integrity
              </h2>
              
              <h3 className={`text-2xl mb-3 mt-6`} style={{ fontWeight: 600, color: chrome }}>
                Content Contribution
              </h3>
              <ul className="space-y-2 mb-6">
                <li className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                  Members retain personal ownership of the content they upload.
                </li>
                <li className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                  By contributing content, members grant the Archive a perpetual, non-exclusive license to store, display, and preserve that content as part of the shared record.
                </li>
              </ul>

              <h3 className={`text-2xl mb-3 mt-6`} style={{ fontWeight: 600, color: chrome }}>
                Content Persistence
              </h3>
              <p className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed mb-2`}>
                Content remains with the Archive even if:
              </p>
              <ul className="space-y-1 mb-6 ml-6">
                <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>A member leaves</li>
                <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>A member is removed</li>
                <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>An archivist changes</li>
              </ul>
              <p className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed mb-6`}>
                This ensures continuity and integrity of shared memory.
              </p>

              <h3 className={`text-2xl mb-3 mt-6`} style={{ fontWeight: 600, color: chrome }}>
                Content Removal
              </h3>
              <ul className="space-y-2">
                <li className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                  Members may delete their own content while they remain members.
                </li>
                <li className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                  Once a member leaves or is removed, contributed content is preserved as part of the Archive and may not be retroactively deleted.
                </li>
              </ul>
            </div>

            {/* Section 5 */}
            <div className={`mb-12 p-8 rounded-2xl border ${
              theme === 'dark'
                ? 'bg-[#1e2f2a]/50 border-[#8BAAA0]/20'
                : 'bg-white/50 border-[#6B8E7F]/20'
            }`}>
              <h2 className={`text-3xl mb-4 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#1a3329]'}`} style={{ fontWeight: 600 }}>
                5. Member Removal
              </h2>
              <ul className="space-y-2">
                <li className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                  Archivists may remove members at their discretion.
                </li>
                <li className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                  Removed members lose access immediately.
                </li>
                <li className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                  Their previously contributed content remains preserved within the Archive.
                </li>
                <li className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                  Attribution may be anonymized to "Former Member."
                </li>
              </ul>
            </div>

            {/* Section 6 */}
            <div className={`mb-12 p-8 rounded-2xl border ${
              theme === 'dark'
                ? 'bg-[#1e2f2a]/50 border-[#8BAAA0]/20'
                : 'bg-white/50 border-[#6B8E7F]/20'
            }`}>
              <h2 className={`text-3xl mb-4 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#1a3329]'}`} style={{ fontWeight: 600 }}>
                6. Funding and Contributions
              </h2>
              
              <h3 className={`text-2xl mb-3 mt-6`} style={{ fontWeight: 600, color: chrome }}>
                Archive Subscription
              </h3>
              <ul className="space-y-2 mb-6">
                <li className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                  Each Archive operates under a subscription plan selected by its Archivist(s).
                </li>
                <li className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                  Subscription cost is associated with Archive features and storage, not number of members.
                </li>
              </ul>

              <h3 className={`text-2xl mb-3 mt-6`} style={{ fontWeight: 600, color: chrome }}>
                Contributions
              </h3>
              <p className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed mb-2`}>
                Members may optionally contribute funds to support the Archive.
              </p>
              <p className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed mb-2`}>Contributions are:</p>
              <ul className="space-y-1 mb-4 ml-6">
                <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>Voluntary</li>
                <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>Not charitable donations</li>
                <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>Held by the Platform in a pooled Archive balance</li>
                <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>Applied toward future subscription billing</li>
              </ul>
              <p className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed mb-2`}>Contributions are:</p>
              <ul className="space-y-1 mb-4 ml-6">
                <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>Anonymous by default</li>
                <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>Not publicly displayed</li>
                <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>Not required for participation</li>
              </ul>
              <p className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                Archivists may disable contributions at any time.
              </p>
            </div>

            {/* Section 7 - Highlighted */}
            <div className={`mb-12 p-8 rounded-2xl border-2 ${
              theme === 'dark'
                ? 'bg-gradient-to-br from-[#6B8E7F]/20 to-[#C0D4DD]/10 border-[#6B8E7F]/40'
                : 'bg-gradient-to-br from-[#B8D4C8]/30 to-[#8B9AA8]/10 border-[#6B8E7F]/50'
            }`}>
              <h2 className={`text-3xl mb-4 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#1a3329]'}`} style={{ fontWeight: 600 }}>
                7. Resting State (Paused Archives)
              </h2>
              
              <h3 className={`text-2xl mb-3 mt-6`} style={{ fontWeight: 600, color: chrome }}>
                Resting Archives
              </h3>
              <p className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed mb-2`}>
                If an Archive's subscription lapses, it enters a Resting state.
              </p>
              <p className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed mb-2`}>In Resting state:</p>
              <ul className="space-y-1 mb-6 ml-6">
                <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>New posts, uploads, and messaging are paused</li>
                <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>Existing content remains fully preserved and viewable</li>
                <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>No data is deleted</li>
              </ul>

              <h3 className={`text-2xl mb-3 mt-6`} style={{ fontWeight: 600, color: chrome }}>
                Reactivation
              </h3>
              <p className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed mb-2`}>
                Any member may reactivate a Resting Archive by contributing sufficient funds to cover renewal.
              </p>
              <p className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed mb-2`}>Upon reactivation:</p>
              <ul className="space-y-1 ml-6">
                <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>The Archive returns to Active state</li>
                <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>A ceremonial reactivation animation may occur</li>
                <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>The reactivating member may be granted archivist status unless a designated successor applies</li>
              </ul>
            </div>

            {/* Section 8 */}
            <div className={`mb-12 p-8 rounded-2xl border ${
              theme === 'dark'
                ? 'bg-[#1e2f2a]/50 border-[#8BAAA0]/20'
                : 'bg-white/50 border-[#6B8E7F]/20'
            }`}>
              <h2 className={`text-3xl mb-4 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#1a3329]'}`} style={{ fontWeight: 600 }}>
                8. Long-Term Preservation
              </h2>
              <ul className="space-y-2 mb-6">
                <li className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                  Archives may remain in Resting state indefinitely.
                </li>
                <li className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                  The Platform does not automatically delete Archives due to inactivity.
                </li>
              </ul>
              <p className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed mb-2`}>
                After extended inactivity, the Platform may offer:
              </p>
              <ul className="space-y-1 mb-4 ml-6">
                <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>Export options</li>
                <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>Voluntary closure or memorialization options</li>
              </ul>
              <p className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                Deletion of an Archive requires explicit, intentional action by Archivist(s).
              </p>
            </div>

            {/* Section 9 */}
            <div className={`mb-12 p-8 rounded-2xl border ${
              theme === 'dark'
                ? 'bg-[#1e2f2a]/50 border-[#8BAAA0]/20'
                : 'bg-white/50 border-[#6B8E7F]/20'
            }`}>
              <h2 className={`text-3xl mb-4 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#1a3329]'}`} style={{ fontWeight: 600 }}>
                9. Ownership Philosophy
              </h2>
              <p className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed mb-2`}>Conceptually:</p>
              <ul className="space-y-1 mb-4 ml-6">
                <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>Archives are treated as persistent entities.</li>
                <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>Archivists steward Archives.</li>
                <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>Members contribute to Archives.</li>
                <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>No single participant "owns" the shared memory.</li>
              </ul>
              <p className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                This structure exists to protect continuity, dignity, and shared meaning.
              </p>
            </div>

            {/* Section 10 */}
            <div className={`mb-12 p-8 rounded-2xl border ${
              theme === 'dark'
                ? 'bg-[#1e2f2a]/50 border-[#8BAAA0]/20'
                : 'bg-white/50 border-[#6B8E7F]/20'
            }`}>
              <h2 className={`text-3xl mb-4 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#1a3329]'}`} style={{ fontWeight: 600 }}>
                10. Platform Rights
              </h2>
              <p className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed mb-2`}>The Platform:</p>
              <ul className="space-y-1 ml-6">
                <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>Hosts and maintains Archives</li>
                <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>May update features and systems over time</li>
                <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>Does not claim ownership of user content</li>
                <li className={theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'}>Does not monetize Archives via advertising</li>
              </ul>
            </div>

            {/* Section 11 */}
            <div className={`mb-12 p-8 rounded-2xl border ${
              theme === 'dark'
                ? 'bg-[#1e2f2a]/50 border-[#8BAAA0]/20'
                : 'bg-white/50 border-[#6B8E7F]/20'
            }`}>
              <h2 className={`text-3xl mb-4 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#1a3329]'}`} style={{ fontWeight: 600 }}>
                11. Termination
              </h2>
              <p className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                The Platform reserves the right to suspend or terminate accounts that violate these Terms or applicable laws, while preserving Archive integrity whenever possible.
              </p>
            </div>

            {/* Section 12 */}
            <div className={`mb-12 p-8 rounded-2xl border ${
              theme === 'dark'
                ? 'bg-[#1e2f2a]/50 border-[#8BAAA0]/20'
                : 'bg-white/50 border-[#6B8E7F]/20'
            }`}>
              <h2 className={`text-3xl mb-4 ${theme === 'dark' ? 'text-[#E8F1ED]' : 'text-[#1a3329]'}`} style={{ fontWeight: 600 }}>
                12. Changes to Terms
              </h2>
              <ul className="space-y-2">
                <li className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                  Terms may be updated periodically.
                </li>
                <li className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                  Users will be notified of material changes.
                </li>
                <li className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} leading-relaxed`}>
                  Continued use constitutes acceptance of updated Terms.
                </li>
              </ul>
            </div>

            {/* Footer Notice */}
            <div className={`p-6 rounded-2xl border text-center ${
              theme === 'dark'
                ? 'bg-gradient-to-br from-[#6B8E7F]/10 to-[#C0D4DD]/10 border-[#6B8E7F]/30'
                : 'bg-gradient-to-br from-[#B8D4C8]/20 to-[#8B9AA8]/10 border-[#6B8E7F]/40'
            }`}>
              <p className={`${theme === 'dark' ? 'text-[#8BAAA0]' : 'text-[#5A7A6D]'} mb-3`}>
                These Terms reflect our commitment to preserving what matters while respecting the dignity and autonomy of all participants.
              </p>
              <p className={`text-sm ${theme === 'dark' ? 'text-[#8BAAA0]/70' : 'text-[#5A7A6D]/70'}`}>
                Questions? Contact us at <a href="mailto:support@studiostills.io" style={{ color: chrome }} className="hover:opacity-80 underline">support@studiostills.io</a>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}