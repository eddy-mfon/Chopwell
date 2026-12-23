/**
 * File: src/services/geminiFoodAnalyzer.ts
 * Purpose: Sends 1–3 food photos (multi-angle) plus an optional user note to
 * Gemini (gemini-2.5-flash) and returns structured calories, macros, Nigerian
 * portion units, and cooking methods. Reads VITE_GEMINI_API_KEY (or GEMINI_API_KEY).
 */



import { GoogleGenAI, Type } from '@google/genai';
import { FoodAnalysisResult } from '../types/chopwellExtensions';

const getApiKey = (): string => {
  const viteKey = (import.meta as unknown as { env?: Record<string, string> }).env
    ?.VITE_GEMINI_API_KEY;
  if (viteKey) return viteKey;
  if (typeof process !== 'undefined' && process.env?.GEMINI_API_KEY) {
    return process.env.GEMINI_API_KEY;
  }
  return '';
};

const fileToBase64 = (file: File): Promise<{ mimeType: string; data: string }> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1] ?? '';
      resolve({ mimeType: file.type || 'image/jpeg', data: base64 });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export async function analyzeFoodPhotos(
  files: File[],
  userNote?: string
): Promise<FoodAnalysisResult> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error(
      'Missing Gemini API key. Add VITE_GEMINI_API_KEY="your_key" to your .env file and restart Vite.'
    );
  }
  if (files.length === 0) {
    throw new Error('Please capture or upload at least one photo.');
  }

  const ai = new GoogleGenAI({ apiKey });
  const encodedImages = await Promise.all(files.map(fileToBase64));

  const prompt = [
    'You are a Nigerian nutrition analysis assistant inside the Chopwell app.',
    `The user provided ${files.length} photo(s) of the same meal or packaged food from different angles.`,
    userNote ? `User note: "${userNote}".` : '',
    'Identify every visible food item, estimate realistic Nigerian portion sizes (use units like derica, cup, plate, wrap, piece, tablespoon, serving spoon, sachet, bottle, small, medium, large, or 100g), cooking method, and total calories/protein/carbs/fat/fibre for the visible serving.',
    'If it is a packaged food with a nutrition label visible, read the label values accurately.',
    'Use ONLY these exact categories: "Rice and grains", "Swallows", "Soups and stews", "Proteins", "Vegetables", "Fruits", "Snacks", "Street foods", "Drinks", "Dairy and alternatives", "Other common foods".',
    'Use ONLY these exact preparations: "Boiled", "Fried", "Grilled", "Roasted", "Steamed", "Light oil", "Normal oil", "Heavy oil", "Fresh / Raw", "Brewed / Blended".',
    'Return valid JSON matching the schema.',
  ]
    .filter(Boolean)
    .join('\n');

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: [
      {
        role: 'user',
        parts: [
          ...encodedImages.map((img) => ({
            inlineData: { mimeType: img.mimeType, data: img.data },
          })),
          { text: prompt },
        ],
      },
    ],
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          mealSummary: { type: Type.STRING },
          isPackagedFood: { type: Type.BOOLEAN },
          advice: { type: Type.STRING },
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                category: { type: Type.STRING },
                estimatedGrams: { type: Type.NUMBER },
                portionUnit: { type: Type.STRING },
                portionLabel: { type: Type.STRING },
                preparation: { type: Type.STRING },
                calories: { type: Type.NUMBER },
                protein: { type: Type.NUMBER },
                carbs: { type: Type.NUMBER },
                fat: { type: Type.NUMBER },
                fibre: { type: Type.NUMBER },
                confidenceNote: { type: Type.STRING },
              },
              required: [
                'name',
                'category',
                'estimatedGrams',
                'portionUnit',
                'portionLabel',
                'preparation',
                'calories',
                'protein',
                'carbs',
                'fat',
                'confidenceNote',
              ],
            },
          },
          totalCalories: { type: Type.NUMBER },
          totalProtein: { type: Type.NUMBER },
          totalCarbs: { type: Type.NUMBER },
          totalFat: { type: Type.NUMBER },
        },
        required: [
          'mealSummary',
          'isPackagedFood',
          'items',
          'totalCalories',
          'totalProtein',
          'totalCarbs',
          'totalFat',
        ],
      },
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error('Gemini returned an empty response. Try clearer lighting or another angle.');
  }

  return JSON.parse(text) as FoodAnalysisResult;
}
