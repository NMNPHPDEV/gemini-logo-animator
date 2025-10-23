
import { GoogleGenAI, GenerateImagesResponse } from "@google/genai";
import { AspectRatio, VideoAspectRatio } from '../types';

const getGenAIClient = () => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
  }
  return new GoogleGenAI({ apiKey: 'AIzaSyB2HiU17wsUgx8tQ29YUHpA3IH66XolUwE' });
};

export const generateLogo = async (prompt: string, aspectRatio: AspectRatio): Promise<string> => {
  const ai = getGenAIClient();
  const response: GenerateImagesResponse = await ai.models.generateImages({
    model: 'imagen-4.0-generate-001',
    prompt: prompt,
    config: {
      numberOfImages: 1,
      outputMimeType: 'image/png',
      aspectRatio: aspectRatio,
    },
  });

  if (response.generatedImages && response.generatedImages.length > 0) {
    const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
    return `data:image/png;base64,${base64ImageBytes}`;
  }
  
  throw new Error("Image generation failed or returned no images.");
};

export const generateVideo = async (
  prompt: string,
  imageBase64: string,
  aspectRatio: VideoAspectRatio
): Promise<string> => {
  const ai = getGenAIClient();
  
  const mimeTypeMatch = imageBase64.match(/data:(image\/[a-zA-Z0-9-.+]+);base64,/);
  if (!mimeTypeMatch) {
    throw new Error("Invalid base64 image string: could not determine MIME type.");
  }
  const mimeType = mimeTypeMatch[1];
  const base64Data = imageBase64.split(',')[1];

  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: prompt,
    image: {
      imageBytes: base64Data,
      mimeType: mimeType,
    },
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: aspectRatio
    }
  });

  while (!operation.done) {
    // Fix: Updated polling delay to 10000ms per guidelines for video generation.
    await new Promise(resolve => setTimeout(resolve, 10000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!downloadLink) {
    throw new Error("Video generation completed, but no download link was found.");
  }

  const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
  if (!videoResponse.ok) {
    throw new Error(`Failed to fetch video: ${videoResponse.statusText}`);
  }
  
  const videoBlob = await videoResponse.blob();
  return URL.createObjectURL(videoBlob);
};
