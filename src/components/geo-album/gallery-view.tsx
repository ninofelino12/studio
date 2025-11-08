'use client';

import Image from 'next/image';
import type { Photo } from '@/lib/types';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { MapPin } from 'lucide-react';
import { format } from 'date-fns';
import { PlaceHolderImages } from '@/lib/placeholder-images';

type GalleryViewProps = {
  photos: Photo[];
};

export function GalleryView({ photos }: GalleryViewProps) {
  if (photos.length === 0) {
    const emptyStateImage = PlaceHolderImages.find(img => img.id === 'empty-state');
    return (
      <div className="text-center py-16 px-4">
        {emptyStateImage && (
            <div className="relative aspect-video max-w-lg mx-auto mb-6">
                 <Image 
                    src={emptyStateImage.imageUrl} 
                    alt={emptyStateImage.description} 
                    fill 
                    className="object-contain" 
                    data-ai-hint={emptyStateImage.imageHint} 
                />
            </div>
        )}
        <h2 className="text-2xl font-headline font-bold mb-2">Your GeoAlbum is empty</h2>
        <p className="text-muted-foreground">Click on "Add Photo" to start your collection.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
      {photos.map((photo) => (
        <Card key={photo.id} className="overflow-hidden group transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
          <CardContent className="p-0">
            <div className="aspect-square relative">
              <Image
                src={photo.imageUrl}
                alt={`Photo at ${photo.latitude}, ${photo.longitude}`}
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-105"
                sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
              />
            </div>
          </CardContent>
          <CardFooter className="p-3 bg-card/80 backdrop-blur-sm">
            <div className="text-xs text-muted-foreground flex items-center">
              <MapPin className="w-3 h-3 mr-1.5" />
              <span>{format(new Date(photo.createdAt), 'MMM d, yyyy')}</span>
            </div>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
