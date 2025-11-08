import { getPhotos } from '@/lib/firebase';
import { MainPage } from '@/components/geo-album/main-page';
import { Suspense } from 'react';
import Loading from './loading';

export default async function Home() {
  const photos = await getPhotos();

  return (
    <Suspense fallback={<Loading />}>
      <MainPage initialPhotos={photos} />
    </Suspense>
  );
}
