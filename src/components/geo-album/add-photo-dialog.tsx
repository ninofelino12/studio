'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Camera, FileUp, Loader2, MapPin, Plus, Sparkles, Wand2 } from 'lucide-react';
import { CameraCapture } from './camera-capture';
import { addPhoto } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '../ui/card';

type LocationType = { lat: number; lng: number };

export function AddPhotoDialog() {
  const [open, setOpen] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [locationType, setLocationType] = useState<'real' | 'simulated'>('real');
  const [location, setLocation] = useState<LocationType | null>(null);
  const [simulatedLat, setSimulatedLat] = useState('');
  const [simulatedLng, setSimulatedLng] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const resetState = () => {
    setShowCamera(false);
    setImageDataUrl(null);
    setLocationType('real');
    setLocation(null);
    setSimulatedLat('');
    setSimulatedLng('');
    setIsLocating(false);
    setIsSubmitting(false);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImageDataUrl(e.target?.result as string);
        setShowCamera(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCapture = (dataUrl: string) => {
    setImageDataUrl(dataUrl);
    setShowCamera(false);
  };

  const handleGetRealLocation = () => {
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setIsLocating(false);
        toast({ title: 'Success', description: 'Location captured.' });
      },
      (error) => {
        console.error('Geolocation error:', error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not get location. Please enable location services.',
        });
        setIsLocating(false);
      }
    );
  };

  const handleSubmit = async () => {
    if (!imageDataUrl) {
      toast({ variant: 'destructive', title: 'Error', description: 'Please select or capture an image.' });
      return;
    }

    let finalLocation: LocationType | null = null;
    if (locationType === 'real') {
      finalLocation = location;
    } else {
      const lat = parseFloat(simulatedLat);
      const lng = parseFloat(simulatedLng);
      if (!isNaN(lat) && !isNaN(lng)) {
        finalLocation = { lat, lng };
      }
    }

    if (!finalLocation) {
      toast({ variant: 'destructive', title: 'Error', description: 'Please provide a valid location.' });
      return;
    }
    
    setIsSubmitting(true);
    const result = await addPhoto({
      imageDataUrl,
      latitude: finalLocation.lat,
      longitude: finalLocation.lng,
      isSimulated: locationType === 'simulated',
    });
    setIsSubmitting(false);

    if (result.success) {
      toast({ title: 'Success!', description: result.message });
      setOpen(false);
    } else {
      toast({ variant: 'destructive', title: 'Upload Failed', description: result.message });
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      setOpen(isOpen);
      if (!isOpen) resetState();
    }}>
      <DialogTrigger asChild>
        <Button className="font-bold font-headline bg-accent hover:bg-accent/90 text-accent-foreground">
          <Plus className="mr-2 h-4 w-4" /> Add Photo
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px] md:max-w-[600px] max-h-[90svh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Add a New Photo</DialogTitle>
          <DialogDescription>
            Upload or capture a photo and tag it with a location.
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto pr-2 space-y-6 py-4">
          <div className="space-y-4">
            <Label className="font-headline font-bold text-lg">1. Choose Image</Label>
            {imageDataUrl && !showCamera ? (
              <Card>
                <CardContent className="p-2">
                  <div className="relative aspect-video w-full">
                    <Image src={imageDataUrl} alt="Preview" fill className="rounded-md object-contain" />
                  </div>
                </CardContent>
              </Card>
            ) : null}

            {showCamera ? (
              <CameraCapture onCapture={handleCapture} onCancel={() => setShowCamera(false)} />
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                  <FileUp className="mr-2" /> Upload File
                </Button>
                <Button variant="outline" onClick={() => setShowCamera(true)}>
                  <Camera className="mr-2" /> Use Camera
                </Button>
                <Input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
              </div>
            )}
          </div>

          <div className="space-y-4">
            <Label className="font-headline font-bold text-lg">2. Set Location</Label>
            <RadioGroup value={locationType} onValueChange={(v) => setLocationType(v as 'real' | 'simulated')}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="real" id="r-real" />
                <Label htmlFor="r-real" className="font-semibold flex items-center gap-2"><MapPin/> Real GPS</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="simulated" id="r-simulated" />
                <Label htmlFor="r-simulated" className="font-semibold flex items-center gap-2"><Wand2 /> Simulated GPS</Label>
              </div>
            </RadioGroup>
            
            {locationType === 'real' && (
              <div className="p-4 border rounded-md bg-muted/50 space-y-3">
                <Button onClick={handleGetRealLocation} disabled={isLocating}>
                  {isLocating ? <Loader2 className="mr-2 animate-spin" /> : <MapPin className="mr-2" />}
                  {isLocating ? 'Getting Location...' : 'Get Current Location'}
                </Button>
                {location && <p className="text-sm text-muted-foreground">Lat: {location.lat.toFixed(6)}, Lng: {location.lng.toFixed(6)}</p>}
              </div>
            )}

            {locationType === 'simulated' && (
              <div className="p-4 border rounded-md bg-muted/50 space-y-4">
                <p className="text-sm text-muted-foreground flex items-start gap-2"><Sparkles className="h-4 w-4 text-primary shrink-0 mt-0.5" /> Our AI will modify the image to reflect the simulated location metadata.</p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="lat">Latitude</Label>
                    <Input id="lat" type="number" placeholder="-34.6037" value={simulatedLat} onChange={(e) => setSimulatedLat(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lng">Longitude</Label>
                    <Input id="lng" type="number" placeholder="-58.3816" value={simulatedLng} onChange={(e) => setSimulatedLng(e.target.value)} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="mr-2 animate-spin" /> : <Plus className="mr-2" />}
            {isSubmitting ? 'Adding...' : 'Add Photo'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
