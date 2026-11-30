import React, { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import { Button } from './ui/button';
import { Slider } from './ui/slider'; // Assuming this exists, otherwise fallback to input range
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { ZoomIn, ZoomOut, Check, X, RotateCw } from 'lucide-react';
import getCroppedImg from '../utils/imageProcessing';

interface ImageCropperProps {
  image: string;
  aspect: number;
  onCropComplete: (croppedBlob: Blob) => void;
  onCancel: () => void;
  theme: any;
  title?: string;
}

export function ImageCropper({ image, aspect, onCropComplete, onCancel, theme, title = "Adjust Image" }: ImageCropperProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);
  const [processing, setProcessing] = useState(false);

  const onCropChange = (crop: { x: number; y: number }) => {
    setCrop(crop);
  };

  const onZoomChange = (zoom: number) => {
    setZoom(zoom);
  };

  const onCropCompleteHandler = useCallback((croppedArea: any, croppedAreaPixels: any) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleSave = async () => {
    if (!croppedAreaPixels) return;
    setProcessing(true);
    try {
      const croppedImage = await getCroppedImg(image, croppedAreaPixels, rotation);
      if (croppedImage) {
        onCropComplete(croppedImage);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div 
        className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
        style={{ 
            backgroundColor: theme.background,
            borderColor: theme.border,
            borderWidth: '1px'
        }}
      >
        {/* Header */}
        <div className="p-4 border-b flex justify-between items-center" style={{ borderColor: theme.border }}>
            <h3 className="font-semibold text-lg" style={{ color: theme.text }}>{title}</h3>
            <button onClick={onCancel} className="p-1 rounded-full hover:bg-black/5" style={{ color: theme.text }}>
                <X className="w-5 h-5" />
            </button>
        </div>

        {/* Cropper Area */}
        <div className="relative w-full h-[400px] bg-black">
          <Cropper
            image={image}
            crop={crop}
            zoom={zoom}
            rotation={rotation}
            aspect={aspect}
            onCropChange={onCropChange}
            onCropComplete={onCropCompleteHandler}
            onZoomChange={onZoomChange}
            objectFit="contain"
          />
        </div>

        {/* Controls */}
        <div className="p-6 space-y-6" style={{ backgroundColor: theme.background }}>
          
          <div className="space-y-4">
              <div className="flex items-center gap-4">
                <ZoomOut className="w-4 h-4" style={{ color: theme.textMuted }} />
                <input 
                    type="range"
                    min={1}
                    max={3}
                    step={0.1}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
                    style={{ accentColor: theme.primary }}
                />
                <ZoomIn className="w-4 h-4" style={{ color: theme.textMuted }} />
              </div>

              <div className="flex items-center gap-4">
                <RotateCw className="w-4 h-4" style={{ color: theme.textMuted }} />
                <input 
                    type="range"
                    min={0}
                    max={360}
                    step={1}
                    value={rotation}
                    onChange={(e) => setRotation(Number(e.target.value))}
                    className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
                    style={{ accentColor: theme.primary }}
                />
                <span className="text-xs w-8 text-right" style={{ color: theme.textMuted }}>{rotation}°</span>
              </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button 
                variant="ghost" 
                onClick={onCancel}
                className="hover:bg-black/5 dark:hover:bg-white/10"
                style={{ color: theme.primary }}
            >
              Cancel
            </Button>
            <Button 
                onClick={handleSave}
                disabled={processing}
                style={{ backgroundColor: theme.primary, color: theme.primaryForeground }}
            >
              {processing ? 'Processing...' : 'Apply Crop'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
