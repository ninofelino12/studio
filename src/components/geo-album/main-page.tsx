'use client';

import type { Photo } from '@/lib/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GalleryView } from './gallery-view';
import { MapView } from './map-view';
import { Header } from './header';
import { Grid, Map } from 'lucide-react';

type MainPageProps = {
  initialPhotos: Photo[];
};

export function MainPage({ initialPhotos }: MainPageProps) {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 p-4 sm:p-6 md:p-8">
        <Tabs defaultValue="gallery" className="w-full">
          <TabsList className="grid w-full grid-cols-2 md:w-[400px]">
            <TabsTrigger value="gallery">
              <Grid className="mr-2" />
              Gallery
            </TabsTrigger>
            <TabsTrigger value="map">
              <Map className="mr-2" />
              Map
            </TabsTrigger>
          </TabsList>
          <TabsContent value="gallery" className="mt-6">
            <GalleryView photos={initialPhotos} />
          </TabsContent>
          <TabsContent value="map" className="mt-6">
            <MapView photos={initialPhotos} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
