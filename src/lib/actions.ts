'use server';

import { revalidatePath } from 'next/cache';
import { db, storage, PHOTOS_COLLECTION } from '@/lib/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { getDownloadURL, ref, uploadString } from 'firebase/storage';
import { v4 as uuidv4 } from 'uuid';
import { simulateGPSLocation } from '@/ai/flows/simulate-gps-location';

export async function addPhoto(data: {
  imageDataUrl: string;
  latitude: number;
  longitude: number;
  isSimulated: boolean;
}) {
  try {
    let photoUrlToUpload = data.imageDataUrl;

    if (data.isSimulated) {
      console.log('Simulating GPS location for photo...');
      const simulationResult = await simulateGPSLocation({
        photoDataUri: data.imageDataUrl,
        latitude: data.latitude,
        longitude: data.longitude,
      });
      photoUrlToUpload = simulationResult.simulatedPhotoDataUri;
      console.log('GPS simulation complete.');
    }

    console.log('Uploading to Firebase Storage...');
    const imageRef = ref(storage, `photos/${uuidv4()}`);
    const uploadResult = await uploadString(imageRef, photoUrlToUpload, 'data_url');
    const downloadURL = await getDownloadURL(uploadResult.ref);
    console.log('Upload complete. URL:', downloadURL);

    console.log('Saving metadata to Firestore...');
    await addDoc(collection(db, PHOTOS_COLLECTION), {
      imageUrl: downloadURL,
      latitude: data.latitude,
      longitude: data.longitude,
      createdAt: serverTimestamp(),
    });
    console.log('Firestore save complete.');

    revalidatePath('/');
    return { success: true, message: 'Photo added successfully!' };
  } catch (error) {
    console.error('Failed to add photo:', error);
    return { success: false, message: `Failed to add photo: ${error instanceof Error ? error.message : String(error)}` };
  }
}
