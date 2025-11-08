'use server';

/**
 * @fileOverview This file defines a Genkit flow for simulating GPS location for a photo.
 *
 * The flow takes a photo (as a data URI) and a set of GPS coordinates (latitude and longitude)
 * as input. It then uses the Gemini image modification model to generate a new image with the
 * provided GPS coordinates embedded in the image's metadata.
 *
 * @remarks
 * - `simulateGPSLocation`: A function that handles the GPS location simulation process.
 * - `SimulateGPSLocationInput`: The input type for the `simulateGPSLocation` function.
 * - `SimulateGPSLocationOutput`: The return type for the `simulateGPSLocation` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SimulateGPSLocationInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      'A photo, as a data URI that must include a MIME type and use Base64 encoding. Expected format: data:<mimetype>;base64,<encoded_data>.'
    ),
  latitude: z.number().describe('The latitude of the simulated GPS location.'),
  longitude: z.number().describe('The longitude of the simulated GPS location.'),
});
export type SimulateGPSLocationInput = z.infer<typeof SimulateGPSLocationInputSchema>;

const SimulateGPSLocationOutputSchema = z.object({
  simulatedPhotoDataUri: z
    .string()
    .describe(
      'A photo with simulated GPS location, as a data URI that must include a MIME type and use Base64 encoding. Expected format: data:<mimetype>;base64,<encoded_data>.'
    ),
});
export type SimulateGPSLocationOutput = z.infer<typeof SimulateGPSLocationOutputSchema>;

export async function simulateGPSLocation(
  input: SimulateGPSLocationInput
): Promise<SimulateGPSLocationOutput> {
  return simulateGPSLocationFlow(input);
}

const simulateGPSLocationPrompt = ai.definePrompt({
  name: 'simulateGPSLocationPrompt',
  input: {schema: SimulateGPSLocationInputSchema},
  output: {schema: SimulateGPSLocationOutputSchema},
  prompt: [
    {
      media: {url: '{{photoDataUri}}'},
    },
    {
      text: `Modify the image to simulate the GPS location to be latitude: {{latitude}}, longitude: {{longitude}}. The image should remain visually similar to the original. Return the modified image as a data URI.`,
    },
  ],
  config: {
    responseModalities: ['TEXT', 'IMAGE'],
  },
});

const simulateGPSLocationFlow = ai.defineFlow(
  {
    name: 'simulateGPSLocationFlow',
    inputSchema: SimulateGPSLocationInputSchema,
    outputSchema: SimulateGPSLocationOutputSchema,
  },
  async input => {
    const {media} = await ai.generate({
      model: 'googleai/gemini-2.5-flash-image-preview',
      prompt: [
        {media: {url: input.photoDataUri}},
        {
          text: `Simulate the GPS location to be latitude: ${input.latitude}, longitude: ${input.longitude}. The image should remain visually similar to the original. Return the modified image as a data URI.`,
        },
      ],
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    });

    return {simulatedPhotoDataUri: media!.url!};
  }
);
