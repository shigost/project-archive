import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Archive as ArchiveIcon, Users, Clock, 
  Settings as SettingsIcon, LogOut, Loader2, ArrowRight,
  User, Edit2, Camera, MapPin, Phone, FileText, Check, X, ShieldCheck
} from 'lucide-react';
import { useTheme } from './ThemeContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { getArchives, getProfile, updateProfile, uploadMedia } from '../utils/api';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { useAuth } from './AuthContext';
import { SettingsModal } from './SettingsModal';
import { ConciergeWidget } from './ConciergeWidget';
import { AdminDashboard } from './AdminDashboard';

interface Archive {
  id: string;
  name: string;
  description: string;
  members: string[];
  createdAt: string;
}

interface LobbyViewProps {
  onSwitchArchive: (archiveId: string) => void;
  onCreateArchive: () => void;
  onJoinArchive: () => void;
  user: any;
}

export function LobbyView({ onSwitchArchive, onCreateArchive, onJoinArchive, user }: LobbyViewProps) {
  const { currentTheme } = useTheme();
  const { signOut } = useAuth();
  const theme = currentTheme.colors;
  
  const [archives, setArchives] = useState<Archive[]>([]);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  
  // Profile Editing State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    bio: '',
    location: '',
    phone: ''
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Modal States
  const [showSettings, setShowSettings] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [archivesData, profileData] = await Promise.all([
        getArchives(),
        getProfile().catch(() => ({ profile: null }))
      ]);
      
      setArchives(archivesData.archives || []);
      setProfile(profileData.profile);
      
      // Initialize form with existing data
      if (profileData.profile) {
        setEditForm({
          name: profileData.profile.name || user?.user_metadata?.name || '',
          bio: profileData.profile.bio || '',
          location: profileData.profile.location || '',
          phone: profileData.profile.phone || ''
        });
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    if (!editForm.name.trim()) return;
    
    setSavingProfile(true);
    try {
      const updated = await updateProfile({ 
        name: editForm.name,
        bio: editForm.bio,
        location: editForm.location,
        phone: editForm.phone
      });
      setProfile(updated.profile);
      setIsEditingProfile(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) { // 5MB limit for avatar
      alert('Image size must be less than 5MB');
      return;
    }

    setUploadingAvatar(true);
    try {
      // Use a special prefix for profile uploads since we might not have an archive yet
      const result = await uploadMedia(file, `profile_${user?.id || 'unknown'}`);
      
      // Update profile with new avatar URL immediately
      await updateProfile({ avatar: result.url });
      
      setProfile(prev => ({ ...prev, avatar: result.url }));
    } catch (error) {
      console.error('Error uploading avatar:', error);
      alert('Failed to upload profile picture');
    } finally {
      setUploadingAvatar(false);
    }
  };

  return (
    <div className="min-h-screen pb-20" style={{ backgroundColor: theme.background }}>
      {/* Header */}
      <header className="px-6 py-4 border-b flex items-center justify-between sticky top-0 z-10 backdrop-blur-md" 
        style={{ borderColor: theme.border, backgroundColor: `${theme.background}DD` }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" 
            style={{ background: `linear-gradient(to bottom right, ${theme.primary}, ${theme.primaryDark})` }}>
            <ArchiveIcon className="w-5 h-5 text-white" />
          </div>
          <span className="font-semibold text-lg" style={{ color: theme.text }}>
            Project Archive
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => setShowSettings(true)}
            style={{ color: theme.textMuted }}
          >
            <SettingsIcon className="w-5 h-5" />
          </Button>

          <Button 
            variant="ghost" 
            size="sm"
            onClick={async () => {
              await signOut();
              // App.tsx handles the redirection to landing page
            }}
            style={{ color: theme.textMuted }}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Log Out
          </Button>
        </div>
      </header>

      <main className="container mx-auto max-w-5xl px-6 py-10">
        <div className="flex flex-col lg:flex-row gap-12">
          
          {/* LEFT COLUMN: Profile */}
          <div className="w-full lg:w-1/3 space-y-8">
            <div className="sticky top-24">
              <h1 className="text-3xl font-bold mb-2" style={{ color: theme.text }}>
                Welcome, {profile?.name?.split(' ')[0] || 'Friend'}
              </h1>
              <p className="text-sm mb-6" style={{ color: theme.textMuted }}>
                Manage your digital identity and archives.
              </p>

              {/* Profile Card */}
              <div className="p-6 rounded-3xl border shadow-sm relative overflow-hidden" 
                style={{ backgroundColor: isEditingProfile ? `${theme.primary}05` : theme.background, borderColor: theme.border }}>
                
                {/* Background Decor */}
                <div className="absolute top-0 left-0 w-full h-24 opacity-10 pointer-events-none"
                  style={{ background: `linear-gradient(to bottom, ${theme.primary}, transparent)` }} />

                <div className="relative flex flex-col items-center text-center">
                  {/* Avatar Section */}
                  <div className="relative mb-4 group">
                    <Avatar className="w-24 h-24 border-4 shadow-xl" style={{ backgroundColor: theme.primary, borderColor: theme.background }}>
                      <AvatarImage src={profile?.avatar} className="object-cover" />
                      <AvatarFallback className="text-2xl" style={{ backgroundColor: theme.primary, color: 'white' }}>
                        {(profile?.name || user?.email || 'U').slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    
                    {/* Upload Overlay */}
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingAvatar}
                      className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer disabled:cursor-not-allowed"
                    >
                      {uploadingAvatar ? (
                        <Loader2 className="w-8 h-8 text-white animate-spin" />
                      ) : (
                        <Camera className="w-8 h-8 text-white" />
                      )}
                    </button>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept="image/*"
                      onChange={handleAvatarUpload}
                    />
                  </div>

                  {isEditingProfile ? (
                    <div className="w-full space-y-4 mt-2">
                      <div className="text-left space-y-1">
                        <Label className="text-xs ml-1" style={{ color: theme.textMuted }}>Full Name</Label>
                        <Input 
                          value={editForm.name}
                          onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                          style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
                        />
                      </div>
                      
                      <div className="text-left space-y-1">
                        <Label className="text-xs ml-1" style={{ color: theme.textMuted }}>Bio</Label>
                        <Textarea 
                          value={editForm.bio}
                          onChange={(e) => setEditForm(prev => ({ ...prev, bio: e.target.value }))}
                          rows={3}
                          placeholder="Tell us a bit about yourself..."
                          style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
                        />
                      </div>

                      <div className="text-left space-y-1">
                        <Label className="text-xs ml-1" style={{ color: theme.textMuted }}>Location</Label>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-2.5 w-4 h-4 opacity-50" style={{ color: theme.text }} />
                          <Input 
                            value={editForm.location}
                            onChange={(e) => setEditForm(prev => ({ ...prev, location: e.target.value }))}
                            className="pl-9"
                            placeholder="City, Country"
                            style={{ backgroundColor: `${theme.primary}10`, borderColor: theme.border, color: theme.text }}
                          />
                        </div>
                      </div>

                      <div className="flex gap-2 pt-2">
                        <Button 
                          variant="ghost" 
                          className="flex-1" 
                          onClick={() => {
                            setIsEditingProfile(false);
                            // Reset form
                            setEditForm({
                                name: profile?.name || '',
                                bio: profile?.bio || '',
                                location: profile?.location || '',
                                phone: profile?.phone || ''
                            });
                          }}
                        >
                          Cancel
                        </Button>
                        <Button 
                          className="flex-1" 
                          onClick={handleUpdateProfile}
                          disabled={savingProfile}
                          style={{ background: theme.primary, color: 'white' }}
                        >
                          {savingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <h2 className="text-xl font-bold mb-1" style={{ color: theme.text }}>
                        {profile?.name || 'Set your name'}
                      </h2>
                      <p className="text-sm mb-4" style={{ color: theme.textMuted }}>
                        {user?.email}
                      </p>
                      
                      {profile?.bio && (
                        <p className="text-sm italic mb-4 max-w-[250px]" style={{ color: theme.text }}>
                          "{profile.bio}"
                        </p>
                      )}

                      {profile?.location && (
                        <div className="flex items-center gap-1 text-xs mb-6" style={{ color: theme.textMuted }}>
                          <MapPin className="w-3 h-3" />
                          <span>{profile.location}</span>
                        </div>
                      )}

                      <div className="grid gap-2 w-full">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => setIsEditingProfile(true)}
                          className="w-full"
                          style={{ borderColor: theme.border, color: theme.text, backgroundColor: 'transparent' }}
                        >
                          <Edit2 className="w-3 h-3 mr-2" />
                          Edit Profile
                        </Button>

                        {/* Admin Trigger (Restricted to specific admin) */}
                        {(user?.email?.toLowerCase() === 'alyssa@studiostills.io' || user?.user_metadata?.isAdmin) && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => setShowAdmin(true)}
                            className="w-full opacity-60 hover:opacity-100"
                            style={{ color: theme.textMuted }}
                          >
                            <ShieldCheck className="w-3 h-3 mr-2" />
                            Admin Panel
                          </Button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Account Status */}
              <div className="mt-6 p-4 rounded-xl border flex items-center justify-between"
                style={{ backgroundColor: `${theme.primary}05`, borderColor: theme.border }}>
                <div>
                  <p className="text-xs font-semibold" style={{ color: theme.text }}>Membership Status</p>
                  <p className="text-xs" style={{ color: theme.textMuted }}>
                    {archives.length > 0 ? 'Active Member' : 'Guest'}
                  </p>
                </div>
                {archives.length > 0 && (
                   <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Archives */}
          <div className="w-full lg:w-2/3">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold" style={{ color: theme.text }}>Your Archives</h2>
              {archives.length > 0 && (
                <span className="text-sm px-3 py-1 rounded-full border" style={{ borderColor: theme.border, color: theme.textMuted }}>
                  {archives.length} {archives.length === 1 ? 'Archive' : 'Archives'}
                </span>
              )}
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <Loader2 className="w-10 h-10 animate-spin mb-4" style={{ color: theme.primary }} />
                <p style={{ color: theme.textMuted }}>Loading your archives...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Join Archive Card */}
                <motion.button
                  whileHover={{ scale: 1.02, backgroundColor: `${theme.accent}10` }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onJoinArchive}
                  className="flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed transition-colors h-full min-h-[180px]"
                  style={{ borderColor: theme.accent, color: theme.accent }}
                >
                  <div className="w-12 h-12 rounded-full flex items-center justify-center mb-3" 
                    style={{ backgroundColor: `${theme.accent}20` }}>
                    <Users className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-medium mb-1">Join Archive</h3>
                  <p className="text-xs text-center opacity-80 max-w-[150px]">
                    Have an invite code? Join an existing group.
                  </p>
                </motion.button>

                {/* Create New Card */}
                <motion.button
                  whileHover={{ scale: 1.02, backgroundColor: `${theme.primary}10` }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onCreateArchive}
                  className="flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed transition-colors h-full min-h-[180px]"
                  style={{ borderColor: theme.primary, color: theme.primary }}
                >
                  <div className="w-12 h-12 rounded-full flex items-center justify-center mb-3" 
                    style={{ backgroundColor: `${theme.primary}20` }}>
                    <Plus className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-medium mb-1">Create Archive</h3>
                  <p className="text-xs text-center opacity-80 max-w-[150px]">
                    Start a new collection for your community.
                  </p>
                </motion.button>

                {/* Existing Archives */}
                {archives.map((archive) => (
                  <motion.button
                    key={archive.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onSwitchArchive(archive.id)}
                    className="relative flex flex-col p-5 rounded-2xl border transition-all text-left h-full min-h-[180px] shadow-sm hover:shadow-md"
                    style={{ 
                      borderColor: theme.border,
                      backgroundColor: `${theme.primary}05`,
                    }}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center" 
                        style={{ backgroundColor: theme.primary }}>
                        <ArchiveIcon className="w-5 h-5 text-white" />
                      </div>
                      <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-50" style={{ color: theme.textMuted }} />
                    </div>

                    <h3 className="text-lg font-bold mb-1 line-clamp-1" style={{ color: theme.text }}>
                      {archive.name}
                    </h3>
                    
                    <p className="text-sm line-clamp-2 mb-4 flex-1" style={{ color: theme.textMuted }}>
                      {archive.description || 'No description provided'}
                    </p>

                    <div className="flex items-center gap-3 text-xs pt-3 border-t w-full mt-auto" 
                      style={{ borderColor: theme.border, color: theme.textMuted }}>
                      <div className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        <span>{archive.members.length}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{new Date(archive.createdAt).getFullYear()}</span>
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
            )}

            {/* Empty State Help Text */}
            {!loading && archives.length === 0 && (
              <div className="mt-8 p-6 rounded-2xl border flex items-start gap-4" 
                style={{ backgroundColor: `${theme.background}`, borderColor: theme.border }}>
                <div className="p-3 rounded-full shrink-0" style={{ backgroundColor: `${theme.accent}10` }}>
                  <Users className="w-5 h-5" style={{ color: theme.accent }} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold mb-1" style={{ color: theme.text }}>
                    Waiting for an invite?
                  </h3>
                  <p className="text-sm leading-relaxed" style={{ color: theme.textMuted }}>
                    If you're looking to join an existing group, send your email address to your friend. 
                    They can request an invitation from their archivist, which will be sent to your email.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modals & Widgets */}
        <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />
        <AdminDashboard isOpen={showAdmin} onClose={() => setShowAdmin(false)} />
        <ConciergeWidget />
      </main>
    </div>
  );
}