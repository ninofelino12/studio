'use client';

import { useState } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, InfoWindow } from '@vis.gl/react-google-maps';
import Image from 'next/image';
import type { Photo } from '@/lib/types';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { X } from 'lucide-react';

type MapViewProps = {
  photos: Photo[];
};

export function MapView({ photos }: MapViewProps) {
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return (
      <div className="flex items-center justify-center h-96 bg-muted rounded-lg">
        <p className="text-destructive">Google Maps API Key is missing.</p>
      </div>
    );
  }

  const defaultCenter = photos.length > 0
    ? { lat: photos[0].latitude, lng: photos[0].longitude }
    : { lat: 40.7128, lng: -74.0060 };

  return (
    <APIProvider apiKey={apiKey}>
      <div style={{ height: '70vh', width: '100%' }} className="rounded-lg overflow-hidden border shadow-lg">
        <Map
          defaultCenter={defaultCenter}
          defaultZoom={photos.length > 0 ? 10 : 3}
          mapId="geoalbum-map"
          gestureHandling={'greedy'}
          disableDefaultUI={true}
        >
          {photos.map((photo) => (
            <AdvancedMarker
              key={photo.id}
              position={{ lat: photo.latitude, lng: photo.longitude }}
              onClick={() => setSelectedPhoto(photo)}
            >
              <Pin background={'#3F51B5'} glyphColor={'#E8EAF6'} borderColor={'#FF5722'} />
            </AdvancedMarker>
          ))}

          {selectedPhoto && (
            <InfoWindow
              position={{ lat: selectedPhoto.latitude, lng: selectedPhoto.longitude }}
              onCloseClick={() => setSelectedPhoto(null)}
              pixelOffset={[0,-40]}
            >
              <Card className="w-64 border-0 shadow-none">
                <CardContent className="p-1">
                   <div className="relative aspect-video">
                     <Image
                        src={selectedPhoto.imageUrl}
                        alt="Selected photo"
                        fill
                        className="rounded-md object-cover"
                     />
                   </div>
                </CardContent>
              </Card>
            </InfoWindow>
          )}
        </Map>
      </div>
    </APIProvider>
  );
}
