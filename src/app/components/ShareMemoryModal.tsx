import { motion, AnimatePresence } from 'motion/react';
import { X, Camera } from 'lucide-react';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useTheme } from './ThemeContext';

interface ShareMemoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  uploadPhase: 'idle' | 'selecting' | 'uploading' | 'typing' | 'posting' | 'complete';
  uploadProgress: number;
  currentPhoto: {
    author: string;
    caption: string;
    image: string;
  };
  typedCaption: string;
}

export function ShareMemoryModal({
  isOpen,
  onClose,
  uploadPhase,
  uploadProgress,
  currentPhoto,
  typedCaption,
}: ShareMemoryModalProps) {
  const { currentTheme, mode } = useTheme();
  const theme = currentTheme.colors;

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: `${theme.background}B0` }}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="w-full max-w-md rounded-xl border-2 shadow-2xl overflow-hidden"
            style={{ 
              backgroundColor: mode === 'light' ? '#ffffff' : '#0f172a',
              borderColor: theme.border,
            }}
          >
            {/* Header */}
            <div className="px-6 py-4 border-b" style={{ borderColor: theme.border }}>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold" style={{ color: theme.text }}>Share a Memory</h2>
                <button
                  onClick={onClose}
                  className="p-1 rounded-lg hover:bg-opacity-10 transition-colors"
                  style={{ color: theme.textMuted }}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              {/* Photo upload area with animation */}
              <div className="w-full aspect-square rounded-lg overflow-hidden relative border-2 border-dashed" style={{ borderColor: theme.border, backgroundColor: `${theme.backgroundSecondary}40` }}>
                <AnimatePresence mode="wait">
                  {uploadPhase === 'idle' && (
                    <motion.div
                      key="idle"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <div className="text-center">
                        <motion.div
                          animate={{ scale: [1, 1.1, 1] }}
                          transition={{ repeat: Infinity, duration: 2 }}
                        >
                          <Camera className="w-12 h-12 mx-auto mb-2" style={{ color: theme.textMuted }} />
                        </motion.div>
                        <p className="text-sm" style={{ color: theme.textMuted }}>Tap to upload a photo</p>
                      </div>
                    </motion.div>
                  )}
                  
                  {uploadPhase === 'selecting' && (
                    <motion.div
                      key="selecting"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 1.1 }}
                      className="absolute inset-0"
                    >
                      <ImageWithFallback
                        src={currentPhoto.image}
                        alt="Selected photo"
                        className="w-full h-full object-cover opacity-30"
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: [0, 1.2, 1] }}
                          className="w-16 h-16 rounded-full flex items-center justify-center"
                          style={{ backgroundColor: theme.primary }}
                        >
                          <Camera className="w-8 h-8 text-white" />
                        </motion.div>
                      </div>
                    </motion.div>
                  )}

                  {(uploadPhase === 'uploading' || uploadPhase === 'typing' || uploadPhase === 'posting' || uploadPhase === 'complete') && (
                    <motion.div
                      key="uploading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="absolute inset-0"
                    >
                      <ImageWithFallback
                        src={currentPhoto.image}
                        alt="Uploaded photo"
                        className="w-full h-full object-cover"
                      />
                      
                      {/* Upload progress overlay */}
                      {uploadPhase === 'uploading' && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-4"
                        >
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                            className="w-12 h-12 border-4 border-t-transparent rounded-full"
                            style={{ borderColor: theme.primary }}
                          />
                          <div className="w-3/4">
                            <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: theme.background }}>
                              <motion.div
                                className="h-full"
                                style={{ background: `linear-gradient(to right, ${theme.primary}, ${theme.primaryLight})` }}
                                initial={{ width: '0%' }}
                                animate={{ width: `${uploadProgress}%` }}
                              />
                            </div>
                            <p className="text-white text-sm text-center mt-2">{uploadProgress}% uploaded</p>
                          </div>
                        </motion.div>
                      )}

                      {/* Success checkmark */}
                      {uploadPhase === 'posting' && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0 }}
                          className="absolute inset-0 bg-black/40 flex items-center justify-center"
                        >
                          <motion.div
                            initial={{ scale: 0, rotate: -180 }}
                            animate={{ scale: 1, rotate: 0 }}
                            className="w-20 h-20 rounded-full flex items-center justify-center"
                            style={{ backgroundColor: theme.primary }}
                          >
                            <svg className="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <motion.path
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 0.5 }}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={3}
                                d="M5 13l4 4L19 7"
                              />
                            </svg>
                          </motion.div>
                        </motion.div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Caption input with animated text */}
              <div className="relative">
                <Textarea 
                  value={uploadPhase === 'typing' || uploadPhase === 'posting' || uploadPhase === 'complete' ? typedCaption : ''}
                  placeholder="Write a caption..." 
                  className="resize-none border-2"
                  style={{ borderColor: theme.border, color: theme.text, backgroundColor: `${theme.backgroundSecondary}40` }}
                  rows={3}
                  readOnly
                />
                {uploadPhase === 'selecting' && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 1, 0] }}
                    transition={{ duration: 0.5 }}
                    className="absolute inset-0 rounded-md pointer-events-none"
                    style={{ backgroundColor: `${theme.primary}20` }}
                  />
                )}
                {/* Typing cursor effect - positioned inline with text */}
                {uploadPhase === 'typing' && typedCaption.length < currentPhoto.caption.length && (
                  <div className="absolute top-2 left-3 pointer-events-none text-base md:text-sm">
                    <span className="invisible whitespace-pre-wrap break-words max-w-full inline">
                      {typedCaption}
                    </span>
                    <motion.span
                      animate={{ opacity: [1, 0] }}
                      transition={{ repeat: Infinity, duration: 0.8 }}
                      className="inline"
                      style={{ color: theme.text }}
                    >
                      |
                    </motion.span>
                  </div>
                )}
              </div>

              {/* Animated button */}
              <motion.div
                animate={
                  uploadPhase === 'posting' 
                    ? { scale: [1, 0.95, 1] }
                    : {}
                }
              >
                <Button 
                  className="w-full bg-gradient-to-r from-[#6B8E7F] to-[#5A7A6D] hover:from-[#5A7A6D] hover:to-[#4A6B5C] relative overflow-hidden"
                  disabled={uploadPhase === 'uploading' || uploadPhase === 'typing' || uploadPhase === 'posting'}
                >
                  <AnimatePresence mode="wait">
                    {uploadPhase === 'complete' ? (
                      <motion.span
                        key="complete"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="flex items-center gap-2"
                      >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Posted!
                      </motion.span>
                    ) : uploadPhase === 'posting' ? (
                      <motion.span
                        key="posting"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        Posting...
                      </motion.span>
                    ) : (
                      <motion.span
                        key="default"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        Share with Family
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Button>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
