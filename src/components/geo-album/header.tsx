'use client';

import { MapPin } from 'lucide-react';
import { AddPhotoDialog } from './add-photo-dialog';

export function Header() {
  return (
    <header className="flex items-center justify-between p-4 border-b bg-card shadow-sm sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <MapPin className="h-8 w-8 text-primary" />
        <h1 className="text-2xl font-bold font-headline text-primary-foreground tracking-tight">
          GeoAlbum
        </h1>
      </div>
      <AddPhotoDialog />
    </header>
  );
}
