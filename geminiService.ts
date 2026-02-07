
import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile, WeatherData, Occasion } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getFashionFact = async (): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: 'Give me a 5-word fact about fashion sense to motivate a user. Only 5 words.',
  });
  return response.text || "Style is your unique signature.";
};

export const getHistoryFact = async (): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: 'Give me a short interesting "Did you know" fact about clothing history (max 20 words).',
  });
  return response.text || "High heels were originally worn by Persian cavalry for stability.";
};

export const getOutfitRecommendation = async (
  profile: UserProfile, 
  weather: WeatherData, 
  occasion: Occasion
) => {
  const prompt = `Based on the following data, recommend a complete outfit for ${profile.name}:
  - Gender: ${profile.gender}
  - Skin Tone: ${profile.skinTone}
  - Body Shape: ${profile.bodyShape}
  - Occasion: ${occasion}
  - Weather: ${weather.temp}°C, ${weather.condition}
  - Language: ${profile.language}
  
  Provide:
  1. Main outfit description
  2. Color combinations that suit the skin tone
  3. Accessories recommended (${profile.gender === 'female' ? 'jewelry, makeup, bag' : 'watch, belt, wallet'})
  4. Shoes recommended
  5. Estimated cost for a new similar set
  
  Format the response as JSON.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          outfit: { type: Type.STRING },
          colorColors: { type: Type.ARRAY, items: { type: Type.STRING } },
          accessories: { type: Type.ARRAY, items: { type: Type.STRING } },
          shoes: { type: Type.STRING },
          cost: { type: Type.STRING }
        }
      }
    }
  });
  
  return JSON.parse(response.text || '{}');
};

export const chatWithAssistant = async (message: string, profile: UserProfile) => {
  const chat = ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: `You are a professional fashion assistant for ${profile.name}. 
      Give tips on styling, color matching for ${profile.skinTone} skin, and ${profile.bodyShape} body shapes. 
      Keep it encouraging and stylish.`
    }
  });
  const result = await chat.sendMessage({ message });
  return result.text;
};
