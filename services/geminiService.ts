import { GoogleGenAI } from "@google/genai";

// Initialize the API client
// Ensure process.env.API_KEY is available in your environment configuration
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const IMAGE_MODEL = 'gemini-2.5-flash-image';

/**
 * Generates an image based on a text prompt, optionally using reference images.
 * @param prompt The text prompt
 * @param referenceImages An array of base64 strings (data:image/...) to be used as reference
 */
export const generateImage = async (prompt: string, referenceImages: string[] = []): Promise<string> => {
  try {
    const parts: any[] = [];

    // Add reference images to the contents
    if (referenceImages && referenceImages.length > 0) {
      referenceImages.forEach(img => {
          const base64Data = img.split(',')[1] || img;
          const mimeType = img.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*,.*/)?.[1] || 'image/png';
          
          parts.push({
            inlineData: {
              data: base64Data,
              mimeType: mimeType
            }
          });
      });
    }

    // Add the text prompt
    parts.push({ text: prompt });

    const response = await ai.models.generateContent({
      model: IMAGE_MODEL,
      contents: {
        parts: parts
      },
      config: {
        // Nano banana models do not support responseMimeType or specific image configs yet in the same way as Imagen
      }
    });

    // Extract image from response
    // The response might contain multiple parts, we look for inlineData
    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
        }
      }
    }
    
    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Error generating image:", error);
    throw error;
  }
};

/**
 * Edits an existing image based on a text prompt.
 */
export const editImage = async (base64Image: string, prompt: string): Promise<string> => {
  try {
    // Strip prefix if present for the API call (data:image/png;base64,...)
    const base64Data = base64Image.split(',')[1] || base64Image;
    const mimeType = base64Image.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*,.*/)?.[1] || 'image/png';

    const response = await ai.models.generateContent({
      model: IMAGE_MODEL,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          { text: prompt },
        ],
      },
    });

    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
        }
      }
    }

    throw new Error("No edited image data found in response");
  } catch (error) {
    console.error("Error editing image:", error);
    throw error;
  }
};