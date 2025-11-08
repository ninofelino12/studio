'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Camera, Ban, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface CameraCaptureProps {
  onCapture: (dataUrl: string) => void;
  onCancel: () => void;
}

export function CameraCapture({ onCapture, onCancel }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    let mediaStream: MediaStream;
    const enableStream = async () => {
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
        setError(null);
      } catch (err) {
        let message = 'Could not access the camera. Please grant permission.';
        if (err instanceof Error) {
            if(err.name === "NotAllowedError") {
                message = "Camera permission was denied. Please enable it in your browser settings.";
            } else if (err.name === "NotFoundError") {
                message = "No camera found on this device.";
            }
        }
        setError(message);
        toast({ title: 'Camera Error', description: message, variant: 'destructive' });
      } finally {
        setIsLoading(false);
      }
    };

    enableStream();

    return () => {
      if (mediaStream) {
        mediaStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [toast]);
  
  const handleCapture = useCallback(() => {
    if (videoRef.current && canvasRef.current && stream) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      if (context) {
        const { videoWidth, videoHeight } = video;
        canvas.width = videoWidth;
        canvas.height = videoHeight;
        context.drawImage(video, 0, 0, videoWidth, videoHeight);
        const dataUrl = canvas.toDataURL('image/jpeg');
        onCapture(dataUrl);
      }
    }
  }, [stream, onCapture]);

  return (
    <div className="space-y-4">
      <div className="relative w-full aspect-video bg-muted rounded-md overflow-hidden flex items-center justify-center">
        {isLoading && <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />}
        {error && <p className="text-destructive-foreground text-center p-4">{error}</p>}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          className={`w-full h-full object-cover ${stream && !error ? 'block' : 'hidden'}`}
        />
        <canvas ref={canvasRef} className="hidden" />
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onCancel}>
          <Ban className="mr-2" />
          Cancel
        </Button>
        <Button onClick={handleCapture} disabled={!stream || !!error}>
          <Camera className="mr-2" />
          Capture
        </Button>
      </div>
    </div>
  );
}
