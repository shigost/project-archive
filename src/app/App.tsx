import { useState, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { ParticleBackground } from './components/ParticleBackground';
import { StartupScene } from './components/StartupScene';
import { AboutScene } from './components/AboutScene';
import { LoginScene } from './components/LoginScene';
import { FeedScene } from './components/FeedScene';
import { ProfileScene } from './components/ProfileScene';
import { ClosingScene } from './components/ClosingScene';
import { Footer } from './components/Footer';
import { ThemeToggle } from './components/ThemeToggle';
import { ThemedPrototypeApp } from './components/ThemedPrototypeApp';
import { LandingPage } from './components/LandingPage';
import { CreateArchiveWizard } from './components/CreateArchiveWizard';
import { JoinArchiveModal } from './components/JoinArchiveModal';
import { TermsOfService } from './components/TermsOfService';
import { ThemeProvider } from './components/ThemeContext';
import { FreshArchiveApp } from './components/FreshArchiveApp';
import { RealArchiveApp } from './components/RealArchiveApp';
import { AuthProvider, useAuth } from './components/AuthContext';
import { AuthModal } from './components/AuthModal';
import { projectId } from './utils/supabase/info';
import { createClient } from './utils/supabase/client';
import { getArchives } from './utils/api';

import { LobbyView } from './components/LobbyView';

type View = 'pitch' | 'landing' | 'wizard' | 'app' | 'terms' | 'lobby';

interface ArchiveData {
  name: string;
  description?: string;
  id?: string;
  inviteCode?: string;
}

function AppContent() {
  const { user, loading: authLoading, signOut } = useAuth();
  const [view, setView] = useState<View>('pitch'); // Changed from 'landing' to 'pitch'
  const [showPrototype, setShowPrototype] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signup');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [archiveData, setArchiveData] = useState<ArchiveData | null>(null);
  const [pendingAction, setPendingAction] = useState<'create' | 'join' | null>(null);

  const handleCreateArchive = () => {
    // Check if user is authenticated
    if (!user) {
      setPendingAction('create');
      setAuthMode('signup');
      setShowAuthModal(true);
    } else {
      setView('wizard');
    }
  };

  const handleJoinArchive = () => {
    // Check if user is authenticated
    if (!user) {
      setPendingAction('join');
      setAuthMode('signin');
      setShowAuthModal(true);
    } else {
      setShowJoinModal(true);
    }
  };

  const handleSkipJoin = () => {
    setShowJoinModal(false);
    // If they skip, they should go to auth if not logged in
    if (!user) {
      setAuthMode('signup'); // Default to signup for new users skipping
      setShowAuthModal(true);
    } else {
      // If already logged in, go to lobby
      setView('lobby');
    }
  };

  // Handle user logout state - Redirect to Landing & Open Auth Modal
  useEffect(() => {
    if (authLoading) return;
    
    // If user logs out (user becomes null) and we are in a protected view
    if (!user && (view === 'lobby' || view === 'app' || view === 'wizard')) {
       setView('landing');
       setShowAuthModal(true);
       setAuthMode('signin');
    }
  }, [user, authLoading, view]);

  // Handle post-authentication actions
  useEffect(() => {
    const handlePostAuth = async () => {
      if (!user) return;

      // If we have a pending action, complete it
      if (pendingAction) {
        if (pendingAction === 'create') {
          setView('wizard');
        } else if (pendingAction === 'join') {
          setShowJoinModal(true);
        }
        setPendingAction(null);
        return;
      }

      // Don't auto-redirect if we're in the middle of a flow
      if (showJoinModal || view === 'wizard') return;

      // If user just logged in without a pending action, check for existing archives
      try {
        const data = await getArchives();
          
        // If user has archives, take them to their first archive
        if (data.archives && data.archives.length > 0) {
          const firstArchive = data.archives[0];
          setArchiveData({ 
            name: firstArchive.name, 
            id: firstArchive.id 
          });
          setView('app');
          return;
        }
      } catch (error: any) {
        console.error('Error fetching user archives:', error);
        if (error.message?.includes('401') || error.message?.includes('Unauthorized')) {
           await signOut();
           setAuthMode('signin');
           setShowAuthModal(true);
           return;
        }
      }

      // If no archives found or error, stay on landing page
      setView('lobby');
    };

    handlePostAuth();
  }, [user, pendingAction]);

  // Listen for Terms custom event from footer
  useEffect(() => {
    const handleShowTerms = () => setView('terms');
    window.addEventListener('showTerms', handleShowTerms);
    return () => window.removeEventListener('showTerms', handleShowTerms);
  }, []);

  // Scroll to top when view changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  // Terms of Service view
  if (view === 'terms') {
    return (
      <>
        <TermsOfService onBack={() => setView('pitch')} theme={theme} />
        <ThemeToggle theme={theme} onToggle={() => setTheme(theme === 'dark' ? 'light' : 'dark')} />
      </>
    );
  }

  // Landing/Marketing view
  if (view === 'landing') {
    return (
      <> 
        <LandingPage 
          onCreateArchive={handleCreateArchive}
          onJoinArchive={handleJoinArchive}
          theme={theme}
        />
        
        {/* Theme toggle */}
        <ThemeToggle theme={theme} onToggle={() => setTheme(theme === 'dark' ? 'light' : 'dark')} />
        
        {/* Optional: Add a small link to see the pitch deck */}
        <button
          onClick={() => setView('pitch')}
          className={`fixed top-4 left-4 px-4 py-2 rounded-full border text-sm font-medium transition-all duration-300 backdrop-blur-md shadow-sm z-50 flex items-center gap-2 group ${
            theme === 'dark'
              ? 'bg-[rgba(107,142,127,0.2)] border-[rgba(107,142,127,0.3)] text-[#F8FAFC] hover:bg-[#6B8E7F] hover:text-white hover:border-[#6B8E7F]'
              : 'bg-[rgba(93,160,139,0.2)] border-[#CBD5E1] text-[#1A2C25] hover:bg-[#5da08b] hover:text-white hover:border-[#5da08b]'
          }`}
        >
          <ArrowLeft className={`w-4 h-4 transition-transform group-hover:-translate-x-1 group-hover:text-white ${
            theme === 'dark' ? 'text-[#6B8E7F]' : 'text-[#5da08b]'
          }`} />
          Back
        </button>

        {/* Join Archive Modal */}
        {showJoinModal && (
          <JoinArchiveModal
            onJoin={(archiveId) => {
              setShowJoinModal(false);
              setArchiveData({ name: '', id: archiveId });
              setView('app');
            }}
            onCancel={() => setShowJoinModal(false)}
            onSkip={handleSkipJoin}
          />
        )}

        {/* Auth Modal */}
        {showAuthModal && (
          <AuthModal
            isOpen={showAuthModal}
            onClose={() => {
              setShowAuthModal(false);
            }}
            initialMode={authMode}
          />
        )}
      </>
    );
  }

  // Archive creation wizard
  if (view === 'wizard') {
    return (
      <CreateArchiveWizard
        onComplete={(data) => {
          setArchiveData(data);
          setView('app');
        }}
        onCancel={() => setView(user ? 'lobby' : 'landing')}
      />
    );
  }

  // Lobby View (Dashboard)
  if (view === 'lobby') {
    return (
      <ThemeProvider>
        <LobbyView
          user={user}
          onSwitchArchive={(id) => {
            // Need to find the name? We can just set ID and let RealArchiveApp fetch it
            setArchiveData({ name: 'Loading...', id });
            setView('app');
          }}
          onCreateArchive={() => setView('wizard')}
          onJoinArchive={() => setShowJoinModal(true)}
        />
        {/* Join Modal reused here if needed */}
        {showJoinModal && (
          <JoinArchiveModal
            onJoin={(archiveId) => {
              setShowJoinModal(false);
              setArchiveData({ name: '', id: archiveId });
              setView('app');
            }}
            onCancel={() => setShowJoinModal(false)}
          />
        )}
      </ThemeProvider>
    );
  }

  // The app itself (prototype)
  if (view === 'app') {
    // If user created/joined a real archive, show it
    if (archiveData && archiveData.id) {
      return (
        <ThemeProvider>
          <RealArchiveApp 
            archiveId={archiveData.id}
            onClose={() => {
              setArchiveData(null);
              // If user is authenticated, go to lobby, otherwise landing
              setView(user ? 'lobby' : 'landing');
            }}
            onSwitchArchive={(id) => {
              setArchiveData({ ...archiveData, id });
            }}
            onCreateArchive={() => {
              setView('wizard');
            }}
            onJoinArchive={() => {
              setShowJoinModal(true);
            }}
          />
          {showJoinModal && (
            <JoinArchiveModal
              onJoin={(archiveId) => {
                setShowJoinModal(false);
                setArchiveData({ name: '', id: archiveId });
              }}
              onCancel={() => setShowJoinModal(false)}
            />
          )}
        </ThemeProvider>
      );
    }
    
    // Otherwise show prototype (for demo purposes)
    return (
      <ThemedPrototypeApp onClose={() => setView('landing')} />
    );
  }

  // Original pitch deck view
  return (
    <>
      <div className={`relative min-h-screen overflow-x-hidden transition-colors duration-500 ${
        theme === 'dark' 
          ? 'bg-gradient-to-b from-[#1a3329] via-[#0d211a] to-[#1a3329]'
          : 'bg-gradient-to-b from-[#FAF7F2] via-[#F5F2EA] to-[#FAF7F2]'
      }`} style={{ position: 'relative' }}>
        {/* Industrial grid overlay - subtle punk aesthetic */}
        <div className="fixed inset-0 opacity-5 pointer-events-none z-0">
          <div 
            className="absolute inset-0" 
            style={{
              backgroundImage: `linear-gradient(${theme === 'dark' ? 'rgba(139,170,160,0.3)' : 'rgba(90,122,109,0.3)'} 1px, transparent 1px),
                                linear-gradient(90deg, ${theme === 'dark' ? 'rgba(139,170,160,0.3)' : 'rgba(90,122,109,0.3)'} 1px, transparent 1px)`,
              backgroundSize: '60px 60px'
            }}
          />
        </div>

        {/* Theme toggle */}
        <ThemeToggle theme={theme} onToggle={() => setTheme(theme === 'dark' ? 'light' : 'dark')} />
        
        {/* Animated particle background */}
        <ParticleBackground theme={theme} />
        
        {/* Main content */}
        <div className="relative z-10">
          <StartupScene 
            theme={theme} 
            onGetStarted={() => setView('landing')} 
            onLogin={() => {
              setAuthMode('signin');
              setShowAuthModal(true);
            }}
          />
          <AboutScene theme={theme} />
          <LoginScene theme={theme} />
          <FeedScene theme={theme} />
          <ProfileScene theme={theme} />
          <ClosingScene theme={theme} onExploreClick={() => setShowPrototype(true)} onGetStarted={() => setView('landing')} />
          <Footer theme={theme} />
        </div>
      </div>

      {/* Prototype overlay */}
      <AnimatePresence>
        {showPrototype && (
          <ThemedPrototypeApp onClose={() => setShowPrototype(false)} />
        )}
      </AnimatePresence>

      {/* Auth Modal */}
      {showAuthModal && (
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => {
            setShowAuthModal(false);
          }}
          initialMode={authMode}
        />
      )}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}